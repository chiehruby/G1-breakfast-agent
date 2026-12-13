"""Load the W15 store lists for My Warm Day and Good Morning MACC into the website data.

Usage (from the repo root):
    py -X utf8 build/apply_w15_stores.py --lists "../W15/koko1"

Updates site/data/density.json (counts, coverage, map points) and the generated tables in
site/data/w15_content.json. Q Burger, Laya Burger and the population figures are not touched.
Stores without a map match are counted but not drawn.
"""
import argparse
import json
import re
from pathlib import Path

import build_w14_site as b

ZH = {k: v[1] for k, v in b.BRANDS.items()}
EN = {k: v[0] for k, v in b.BRANDS.items()}
COMPLETE = {"qburger", "laya", "mwd"}
# On the official My Warm Day list (Taipei page 1, rechecked 2026-12-13) but missing from the hand-in file.
EXTRA = {"mwd": [{"district": "中正區", "store_name": "東門杭倫*", "address": "台北市中正區杭州南路一段14-9號", "confirmed": "yes"}]}
EN_D = {"北投": "Beitou", "士林": "Shilin", "內湖": "Neihu", "大同": "Datong", "中山": "Zhongshan", "松山": "Songshan",
        "南港": "Nangang", "萬華": "Wanhua", "中正": "Zhongzheng", "大安": "Da'an", "信義": "Xinyi", "文山": "Wenshan"}


def norm(a):
    return re.sub(r"\s", "", a).replace("臺", "台")


def table(head, rows):
    cell = lambda tag, xs: "<tr>" + "".join(f"<{tag}>{x}</{tag}>" for x in xs) + "</tr>"
    return '<div class="table-wrap"><table>' + cell("th", head) + "".join(cell("td", r) for r in rows) + "</table></div>"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lists", required=True, type=Path)
    args = ap.parse_args()
    dens_p, w15_p = b.DATA / "density.json", b.DATA / "w15_content.json"
    dens = json.loads(dens_p.read_text(encoding="utf-8"))
    w15 = json.loads(w15_p.read_text(encoding="utf-8"))
    cache = json.loads(b.GEOCODE_CACHE.read_text(encoding="utf-8"))
    old = {(p["brand"], norm(p["address"])): p for p in dens["store_points"]}

    for bid, tag in (("mwd", "MWD"), ("macc", "MACC")):
        rows = [r for r in b.read_csv(args.lists / f"W15_Role1_Stores_{tag}.csv") if r["confirmed"].lower() == "yes"]
        rows += [x for x in EXTRA.get(bid, []) if norm(x["address"]) not in {norm(r["address"]) for r in rows}]
        count = {d: 0 for d in b.DISTRICTS}
        points, failed = [], []
        for r in rows:
            d = b.district(r["district"])
            count[d] += 1
            name = r["store_name"].rstrip("*").strip()
            hit = b.geocode(re.sub(r"(\d)段", lambda m: "零一二三四五六七八九"[int(m[1])] + "段", r["address"]), cache) if "號" in r["address"] else None
            if not hit:
                o = old.get((bid, norm(r["address"])))
                hit = (o["lat"], o["lng"], o["coord_source"].replace("nominatim_", "")) if o else None
            if hit:
                points.append({"brand": bid, "name": name, "address": r["address"], "district": d,
                               "lat": hit[0], "lng": hit[1], "coord_source": "nominatim_" + hit[2]})
            else:
                failed.append(f"{name} ({r['address']})")
        dens["stores"] = [s for s in dens["stores"] if s["brand"] != bid] + [
            {"brand": bid, "district": d, "count": n, "coverage": "complete" if bid in COMPLETE else "partial"}
            for d, n in count.items()]
        dens["store_points"] = [p for p in dens["store_points"] if p["brand"] != bid] + points
        print(f"{tag}: {len(rows)} stores, {len(points)} on map; not drawn: {failed}")
    b.GEOCODE_CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")

    cnt = {k: {s["district"]: s["count"] for s in dens["stores"] if s["brand"] == k} for k in b.BRANDS}
    pop = dens["population"]
    mc, findings = {}, {}
    src = {"qburger": ("Official store list, all 12 districts", "官方門市清單，12 區完整"),
           "mwd": ("Official store list, all 12 districts, plus 7 stores listed only in the food-ingredient registry", "官方門市清單，12 區完整，另加 7 家只列在食材登錄平台的門市"),
           "laya": ("Official store list, all 12 districts", "官方門市清單，12 區完整"),
           "macc": ("Official store locator checked on Google Maps", "官網門市據點，並以 Google 地圖核對")}
    lim = {"qburger": ("Checked by hand; no independent audit.", "人工查核，未經獨立稽核。"),
           "mwd": ("Checked on 12 December 2026. The 7 registry-only stores are not on the official list.", "2026 年 12 月 12 日查核。7 家只列在登錄平台的門市不在官方清單上。"),
           "laya": ("No listings found in Wanhua after a manual check.", "人工查核後，萬華區未查到門市。"),
           "macc": ("Lower bound. No listings found in Beitou and Nangang, which does not prove there are none.", "下限。北投與南港未查到門市，不代表確定沒有。")}
    for i, lang in enumerate(("en", "zh")):
        N = (EN, ZH)[i]
        dn = (lambda d: EN_D[d]) if lang == "en" else (lambda d: d + "區")
        sep = (", ", "、")[i]
        shared = {k: [d for d in b.DISTRICTS if cnt[k][d] and cnt["qburger"][d]] for k in ("mwd", "laya", "macc")}
        head = (["Rival", "Districts shared with Q Burger", "Shared districts", "Data status"], ["對手", "與 Q Burger 重疊的行政區", "重疊行政區", "資料狀態"])[i]
        mc[lang] = table(head, [[N[k], ("≥" if k == "macc" else "") + f"{len(v)} / 12", sep.join(map(dn, v)),
                                 (("Lower bound", "下限") if k == "macc" else ("Complete list", "清單完整"))[i]] for k, v in shared.items()])
        rows = []
        for k in sorted(b.BRANDS, key=lambda x: -sum(cnt[x].values())):
            top = sorted(b.DISTRICTS, key=lambda d: -cnt[k][d] / pop[d])[:3]
            total = sum(cnt[k].values())
            rows.append([f"<b>{N[k]}</b>", src[k][i], ("≥" if k == "macc" else "") + str(total),
                         sep.join(f"{dn(d)} {cnt[k][d]} ({cnt[k][d] / pop[d] * 1e4:.2f})" for d in top), lim[k][i]])
        head = (["Brand", "Source and coverage", "Confirmed stores", "Highest density: stores (per 10,000 residents)", "Limits"],
                ["品牌", "來源與覆蓋", "已確認門市", "密度最高的行政區：家數（每萬人）", "限制"])[i]
        findings[lang] = table(head, rows)
    w15["mc_table"], w15["findings_table"] = mc, findings
    dens_p.write_text(json.dumps(dens, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    w15_p.write_text(json.dumps(w15, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
