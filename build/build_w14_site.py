"""Turn the team's W14 hand-in files into the website's data files.

Usage (from the repo root):
    py build/build_w14_site.py --inbox "../W14/inbox"

Put every file you download from Drive into the inbox folder (sub-folders are fine).
The script finds files by their agreed names (W14_RoleN_...), converts them, copies
media into site/media/, and writes site/data/*.json. Anything it cannot find keeps
its placeholder, and is listed in the report at the end. It never invents values.
"""
import argparse, csv, html, json, re, shutil, sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
SITE = REPO / "site"
DATA = SITE / "data"
MEDIA = SITE / "media"

DISTRICTS = ["北投", "士林", "內湖", "大同", "中山", "松山", "南港", "萬華", "中正", "大安", "信義", "文山"]
DISTRICT_EN = {"beitou": "北投", "shilin": "士林", "neihu": "內湖", "datong": "大同", "zhongshan": "中山", "songshan": "松山",
               "nangang": "南港", "wanhua": "萬華", "zhongzheng": "中正", "daan": "大安", "da'an": "大安", "xinyi": "信義", "wenshan": "文山"}
BRANDS = {  # id: (EN, ZH, aliases)
    "qburger": ("Q Burger", "Q Burger", ["q burger", "qburger", "饗樂", "q burger 早午餐"]),
    "mwd": ("My Warm Day", "麥味登", ["my warm day", "麥味登", "mwd"]),
    "laya": ("Laya Burger", "拉亞漢堡", ["laya", "laya burger", "拉亞", "拉亞漢堡"]),
    "macc": ("Good Morning MACC", "早安美芝城", ["good morning macc", "macc", "美芝城", "早安美芝城"]),
}
ROLES = {1: "Koko", 2: "Natalia", 3: "Kenny", 4: "Angus", 5: "Ruby", 6: "Tina"}

report = {"ok": [], "missing": [], "warn": []}
ok = report["ok"].append
missing = report["missing"].append
warn = report["warn"].append


# ---------------- helpers ----------------
def find(inbox, pattern):
    """Newest file whose name matches the regex (case-insensitive)."""
    hits = [p for p in inbox.rglob("*") if p.is_file() and re.search(pattern, p.name, re.I)]
    return max(hits, key=lambda p: p.stat().st_mtime) if hits else None


def read_text(p):
    for enc in ("utf-8-sig", "utf-8", "cp950"):
        try:
            return p.read_text(encoding=enc)
        except UnicodeDecodeError:
            continue
    return p.read_text(encoding="utf-8", errors="replace")


def read_csv(p):
    text = read_text(p)
    try:
        dialect = csv.Sniffer().sniff(text[:2000], delimiters=",\t;") if text.strip() else csv.excel
    except csv.Error:
        dialect = csv.excel  # long quoted fields can confuse the sniffer; these files are comma-separated
    rows = list(csv.DictReader(text.splitlines(), dialect=dialect))
    return [{(k or "").strip().lower(): (v or "").strip() for k, v in r.items()} for r in rows]


def num(s):
    try:
        return float(str(s).replace(",", "").strip())
    except ValueError:
        return None


def brand_id(s):
    s2 = (s or "").strip().lower()
    for bid, (_, _, aliases) in BRANDS.items():
        if s2 == bid or any(a in s2 for a in aliases):
            return bid
    return None


def district(s):
    s2 = (s or "").strip().replace("臺北市", "").replace("台北市", "").replace("區", "")
    if s2 in DISTRICTS:
        return s2
    return DISTRICT_EN.get(s2.lower().replace(" district", "").replace("-", "").strip())


def inline_md(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"`(.+?)`", r"<code>\1</code>", s)
    s = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>', s)
    s = re.sub(r"(?<![\"'>])(https?://[^\s<]+)", r'<a href="\1" target="_blank" rel="noopener">\1</a>', s)
    return s


def md_to_html(md):
    """Small, safe Markdown subset: headings, paragraphs, bullet/numbered lists, tables."""
    out, para, lst, tbl = [], [], None, []

    def flush():
        nonlocal para, lst, tbl
        if para:
            out.append("<p>" + " ".join(inline_md(x) for x in para) + "</p>")
        if lst:
            tag, items = lst
            out.append(f"<{tag}>" + "".join(f"<li>{inline_md(i)}</li>" for i in items) + f"</{tag}>")
        if tbl:
            rows = [[c.strip() for c in r.strip().strip("|").split("|")] for r in tbl if not re.match(r"^\s*\|?\s*:?-{2,}", r)]
            if rows:
                head, body = rows[0], rows[1:]
                out.append('<div class="table-wrap"><table><tr>' + "".join(f"<th>{inline_md(c)}</th>" for c in head) + "</tr>" +
                           "".join("<tr>" + "".join(f"<td>{inline_md(c)}</td>" for c in r) + "</tr>" for r in body) + "</table></div>")
        para, lst, tbl = [], None, []

    for line in md.splitlines():
        s = line.rstrip()
        if not s.strip():
            flush(); continue
        if s.lstrip().startswith("|"):
            if para or lst: flush()
            tbl.append(s); continue
        elif tbl:
            flush()
        m = re.match(r"^(#{1,6})\s+(.*)", s)
        if m:
            flush()
            lvl = min(6, len(m.group(1)) + 2)
            out.append(f"<h{lvl}>{inline_md(m.group(2))}</h{lvl}>"); continue
        m = re.match(r"^\s*([-*]|\d+[.)])\s+(.*)", s)
        if m:
            tag = "ol" if m.group(1)[0].isdigit() else "ul"
            if para: flush()
            if lst and lst[0] != tag: flush()
            if not lst: lst = (tag, [])
            lst[1].append(m.group(2)); continue
        if lst and line.startswith(("  ", "\t")):
            lst[1][-1] += " " + s.strip(); continue
        if lst: flush()
        para.append(s.strip())
    flush()
    return "\n".join(out)


def split_sections(md):
    """[(heading, body_md)] for every #/##/### heading. A body runs until the next heading of the same
    or higher level, so it includes its subsections. A single top-level title (#) is skipped when the
    file has ## headings, so the document title never wins a keyword match."""
    lines = md.splitlines()
    heads = [(i, len(m.group(1)), m.group(2).strip()) for i, l in enumerate(lines)
             for m in [re.match(r"^(#{1,3})\s+(.*)", l)] if m]
    out = []
    first = heads[0][0] if heads else len(lines)
    pre = "\n".join(lines[:first]).strip()
    if pre:
        out.append(("", pre))
    has_h2 = any(lv >= 2 for _, lv, _ in heads)
    for k, (i, lv, h) in enumerate(heads):
        if lv == 1 and has_h2:
            continue
        end = next((j for j, l2, _ in heads[k + 1:] if l2 <= lv), len(lines))
        out.append((h, "\n".join(lines[i + 1:end]).strip()))
    return out


def pick(sections, *keywords):
    """Body of the first section whose heading contains any keyword (case-insensitive)."""
    for h, b in sections:
        hl = h.lower()
        if b and any(k.lower() in hl for k in keywords):
            return b
    return None


def bi(md_text):
    """Bilingual value. If the text has '## English' / '## 中文' style halves, split them; otherwise use it for both."""
    secs = split_sections(md_text)
    en = pick(secs, "english", "(en)", "en version")
    zh = pick(secs, "中文", "(zh)", "zh version")
    if en and zh:
        return {"en": md_to_html(en), "zh": md_to_html(zh), "html": True}
    def kind(block):
        cjk = len(re.findall(r"[\u4e00-\u9fff]", block))
        lat = len(re.findall(r"[A-Za-z]", block))
        if block.lstrip().startswith(("#", "|", "-", "*", "```")) and cjk and lat:
            return "both"          # headings, tables, lists with both scripts: keep in both versions
        if cjk >= 0.3 * max(lat, 1) * 0.5 and cjk > 5:
            return "zh"
        return "en" if lat > 5 else "both"
    blocks = [b for b in re.split(r"\n\s*\n", md_text) if b.strip()]
    kinds = [kind(b) for b in blocks]
    n_en, n_zh = kinds.count("en"), kinds.count("zh")
    if n_en and n_zh:
        en = "\n\n".join(b for b, k in zip(blocks, kinds) if k != "zh")
        zh = "\n\n".join(b for b, k in zip(blocks, kinds) if k != "en")
        return {"en": md_to_html(en), "zh": md_to_html(zh), "html": True}
    h = md_to_html(md_text)
    if n_zh and not n_en:
        return {"en": '<p class="note">Provided in Chinese only.</p>' + h, "zh": h, "html": True}
    if n_en and not n_zh:
        return {"en": h, "zh": '<p class="note">本段僅提供英文。</p>' + h, "html": True}
    return {"en": h, "zh": h, "html": True}


def table_html(rows, limit=None):
    if not rows:
        return ""
    cols = list(rows[0].keys())
    body = rows[:limit] if limit else rows
    return ('<div class="table-wrap"><table><tr>' + "".join(f"<th>{html.escape(c)}</th>" for c in cols) + "</tr>" +
            "".join("<tr>" + "".join(f"<td>{inline_md(r.get(c, ''))}</td>" for c in cols) + "</tr>" for r in body) + "</table></div>")


def copy_media(src, rel):
    dst = SITE / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    mb = dst.stat().st_size / 1e6
    if mb > 95:
        warn(f"{rel} is {mb:.0f} MB. GitHub rejects files over 100 MB; re-export smaller.")
    elif mb > 50:
        warn(f"{rel} is {mb:.0f} MB. GitHub warns above 50 MB; consider a smaller export.")
    return rel.replace("\\", "/")


# ---------------- converters ----------------
def build_density(inbox, dens):
    rows = []
    for role in (1, 2):
        p = find(inbox, rf"W14_Role{role}_.*_Density\.csv$")  # not ..._DensityAndVideo_Stores.csv
        if not p:
            missing(f"Role {role} ({ROLES[role]}) density CSV"); continue
        got = read_csv(p)
        rows += got
        ok(f"Role {role} density: {p.name} ({len(got)} rows)")
    if not rows:
        p = find(inbox, r"W14_Role4_.*Comparison.*\.csv$")
        if p:
            rows = read_csv(p)
            ok(f"Density taken from Angus's merged table: {p.name} ({len(rows)} rows)")
    if not rows:
        return False
    pop, stores, months = {}, [], set()
    for r in rows:
        b, d = brand_id(r.get("brand")), district(r.get("district"))
        if not b or not d:
            warn(f"Skipped density row (unknown brand/district): {r.get('brand')} / {r.get('district')}"); continue
        pv = num(r.get("population"))
        if pv:
            if d in pop and abs(pop[d] - pv) > 0.5:
                warn(f"Population for {d} differs between files: {pop[d]:.0f} vs {pv:.0f}")
            pop.setdefault(d, pv)
        if r.get("year_month"):
            months.add(r["year_month"])
        cov = (r.get("coverage") or "").lower()
        cnt = num(r.get("confirmed_store_count"))
        stores.append({"brand": b, "district": d, "count": int(cnt) if cnt is not None else 0,
                       "coverage": cov if cov in ("complete", "partial", "missing") else "partial"})
    for b in BRANDS:
        have = {s["district"] for s in stores if s["brand"] == b}
        if len(have) < 12:
            warn(f"{BRANDS[b][0]}: only {len(have)}/12 districts in density files")
    lost = [d for d in DISTRICTS if d not in pop]
    if lost:
        warn("No population for: " + "、".join(lost))
    if len(months) > 1:
        warn("Different population months: " + ", ".join(sorted(months)))
    dens["population"] = {d: int(pop[d]) for d in DISTRICTS if d in pop}
    dens["stores"] = stores
    dens["placeholder"] = False
    src = "Population: data.gov.tw 128370" + (f" ({', '.join(sorted(months))})" if months else "") + ". Stores: Role 1 (Koko) and Role 2 (Natalia), merged by Angus."
    dens["source"] = {"en": src, "zh": src.replace("Population", "人口").replace("Stores", "門市")}
    return True


GEOCODE_CACHE = REPO / "build" / "geocode_cache.json"


def _nominatim(params):
    import time, urllib.parse, urllib.request
    params = {**params, "format": "json", "limit": 1, "countrycodes": "tw"}
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "cdps-student-course-project/1.0"})
    time.sleep(1.1)  # Nominatim policy: at most 1 request per second
    with urllib.request.urlopen(req, timeout=20) as r:
        hits = json.loads(r.read().decode("utf-8"))
    if hits:
        lat, lng = float(hits[0]["lat"]), float(hits[0]["lon"])
        if 24.95 < lat < 25.22 and 121.45 < lng < 121.67:
            return round(lat, 6), round(lng, 6), hits[0].get("display_name", "")
    return None


def geocode(address, cache):
    """Nominatim (OpenStreetMap), free. Tries the exact house number first, then the lane (巷).
    Returns (lat, lng, precision) with precision 'house' or 'lane', or None. Road-only matches are
    rejected because they can be far from the store. Results are cached in build/geocode_cache.json."""
    key = address.strip()
    if key in cache:
        return tuple(cache[key]) if cache[key] else None
    a = re.sub(r"^(臺北市|台北市)", "", key.replace("台", "臺"))
    a = re.sub(r"^\d{3,6}", "", a)                 # postcode
    a = re.sub(r"^[\u4e00-\u9fff]{2}區", "", a)     # district (the street search does not need it)
    a = re.sub(r"^[\u4e00-\u9fff]{1,3}里(?=[\u4e00-\u9fff]+(?:路|街|大道))", "", a)  # village (里) name
    m = re.match(r"(.+?(?:路|街|大道)(?:[一二三四五六七八九十]+段)?)((?:\d+巷)?(?:\d+弄)?)(\d+)(?:[之-]\d+)?號", a)
    want = re.search(r"([一-鿿]{2})區", key.replace("台", "臺"))
    def same_district(hit):  # geocode district check: the match must be in the district written in the address
        return hit and (not want or want.group(1) + "區" in hit[2])
    res = None
    try:
        if m:
            road, lane, no = m.group(1), m.group(2), m.group(3)
            hit = _nominatim({"street": f"{no} {road}{lane}", "city": "臺北市"})
            if same_district(hit):
                res = (hit[0], hit[1], "house")
            elif lane:
                hit = _nominatim({"q": "臺北市" + road + re.sub(r"\d+弄$", "", lane)})
                if same_district(hit):
                    res = (hit[0], hit[1], "lane")
    except Exception as e:
        warn(f"Geocoding failed for {key}: {e}")
        return None
    cache[key] = list(res) if res else None
    return res


def build_store_lists(inbox, dens, do_geocode=True):
    allrows = []
    for role in (1, 2):
        p = find(inbox, rf"W14_Role{role}_.*Stores.*\.csv$")
        if p:
            got = read_csv(p); allrows += got
            ok(f"Role {role} store list: {p.name} ({len(got)} rows)")
        else:
            missing(f"Role {role} ({ROLES[role]}) store list CSV")
    if not allrows:
        return
    cache = json.loads(GEOCODE_CACHE.read_text(encoding="utf-8")) if GEOCODE_CACHE.exists() else {}
    pts, given, looked, failed = [], 0, 0, []
    for r in allrows:
        b = brand_id(r.get("brand"))
        if not b or (r.get("confirmed") or "yes").strip().lower() not in ("yes", "y", "true", "1"):
            continue  # unknown brand, or a store the member marked as not confirmed
        lat, lng = num(r.get("latitude") or r.get("lat")), num(r.get("longitude") or r.get("lng"))
        src = "member"
        if lat and lng and 24.9 < lat < 25.3 and 121.4 < lng < 121.7:
            given += 1
        else:
            lat = lng = None
            addr = r.get("address") or r.get("address_raw") or ""
            if do_geocode and addr:
                hit = geocode(addr, cache)
                if hit:
                    lat, lng, prec = hit; src = "nominatim_" + prec; looked += 1
                else:
                    failed.append(f"{r.get('store_name', '')} ({addr})")
        if lat and lng:
            pts.append({"brand": b, "name": r.get("store_name", ""), "address": r.get("address") or r.get("address_raw") or "",
                        "district": district(r.get("district")) or "", "lat": lat, "lng": lng, "coord_source": src})
    GEOCODE_CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")
    dens["store_points"] = pts
    ok(f"Store points: {len(pts)} of {len(allrows)} (member coordinates {given}, looked up {looked})")
    if failed:
        warn(f"No coordinates for {len(failed)} stores (counted in density, not drawn on the map): " + "; ".join(failed[:10]) + (" …" if len(failed) > 10 else ""))


def build_angus(inbox, content, dens):
    p = find(inbox, r"W14_Role4_.*Insights.*\.md$")
    if p:
        secs = split_sections(re.sub(r"\[cite:[^\]]*\]", "", read_text(p)))  # drop AI citation markers
        mapping = {"summary": ("executive summary", "summary", "執行摘要"), "insights_html": ("insight", "洞察", "findings", "發現"),
                   "conclusion": ("conclusion", "結論"), "collab": ("collaboration", "teamwork", "協作", "合作"),
                   "mc": ("mc", "rs", "amc", "competitive dynamics", "framework", "框架"), "parts": ("parts",),
                   "platform": ("platform", "平台"), "valuenet": ("value net", "價值網")}
        exact = {"insights_html": "insights", "conclusion": "conclusion", "parts": "parts", "platform": "platform strategy"}
        for key, kws in mapping.items():
            body = next((b for h, b in secs if b and key in exact and h.strip().lower() == exact[key]), None) or pick(secs, *kws)
            if body:
                content[key] = bi(body); ok(f"Angus → {key}")
            else:
                missing(f"Angus Insights.md section for '{key}' (heading containing: {', '.join(kws)})")
    else:
        missing("Role 4 (Angus) Insights.md")
    p = find(inbox, r"W14_Role4_.*Comparison.*\.csv$")
    if p:
        rows = read_csv(p)
        content["comparison_html"] = table_html(rows)
        ok(f"Angus comparison table: {len(rows)} rows")
    else:
        missing("Role 4 (Angus) Comparison.csv")
    p = find(inbox, r"W14_Role4_.*Page_Content_Map.*\.md$")
    if p:
        ok(f"Angus page map found: {p.name} (read it by hand to check placement)")
    else:
        missing("Role 4 (Angus) Page_Content_Map.md")


def build_kenny(inbox, content):
    p = find(inbox, r"W14_Role3_.*Appendi.*\.md$")
    if p:
        secs = split_sections(re.sub(r"\[cite:[^\]]*\]", "", read_text(p)))  # drop AI citation markers
        for key, kws in {"appendix_ai": ("ai", "人工智慧", "ai 使用"), "appendix_sources": ("source", "copyright", "credit", "來源", "版權"),
                         "appendix_learning": ("learning", "journey", "學習")}.items():
            body = pick(secs, *kws)
            if body:
                content[key] = bi(body); ok(f"Kenny → {key}")
            else:
                missing(f"Kenny Appendices.md section for '{key}'")
    else:
        missing("Role 3 (Kenny) Appendices.md")
    p = find(inbox, r"W14_Role3_.*Glossary.*\.md$")
    if p:
        text = read_text(p)
        terms = []
        for line in text.splitlines():  # table rows: | term | definition | (optional | 中文 |)
            if line.strip().startswith("|") and not re.match(r"^\s*\|?\s*:?-{2,}", line):
                cells = [c.strip() for c in line.strip().strip("|").split("|")]
                if len(cells) >= 2 and cells[0].lower() not in ("term", "名詞", "terms"):
                    zh_def = cells[2] if len(cells) >= 3 else cells[1]
                    terms.append({"term": {"en": cells[0], "zh": cells[0]}, "def": {"en": cells[1], "zh": zh_def}})
        if not terms:  # "### Term" + paragraph, or "**Term**: definition"
            for h, b in split_sections(text):
                if h and b:
                    terms.append({"term": {"en": h, "zh": h}, "def": {"en": " ".join(b.split()), "zh": " ".join(b.split())}})
            for m in re.finditer(r"^\s*[-*]?\s*\*\*(.+?)\*\*\s*[:：—-]\s*(.+)$", text, re.M):
                terms.append({"term": {"en": m.group(1), "zh": m.group(1)}, "def": {"en": m.group(2), "zh": m.group(2)}})
        if terms:
            content["glossary"] = terms; ok(f"Kenny glossary: {len(terms)} terms")
        else:
            warn("Kenny glossary found but no terms could be read; check its format.")
    else:
        missing("Role 3 (Kenny) Glossary.md")
    p = find(inbox, r"W14_Role3_.*Evidence.*\.csv$")
    if p:
        rows = read_csv(p)
        content["evidence_html"] = table_html(rows); ok(f"Kenny evidence: {len(rows)} rows")
    else:
        missing("Role 3 (Kenny) Evidence.csv")


def build_team(inbox, content):
    for role, name in ROLES.items():
        m = next((x for x in content["team"] if x["name"] == name), None)
        if m is None:
            continue
        p = find(inbox, rf"W14_Role{role}_Team_Profile\.md$")
        if p:
            m["bio"] = bi(read_text(p)); ok(f"Profile: {name}")
        else:
            missing(f"Profile: Role {role} {name}")
        v = find(inbox, rf"W14_Role{role}_Team_DID_v2\.(mp4|webm|mov)$")
        if v:
            m["video"] = copy_media(v, f"media/team/role{role}_did_v2{v.suffix.lower()}"); ok(f"D-ID v2: {name}")
            if v.suffix.lower() == ".mov":
                warn(f"{name}'s D-ID is .mov; some browsers cannot play it. Ask for MP4.")
        else:
            missing(f"D-ID v2 video: Role {role} {name}")


def build_video(inbox, content):
    v = find(inbox, r"W14_Role2_.*Animation\.(mp4|webm)$")
    if v:
        content["video"]["src"] = copy_media(v, "media/project_video" + v.suffix.lower())
        content["video"]["note"] = {"en": "Draft video (W14).", "zh": "影片初稿（W14）。"}
        ok(f"Project video: {v.name}")
    else:
        missing("Role 2 (Natalia) Animation.mp4")
    for lang in ("EN", "ZH"):
        s = find(inbox, rf"W14_Role2_.*_{lang}\.(vtt|srt)$")
        key = lang.lower() + "_vtt"
        if not s:
            missing(f"Natalia {lang} subtitles (.vtt)"); continue
        dst = SITE / f"media/project_video_{lang.lower()}.vtt"
        text = read_text(s)
        if s.suffix.lower() == ".srt":  # convert SRT → WebVTT
            text = "WEBVTT\n\n" + re.sub(r"(\d\d:\d\d:\d\d),(\d\d\d)", r"\1.\2", text)
            warn(f"{s.name} was SRT; converted to WebVTT.")
        elif not text.lstrip().startswith("WEBVTT"):
            warn(f"{s.name} does not start with WEBVTT; browsers may ignore it.")
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_text(text, encoding="utf-8")
        content["video"][key] = f"media/project_video_{lang.lower()}.vtt"
        ok(f"{lang} subtitles: {s.name}")


def build_ruby(inbox, config, content):
    p = find(inbox, r"W14_Role5_.*Handoff.*\.md$")
    if p:
        text = read_text(p)
        wl = find(inbox, r"W14_Role5_.*Work_Log.*\.md$")  # Ruby also posts the /exec URL in her work log
        url_text = text + "\n" + (read_text(wl) if wl else "")
        m = re.search(r"https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec", url_text)
        if m:
            config["AGENT_URL"] = m.group(0); ok("Agent URL found in Ruby's handoff")
        else:
            missing("Apps Script URL (https://script.google.com/macros/s/.../exec) in Ruby's handoff")
        # District answers Ruby approved: a ```json block placed under a heading that names the district.
        for head, body in split_sections(text):
            dm = re.search(r"([一-鿿]{2})區", head)
            jm = re.search(r"```json\s*(\{.*?\})\s*```", body, re.S)
            if dm and jm:
                try:
                    ans = json.loads(jm.group(1))
                    if ans.get("en") and ans.get("zh"):
                        content.setdefault("district_fallback", {})[dm.group(1)] = ans
                        ok(f"District answer from Ruby: {dm.group(1)}")
                except json.JSONDecodeError:
                    warn(f"District JSON under '{head}' is not valid; skipped.")
        if "首期自動執行待驗" in text or "first scheduled run is still pending" in text:
            content["schedule"] = {"en": "Schedule: planned every Sunday at 10:00 (Taiwan time). The first automatic run is pending verification.",
                                   "zh": "排程：規劃每週日 10:00（台灣時間），首期自動執行待驗。"}
            ok("Schedule text: Ruby's wording (first run pending)")
        if re.search(r"AIza[0-9A-Za-z_-]{20,}", text):
            warn("Ruby's handoff seems to contain an API key. Do NOT publish it; ask Ruby to remove it.")
    else:
        missing("Role 5 (Ruby) Cloud_Handoff.md")
    # Weekly reports: either a reports folder in the inbox, or Ruby's repo path data/reports.
    rep_dir = next((d for d in inbox.rglob("reports") if d.is_dir() and any(d.glob("*.json"))), None)
    if rep_dir is None and (REPO / "data" / "reports").is_dir():
        rep_dir = REPO / "data" / "reports"
    if not rep_dir:
        missing("Ruby's weekly report JSON files (a 'reports' folder)"); return
    files = sorted(f for f in rep_dir.glob("*.json") if f.name != "index.json")
    if not files:
        missing("Weekly report JSON files"); return
    out_dir = DATA / "reports"
    for old in out_dir.glob("*.json"):
        old.unlink()
    index = []
    for f in files:
        try:
            r = json.loads(read_text(f))
        except json.JSONDecodeError:
            warn(f"Report {f.name} is not valid JSON; skipped."); continue
        g = lambda *ks: next((r[k] for k in ks if k in r and r[k] not in (None, "")), None)
        period = g("period", "reporting_period", "report_period") or f.stem
        if isinstance(period, dict):
            period = f"{period.get('start', '')}–{period.get('end', '')}"
        src = str(g("run_source", "run_type", "trigger") or "scheduled").lower()
        src = "backfill" if "back" in src or "回溯" in src else "scheduled"
        events = g("events", "approved_events", "items") or []
        rep = {"placeholder": False, "period": period, "run_date": g("run_date", "generated_at", "run_at") or "—", "run_source": src,
               "q_burger_implication": g("q_burger_implication", "implication", "insight", "summary")
                   or (" / ".join(f"[{i.get('insight_id', '')}] {i.get('claim', '')} ({i.get('level', '')})" for i in r.get("insights", []) if isinstance(i, dict)) or {"en": "—", "zh": "—"}),
               "events": [{"event_id": e.get("event_id") or e.get("input_id") or e.get("id") or "", "brand": e.get("brand", ""),
                           "date": e.get("date") or e.get("published") or "", "summary": e.get("summary") or e.get("title") or e.get("original_quote") or "",
                           "url": e.get("url") or e.get("source_url") or ""} for e in events if isinstance(e, dict)]}
        (out_dir / f.name).write_text(json.dumps(rep, ensure_ascii=False, indent=1), encoding="utf-8")
        index.append({"file": f.name, "period": period, "run_source": src})
    (out_dir / "index.json").write_text(json.dumps({"reports": index}, ensure_ascii=False, indent=1), encoding="utf-8")
    ok(f"Weekly reports: {len(index)} ({sum(1 for i in index if i['run_source'] == 'backfill')} backfill)")


def build_bilingual(inbox, content):
    """Tina's bilingual site text (W14_Role6_Site_Bilingual.json): one language per mode.
    Overrides Angus's sections and the team intros. AI-translated parts get a visible label."""
    p = find(inbox, r"W14_Role6_Site_Bilingual\.json$")
    if not p:
        return
    data = json.loads(read_text(p))
    tag_en = '<p class="note">AI translation from Angus\'s Chinese text.</p>'
    for key, v in data.get("sections", {}).items():
        if v.get("draft"):  # Tina's AI first draft, not a member's text
            content[key] = {"en": '<p class="note">AI first draft (Tina with Claude) from team evidence; pending group review.</p>' + md_to_html(v["en"]),
                            "zh": '<p class="note">AI 初稿（Tina 用 Claude 依組內證據整理），待組員審閱。</p>' + md_to_html(v["zh"]), "html": True}
            ok(f"Bilingual section (AI draft): {key}"); continue
        content[key] = {"en": tag_en + md_to_html(v["en"]), "zh": md_to_html(v["zh"]), "html": True}
        ok(f"Bilingual section: {key}")
    f = data.get("sections", {}).get("findings")  # Angus's section 2 findings go under his Insights
    if f and isinstance(content.get("insights_html"), dict):
        content.pop("findings", None)
        for lang in ("en", "zh"):
            body = md_to_html(f[lang])
            content["insights_html"][lang] = content["insights_html"][lang] + ("<h4>Comparison findings</h4>" if lang == "en" else "<h4>比較發現</h4>") + body
    for name, v in data.get("profiles", {}).items():
        m = next((x for x in content.get("team", []) if x["name"] == name), None)
        if not m:
            warn(f"Bilingual profile: no team member named {name}"); continue
        zh_note = '<p class="note">中文為 AI 翻譯。</p>' if name in ("Angus", "Koko", "Natalia", "Ruby") else ""
        m["bio"] = {"en": md_to_html(v["en"]), "zh": zh_note + md_to_html(v["zh"]), "html": True}
        ok(f"Bilingual profile: {name}")
    ai = content.get("appendix_ai")
    line = ("Tina (Role 6) used Claude to translate Angus's Chinese summary, findings, frameworks and collaboration text into English, "
            "and English-only team intros (Koko, Natalia, Angus, Ruby) into Chinese. Translations are labelled on the page.")
    line_zh = ("Tina（角色 6）使用 Claude 將 Angus 的中文摘要、發現、框架與協作段落翻成英文，並將僅有英文的組員簡介翻成中文。"
               "網頁上已標示為 AI 翻譯。")
    if isinstance(ai, dict):  # drop any earlier version of this disclosure, then add the current one
        ai["en"] = re.sub(r"<p>Tina \(Role 6\) used Claude.*?</p>", "", ai.get("en", ""), flags=re.S)
        ai["zh"] = re.sub(r"<p>Tina（角色 6）使用 Claude.*?</p>", "", ai.get("zh", ""), flags=re.S)
    if isinstance(ai, dict) and line not in ai.get("en", ""):
        ai["en"] = ai.get("en", "") + f"<p>{line}</p>"
        ai["zh"] = ai.get("zh", "") + f"<p>{line_zh}</p>"
        ok("Appendix A: added AI-translation disclosure")


def build_frameworks(inbox, content, dens):
    """MC table (district overlap with Q Burger, from the density files) and RS table (capabilities,
    from Kenny's evidence IDs). Both are [Integration check] tables: counts and evidence only, no judgement."""
    names = {"qburger": ("Q Burger", "Q Burger"), "mwd": ("My Warm Day", "麥味登"),
             "laya": ("Laya Burger", "拉亞漢堡"), "macc": ("Good Morning MACC", "早安美芝城")}
    cov = {}
    for r in dens.get("stores", []):
        cov[(r["brand"], r["district"])] = (r["count"], r["coverage"])
    qb = {d for (b, d), (n, c) in cov.items() if b == "qburger" and n > 0}
    def mc_rows(lang):
        out = []
        for b in ("mwd", "laya", "macc"):
            have = {d for (bb, d), (n, c) in cov.items() if bb == b and n > 0}
            known = {d for (bb, d), (n, c) in cov.items() if bb == b and c != "missing"}
            both = sorted(qb & have)
            covs = {c for (bb, d), (n, c) in cov.items() if bb == b}
            note = {"en": "lower bound (partial / missing data)" if covs != {"complete"} else "complete lists",
                    "zh": "下限（資料部分收錄或缺漏）" if covs != {"complete"} else "清單完整"}[lang]
            dn = "、".join(x + "區" for x in both) if lang == "zh" else ", ".join(both)
            out.append([names[b][0 if lang == "en" else 1], f"{len(both)} / {len(qb)}", f"{len(known)} / 12", dn or "—", note])
        return out
    head = {"en": ["Rival", "Districts shared with Q Burger", "Districts with data", "Shared districts", "Data status"],
            "zh": ["對手", "與 Q Burger 重疊的行政區", "有資料的行政區", "重疊行政區", "資料狀態"]}
    def html_table(h, rows):
        return "<div class=\"table-wrap\"><table><tr>" + "".join(f"<th>{x}</th>" for x in h) + "</tr>" + "".join(
            "<tr>" + "".join(f"<td>{x}</td>" for x in r) + "</tr>" for r in rows) + "</table></div>"
    mc = {lang: html_table(head[lang], mc_rows(lang)) for lang in ("en", "zh")}

    # RS: which capabilities each brand has public evidence for (Kenny's evidence IDs)
    p = find(inbox, r"W14_Role3_.*Evidence.*\.csv$")
    rs = None
    if p:
        ev = read_csv(p)
        caps = [("App ordering", "App 點餐", r"\bapp\b|preorder|ordering app"),
                ("Member points / coupons", "會員集點／優惠", r"point|coupon|loyalty|reward"),
                ("LINE ordering / membership", "LINE 點餐／會員", r"\bline\b"),
                ("Franchise supply / central kitchen", "加盟供應／中央廚房", r"central kitchen|logistics|franchise supply"),
                ("Menu / positioning", "菜單／品牌定位", r"burger category|menu category|positioning")]
        bmap = {"Q Burger": "qburger", "My Warm Day": "mwd", "Laya Burger": "laya", "Good Morning MACC": "macc"}
        def rs_rows(lang):
            out = []
            for bname, bid in bmap.items():
                rows = [e for e in ev if e.get("brand") == bname and (e.get("status") or "").lower().startswith("confirmed")]
                cells = []
                for cen, czh, rx in caps:
                    ids = [e["evidence_id"] for e in rows if re.search(rx, (e.get("trait", "") + " " + e.get("evidence_note", "")), re.I)]
                    cells.append("✓ " + ", ".join(ids) if ids else ("no evidence found" if lang == "en" else "未見證據"))
                out.append([names[bid][0 if lang == "en" else 1]] + cells)
            return out
        rhead = {"en": ["Brand"] + [c[0] for c in caps], "zh": ["品牌"] + [c[1] for c in caps]}
        rs = {lang: html_table(rhead[lang], rs_rows(lang)) for lang in ("en", "zh")}
        ok("RS table from Kenny's evidence")
    intro = {"en": "<p class=\"note\">[Integration check] Built by Tina from the members' density files and Kenny's evidence table. "
                   "Counts and evidence only; the analysis is Angus's. My Warm Day and Good Morning MACC are lower bounds.</p>",
             "zh": "<p class=\"note\">[Integration check] 由 Tina 依組員的密度檔與 Kenny 證據表整理，只列數字與證據，分析由 Angus 撰寫。"
                   "麥味登與早安美芝城為下限值。</p>"}
    t_mc = {"en": "<h4>MC: market commonality (district overlap)</h4>", "zh": "<h4>MC：市場共同性（行政區重疊）</h4>"}
    t_rs = {"en": "<h4>RS: resource similarity (public evidence of capabilities)</h4>", "zh": "<h4>RS：資源相似性（公開證據中的能力）</h4>"}
    content["framework_tables"] = {lang: intro[lang] + t_mc[lang] + mc[lang] + ((t_rs[lang] + rs[lang]) if rs else "")
                                   for lang in ("en", "zh")}
    content["framework_tables"]["html"] = True
    dens.pop("rs", None)
    ok("MC table from density files")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--inbox", required=True, help="folder with the files downloaded from Drive")
    ap.add_argument("--no-geocode", action="store_true", help="skip address lookup for stores without coordinates")
    args = ap.parse_args()
    inbox = Path(args.inbox).resolve()
    if not inbox.is_dir():
        sys.exit(f"Inbox folder not found: {inbox}")
    content = json.loads((DATA / "content.json").read_text(encoding="utf-8"))
    dens = json.loads((DATA / "density.json").read_text(encoding="utf-8"))
    cfg_path = DATA / "config.json"
    config = json.loads(cfg_path.read_text(encoding="utf-8")) if cfg_path.exists() else {"AGENT_URL": ""}

    build_density(inbox, dens)
    build_store_lists(inbox, dens, do_geocode=not args.no_geocode)
    build_angus(inbox, content, dens)
    build_kenny(inbox, content)
    build_team(inbox, content)
    build_video(inbox, content)
    build_ruby(inbox, config, content)
    build_bilingual(inbox, content)
    build_frameworks(inbox, content, dens)
    content["placeholder"] = bool(report["missing"])

    (DATA / "content.json").write_text(json.dumps(content, ensure_ascii=False, indent=1), encoding="utf-8")
    (DATA / "density.json").write_text(json.dumps(dens, ensure_ascii=False, indent=1), encoding="utf-8")
    cfg_path.write_text(json.dumps(config, ensure_ascii=False, indent=1), encoding="utf-8")

    print("\n=== Done ===")
    for k, title in (("ok", "Converted"), ("warn", "Check by hand"), ("missing", "Still missing (placeholder kept)")):
        print(f"\n{title} ({len(report[k])}):")
        for x in report[k]:
            print("  -", x)


if __name__ == "__main__":
    main()
