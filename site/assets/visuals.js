// Visual layouts for the framework and insight sections.
// The text still comes from content.json; this file only re-arranges it into cards, a Value Net diagram and charts.
"use strict";

const VZ = {
  en: { full: "Full text", qbVsLaya: "Stores by district: the three brands with complete lists", qbVsLayaNote: "Good Morning MACC is left out because its list is incomplete.",
        overlap: "Districts where each rival has stores alongside Q Burger (of 12)", overlapNote: "≥ = lower bound: the Good Morning MACC list is incomplete.",
        focal: "Q Burger", stores: "stores", notes: "Framework notes (full text)", findings: "Comparison findings (full text)", tbd: "TBD" },
  zh: { full: "完整文字", qbVsLaya: "各區門市數：三個清單完整的品牌", qbVsLayaNote: "早安美芝城的清單不完整，所以沒有列入。",
        overlap: "各對手與 Q Burger 同時有門市的行政區數（共 12 區）", overlapNote: "≥ 代表下限：早安美芝城的清單不完整。",
        focal: "Q Burger", stores: "家", notes: "框架說明（完整文字）", findings: "比較發現（完整文字）", tbd: "TBD" },
};
const vz = (k) => VZ[state.lang][k];
const BRANDS = [["qburger", "Q Burger", "Q Burger"], ["laya", "Laya Burger", "拉亞漢堡"], ["macc", "Good Morning MACC", "早安美芝城"], ["mwd", "My Warm Day", "麥味登"]];
const bName = (id) => { const b = BRANDS.find((x) => x[0] === id); return state.lang === "en" ? b[1] : b[2]; };

const ICONS = [
  [/players|參與者/i, "👥"], [/added value|附加價值/i, "➕"], [/rules|規則/i, "📏"], [/tactics|戰術/i, "🎯"], [/scope|範疇/i, "🔭"],
  [/customer|顧客/i, "🛒"], [/competitor|競爭者/i, "⚔️"], [/supplier|供應商/i, "🚚"], [/complement|互補者/i, "🤝"],
  [/means|意涵/i, "💡"], [/channel|通路|control|控制/i, "🔗"], [/app|LINE/i, "📱"], [/overlap|重疊|leads \d|領先/i, "🗺️"], [/holds|守住/i, "🛡️"], [/density|密度|strong in|區強/i, "📊"], [/digital|數位/i, "📱"],
];
const iconFor = (s) => (ICONS.find(([re]) => re.test(s)) || [0, "•"])[1];

// ---------- sources: evidence IDs move out of the text into a list under each card ----------
const openCards = new Set();
const ID_RE = "<code>(?:QB\\d\\d|MWD\\d\\d|MACC\\d\\d|LAYA\\d\\d|P\\d\\d|W15-[A-Z]+\\d\\d|STORES)</code>";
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
  const rowH = rows[0].values.length > 1 ? rows[0].values.length * 12 + 8 : 26, barH = 10, w = 560,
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
  const s = storeCounts(), ids = ["qburger", "mwd", "laya"];
  if (ids.some((b) => !s[b])) return "";
  const n = (b, d) => s[b][d]?.count || 0;
  const dists = Object.keys(s.qburger).sort((a, b) => ids.reduce((x, i) => x + n(i, b) - n(i, a), 0));
  const max = Math.max(...dists.flatMap((d) => ids.map((b) => n(b, d))));
  const rows = dists.map((d) => ({ label: dName(d), values: ids.map((b) => ({ v: n(b, d), color: brandColor(b), name: bName(b) })) }));
  return `<figure class="vz-fig"><figcaption>${vz("qbVsLaya")}</figcaption>${hbars(rows, max, ids.map((b) => [brandColor(b), bName(b)]))}<p class="note">${vz("qbVsLayaNote")}</p></figure>`;
}

// District overlap per rival (MC).
function chartOverlap() {
  const s = storeCounts(); if (!s.qburger) return "";
  const qb = Object.keys(s.qburger).filter((d) => s.qburger[d].count > 0);
  return `<figure class="vz-fig"><figcaption>${vz("overlap")}</figcaption>${hbars(["mwd", "laya", "macc"].filter((b) => s[b]).map((b) => ({ label: bName(b), values: [{ v: qb.filter((d) => (s[b][d]?.count || 0) > 0).length, color: brandColor(b), lower: Object.values(s[b]).some((x) => x.coverage !== "complete"), suffix: " / 12", name: bName(b) }] })), 12)}<p class="note">${vz("overlapNote")}</p></figure>`;
}

// PARTS: five cards, each with a small picture of the idea.
function partsCards(box) {
  const rows = state.content.parts_rows; if (!box || !rows || !state.density) return;
  const zh = state.lang === "zh", c = brandCounts(), max = Math.max(...Object.values(c)), lead = leadersBy();
  const pic = {
    P: () => `<div class="pp-bars">${["mwd", "qburger", "laya", "macc"].map((b) => `<div><span>${esc(b === "mwd" && !zh ? "MWD" : SHORTN(b))}</span><i style="width:${(c[b] / max) * 100}%;background:${brandColor(b)}"></i><em>${b === "macc" ? "≥" : ""}${c[b]}</em></div>`).join("")}</div>`,
    A: () => `<div class="pp-av"><span class="full">${zh ? "有 Q Burger" : "With Q Burger"}</span><b>−</b><span>${zh ? "沒有它" : "Without it"}</span><b>=</b><span class="star">★ ${zh ? "附加價值" : "Added value"}</span></div>`,
    R: () => `<div class="pp-r"><div>📱<b>${zh ? "自有 App" : "Own app"}</b><small>${zh ? "集點・優惠券" : "points, coupons"}</small></div><div>🛵<b>${zh ? "外送平台" : "Delivery"}</b><small>${zh ? "外部平台" : "outside platform"}</small></div></div>`,
    T: () => `<div class="pp-t">${Object.entries(lead).sort((a, b) => (b[1].brand === "qburger") - (a[1].brand === "qburger")).map(([d, x]) => `<i class="${x.brand === "qburger" ? "on" : ""}" title="${esc(dName(d))}">🏠</i>`).join("")}</div><small class="pp-cap">${zh ? "12 區都有門市，深色是領先的 3 區" : "Stores in all 12; dark = the 3 it leads"}</small>`,
    S: () => `<div class="pp-s"><span>${zh ? "聯名活動" : "Co-branding"}</span><div><span>${zh ? "線上點餐" : "Online orders"}</span><div>${zh ? "臺北 12 區" : "12 districts"}</div></div></div>`,
  };
  box.classList.remove("panel");
  box.innerHTML = `<ol class="pcards">${rows.map((x) => `<li class="pc-${x.k}"><header><span aria-hidden="true">${x.k}</span><b>${esc(loc(x.t))}</b></header><div class="pc-pic">${pic[x.k]()}</div><p>${esc(loc(x.see))}</p><p class="pc-so"><span class="tag-i">${zh ? "推論" : "Inference"}</span>${esc(loc(x.so))}</p></li>`).join("")}</ol>${sourceBox([...new Set(rows.flatMap((x) => x.ids))])}`;
}

// Platform strategy: two routes from Q Burger to the customer.
function platformView(box) {
  if (!box) return;
  const zh = state.lang === "zh", ids = ["QB02", "QB03", "QB04", "LAYA01", "MACC01", "MWD01", "P03"];
  const lane = (cls, ic, name, tags, tag, txt) => `<div class="lane ${cls}"><div class="ln-node"><img src="assets/qburger-logo.svg" alt="Q Burger"></div><i class="ln-go"></i><div class="ln-mid"><span class="ln-ic" aria-hidden="true">${ic}</span><b>${name}</b><span>${tags}</span></div><i class="ln-go"></i><div class="ln-node">🧑<small>${zh ? "顧客" : "Customer"}</small></div><div class="ln-txt"><span class="ln-tag">${tag}</span><p>${txt}</p></div></div>`;
  const ch = [["qburger", zh ? "自有 App：點餐、集點、優惠券" : "Own app: orders, points, coupons"], ["mwd", zh ? "自有 App：點餐、到店取餐" : "Own app: orders, store pickup"], ["laya", zh ? "Laya NOW 預約、LINE 掃碼點餐" : "Laya NOW pre-order, LINE QR ordering"], ["macc", zh ? "LINE 會員與線上點餐" : "LINE membership and online orders"]];
  box.innerHTML = `<p class="pl-big">${zh ? "Q Burger 的 App 是<b>銷售通路</b>，還不是<b>平台</b>" : "Q Burger's app is a <b>sales channel</b>, not a <b>platform</b>"}</p>
    ${lane("own", "📱", zh ? "自有 App" : "Own app", zh ? "點餐・集點・優惠券" : "Orders · points · coupons", zh ? "通路" : "Channel", zh ? "我們只看到它賣自己的餐點。好處是可能直接接觸會員。" : "We only see it selling Q Burger's own food. It may give direct contact with members.")}
    ${lane("out", "🛵", "Uber Eats · foodpanda", zh ? "連結很多店家與顧客" : "Link many sellers with customers", zh ? "平台" : "Platform", zh ? "連結外部店家與消費者，較符合平台的定義（Platform Revolution，第 1 章）。" : "They connect outside sellers and buyers, which fits the definition better (Platform Revolution, ch. 1).")}
    <div class="pl-so"><h4><span class="tag-i">${zh ? "推論" : "Inference"}</span>${zh ? "Q Burger 可以讓兩條路接力" : "Q Burger could connect the two routes"}</h4>
      <ol>${(zh ? [["🙋", "新顧客", "在外送平台看到 Q Burger"], ["🛵", "第一次點餐", "透過外送平台"], ["📱", "加入 App", "集點、領優惠券"], ["🧡", "變成熟客", "下次直接用 App 點"]] : [["🙋", "New customer", "finds Q Burger on a delivery platform"], ["🛵", "First order", "through the platform"], ["📱", "Joins the app", "for points and coupons"], ["🧡", "Regular", "orders in the app next time"]]).map((x) => `<li><span aria-hidden="true">${x[0]}</span><b>${x[1]}</b><small>${x[2]}</small></li>`).join("")}</ol>
      <p>${zh ? "外送平台可能帶來新顧客，自有 App 適合留住熟客。試行前，要先確認平台規定。" : "Delivery platforms may bring new customers, while the app suits regulars. Check the platforms' rules before trying this."}</p></div>
    <h4 class="pl-h">${zh ? "四個品牌的數位通路" : "Digital channels of the four brands"}</h4>
    <div class="pl-brands">${ch.map(([b, x]) => `<div style="--b:${brandColor(b)}"><b>${esc(bName(b))}</b><span>${x}</span></div>`).join("")}</div>
    <p class="note">${zh ? "我們沒有 App 使用率、資料權利與平台抽成的資料。foodpanda 的來源只看到臺北以外的門市。" : "We have no data on app usage, data rights or platform commission. Our foodpanda sources show only stores outside Taipei."}</p>${sourceBox(ids)}`;
}

// MC × RS position map. Both axes are plain counts from the two tables below it, not Chen's scores.
function positionMap() {
  const s = storeCounts(), M = state.content.rs_matrix; if (!s.qburger || !M) return "";
  const zh = state.lang === "zh", qb = M.rows.qburger.map((x) => x.length > 0), nCap = qb.filter(Boolean).length;
  const total = (b) => Object.values(s[b] || {}).reduce((a, r) => a + (r.count || 0), 0);
  const pts = ["mwd", "laya", "macc"].map((b) => ({ b, lower: Object.values(s[b]).some((r) => r.coverage !== "complete"), n: total(b),
    mc: Object.keys(s.qburger).filter((d) => s.qburger[d].count > 0 && (s[b][d]?.count || 0) > 0).length, rs: qb.filter((q, i) => q && M.rows[b][i].length).length }));
  // Four zones on full axes, with Q Burger as the target in the top right corner.
  const W = 960, H = 570, L = 78, R = 14, T = 12, B = 66, y0 = H - B, cx = 884, cy = 76;
  const X = (v) => L + v * 229, Y = (v) => y0 - v * 32.3, mx = X(nCap / 2), my = Y(6);
  const zone = (x, y, w, h2, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h2}" class="pm-z ${c}"></rect>`;
  const lab = (x, y, a, b, c = "") => `<text x="${x}" y="${y}" class="pm-zt ${c}">${esc(a)}</text><text x="${x}" y="${y + 19}" class="pm-zs">${esc(b)}</text>`;
  let g = `<svg viewBox="0 0 ${W} ${H}" class="pm pm-wide" role="img" aria-label="${esc(zh ? "座標圖：對手離 Q Burger 越近，競爭越直接" : "Map: the closer a rival is to Q Burger, the more direct the competition")}"><defs><clipPath id="pmC"><circle r="31"></circle></clipPath></defs>
    ${zone(L, T, mx - L - 3, my - T - 3, "a")}${zone(mx + 3, T, W - R - mx - 3, my - T - 3, "hot")}${zone(L, my + 3, mx - L - 3, y0 - my - 3, "c")}${zone(mx + 3, my + 3, W - R - mx - 3, y0 - my - 3, "a")}`;
  g += zh ? lab(L + 18, my - 40, "市場相同、資源不同", "很多區都有對方的店，但服務不同") + lab(mx + 22, my - 40, "市場和資源都相近", "最直接的對手都在這一格", "on") + lab(L + 18, y0 - 36, "直接競爭較少", "很少在同一區開店，服務也不同") + lab(mx + 22, y0 - 36, "資源相似、市場不同", "服務很像，但很少在同一區開店")
    : lab(L + 18, my - 40, "Same markets, different resources", "They meet often but offer different services") + lab(mx + 22, my - 40, "Similar markets and resources", "The most direct rivals are in this zone", "on") + lab(L + 18, y0 - 36, "Less direct competition", "They rarely meet and offer different services") + lab(mx + 22, y0 - 36, "Similar resources, different markets", "Alike, but they rarely meet");
  for (let v = 0; v <= nCap; v++) g += `<text x="${X(v)}" y="${y0 + 22}" text-anchor="middle" class="pm-tick">${v}</text>`;
  for (const v of [0, 3, 6, 9, 12]) g += `<text x="${L - 9}" y="${Y(v) + 5}" text-anchor="end" class="pm-tick">${v}</text>`;
  g += `<text x="${(L + W - R) / 2}" y="${H - 10}" text-anchor="middle" class="pm-t">${zh ? "RS 資源相似：和 Q Burger 相同的服務項數 →" : "RS: services in common with Q Burger →"}</text><text transform="translate(18 ${(T + y0) / 2}) rotate(-90)" text-anchor="middle" class="pm-t">${zh ? "MC 市場重疊：和 Q Burger 都有門市的行政區數 →" : "MC: districts in common with Q Burger →"}</text>`;
  g += `<circle cx="${cx}" cy="${cy}" r="52" class="pm-qb"></circle><image href="assets/qburger-logo.svg" x="${cx - 34}" y="${cy - 27}" width="68" height="54"><title>Q Burger</title></image>`;
  const art = { mwd: `<circle r="31" fill="#004f2d"></circle><svg x="-29" y="-21" width="58" height="42" viewBox="0 4 172 130" preserveAspectRatio="xMidYMid meet"><image href="assets/logo-mwd.png" width="385" height="138"></image></svg>`, laya: `<circle r="31" fill="#fff"></circle><image href="assets/logo-laya.png" x="-24" y="-24" width="48" height="48"></image>`, macc: `<circle r="31" fill="#e8430e"></circle><image href="assets/logo-macc.png" x="-33" y="-33" width="66" height="66" clip-path="url(#pmC)"></image>` };
  for (const p of pts) {
    const near = p.rs === nCap, x = X(p.rs), y = Y(p.mc), low = p.b === "macc", col = brandColor(p.b);
    const lx = near ? x : x - 56, ly = near ? y : y + (low ? 24 : -14), tx = near ? x : x + 18, ty = near ? y + 54 : y + (low ? 30 : -8);
    const sub = zh ? `${p.lower ? "至少 " : ""}${p.mc} 區・${p.rs} 項服務相同` : `${p.lower ? "≥" : ""}${p.mc} districts · ${p.rs} services`;
    g += `<g class="pm-dot"><title>${esc(bName(p.b))}: MC ${p.lower ? "≥" : ""}${p.mc}, RS ${p.rs}</title>${near ? "" : `<line x1="${lx}" y1="${ly}" x2="${x}" y2="${y}" style="stroke:${col};stroke-width:3"></line><circle cx="${x}" cy="${y}" r="9" fill="${col}"></circle>`}<g transform="translate(${lx} ${ly})">${art[p.b]}<circle r="32" style="fill:none;stroke:${col};stroke-width:4"></circle></g><text x="${tx}" y="${ty}" text-anchor="${near ? "middle" : "start"}" class="pm-n">${esc(bName(p.b))}</text><text x="${tx}" y="${ty + 18}" text-anchor="${near ? "middle" : "start"}" class="pm-s">${esc(sub)}</text>${near ? `<g class="pm-call" style="fill:${col}"><path d="M${x - 84} ${y - 46}L${x - 60} ${y - 62}L${x - 27} ${y - 19}Z"></path><rect x="${x - 190}" y="${y - 70}" width="134" height="30" rx="15"></rect><text x="${x - 123}" y="${y - 50}" text-anchor="middle" class="pm-bt">${zh ? "最直接的對手" : "Most direct rival"}</text></g>` : ""}</g>`;
  }
  return `<figure class="vz-fig pm-fig"><figcaption>${zh ? "誰是 Q Burger 最直接的對手？" : "Who is Q Burger's most direct rival?"}<small>${zh ? "離 Q Burger 越近，開店的區域和服務越像。" : "The closer a rival is to Q Burger, the more its districts and services overlap."}</small></figcaption><div class="pm-scroll">${g}</svg></div>
    <p><b>${zh ? "看圖重點：" : "What it shows: "}</b>${zh ? "三家對手都在「市場和資源都相近」這一格，麥味登離 Q Burger 最近：12 區都有店，Q Burger 公開的 3 項服務它也都有。" : "All three rivals are in the zone with similar markets and resources. My Warm Day is closest to Q Burger: it has stores in all 12 districts and offers all three services that Q Burger publishes."}</p>
    <p class="note">${zh ? "服務只算公開資料看得到的三項：自有 App 點餐、集點／優惠、加盟支援。沒看到不代表沒有，所以這不是 Chen（1996）的正式分數。早安美芝城的區數是下限。各品牌標誌屬於其所有人，這裡只用來辨識品牌。標誌外圈是本站的圖表顏色，不是官方品牌色。" : "We count three services seen in public sources: own app ordering, points or coupons, and franchise support. Not seen does not mean not offered, so these are not Chen's (1996) scores. Good Morning MACC's district count is a lower bound. Logos belong to their owners and are used here only to identify the brands. The ring around each logo is our chart colour, not an official brand colour."}</p></figure>`;
}
function rsTable() {
  const M = state.content.rs_matrix, zh = state.lang === "zh"; if (!M) return "";
  return `<div class="table-wrap"><table class="rs-t"><tr><th>${zh ? "品牌" : "Brand"}</th>${M.cols.map((c) => `<th>${esc(loc(c))}</th>`).join("")}</tr>${["qburger", "mwd", "laya", "macc"].map((b) => `<tr><td><b>${esc(bName(b))}</b></td>${M.rows[b].map((x) => `<td>${x.length ? `<span class="chip ok">✓</span>` : `<span class="rs-na">–</span>`}</td>`).join("")}</tr>`).join("")}</table></div><p class="note">${zh ? "✓ ＝公開資料看得到。– ＝我們沒查到，不代表沒有。" : "✓ = seen in public sources. – = we did not find it, which does not mean it is not offered."}</p>${sourceBox([...new Set(Object.values(M.rows).flat(2))])}`;
}

// Angus's four-dimension resource similarity matrix, folded under the RS table.
function rsSimilarity() {
  const M = state.content.rs_similarity, zh = state.lang === "zh"; if (!M) return "";
  const tag = { b: [zh ? "比較基準" : "Baseline", "rs-b"], s: [zh ? "部分相似" : "Partly similar", "rs-s"], p: [zh ? "待查" : "Pending", "rs-p"] };
  return `<details><summary>${zh ? "四個面向和 Q Burger 有多像？" : "How similar are they to Q Burger on four dimensions?"}</summary><div class="table-wrap"><table class="rs-sim"><tr><th>${zh ? "品牌" : "Brand"}</th>${M.cols.map((c) => `<th>${esc(loc(c))}</th>`).join("")}</tr>${["qburger", "mwd", "laya", "macc"].map((b) => `<tr><td><b>${esc(bName(b))}</b></td>${M.rows[b].map(([k, x]) => `<td><span class="rs-tag ${tag[k][1]}">${tag[k][0]}</span>${esc(loc(x))}</td>`).join("")}</tr>`).join("")}</table></div><p class="note">${zh ? "三個對手在線上點餐與加盟支援上，都和 Q Burger 部分相似。菜單價格與店型的資料不足，所以不做總排名。" : "All three rivals are partly similar to Q Burger in online ordering and franchise support. We lack data on prices and store formats, so we give no overall ranking."}</p>${sourceBox(M.ids)}</details>`;
}

// Value Net (Co-opetition, p. 17): customers above, suppliers below, competitors left, complementors right,
// each joined to Q Burger by a moving line. Picking a player shows why it has that role.
let vnPick = null;
function valueNet(box) {
  const p = state.content?.valuenet_players;
  if (!box || !p) return;
  const zh = state.lang === "zh", ev = evidenceMap(), rel = state.content.valuenet_rel || {};
  const roles = [["customers", "Customers", "顧客"], ["competitors", "Competitors", "競爭者"], ["complementors", "Complementors", "互補者"], ["suppliers", "Suppliers", "供應商"]];
  const key = (k, i) => k + ":" + i;
  const cell = ([k, en, tw]) => `<div class="vn-role vn-${k}"><h4>${iconFor(en)} ${zh ? tw : en}</h4><p class="vn-rel">${esc(loc(rel[k]))}</p><div class="vn-pills">${p[k].map((x, i) => `<button type="button" data-vn="${key(k, i)}">${esc(loc(x.name))}</button>`).join("")}</div></div>`;
  const ids = [...new Set(Object.values(p).flat().flatMap((x) => x.ids))];
  box.innerHTML = `<div class="vn-net"><div class="vn-mid"><i class="ln up"></i><i class="ln down"></i><i class="ln left"></i><i class="ln right"></i><div class="vn-center"><img src="assets/qburger-logo.svg" alt="Q Burger"></div></div>${roles.map(cell).join("")}</div><div class="vn-detail" aria-live="polite"></div><p class="note">${esc(loc(state.content.valuenet_limit))} ${zh ? "Q Burger 標誌屬於其品牌所有人，這裡只用來辨識品牌。" : "The Q Burger logo belongs to its owner and is used here only to identify the brand."}</p>${sourceBox(ids)}`;
  const show = () => {
    const [k, i] = (vnPick || "").split(":"), x = k && p[k]?.[i], out = box.querySelector(".vn-detail");
    box.querySelectorAll("[data-vn]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.vn === vnPick));
    box.querySelector(".vn-net").dataset.on = k || "";
    if (!x) { out.innerHTML = `<p>👆 ${zh ? "點任何一個名稱，看它為什麼扮演這個角色。" : "Pick any name to see why it plays this role."}</p>`; return; }
    const r = roles.find((y) => y[0] === k);
    out.innerHTML = `<p><b>${esc(loc(x.name))}</b> <span class="vn-tag">${zh ? r[2] : r[1]}</span>${x.tag ? ` <span class="vn-tag">${esc(loc(x.tag))}</span>` : ""}</p><p>${esc(loc(x.why))} ${x.ids.filter((j) => ev[j]?.url).map((j) => `<a href="${esc(ev[j].url)}" target="_blank" rel="noopener">${zh ? "來源" : "Source"} ↗</a>`).join(" ")}</p>`;
  };
  box.querySelectorAll("[data-vn]").forEach((b) => b.addEventListener("click", () => { vnPick = vnPick === b.dataset.vn ? null : b.dataset.vn; show(); }));
  show();
}

// Gap to the strongest rival in each district: right = Q Burger ahead, left = behind.
function gapChart() {
  const s = storeCounts(); if (!s.qburger) return "";
  const zh = state.lang === "zh", rows = Object.keys(s.qburger).map((d) => {
    const riv = ["mwd", "laya", "macc"].map((b) => [b, s[b]?.[d]?.count || 0]), m = Math.max(...riv.map((x) => x[1]));
    return { d, g: s.qburger[d].count - m, who: riv.filter((x) => x[1] === m).map((x) => x[0]) };
  }).sort((a, b) => b.g - a.g);
  const max = Math.max(...rows.map((r) => Math.abs(r.g)));
  return `<div class="gap" role="img" aria-label="${zh ? "Q Burger 與各區最強對手的門市差距" : "Store gap between Q Burger and the strongest rival"}">${rows.map((r) => {
    const up = r.g > 0, w = (Math.abs(r.g) / max) * (up ? 85 : 50),  // the left column is 1.7x wider, so both sides share one scale
       col = up ? brandColor("qburger") : brandColor(r.who[0]);
    const bar = `<i style="width:${w}%;background:${col}"></i>`, n = `<em>${up ? "+" : "−"}${Math.abs(r.g)}</em>`, who = r.who.map((b) => SHORTN(b)).join(zh ? "、" : ", ");
    return `<div class="gap-r"><span class="gap-l">${up ? "" : `<small>${esc(who)}</small>${n}${bar}`}</span><b>${esc(zh ? r.d : dName(r.d))}</b><span class="gap-g">${up ? `${bar}${n}` : ""}</span></div>`;
  }).join("")}</div>`;
}

function conclusionView(box) {
  if (!box) return;
  const panels = state.content.conclusion_panels, acts = state.content.actions;
  if (!panels) { const { html, ids } = pullSources(box.innerHTML); if (ids.length) box.innerHTML = html + sourceBox(ids); return; }
  box.classList.remove("panel");
  const zh = state.lang === "zh", folds = acts ? panels.slice(2) : panels;
  const ans = acts ? pullSources(loc(panels[0].a)) : null;
  const top = acts ? `<h3 class="cq"><span>1</span>${esc(loc(panels[0].q))}</h3><div class="panel verdict"><div>${ans.html}${sourceBox(ans.ids)}</div><figure><figcaption>${zh ? "和該區最強對手差幾家門市" : "Store gap to the strongest rival in each district"}</figcaption><div class="gap-h"><span>← ${zh ? "Q Burger 落後" : "Q Burger behind"}</span><span>${zh ? "Q Burger 領先" : "Q Burger ahead"} →</span></div>${gapChart()}</figure></div>
    <h3 class="cq"><span>2</span>${esc(loc(panels[1].q))}</h3><div id="strat"></div>
    <h3 class="cq"><span>3</span>${zh ? "理由、理論與限制" : "Reasons, theory and limits"}</h3>` : "";
  setTimeout(strategyBoard, 0);
  box.innerHTML = top + folds.map((x, i) => { const { html, ids } = pullSources(loc(x.a)); return `<details class="qa"${i || acts ? "" : " open"}><summary>${esc(loc(x.q))}</summary>${html}${sourceBox(ids)}</details>`; }).join("");
}

// "What should Q Burger do?": pick a step, the picture beside it changes.
let stratPick = 0, geoCache = null;
function cityPaths() {
  if (geoCache) return geoCache;
  const fs = state.districts?.features; if (!fs) return null;
  const k = Math.cos(25.08 * Math.PI / 180), polys = fs.map((f) => ({ d: f.properties.district, p: f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates] }));
  const all = polys.flatMap((x) => x.p.flat(2)), xs = all.map((c) => c[0] * k), ys = all.map((c) => c[1]);
  const lim = (a, f) => a.reduce((m, v) => f(m, v)), x0 = lim(xs, Math.min), x1 = lim(xs, Math.max), y0 = lim(ys, Math.min), y1 = lim(ys, Math.max), sc = 440 / (y1 - y0);
  const pt = (c) => [(c[0] * k - x0) * sc + 10, (y1 - c[1]) * sc + 10];
  return (geoCache = { w: (x1 - x0) * sc + 20, h: 460, list: polys.map((x) => {
    const pts = x.p.flat(2).map(pt), px = pts.map((q) => q[0]), py = pts.map((q) => q[1]), n = LABEL_NUDGE[x.d] || [0, 0];
    const path = x.p.map((poly) => poly.map((ring) => "M" + ring.map((c) => pt(c).map((v) => v.toFixed(1)).join(",")).join("L") + "Z").join("")).join("");
    return { d: x.d, path, cx: (lim(px, Math.min) + lim(px, Math.max)) / 2 + n[1] * k * sc + (x.d === "士林" ? 24 : 0), cy: (lim(py, Math.min) + lim(py, Math.max)) / 2 - n[0] * sc };
  }) });
}
function stratPic(i) {
  const zh = state.lang === "zh", s = storeCounts(), G = cityPaths();
  if (i <= 2) {
    if (!G) return "";
    const gap = (d) => s.qburger[d].count - Math.max(...["mwd", "laya", "macc"].map((b) => s[b]?.[d]?.count || 0));
    const mwd = (d) => s.mwd?.[d]?.count || 0;
    const set = [["文山", "北投", "萬華"], ["信義", "松山", "中山", "內湖", "中正"], G.list.map((x) => x.d)][i];
    const col = i === 2 ? brandColor("mwd") : i ? "#e0a03a" : brandColor("qburger"), mx = Math.max(...G.list.map((x) => mwd(x.d)));
    const cap = zh ? ["數字＝Q Burger 領先幾家", "數字＝Q Burger 落後最強對手幾家", "數字＝麥味登在該區的門市數，顏色越鮮明越多"][i] : ["Number = how many stores Q Burger is ahead", "Number = how many stores Q Burger is behind", "Number = My Warm Day stores; stronger color = more"][i];
    const label = (x) => { const on = set.includes(x.d), v = i === 2 ? mwd(x.d) : gap(x.d), X = x.cx.toFixed(1); return `<text x="${X}" y="${x.cy.toFixed(1)}" class="${on ? "on" : ""}"><tspan x="${X}">${esc(zh ? x.d : dName(x.d))}</tspan>${on ? `<tspan x="${X}" dy="16" class="n">${i === 2 ? v : (v > 0 ? "+" : "−") + Math.abs(v)}</tspan>` : ""}</text>`; };
    return `<svg viewBox="0 0 ${G.w.toFixed(0)} ${G.h}" class="st-map" role="img" aria-label="${esc(cap)}">${G.list.map((x) => `<path d="${x.path}" class="${set.includes(x.d) ? "on" : ""}" style="--f:${col};--o:${i === 2 ? (0.25 + 0.6 * (mwd(x.d) / mx)).toFixed(2) : 0.85}"></path>`).join("")}${G.list.map(label).join("")}</svg><p class="note">${cap}</p>`;
  }
  if (i === 3) {
    const M = state.content.rs_matrix, cols = [0, 1, 2, 3];
    return `<div class="st-cmp" style="--n:${cols.length}"><span></span>${cols.map((c) => `<b>${esc(loc(M.cols[c]))}</b>`).join("")}${["qburger", "mwd", "laya", "macc"].map((b) => `<strong style="color:${brandColor(b)}">${esc(SHORTN(b))}</strong>${cols.map((c) => `<span class="cell ${M.rows[b][c].length ? "y" : ""}">${M.rows[b][c].length ? "✓" : "?"}</span>`).join("")}`).join("")}</div><p class="note">${zh ? "✓ ＝公開資料看得到；? ＝沒查到。有這項服務，不代表做得比較好。" : "✓ = seen in public sources; ? = not found. Offering a service does not mean doing it better."}</p>`;
  }
  const steps = zh ? [["🏪", "選門市", "挑適合外送或聯名的店"], ["🚀", "小規模試行", "先做一段時間"], ["📏", "量成效", "看銷量、新會員與成本"], ["🔁", "再決定", "有效才擴大，沒效就調整"]] : [["🏪", "Choose stores", "that suit delivery or co-branding"], ["🚀", "Run a small trial", "for a set time"], ["📏", "Measure", "sales, new members and cost"], ["🔁", "Decide", "expand if it works, adjust if not"]];
  return `<ol class="st-loop">${steps.map((x, n) => `<li><em>${n + 1}</em><span>${x[0]}</span><b>${x[1]}</b><small>${x[2]}</small></li>`).join("")}</ol>`;
}
function strategyBoard() {
  const el = document.getElementById("strat"), A = state.content.actions; if (!el || !A) return;
  const zh = state.lang === "zh";
  el.innerHTML = `<div class="st-steps" role="group">${A.map((a, i) => `<button type="button" data-st="${i}"><span aria-hidden="true">${a.ic}</span><span><b>${esc(loc(a.v))}</b><small>${esc(loc(a.w))}</small></span></button>`).join("")}</div><div class="st-view" aria-live="polite"></div>`;
  const show = () => {
    const a = A[stratPick];
    el.querySelectorAll("[data-st]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.st === stratPick));
    el.querySelector(".st-view").innerHTML = `<div class="st-pic">${stratPic(stratPick)}</div><div class="st-txt"><span class="st-no">${stratPick + 1} / ${A.length}</span><h4>${esc(loc(a.v))}${zh ? "：" : ": "}${esc(loc(a.w))}</h4><p class="st-do">${esc(loc(a.do))}</p><div class="st-why"><b>${zh ? "為什麼這樣建議？" : "Why?"}</b><p>${esc(loc(a.why))}</p></div><button type="button" class="st-next">${stratPick + 1 < A.length ? (zh ? "下一個建議 →" : "Next step →") : (zh ? "回到第一個 ↺" : "Back to the first ↺")}</button></div>`;
    el.querySelector(".st-next").onclick = () => { stratPick = (stratPick + 1) % A.length; show(); };
  };
  el.querySelectorAll("[data-st]").forEach((b) => b.addEventListener("click", () => { stratPick = +b.dataset.st; show(); }));
  show();
}

// Team timeline: what each member did in each week, and what it taught us.
function teamFlow() {
  const c = state.content, f = document.getElementById("collabFlow"), ap = document.getElementById("apLearn"), zh = state.lang === "zh";
  if (f && c.weeks) {
    const person = ([n, d]) => `<li><button type="button" data-bio="${esc(n)}"><i class="av av-${esc(n)}" aria-hidden="true">${esc(n[0])}</i><span><b>${esc(n)}</b><small>${esc(loc(d))}</small></span></button></li>`;
    f.innerHTML = `<ol class="wk">${c.weeks.map((r) => `<li><div class="wk-dot"><span aria-hidden="true">${r.ic}</span><b>${esc(r.when)}</b></div><div class="wk-card"><h4>${esc(loc(r.title))}</h4><p>${esc(loc(r.did))}</p><ul class="wk-ppl">${Object.entries(r.people).map(person).join("")}</ul><p class="wk-learn"><span aria-hidden="true">💡</span><span><b>${zh ? "學到什麼" : "What we learned"}</b>${esc(loc(r.learned))}</span></p></div></li>`).join("")}</ol>`;
    const lis = f.querySelectorAll(".wk>li");
    if (!("IntersectionObserver" in window) || REDUCED) lis.forEach((x) => x.classList.add("on"));
    else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { threshold: 0.25 }); lis.forEach((x) => io.observe(x)); }
  }
  if (ap) ap.innerHTML = `<p>${esc(t("team.moved"))} <a href="#team">${zh ? "前往" : "Go there"} ↑</a></p>`;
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
  partsCards(document.getElementById("partsText"));
  platformView(document.getElementById("platformText"));
  valueNet(document.getElementById("valuenetText"));
  insightsVisual();
  conclusionView(document.getElementById("conclusionText"));
  teamFlow();
  const fw = document.getElementById("fwTables");
  if (fw && !fw.querySelector(".vz-fig") && fw.innerHTML.trim()) {
    const heads = [...fw.querySelectorAll("h4")], rs = heads.find((x) => /^RS/.test(x.textContent));
    if (heads[0]) {
      heads[0].insertAdjacentHTML("beforebegin", positionMap());
      const ps = document.querySelector(".pm-scroll"); if (ps) { const go = () => { ps.scrollLeft = ps.scrollWidth; }; go(); if ("ResizeObserver" in window) new ResizeObserver(go).observe(ps); }
      const tw = heads[0].nextElementSibling, d = document.createElement("details");
      d.innerHTML = `<summary>${state.lang === "zh" ? "看重疊了哪些行政區" : "See which districts overlap"}</summary>`;
      tw.before(d); d.appendChild(tw); heads[0].insertAdjacentHTML("afterend", chartOverlap());
    }
    if (rs) { while (rs.nextSibling) rs.nextSibling.remove(); rs.insertAdjacentHTML("afterend", rsTable() + rsSimilarity()); }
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
