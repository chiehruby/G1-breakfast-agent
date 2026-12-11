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
  [/means|意涵/i, "💡"], [/channel|通路|control|控制/i, "🔗"], [/app|LINE/i, "📱"], [/overlap|重疊/i, "🗺️"], [/density|密度/i, "📊"], [/digital|數位/i, "📱"],
];
const iconFor = (s) => (ICONS.find(([re]) => re.test(s)) || [0, "•"])[1];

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
    const card = document.createElement("button");
    card.type = "button";
    card.className = "fw-card";
    card.innerHTML = `<span class="fw-ic" aria-hidden="true">${iconFor(title)}</span><b>${head}</b>` +
      (tail ? `<span class="fw-arrow">→ ${tail}</span>` : "") + `<div class="fw-body">${body}</div><span class="fw-toggle"></span>`;
    const zh = document.documentElement.lang.startsWith("zh");
    const lab = () => { const o = card.classList.contains("open"); card.querySelector(".fw-toggle").textContent = o ? (zh ? "− 收合" : "− Collapse") : (zh ? "＋ 展開" : "+ Expand"); card.setAttribute("aria-expanded", o); };
    lab();
    card.addEventListener("click", () => { card.classList.toggle("open"); lab(); });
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

// Value Net: Q Burger in the middle, customers above, suppliers below, competitors left, complementors right.
function valueNet(box) {
  if (!box || box.querySelector("svg.vn")) return;
  const lis = [...box.querySelectorAll(":scope > ul > li")];
  if (lis.length < 4) return;
  const find = (re) => lis.find((li) => re.test(li.firstElementChild?.textContent || ""));
  const isTbd = (li) => li && /^\s*[:：]?\s*TBD/.test(li.textContent.replace(li.firstElementChild.textContent, ""));
  const zh = state.lang === "zh";
  const node = (re, label, short) => { const li = find(re); return { label, short: isTbd(li) ? vz("tbd") : short, tbd: isTbd(li) }; };
  const n = {
    top: node(/customer|顧客/i, zh ? "顧客" : "Customers", zh ? "臺北早餐客群・62 家門市＋自有 App" : "Taipei breakfast customers · 62 stores + own app"),
    left: node(/competitor|競爭者/i, zh ? "競爭者" : "Competitors", zh ? "拉亞 11/12・美芝城 ≥9/12・麥味登 ≥5/12 區重疊" : "Laya 11/12 · MACC ≥9/12 · My Warm Day ≥5/12 districts"),
    right: node(/complement|互補者/i, zh ? "互補者" : "Complementors", zh ? "Uber Eats・foodpanda・聯名（Zespri、胡同燒肉）" : "Uber Eats · foodpanda · co-brands (Zespri, Hutong)"),
    bottom: node(/supplier|供應商/i, zh ? "供應商" : "Suppliers", zh ? "食材、包材、耗材（只有類別）" : "Ingredients, packaging, consumables (categories only)"),
  };
  const W = 640, H = 330, cx = W / 2, cy = H / 2;
  const pos = { top: [cx, 48], bottom: [cx, H - 48], left: [118, cy], right: [W - 118, cy] };
  const box2 = (k) => {
    const [x, y] = pos[k], v = n[k], bw = 210, bh = 64;
    return `<g class="vn-node ${v.tbd ? "tbd" : ""}"><rect x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="10"></rect>` +
      `<text x="${x}" y="${y - 10}" text-anchor="middle" class="vn-title">${iconFor(v.label)} ${esc(v.label)}</text>` +
      `<foreignObject x="${x - bw / 2 + 8}" y="${y - 2}" width="${bw - 16}" height="${bh / 2}"><div xmlns="http://www.w3.org/1999/xhtml" class="vn-short">${esc(v.short)}</div></foreignObject></g>`;
  };
  const line = (k) => { const [x, y] = pos[k]; return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="vn-line ${n[k].tbd ? "tbd" : ""}"></line>`; };
  const svg = `<svg viewBox="0 0 ${W} ${H}" class="vn" role="img" aria-label="Value Net">` +
    ["top", "bottom", "left", "right"].map(line).join("") +
    `<g class="vn-focal"><rect x="${cx - 70}" y="${cy - 26}" width="140" height="52" rx="26"></rect><text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle">Q Burger</text></g>` +
    ["top", "bottom", "left", "right"].map(box2).join("") + "</svg>";
  const wrap = document.createElement("div");
  wrap.innerHTML = svg;
  box.insertBefore(wrap.firstChild, box.querySelector(":scope > ul"));
  cardify(box, "fw-cards-4");
}

// Long text that is not the main point: fold it away behind a summary line.
function fold(el, label) {
  if (!el || el.dataset.vz || !el.textContent.trim()) return;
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
  charts.innerHTML = chartQbLaya() + chartOverlap();
  box.insertBefore(charts, box.querySelector(".fw-cards"));
  if (rest) { box.appendChild(rest); fold(rest, vz("findings")); }
}

function applyVisuals() {
  if (!state.content) return;
  cardify(document.getElementById("partsText"), "fw-cards-5");
  cardify(document.getElementById("platformText"), "fw-cards-3");
  valueNet(document.getElementById("valuenetText"));
  insightsVisual();
  const fw = document.getElementById("fwTables");
  if (fw && !fw.querySelector(".vz-fig") && fw.innerHTML.trim()) {
    const h = fw.querySelector("h4");
    if (h) h.insertAdjacentHTML("afterend", chartOverlap());
    fw.querySelectorAll("td").forEach((td) => {
      const s = td.textContent.trim();
      if (s.startsWith("✓")) td.innerHTML = `<span class="chip ok">${esc(s)}</span>`;
      else if (/^(no evidence found|未見證據)$/.test(s)) td.innerHTML = `<span class="chip no">${esc(s)}</span>`;
    });
  }
  fold(document.getElementById("mcText"), vz("notes"));
}
