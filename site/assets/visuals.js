// Visual layouts for the framework and insight sections.
// The text still comes from content.json; this file only re-arranges it into cards, a Value Net diagram and charts.
"use strict";

const VZ = {
  en: { full: "Full text", qbVsLaya: "Stores by district: Q Burger vs Laya Burger", qbVsLayaNote: "Both store lists are complete, so these two brands can be compared directly.",
        overlap: "Districts where each rival has stores alongside Q Burger (of 12)", overlapNote: "≥ = lower bound: the My Warm Day and Good Morning MACC lists are incomplete.",
        focal: "Q Burger", stores: "stores", notes: "Framework notes (full text)", findings: "Comparison findings (full text)", tbd: "TBD" },
  zh: { full: "完整文字", qbVsLaya: "各區門市數：Q Burger vs 拉亞漢堡", qbVsLayaNote: "兩家的門市清單都完整，可以直接比較。",
        overlap: "各對手與 Q Burger 同時有門市的行政區數（共 12 區）", overlapNote: "≥ 代表下限：麥味登與早安美芝城的清單不完整。",
        focal: "Q Burger", stores: "家", notes: "框架說明（完整文字）", findings: "比較發現（完整文字）", tbd: "TBD" },
};
const vz = (k) => VZ[state.lang][k];
const BRANDS = [["qburger", "Q Burger", "Q Burger"], ["laya", "Laya Burger", "拉亞漢堡"], ["macc", "Good Morning MACC", "早安美芝城"], ["mwd", "My Warm Day", "麥味登"]];
const bName = (id) => { const b = BRANDS.find((x) => x[0] === id); return state.lang === "en" ? b[1] : b[2]; };

const ICONS = [
  [/players|參與者/i, "👥"], [/added value|附加價值/i, "➕"], [/rules|規則/i, "📏"], [/tactics|戰術/i, "🎯"], [/scope|範疇/i, "🔭"],
  [/customer|顧客/i, "🛒"], [/competitor|競爭者/i, "⚔️"], [/supplier|供應商/i, "🚚"], [/complement|互補者/i, "🤝"],
  [/means|意涵/i, "💡"], [/channel|通路|control|控制/i, "🔗"], [/app|LINE/i, "📱"], [/overlap|重疊/i, "🗺️"], [/density|密度|strong in|區強/i, "📊"], [/digital|數位/i, "📱"],
];
const iconFor = (s) => (ICONS.find(([re]) => re.test(s)) || [0, "•"])[1];

// ---------- sources: evidence IDs move out of the text into a list under each card ----------
const openCards = new Set();
const ID_RE = "<code>(?:QB\\d\\d|MWD\\d\\d|MACC\\d\\d|LAYA\\d\\d|P\\d\\d|W15-VN\\d\\d|STORES)</code>";
let evidence = null;
function evidenceMap() {
  if (evidence) return evidence;
  evidence = {};
  const doc = new DOMParser().parseFromString(state.content?.evidence_html || "", "text/html");
  doc.querySelectorAll("tr").forEach((tr) => {
    const c = [...tr.querySelectorAll("td")]; if (c.length < 10) return;
    const x = (i) => c[i].textContent.trim();
    evidence[x(0)] = { title: x(7), note: { en: x(5), zh: x(6) }, url: c[9].querySelector("a")?.getAttribute("href") || "" };
  });
  return Object.assign(evidence, state.content?.extra_sources || {});
}
function pullSources(html) {
  const ids = [];
  const add = (s) => {
    const r = s.match(/([A-Z]+)(\d\d)<\/code>\s*[–-]\s*<code>\1(\d\d)/);
    if (r) for (let i = +r[2]; i <= +r[3]; i++) ids.push(r[1] + String(i).padStart(2, "0"));
    (s.match(/<code>(.*?)<\/code>/g) || []).forEach((m) => ids.push(m.slice(6, -7)));
    return "";
  };
  let h = html.replace(new RegExp(`\\s*[(（]\\s*${ID_RE}(?:\\s*[,、–-]\\s*${ID_RE})*\\s*[)）]`, "g"), add);
  h = h.replace(/<code>(.*?)<\/code>/g, "$1");
  return { html: h, ids: [...new Set(ids)] };
}
function sourceBox(ids) {
  if (!ids.length) return "";
  const ev = evidenceMap(), zh = state.lang === "zh";
  const li = (id) => {
    const e = ev[id]; if (!e) return `<li><code>${esc(id)}</code></li>`;
    const gap = /^P\d/.test(id), local = (e.url || "").startsWith("#");
    const head = gap ? `<b>${zh ? "資料缺口" : "Data gap"}</b>` : e.url ? `<a href="${esc(e.url)}"${local ? "" : ' target="_blank" rel="noopener"'}>${esc(loc(e.title))}</a>` : esc(loc(e.title));
    return `<li>${head}${id === "STORES" ? "" : ` <code>${esc(id)}</code>`}<br>${esc(loc(e.note))}</li>`;
  };
  return `<details class="srcs"><summary>${zh ? "來源" : "Sources"} (${ids.length})</summary><ul>${ids.map(li).join("")}</ul></details>`;
}

// Appendix: the raw tables, reduced to the columns a reader needs, in the current language.
function evidenceTable() {
  const ev = evidenceMap(), zh = state.lang === "zh", H = zh ? ["編號", "來源", "支持什麼"] : ["ID", "Source", "What it supports"];
  const rows = Object.entries(ev).filter(([id]) => !/^(P\d|STORES)/.test(id));
  return `<div class="table-wrap"><table><tr>${H.map((x) => `<th>${x}</th>`).join("")}</tr>${rows.map(([id, e]) => `<tr><td>${esc(id)}</td><td><a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(loc(e.title))}</a></td><td>${esc(loc(e.note))}</td></tr>`).join("")}</table></div>`;
}

// <ul><li><b>Title</b>: body</li></ul>  →  a grid of cards. Clicking a card shows its full text.
function cardify(box, cls = "") {
  if (!box || box.querySelector(".fw-cards")) return;
  const list = box.querySelector(":scope > ul");
  if (!list) return;
  const items = [...list.children].filter((li) => li.firstElementChild && li.firstElementChild.tagName === "B");
  if (items.length < 2) return;
  const grid = document.createElement("div");
  grid.className = "fw-cards " + cls;
  for (const li of items) {
    const title = li.firstElementChild.innerHTML;
    const body = li.innerHTML.replace(li.firstElementChild.outerHTML, "").replace(/^\s*[:：]\s*/, "");
    const [head, tail] = title.split(/\s*→\s*/);
    const { html, ids } = pullSources(body);
    const card = document.createElement("div");
    card.className = "fw-card";
    card.innerHTML = `<span class="fw-ic" aria-hidden="true">${iconFor(title)}</span><b>${head}</b>` +
      (tail ? `<span class="fw-arrow">→ ${tail}</span>` : "") + `<div class="fw-body">${html}</div><button type="button" class="fw-toggle"></button>${sourceBox(ids)}`;
    const zh = state.lang === "zh", key = box.id + "#" + grid.children.length, btn = card.querySelector(".fw-toggle");
    const lab = () => { const o = openCards.has(key); card.classList.toggle("open", o); btn.textContent = o ? (zh ? "− 收合" : "− Collapse") : (zh ? "＋ 展開" : "+ Expand"); btn.setAttribute("aria-expanded", o); };
    lab();
    btn.addEventListener("click", () => { openCards.has(key) ? openCards.delete(key) : openCards.add(key); lab(); });
    grid.appendChild(card);
  }
  list.replaceWith(grid);
}

// Simple horizontal bar chart in SVG. rows: [{label, values:[{v, color, lower}]}]
function hbars(rows, max, legend) {
  const rowH = rows[0].values.length > 1 ? 30 : 26, barH = 10, w = 560,
    labW = Math.min(220, Math.max(120, Math.max(...rows.map((r) => String(r.label).length)) * 8 + 16)), h = rows.length * rowH + 8;
  let svg = `<svg viewBox="0 0 ${w} ${h}" class="vz-chart" role="img">`;
  rows.forEach((r, i) => {
    const y0 = i * rowH + 4;
    svg += `<text x="${labW - 8}" y="${y0 + rowH / 2}" text-anchor="end" dominant-baseline="middle" class="vz-lab">${esc(r.label)}</text>`;
    r.values.forEach((val, j) => {
      const y = y0 + (rowH - r.values.length * (barH + 2)) / 2 + j * (barH + 2);
      const bw = Math.max(2, (val.v / max) * (w - labW - 90));
      svg += `<g><title>${esc(r.label)} · ${esc(val.name)}: ${val.lower ? "≥" : ""}${val.v}</title>` +
        `<rect x="${labW}" y="${y}" width="${bw}" height="${barH}" rx="2" fill="${val.color}" ${val.lower ? 'fill-opacity=".55"' : ""}></rect>` +
        `<text x="${labW + bw + 6}" y="${y + barH / 2}" dominant-baseline="middle" class="vz-val">${val.lower ? "≥" : ""}${val.v}${val.suffix || ""}</text></g>`;
    });
  });
  svg += "</svg>";
  const leg = legend ? `<div class="vz-legend">${legend.map(([c, n]) => `<span><i style="background:${c}"></i>${esc(n)}</span>`).join("")}</div>` : "";
  return leg + svg;
}

function storeCounts() {
  const d = state.density || {}, out = {};
  for (const r of d.stores || []) (out[r.brand] ||= {})[r.district] = r;
  return out;
}

function chartQbLaya() {
  const s = storeCounts();
  if (!s.qburger || !s.laya) return "";
  const dists = Object.keys(s.qburger).sort((a, b) => (s.qburger[b].count + (s.laya[b]?.count || 0)) - (s.qburger[a].count + (s.laya[a]?.count || 0)));
  const max = Math.max(...dists.map((d) => Math.max(s.qburger[d].count, s.laya[d]?.count || 0)));
  const rows = dists.map((d) => ({ label: dName(d), values: [
    { v: s.qburger[d].count, color: brandColor("qburger"), name: "Q Burger" },
    { v: s.laya[d]?.count || 0, color: brandColor("laya"), name: bName("laya") }] }));
  return `<figure class="vz-fig"><figcaption>${vz("qbVsLaya")}</figcaption>${hbars(rows, max, [[brandColor("qburger"), "Q Burger"], [brandColor("laya"), bName("laya")]])}<p class="note">${vz("qbVsLayaNote")}</p></figure>`;
}

function chartOverlap() {
  const s = storeCounts();
  if (!s.qburger) return "";
  const qb = Object.keys(s.qburger).filter((d) => s.qburger[d].count > 0);
  const rows = ["laya", "macc", "mwd"].filter((b) => s[b]).map((b) => {
    const shared = qb.filter((d) => (s[b][d]?.count || 0) > 0).length;
    const lower = Object.values(s[b]).some((r) => r.coverage !== "complete");
    return { label: bName(b), values: [{ v: shared, color: brandColor(b), lower, suffix: " / 12", name: bName(b) }] };
  });
  return `<figure class="vz-fig"><figcaption>${vz("overlap")}</figcaption>${hbars(rows, 12)}<p class="note">${vz("overlapNote")}</p></figure>`;
}

// Value Net (Co-opetition, p. 17): customers above, suppliers below, competitors left, complementors right.
function valueNet(box) {
  const p = state.content?.valuenet_players;
  if (!box || !p) return;
  const zh = state.lang === "zh", ev = evidenceMap();
  const roles = [["customers", "Customers", "顧客"], ["competitors", "Competitors", "競爭者"], ["complementors", "Complementors", "互補者"], ["suppliers", "Suppliers", "供應商"]];
  const player = (x) => `<li><b>${esc(loc(x.name))}</b>${x.tag ? ` <span class="vn-tag">${esc(loc(x.tag))}</span>` : ""}<p>${esc(loc(x.why))}</p><span class="vn-ids">${x.ids.map((i) => `<a href="${esc(ev[i]?.url || "#appendix")}" target="_blank" rel="noopener" title="${esc(loc(ev[i]?.title))}">${esc(i)}</a>`).join(" ")}</span></li>`;
  const cell = ([k, en, tw]) => `<div class="vn-role vn-${k}"><h4>${iconFor(en)} ${zh ? tw : en}</h4><ul>${p[k].map(player).join("")}</ul></div>`;
  const ids = [...new Set(Object.values(p).flat().flatMap((x) => x.ids))];
  box.innerHTML = `<div class="vn-grid"><div class="vn-center">Q Burger</div>${roles.map(cell).join("")}</div><p class="note">${esc(loc(state.content.valuenet_limit))}</p>${sourceBox(ids)}`;
}

// Conclusion: three expandable questions once conclusion_panels is filled; until then the current text with a Sources list.
function conclusionView(box) {
  if (!box) return;
  const panels = state.content.conclusion_panels;
  if (!panels) { const { html, ids } = pullSources(box.innerHTML); if (ids.length) box.innerHTML = html + sourceBox(ids); return; }
  box.classList.remove("panel");
  box.innerHTML = panels.map((x, i) => { const { html, ids } = pullSources(loc(x.a)); return `<details class="qa"${i ? "" : " open"}><summary>${esc(loc(x.q))}</summary>${html}${sourceBox(ids)}</details>`; }).join("");
}

// Learning journey as a short timeline.
function timeline(box) {
  const rows = state.content.timeline; if (!box || !rows) return;
  const zh = state.lang === "zh";
  box.innerHTML = `<ol class="tl">${rows.map((r) => `<li><span class="tl-when">${esc(r.when)}</span><div><b>${esc(loc(r.title))}</b><p>${esc(loc(r.did))}</p><p><span class="tag-i">${zh ? "學到" : "Learned"}</span>${esc(loc(r.learned))}</p></div></li>`).join("")}</ol>`;
}

// Short definition under a heading, taken from the glossary.
function addDef(h, re) {
  if (!h) return;
  const g = (state.content.glossary || []).find((x) => re.test(loc(x.term))); if (!g) return;
  h.insertAdjacentHTML("afterend", `<details class="def"><summary>${state.lang === "zh" ? "這是什麼？" : "What does this mean?"}</summary><p>${esc(loc(g.def)).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</p></details>`);
}

// Long text that is not the main point: fold it away behind a summary line.
function fold(el, label) {
  if (!el || !el.textContent.trim()) return;
  if (el.dataset.vz) { el.parentElement.querySelector("summary").textContent = label; return; }
  const d = document.createElement("details");
  d.className = "vz-fold";
  d.innerHTML = `<summary>${label}</summary>`;
  el.parentNode.insertBefore(d, el);
  d.appendChild(el);
  el.dataset.vz = "1";
}

function insightsVisual() {
  const box = document.getElementById("insightList");
  if (!box || box.querySelector(".vz-grid")) return;
  const h4 = [...box.querySelectorAll(":scope > h4")].find((h) => /比較發現|Comparison findings/.test(h.textContent));
  let rest = null;
  if (h4) {  // move the long section-2 findings into a fold
    rest = document.createElement("div");
    while (h4.nextSibling) rest.appendChild(h4.nextSibling);
    h4.remove();
  }
  cardify(box, "fw-cards-3");
  const charts = document.createElement("div");
  charts.className = "vz-grid";
  charts.innerHTML = chartQbLaya();
  box.querySelector(".fw-cards").after(charts);
  if (rest) { rest.innerHTML = pullSources(rest.innerHTML).html.replace(/outlets_per_10000/g, state.lang === "zh" ? "每萬人門市數" : "stores per 10,000 residents"); box.appendChild(rest); fold(rest, vz("findings")); }
}

function applyVisuals() {
  if (!state.content) return;
  cardify(document.getElementById("partsText"), "fw-cards-5");
  cardify(document.getElementById("platformText"), "fw-cards-3");
  valueNet(document.getElementById("valuenetText"));
  insightsVisual();
  conclusionView(document.getElementById("conclusionText"));
  timeline(document.getElementById("apLearn"));
  const fw = document.getElementById("fwTables");
  if (fw && !fw.querySelector(".vz-fig") && fw.innerHTML.trim()) {
    const h = fw.querySelector("h4");
    if (h) h.insertAdjacentHTML("afterend", chartOverlap());
    const used = [];
    fw.querySelectorAll("td").forEach((td) => {
      const s = td.textContent.trim();
      if (s.startsWith("✓")) { used.push(...(s.match(/[A-Z]+\d\d/g) || [])); td.innerHTML = `<span class="chip ok">✓</span>`; }
      if (/^(no evidence found|未見證據)$/.test(s)) td.innerHTML = `<span class="chip no">${esc(s)}</span>`;
    });
    fw.insertAdjacentHTML("beforeend", sourceBox([...new Set(used)]));
    const hs = [...fw.querySelectorAll("h4")];
    addDef(hs.find((x) => /^MC/.test(x.textContent)), /^MC/); addDef(hs.find((x) => /^RS/.test(x.textContent)), /^RS/);
  }
  for (const [id, re] of [["partsText", /^PARTS/], ["platformText", /^Platform strategy/]]) {
    let h = document.getElementById(id)?.previousElementSibling;
    if (h?.classList.contains("def")) { const old = h; h = h.previousElementSibling; old.remove(); }
    addDef(h, re);
  }
  fold(document.getElementById("mcText"), vz("notes"));
}
