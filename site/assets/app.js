// Breakfast Atlas front end. All content comes from data/*.json so final files can be swapped in without touching code.
const CONFIG = {
  // Ruby's Apps Script web app URL goes here (no API key in the front end). Empty = use fallback.
  AGENT_URL: "",
  AGENT_TIMEOUT_MS: 60000,
  AGENT_BRANDS: ["qburger", "mwd"],  // brands the live service answers for; add an id here when it supports more
  AGENT_LOGIN: false,  // true = the service in AGENT_URL checks a course ID. The ID list lives only in that service.
};

const UI = {
  en: {
    "ui.more":"Read more","an.lowerBound":"The Good Morning MACC list is incomplete, so its count is a lower bound (≥).","map.pins":"{t} stores ({n} on map)","an.frameworks":"Strategy frameworks: PARTS · AMC · MC/RS · Platform","an.fullTable":"Full comparison table (48 rows)","ui.less":"Show less",
    "draft":"DRAFT — Some parts still wait for team files: the live Agent, weekly reports and some videos and profiles.",
    "nav.home":"Home","nav.team":"Team","nav.summary":"Summary","nav.video":"Video","nav.analysis":"Analysis","nav.insights":"Insights",
    "nav.agent":"Agent","nav.reports":"Reports","nav.conclusion":"Conclusion","nav.appendix":"Appendix","nav.glossary":"Glossary",
    "home.title":"Breakfast Atlas","home.why":"Why Q Burger?","home.whyText":"Among the four brands we compare, Q Burger has the second most stores in Taipei and is present in all 12 districts. It leads in three districts but trails clearly in Xinyi and Songshan. Where should it defend, and where should it catch up? That is what we want to analyse.","home.lead":"Where does Q Burger lead, and where is it under threat, against three rival chains across Taipei's 12 districts?",
    "home.c1":"District map, MC, RS, PARTS","home.c2":"Ask the Agent about a rival","home.c3":"Weekly report history","home.c4":"2-minute project video",
    "ui.listen":"🔊 Listen","ui.stop":"■ Stop","team.collab":"How we worked together",
    "an.map":"District competition map","an.metric":"Show","an.mapnote":"Colour = stores per 10,000 residents. ≥ = lower bound (partial list). Grey = no data.",
    "an.platform":"Platform strategy","an.bonus":"(bonus)","an.all":"All four brands",
    "agent.intro":`Answers are not saved. Live responses can be unstable and sometimes time out. The longest wait is ${CONFIG.AGENT_TIMEOUT_MS / 1000} seconds.`,
    "agent.district":"Or pick a district:","agent.pick":"— choose —","agent.searching":`Searching the latest news and analysing… (up to ${CONFIG.AGENT_TIMEOUT_MS / 1000} seconds)`,
    "id.label":"Student or staff ID","id.go":"Unlock","id.hint":"Students and TAs: enter your student ID. Teachers: enter your staff ID. Live answers are only for people in this course. Everyone can still read the weekly reports.","id.checking":"Checking…","id.ok":"Live Agent unlocked. {n} live answers left today.","id.out":"Sign out","id.use":"Each live answer counts once. Failed answers and switching language do not count.","id.other":"This answer is in Chinese.","id.again":"Get an English answer","id.cost":"Uses one live answer.",
    "id.denied":"We could not find this ID. Please check it and try again.","id.fail":"We could not check your ID right now. Please try again later.","id.need":"Enter your ID to get a live answer.","id.limit":"You have used all your live answers for today.","id.week":"Showing the latest weekly report that mentions {b}.",
    "agent.fallback":"The live Agent is not available right now. Showing the latest weekly report instead.",
    "agent.fbBrand":"The live Agent is not available right now. Showing the latest weekly report that mentions {b}.","agent.noLive":"Live answers do not cover {b} yet. Showing the latest weekly report that mentions it.","agent.noNews":"Live answers do not cover {b} yet, and our weekly reports have no announcements from it so far. This does not mean the brand had no news.","agent.live":"AI live analysis, not checked by the team.","agent.sources":"Sources",
    "rep.note":"Each run is saved as a new report. Older reports are never overwritten. If the current week’s report isn’t available by 7:00 p.m. Taiwan time on the scheduled release day, our team will publish it manually.","rep.period":"Reporting period","rep.run":"Run date",
    "rep.pick":"Choose a week","pdf.btn":"Download PDF","pdf.hint":"Choose “Save as PDF” in the print window.","pdf.live":"Agent brand analysis","pdf.week":"Weekly report","pdf.made":"Created","pdf.warn":"Live AI analysis. It has not been checked by a person. Open the sources before using it.","pdf.warnWeek":"The live Agent was not available, so this is an approved weekly report. It may cover other brands.","pdf.foot":"Breakfast Atlas · CDPS-EMI G1 · Course project, not an official report from any brand","rep.src":"Source","rep.runTbd":"to be confirmed","rep.backfill":"Backfill","rep.scheduled":"Scheduled","rep.manual":"Published manually","rep.none":"No reports yet.","rep.qb":"What it means for Q Burger","rep.adv":"Q Burger could consider (inference)","rep.events":"Events",
    "ap.ai":"A. AI-use disclosure","ap.src":"B. Data sources and credits","ap.learn":"C. Learning journey",
    "tbl.district":"District","tbl.pop":"Population (people)","tbl.brand":"Brand","tbl.stores":"Stores (count)","tbl.density":"Stores per 10,000 people","tbl.cov":"Data completeness",
    "ph":"Placeholder",
    "home.track":"Track 1 · Competitive dynamics","home.title":"Who rules <span class=\"hl\">Taipei's breakfast</span>?",
    "home.s1":"brands","home.s2":"districts","home.s3":"stores","home.s4":"weekly reports","home.cta1":"Explore the map","home.cta2":"Ask the Agent",
    "home.cardTitle":"Stores in Taipei by brand","home.cta3":"Watch the 2-min video","home.mapTitle":"Which brand leads each district","home.q":"Research question","home.focal":"Focal brand","home.mapNote":"Colour = brand with the most stores · stronger colour = bigger lead · click a district for counts · the Good Morning MACC list is incomplete","an.densNote":"Each number is stores per 10,000 registered residents. For Q Burger, 0.34 means 0.34 stores per 10,000 people in that district. ≥ = lower bound.","home.exec":"Executive summary","th.label":"Theory behind this section","th.analysis":"<b>Market commonality (MC)</b>: Chen (1996), p. 118, Eq. (1) · <b>AMC</b> and <b>RS</b>: Chen (1996) · <b>PARTS</b>: Co-opetition (1996), added value on p. 45 · <b>Platform strategy</b>: Platform Revolution (2016).","th.valuenet":"<b>Value Net</b>: Co-opetition (1996), pp. 17–20. Customers, suppliers, competitors and complementors around Q Burger.","th.insights":"Each insight links a store-map fact to <b>AMC / MC</b> (Chen 1996) or the <b>Value Net</b> (Co-opetition). Facts and inferences are marked separately.","th.conclusion":"The answer uses verified store counts; the explanation uses <b>MC / RS</b> (Chen 1996) and the <b>Value Net</b> (Co-opetition).",
    "an.storeMap":"Where the stores are","an.low":"low","an.high":"high","an.na":"no data","an.noListing":"no listings found","an.leadTitle":"Which brand leads each district","an.leadLegend":"Colour = brand with the most stores · stronger colour = bigger lead","an.leadInsight":"Q Burger leads {n} of 12 districts by store count.","an.leadBy":"{b} leads {n}: {list}.","an.tied":"Tied: {list}.","an.tie":"tie","cov.complete":"Complete","tbl.dash":"— = no listings found, or no data yet. It does not mean zero stores.","map.showAll":"Show all","map.clear":"Clear all","cov.partial":"Incomplete (lower bound)","an.densTitle":"Stores per 10,000 residents","an.table":"District table",
    "an.noPoints":"Store locations will appear here once the store lists with addresses arrive.","an.noMap":"The map could not load (no internet connection).",
    "an.pointsNote":"Each dot is one store. Coordinates come from the members' lists or OpenStreetMap address lookup; stores without a match are counted in the density but not drawn.",
    "an.boundaryNote":"District boundaries: <a href=\"https://data.gov.tw/dataset/7441\" target=\"_blank\" rel=\"noopener\">Township boundary (TWD97 lat/lon), MOI Land Surveying and Mapping Center (data.gov.tw #7441)</a> · License: <a href=\"https://data.gov.tw/licenses\" target=\"_blank\" rel=\"noopener\">Open Government Data License, version 1.0</a>.",
    "an.boundaryAttr":"District boundaries: <a href=\"https://data.gov.tw/dataset/7441\" target=\"_blank\" rel=\"noopener\">MOI NLSC (data.gov.tw #7441)</a> · <a href=\"https://data.gov.tw/licenses\" target=\"_blank\" rel=\"noopener\">OGDL v1.0</a>",
    "footer.credit":"© 2026 CDPS G1 · Map data © OpenStreetMap contributors · District boundaries: <a href=\"https://data.gov.tw/dataset/7441\" target=\"_blank\" rel=\"noopener\">MOI NLSC (data.gov.tw #7441)</a> (<a href=\"https://data.gov.tw/licenses\" target=\"_blank\" rel=\"noopener\">Open Government Data License, v1.0</a>)",
    "an.approx":"approximate location (lane)","agent.idle":"<p class=\"ag-hi\">👋 Hi! Press a brand button and I will look up its latest news.</p><p class=\"ag-how\">After you choose, I do three things for you:</p><ol class=\"ag-steps\"><li><span aria-hidden=\"true\">🔎</span><b>Search</b><small>I find recent news</small></li><li><span aria-hidden=\"true\">🧠</span><b>Analyse</b><small>I ask what it means for Q Burger</small></li><li><span aria-hidden=\"true\">💬</span><b>Answer</b><small>You read it here, with sources</small></li></ol>","agent.ask":"Which brand do you want to know about?","agent.role":"News seen from Q Burger's side","vid.hook":"Four breakfast chains, one city. Who leads where in Taipei?","vid.kick":"▶ 2-minute animation","vid.lead":"Does the chain with the most stores always win? Take 2 minutes to see how Taipei's breakfast map is divided.","vid.sub":"Subtitles","vid.cap":"Press play. The subtitles appear here.","agent.faq":"Frequently asked questions","nav.faq":"FAQ","an.hint":"Click a district on the map or in the grid to highlight it in both.","an.densTop":"Most stores across the four brands: {a} ({n}). Highest density: {b} ({x} per 10,000 residents).","an.leads":"leads {n}","an.leads0":"leads none","team.journey":"What we learned along the way","team.read":"Read my intro","team.close":"Close","team.moved":"The learning journey is now in the Team section."
  },
  zh: {
    "ui.more":"看更多","an.lowerBound":"早安美芝城的清單不完整，家數是下限（≥）。","map.pins":"{t} 家（地圖 {n} 點）","an.frameworks":"策略框架：PARTS · AMC · MC/RS · 平台策略","an.fullTable":"完整比較表（48 列）","ui.less":"收起",
    "draft":"草稿：部分內容仍待組員交件（即時 Agent、週報、部分影片與簡介）。",
    "nav.home":"首頁","nav.team":"團隊","nav.summary":"執行摘要","nav.video":"影片","nav.analysis":"分析","nav.insights":"洞察",
    "nav.agent":"Agent","nav.reports":"週報","nav.conclusion":"結論","nav.appendix":"附錄","nav.glossary":"名詞表",
    "home.title":"早餐地圖 Breakfast Atlas","home.why":"為什麼選 Q Burger？","home.whyText":"在我們比較的四個品牌中，Q Burger 在臺北的門市數排第二，12 區都有店。它在 3 區領先，但在信義和松山明顯落後。哪裡該守、哪裡該追，正是我們想分析的問題。","home.lead":"Q Burger 在臺北 12 區面對三家對手，在哪裡領先、在哪裡受威脅？",
    "home.c1":"行政區地圖、MC、RS、PARTS","home.c2":"請 Agent 分析對手","home.c3":"歷史週報","home.c4":"兩分鐘專題影片",
    "ui.listen":"🔊 語音導覽","ui.stop":"■ 停止","team.collab":"我們如何合作",
    "an.map":"行政區競爭地圖","an.metric":"顯示","an.mapnote":"顏色＝每萬人店數。灰色＝資料未齊。",
    "an.platform":"平台策略","an.bonus":"（加分）","an.all":"四品牌合計",
    "agent.intro":`結果不會存檔。即時回應目前不太穩定，偶爾可能逾時。最多等待 ${CONFIG.AGENT_TIMEOUT_MS / 1000} 秒。`,
    "agent.district":"或選一個行政區：","agent.pick":"— 請選擇 —","agent.searching":`正在搜尋最新新聞並分析…（等待上限為 ${CONFIG.AGENT_TIMEOUT_MS / 1000} 秒）`,
    "id.label":"學號或工號","id.go":"解鎖","id.hint":"學生和助教請輸入學號，老師請輸入工號。即時回答只開放這門課的人使用。週報大家都可以看。","id.checking":"檢查中…","id.ok":"已解鎖，今天還可以用 {n} 次即時回答。","id.out":"登出","id.use":"每次即時回答算一次，回答失敗或切換語言都不扣次數。","id.other":"這份回答是英文的。","id.again":"產生中文回答","id.cost":"會用掉一次即時回答。",
    "id.denied":"找不到這個號碼，請檢查後再試一次。","id.fail":"現在無法檢查號碼，請稍後再試。","id.need":"輸入學號或工號，才能使用即時回答。","id.limit":"你今天的即時回答次數用完了。","id.week":"先顯示最近一期提到「{b}」的週報。",
    "agent.fallback":"即時 Agent 目前無法使用，改顯示最新一期週報。",
    "agent.fbBrand":"即時 Agent 目前無法使用，改顯示最近一期提到「{b}」的週報。","agent.noLive":"{b}目前還不支援即時回答，改顯示最近一期有它消息的週報。","agent.noNews":"{b}目前還不支援即時回答，週報也還沒有收錄它的公告。這不代表品牌沒有動態。","agent.live":"AI 即時分析，未經組員查核。","agent.sources":"來源",
    "rep.note":"每次執行都另存新報告，舊報告不會被覆蓋。如果當週週報在預定發布日晚上 7:00（台灣時間）前還沒上線，會由我們團隊手動發布。","rep.period":"報告期間","rep.run":"執行日期",
    "rep.pick":"選擇週次","pdf.btn":"下載 PDF","pdf.hint":"在列印視窗選「另存為 PDF」。","pdf.live":"Agent 品牌分析","pdf.week":"週報","pdf.made":"產生時間","pdf.warn":"AI 即時分析，未經人工查核。使用前請打開來源確認。","pdf.warnWeek":"即時 Agent 無法使用，這份是已核准的週報，可能包含其他品牌。","pdf.foot":"Breakfast Atlas · CDPS-EMI G1 · 課程專題，非各品牌官方報告","rep.src":"來源","rep.runTbd":"待確認","rep.backfill":"回溯補跑","rep.scheduled":"排程執行","rep.manual":"手動發布","rep.none":"尚無報告。","rep.qb":"對 Q Burger 的意義","rep.adv":"Q Burger 可以考慮（推論）","rep.events":"事件",
    "ap.ai":"A. AI 使用揭露","ap.src":"B. 資料來源與版權致謝","ap.learn":"C. 學習歷程",
    "tbl.district":"行政區","tbl.pop":"人口（人）","tbl.brand":"品牌","tbl.stores":"店數（家）","tbl.density":"每萬人門市數（家）","tbl.cov":"資料完整度",
    "ph":"暫置內容",
    "home.track":"Track 1 · 競合動態","home.title":"誰是<span class=\"hl\">台北早餐</span>之王？",
    "home.s1":"個品牌","home.s2":"個行政區","home.s3":"家門市","home.s4":"期週報","home.cta1":"看地圖","home.cta2":"問 Agent",
    "home.cardTitle":"各品牌台北門市數","home.cta3":"看 2 分鐘影片","home.mapTitle":"各區領先品牌","home.q":"研究問題","home.focal":"焦點品牌","home.mapNote":"顏色＝門市最多的品牌・顏色越濃＝領先越多・點行政區看各品牌家數・早安美芝城的清單不完整","an.densNote":"格子上的數字是每萬名戶籍人口的門市數。以 Q Burger 為例，0.34 表示該區每 1 萬人有 0.34 家 Q Burger。≥ 表示下限。","home.exec":"執行摘要","th.label":"本區用到的理論","th.analysis":"<b>市場共同性（MC）</b>：Chen（1996）p.118 公式 (1)・<b>AMC</b> 與 <b>RS</b>：Chen（1996）・<b>PARTS</b>：《Co-opetition》（1996），附加價值見 p.45・<b>平台策略</b>：《Platform Revolution》（2016）。","th.valuenet":"<b>價值網（Value Net）</b>：《Co-opetition》（1996）pp.17–20。以 Q Burger 為中心的顧客、供應商、競爭者與互補者。","th.insights":"每則洞察把門市地圖上的事實連到 <b>AMC／MC</b>（Chen 1996）或<b>價值網</b>（Co-opetition），並分開標示事實與推論。","th.conclusion":"答案用核對過的門市數；解釋用 <b>MC／RS</b>（Chen 1996）與<b>價值網</b>（Co-opetition）。",
    "an.storeMap":"門市分布","an.low":"少","an.high":"多","an.na":"無資料","an.noListing":"未查到門市","an.leadTitle":"各區領先品牌","an.leadLegend":"顏色＝門市最多的品牌・顏色越濃＝領先越多","an.leadInsight":"Q Burger 在 12 區中有 {n} 區門市數領先。","an.leadBy":"{b}領先 {n} 區：{list}。","an.tied":"平手：{list}。","an.tie":"平手","cov.complete":"完整","tbl.dash":"— ＝未查到門市或尚無資料，不代表 0 家。","map.showAll":"全部顯示","map.clear":"全部清除","cov.partial":"不完整（下限）","an.densTitle":"每萬人門市數","an.table":"行政區明細表",
    "an.noPoints":"收到含地址的門市清單後，門市位置會顯示在這裡。","an.noMap":"地圖無法載入（沒有網路連線）。",
    "an.pointsNote":"每個點代表一家門市。座標來自組員清單或 OpenStreetMap 地址查詢；查不到的門市會算進密度，但不畫在地圖上。",
    "an.boundaryNote":"行政區界線來源：<a href=\"https://data.gov.tw/dataset/7441\" target=\"_blank\" rel=\"noopener\">內政部國土測繪中心「鄉鎮市區界線(TWD97經緯度)」（data.gov.tw #7441）</a>・授權：<a href=\"https://data.gov.tw/licenses\" target=\"_blank\" rel=\"noopener\">政府資料開放授權條款-第1版</a>。",
    "an.boundaryAttr":"行政區界線：<a href=\"https://data.gov.tw/dataset/7441\" target=\"_blank\" rel=\"noopener\">內政部國土測繪中心（data.gov.tw #7441）</a>・<a href=\"https://data.gov.tw/licenses\" target=\"_blank\" rel=\"noopener\">政府資料開放授權條款-第1版</a>",
    "footer.credit":"© 2026 CDPS G1 · 地圖底圖 © OpenStreetMap 貢獻者 · 行政區界線：<a href=\"https://data.gov.tw/dataset/7441\" target=\"_blank\" rel=\"noopener\">內政部國土測繪中心（data.gov.tw #7441）</a>（<a href=\"https://data.gov.tw/licenses\" target=\"_blank\" rel=\"noopener\">政府資料開放授權條款-第1版</a>）",
    "an.approx":"約略位置（以巷定位）","agent.idle":"<p class=\"ag-hi\">👋 嗨！點一個品牌按鈕，我幫你查最新消息。</p><p class=\"ag-how\">選好之後，我會自動做這三件事：</p><ol class=\"ag-steps\"><li><span aria-hidden=\"true\">🔎</span><b>搜尋</b><small>找出近期新聞</small></li><li><span aria-hidden=\"true\">🧠</span><b>分析</b><small>看看對 Q Burger 有什麼意義</small></li><li><span aria-hidden=\"true\">💬</span><b>回答</b><small>顯示在這裡，並附上來源</small></li></ol>","agent.ask":"想了解哪個品牌？","agent.role":"從 Q Burger 的角度看新聞","vid.hook":"四家早餐店搶臺北，誰在哪一區領先？","vid.kick":"▶ 2 分鐘動畫","vid.lead":"店開得最多，就一定贏嗎？花 2 分鐘，看懂臺北的早餐地盤戰。","vid.sub":"字幕","vid.cap":"按播放後，字幕會顯示在這裡。","agent.faq":"常見問題","nav.faq":"常見問題","an.hint":"點地圖上的行政區或右邊的格子，兩邊會一起標出該區。","an.densTop":"四品牌合計：{a}門市最多（{n} 家）；{b}密度最高（每萬人 {x} 家）。","an.leads":"領先 {n} 區","an.leads0":"沒有領先","team.journey":"一路上學到什麼","team.read":"看自我介紹","team.close":"關閉","team.moved":"學習歷程已移到「團隊」區。"
  }
};

// Browsers can block storage when another site shows this page in an iframe, so never let it stop the page.
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* blocked: keep for this visit only */ } } };
const state = { hidden: new Set(), lang: store.get("lang") || "en", content: null, density: null, districts: null, selectedDistrict: null, reports: [], current: null };
const $ = (s) => document.querySelector(s);
const t = (k) => UI[state.lang][k] ?? k;
const loc = (o) => (o && typeof o === "object" && ("en" in o || "zh" in o)) ? (o[state.lang] ?? o.en ?? "") : (o ?? "");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Light markdown for Agent text: escape first, then **bold** and "* " / "- " bullets.
function mdLite(s) {
  const lines = esc(s).split(/\n/);
  let html = "", inList = false;
  for (let ln of lines) {
    ln = ln.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
    const m = ln.match(/^\s*[*-]\s+(.*)/);
    if (m) { if (!inList) { html += "<ul>"; inList = true; } html += `<li>${m[1]}</li>`; continue; }
    if (inList) { html += "</ul>"; inList = false; }
    if (ln.trim()) html += `<p>${ln}</p>`;
  }
  return html + (inList ? "</ul>" : "");
}

async function getJSON(path) {
  const r = await fetch(path, { cache: "no-cache" });
  if (!r.ok) throw new Error(path + " " + r.status);
  return r.json();
}

// ---------- render ----------
// Values from build_w14_site.py carry html:true (already escaped by the script); others are plain text.
// Data source line without member credits (credits live in Team / appendix).
const srcLine = (o) => state.lang === "zh" ? "人口：臺北市 2026 年 10 月戶籍人口（data.gov.tw #128370）。門市：各品牌官網與公開資料，麥味登與早安美芝城為 2026 年 12 月 12 日查核。" : "Population: Taipei registered population, Oct 2026 (data.gov.tw #128370). Stores: brand websites and public listings; My Warm Day and Good Morning MACC checked on 12 December 2026.";
const isHTML = (v) => v && typeof v === "object" && v.html;
const rich = (v) => (isHTML(v) ? loc(v) : esc(loc(v)));
// Remove who-did-what notes from section content (attribution belongs in Team and the AI disclosure only).
function clean(html, keepNotes) {
  let h = String(html ?? "");
  if (!keepNotes) h = h.replace(/<p class="note">[^<]*(AI translation|AI 翻譯|AI first draft|AI 初稿|Integration check)[\s\S]*?<\/p>/g, "");
  h = h.replace(/\s*[［\[]Integration check[^］\]]*[］\]]/g, "");
  if (state.lang === "en") h = h.replace(/<td>([^<]*[\u4e00-\u9fff][^<]*)<\/td>/g, (m, x) => `<td>${x.split(/[,、]\s*/).map((d) => DISTRICT_EN[d.replace(/區$/, "").trim()] || d).join(", ")}</td>`);
  return h;
}
function setText(id, val, isPh) {
  const el = document.getElementById(id);
  if (!el) return;
  const ph = isPh && !isHTML(val);
  el.innerHTML = (ph ? `<span class="ph-tag">${t("ph")}</span>` : "") + clean(rich(val), id === "collabText" || id === "apAI");
  el.classList.toggle("ph", !!ph);
}

function renderStatic() {
  document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
  $("#langBtn").textContent = state.lang === "en" ? "中文" : "EN";
}

function renderContent() {
  const c = state.content;
  if (!c) return;
  const ph = c.placeholder;
  ["summary", "conclusion", "mc", "parts", "platform", "valuenet", "collab"].forEach((k) => setText(k === "collab" ? "collabText" : k + "Text", c[k], ph));
  // Framework boxes with no member content yet: hide them (and their heading) instead of showing a placeholder.
  ["parts", "platform", "valuenet"].forEach((k) => {
    const box = document.getElementById(k + "Text"); if (!box) return;
    const txt = JSON.stringify(c[k] || "");
    const empty = !c[k] || /Placeholder|暫置/.test(txt);
    box.hidden = empty; const h = box.previousElementSibling; if (h && h.tagName === "H3") h.hidden = empty;
  });
  const noConc = !c.conclusion || /Placeholder|暫置/.test(JSON.stringify(c.conclusion));
  $("#conclusion").hidden = noConc;
  document.querySelectorAll('a[href="#conclusion"]').forEach((x) => { x.hidden = noConc; });
  const fw = document.getElementById("fwTables");
  if (fw) fw.innerHTML = c.framework_tables ? clean(loc(c.framework_tables)) : "";
  if (c.insights_html) { $("#insightList").outerHTML = `<div id="insightList" class="panel">${clean(loc(c.insights_html))}</div>`; }
  else {
    $("#insightList").innerHTML = (ph ? `<span class="ph-tag">${t("ph")}</span>` : "") + c.insights.map((i) => `<li>${esc(loc(i))}</li>`).join("");
    $("#insightList").classList.toggle("ph", ph);
  }
  $("#evidenceBox").innerHTML = typeof evidenceTable === "function" ? evidenceTable() : "";
  $("#execText").textContent = loc(c.exec);
  $("#agentFaq").innerHTML = (c.agent_faq || []).map((x) => `<details class="qa"><summary>${esc(loc(x.q))}</summary>${loc(x.a)}</details>`).join("");
  ["apAI:appendix_ai", "apSrc:appendix_sources", "apLearn:appendix_learning"].forEach((p) => {
    const [id, key] = p.split(":");
    setText(id, c[key], ph);
  });
  $("#teamGrid").innerHTML = c.team.map((m) => `
    <div class="card">
      ${m.video ? `<video controls preload="metadata" playsinline src="${esc(m.video)}"></video>` : `<div class="vid-ph">D-ID v2</div>`}
      <button class="tm-name" type="button" data-bio="${esc(m.name)}"><b>${esc(m.name)}</b><span class="role">${esc(loc(m.role))}</span><span class="tm-read">${t("team.read")} →</span></button>
    </div>`).join("");
  setTimeout(() => ["summaryText"].forEach((id) => clampLong(document.getElementById(id))), 0);
  if (typeof applyVisuals === "function") setTimeout(applyVisuals, 0);
  $("#glossaryList").innerHTML = c.glossary.filter((g) => !/^Term/.test(loc(g.term))).map((g) => `<div><dt>${esc(loc(g.term))}</dt><dd>${esc(loc(g.def)).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</dd></div>`).join("");
  const v = $("#mainVideo");
  if (c.video?.src && v.getAttribute("data-src") !== c.video.src) {
    v.setAttribute("data-src", c.video.src);
    v.innerHTML = `<source src="${esc(c.video.src)}" type="video/mp4">` +
      (c.video.en_vtt ? `<track kind="subtitles" srclang="en" label="English" src="${esc(c.video.en_vtt)}">` : "") +
      (c.video.zh_vtt ? `<track kind="subtitles" srclang="zh-Hant" label="中文" src="${esc(c.video.zh_vtt)}">` : "");
    for (const tr of v.textTracks) tr.addEventListener("cuechange", showCaption);
    v.load();
  }
  if (v.dataset.lang !== state.lang) { capLang = state.lang; $("#vidCap").textContent = t("vid.cap"); setCaptions(); }
  v.dataset.lang = state.lang;
  $("#footerText").textContent = loc(c.footer);
  $("#scheduleText").textContent = "⏱ " + loc(c.schedule);
}

// Subtitles sit in a line below the video so they never cover the picture; in full screen the player draws them itself.
let vidFull = false, capLang = "en";
function setCaptions() {
  for (const tr of $("#mainVideo").textTracks) tr.mode = tr.language.slice(0, 2) !== capLang ? "disabled" : vidFull ? "showing" : "hidden";
  document.querySelectorAll("[data-cap]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cap === capLang));
  showCaption();
}
function showCaption() {
  const tr = [...$("#mainVideo").textTracks].find((x) => x.language.slice(0, 2) === capLang), cue = tr?.activeCues?.[0];
  if (cue) $("#vidCap").textContent = cue.text.replace(/-\n/g, "-").replace(/\s*\n\s*/g, " ");
}
document.querySelector(".vid-sub-bar").addEventListener("click", (e) => { const b = e.target.closest("[data-cap]"); if (b) { capLang = b.dataset.cap; setCaptions(); } });
// A language picked in the player's own menu also goes to the line below the video.
$("#mainVideo").textTracks.addEventListener("change", () => {
  const tr = !vidFull && [...$("#mainVideo").textTracks].find((x) => x.mode === "showing");
  if (tr) { capLang = tr.language.slice(0, 2); setCaptions(); }
});
document.addEventListener("fullscreenchange", () => { vidFull = document.fullscreenElement === $("#mainVideo"); setCaptions(); });
$("#mainVideo").addEventListener("webkitbeginfullscreen", () => { vidFull = true; setCaptions(); });
$("#mainVideo").addEventListener("webkitendfullscreen", () => { vidFull = false; setCaptions(); });

// District tile map: approximate geographic layout of Taipei's 12 districts.
const LAYOUT = [
  ["北投", "士林", "內湖", null],
  ["大同", "中山", "松山", "南港"],
  ["萬華", "中正", "大安", "信義"],
  [null, "文山", null, null],
];
const DISTRICT_EN = { 北投:"Beitou", 士林:"Shilin", 內湖:"Neihu", 大同:"Datong", 中山:"Zhongshan", 松山:"Songshan", 南港:"Nangang", 萬華:"Wanhua", 中正:"Zhongzheng", 大安:"Da'an", 信義:"Xinyi", 文山:"Wenshan" };
const dName = (d) => (state.lang === "en" ? DISTRICT_EN[d] || d : d + "區");

function densityFor(brand) {
  const d = state.density;
  const out = {};
  for (const dist of Object.keys(d.population)) {
    const rows = d.stores.filter((r) => r.district === dist && (brand === "ALL" || r.brand === brand));
    const complete = rows.length > 0 && rows.every((r) => r.coverage === "complete");
    const n = rows.reduce((a, r) => a + (r.count ?? 0), 0);
    // Partial lists still give a lower bound; only show nothing when there is no usable number.
    const usable = complete || (n > 0 && rows.some((r) => r.coverage !== "missing"));
    out[dist] = { n, complete, per10k: usable ? (n / d.population[dist]) * 10000 : null };
  }
  return out;
}

// Leading brand per district (store count). margin = (top - second) / total, 0..1.
function leadersBy() {
  const d = state.density, out = {};
  for (const dist of Object.keys(d.population)) {
    const c = d.brands.map((b) => ({ id: b.id, n: d.stores.filter((r) => r.district === dist && r.brand === b.id).reduce((a, r) => a + (r.count || 0), 0) })).sort((a, b) => b.n - a.n);
    const total = c.reduce((a, x) => a + x.n, 0);
    const tie = !total || c[0].n === c[1].n;
    out[dist] = { brand: tie ? null : c[0].id, top: c[0].n, total, margin: tie ? 0 : (c[0].n - c[1].n) / total, tied: c.filter((x) => x.n === c[0].n).map((x) => x.id) };
  }
  return out;
}
function renderMapInsight(lead) {
  const d = state.density, box = $("#mapInsight");
  if (!box || !lead) return;
  const n = Object.values(lead).filter((x) => x.brand === "qburger").length;
  const sep = state.lang === "zh" ? "、" : ", ", names = (f) => Object.entries(lead).filter(([, x]) => f(x)).map(([dist]) => dName(dist));
  const byBrand = d.brands.filter((b) => b.id !== "qburger").map((b) => ({ b, list: names((x) => x.brand === b.id) })).filter((x) => x.list.length).sort((a, b) => b.list.length - a.list.length);
  const ties = Object.entries(lead).filter(([, x]) => !x.brand && x.total).map(([dist, x]) => `${dName(dist)}${state.lang === "zh" ? "（" : " ("}${x.tied.map(SHORTN).join(state.lang === "zh" ? "、" : " and ")}${state.lang === "zh" ? "）" : ")"}`);
  const row = (color, name, count, list) => `<li><span class="lb-name"><i style="background:${color}"></i>${esc(name)}</span><span class="lb-n">${esc(count)}</span><span class="lb-d">${esc(list)}</span></li>`;
  const short = (dists) => dists.map((x) => (state.lang === "zh" ? x.replace(/區$/, "") : x)).join(sep);
  const qb = d.brands.find((b) => b.id === "qburger");
  box.innerHTML = `<b>${esc(t("an.leadInsight").replace("{n}", n))}</b><ul class="lead-list">` +
    [{ b: qb, list: names((x) => x.brand === "qburger") }, ...byBrand].map((x) => row(brandColor(x.b.id), loc(x.b.name), t("an.leads").replace("{n}", x.list.length), short(x.list))).join("") +
    (ties.length ? row("#9a918a", t("an.tie"), state.lang === "zh" ? `${ties.length} 區` : String(ties.length), ties.join(sep)) : "") + "</ul>";
  const ans = $("#homeAnswer"); if (ans) ans.innerHTML = box.innerHTML;
  renderHomeMap(lead);
}
// Homepage map: each district filled with its leading brand's colour (darker = bigger lead), name and leader written inside.
let hmap = null, hlayers = null;
const SHORTN = (id) => ({ qburger: "Q Burger", mwd: state.lang === "zh" ? "麥味登" : "My Warm Day", laya: state.lang === "zh" ? "拉亞" : "Laya", macc: state.lang === "zh" ? "美芝城" : "MACC" }[id] || id);
const LABEL_NUDGE = { 中山: [0.012, -0.012], 松山: [-0.004, 0.012], 大同: [0.006, -0.003], 信義: [-0.006, 0.008], 萬華: [-0.004, -0.008], 中正: [0.004, 0.002], 大安: [-0.004, 0.006] };
function renderHomeMap(lead) {
  const box = $("#homeMap"), LF = window.L, d = state.density;
  if (!box || !LF || !LF.map || !state.districts?.features?.length) return;
  if (!hmap) {
    box.innerHTML = "";
    hmap = LF.map(box, { scrollWheelZoom: false, zoomSnap: 0.25, attributionControl: true }).setView([25.08, 121.56], 11);
    LF.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, className: "soft-tiles", attribution: "© OpenStreetMap contributors" }).addTo(hmap);
  }
  if (hlayers) hlayers.remove();
  hlayers = LF.layerGroup().addTo(hmap);
  const counts = (dist) => d.brands.map((b) => {
    const r = d.stores.find((x) => x.district === dist && x.brand === b.id), n = r?.count || 0, full = r?.coverage === "complete";
    return `${esc(loc(b.name))}: ${full || n ? (full ? "" : "≥") + n : t("an.noListing")}`;
  }).join("<br>");
  const gj = LF.geoJSON(state.districts, {
    style: (f) => { const x = lead[f.properties.district] || {}; return { color: "#fff", weight: 2, fillColor: x.brand ? mapColor(x.brand) : "#9a918a", fillOpacity: x.brand ? Math.min(0.9, 0.38 + x.margin * 1.1) : 0.3 }; },
    onEachFeature: (f, layer) => { const dist = f.properties.district; layer.bindPopup(`<b>${esc(dName(dist))}</b><br>${counts(dist)}`); },
  }).addTo(hlayers);
  gj.eachLayer((layer) => {
    const dist = layer.feature.properties.district, x = lead[dist] || {};
    let c = layer.getBounds().getCenter(); const nd = LABEL_NUDGE[dist]; if (nd) c = LF.latLng(c.lat + nd[0], c.lng + nd[1]);
    LF.tooltip({ permanent: true, direction: "center", className: "map-label", interactive: false }).setLatLng(c)
      .setContent(`${esc(state.lang === "zh" ? dist : dName(dist))}<small>${esc(!x.brand ? t("an.tie") : x.brand === "mwd" && state.lang === "en" ? "MWD" : SHORTN(x.brand))}</small>`).addTo(hlayers);
  });
  hmap.fitBounds(gj.getBounds(), { padding: [6, 6] });
  setTimeout(() => hmap.invalidateSize(), 50);
  const hl = $("#homeLegend");
  const leaders = [...new Set(Object.values(lead).map((x) => x.brand).filter(Boolean))];
  if (hl) hl.innerHTML = d.brands.filter((b) => leaders.includes(b.id)).map((b) => `<span><i style="background:${mapColor(b.id)}"></i>${esc(loc(b.name))}${b.id === "mwd" && state.lang === "en" ? " (MWD)" : ""}</span>`).join("") + `<span class="note">${esc(t("home.mapNote"))}</span>`;
}
function leadCell(dist, x, interactive) {
  const bg = x.brand ? `color-mix(in srgb, ${brandColor(x.brand)} ${Math.round(35 + x.margin * 65)}%, var(--surface))` : "var(--c0)";
  const strong = x.brand && x.margin >= 0.25;
  const SHORT = { qburger: "Q Burger", mwd: state.lang === "zh" ? "麥味登" : "MWD", laya: state.lang === "zh" ? "拉亞" : "Laya", macc: state.lang === "zh" ? "美芝城" : "MACC" };
  const bn = x.brand ? SHORT[x.brand] || x.brand : t("an.tie");
  const on = state.selectedDistrict === dist;
  const attrs = interactive ? ` data-district="${esc(dist)}" role="button" tabindex="0" aria-pressed="${on}"` : "";
  return `<div class="dcell${interactive && on ? " selected" : ""}"${attrs} style="background:${bg};color:${strong ? "#fff" : "var(--text)"}" title="${esc(dName(dist))}: ${esc(bn)} ${x.top} / ${x.total}">
      ${esc(dName(dist))}<small>${esc(bn)} ${x.top}/${x.total}</small></div>`;
}

function renderMap() {
  const d = state.density;
  if (!d) return;
  const sel = $("#brandSel");
  const cur = sel.value || "ALL";
  sel.innerHTML = `<option value="ALL">${t("an.all")}</option>` + d.brands.map((b) => `<option value="${esc(b.id)}">${esc(loc(b.name))}</option>`).join("");
  sel.value = cur;
  const lead = null;
  renderMapInsight(leadersBy());
  $("#mapTitle").textContent = t(lead ? "an.leadTitle" : "an.densTitle");
  $("#densLegend").hidden = !!lead;
  $("#leadLegend").hidden = !lead;
  if (lead) $("#leadLegend").innerHTML = d.brands.map((b) => `<span><i style="background:${brandColor(b.id)}"></i>${esc(loc(b.name))}</span>`).join("") + `<span class="note">${esc(t("an.leadLegend"))}</span>`;
  const vals = densityFor(cur);
  const nums = Object.values(vals).map((v) => v.per10k).filter((x) => x != null);
  const max = Math.max(...nums, 0.0001);
  $("#districtMap").innerHTML = LAYOUT.flat().map((dist) => {
    if (!dist) return `<div class="dcell empty"></div>`;
    const v = vals[dist];
    if (lead) return leadCell(dist, lead[dist], true);
    const step = v.per10k == null ? 0 : Math.min(5, 1 + Math.floor((v.per10k / max) * 4.999));
    const dark = step >= 4;
    const selCls = state.selectedDistrict === dist ? " selected" : "";
    return `<div class="dcell${selCls}" data-district="${esc(dist)}" role="button" tabindex="0" aria-pressed="${state.selectedDistrict === dist ? "true" : "false"}" style="background:var(--c${step});color:${step === 5 ? "var(--on5)" : dark ? "#fff" : "var(--text)"}" title="${esc(dName(dist))}: ${v.per10k == null ? "—" : v.per10k.toFixed(2)}">
      ${esc(dName(dist))}<small>${v.per10k == null ? "—" : (v.complete ? "" : "≥") + v.per10k.toFixed(2)}</small>${v.per10k == null ? "" : `<small class="dn">${(v.complete ? "" : "≥") + v.n}${state.lang === "zh" ? " 家" : " stores"}</small>`}</div>`;
  }).join("");
  const ranked = Object.entries(vals).filter(([, v]) => v.per10k != null), byN = [...ranked].sort((a, b) => b[1].n - a[1].n)[0], byD = [...ranked].sort((a, b) => b[1].per10k - a[1].per10k)[0];
  $("#densTop").hidden = cur !== "ALL" || !byN;
  if (byN) $("#densTop").textContent = t("an.densTop").replace("{a}", dName(byN[0])).replace("{n}", "≥" + byN[1].n).replace("{b}", dName(byD[0])).replace("{x}", "≥" + byD[1].per10k.toFixed(2));
  const rows = Object.keys(d.population).map((dist) => {
    const v = vals[dist];
    return `<tr><td>${esc(dName(dist))}</td><td>${d.population[dist].toLocaleString()}</td><td>${v.per10k == null ? "—" : v.n.toLocaleString()}</td><td>${v.per10k == null ? "—" : v.per10k.toFixed(2)}</td><td>${esc(t(v.complete ? "cov.complete" : "cov.partial"))}</td></tr>`;
  }).join("");
  $("#densityTable").innerHTML = `<caption class="note">${d.placeholder ? `<span class="ph-tag">${t("ph")}</span>` : ""}${esc(srcLine())}<br>${esc(t("tbl.dash"))}</caption>
    <tr><th>${t("tbl.district")}</th><th>${t("tbl.pop")}</th><th>${t("tbl.stores")}</th><th>${t("tbl.density")}</th><th>${t("tbl.cov")}</th></tr>${rows}`;
  const rsEmpty = !d.rs || d.rs.rows.every((r) => r.vals.every((x) => /^TBD$|^—?$/.test(String(x).trim())));
  $("#rsTable").closest(".table-wrap").hidden = rsEmpty;
  if (d.rs && !rsEmpty) {
    $("#rsTable").innerHTML = `<tr><th>${t("tbl.brand")}</th>${d.rs.cols.map((c) => `<th>${esc(loc(c))}</th>`).join("")}</tr>` +
      d.rs.rows.map((r) => `<tr><td>${esc(loc(r.brand))}</td>${r.vals.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("");
  }
  renderAccess();
  $("#agentBrands").innerHTML = d.brands.map((b) => `<button data-brand="${esc(b.id)}" style="--b:${brandColor(b.id)}"><i aria-hidden="true"></i>${esc(loc(b.name))}</button>`).join("");
}

// ---------- reports ----------
const repName = (r) => { const w = (r.file || "").match(/W(\d+)/); return (w ? `W${w[1]} · ` : "") + (r.period || "").replace(/\d{4}-(\d\d)-(\d\d)/g, "$1/$2"); };
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "");
function renderReportList() {
  const box = $("#reportList");
  if (!state.reports.length) { box.innerHTML = `<p class="note">${t("rep.none")}</p>`; $("#reportView").innerHTML = ""; return; }
  const cur = state.current?.file;
  box.innerHTML = `<label for="repSel">${t("rep.pick")}</label><select id="repSel">${state.reports.map((r) => `<option value="${esc(r.file)}"${cur === r.file ? " selected" : ""}>${esc(repName(r))}</option>`).join("")}</select>`;
}

async function openReport(file) {
  const meta = state.reports.find((r) => r.file === file);
  try {
    const rep = await getJSON("data/reports/" + file);
    state.current = { file, rep, meta };
  } catch (e) {
    state.current = { file, rep: null, meta };
  }
  renderReportList();
  renderReport();
}

function reportHTML(rep, meta) {
  if (!rep) return `<p class="note">Report file missing.</p>`;
  const adv = state.content?.report_advice?.[meta?.file];
  const src = rep.run_source === "backfill" ? t("rep.backfill") : /^manual/.test(rep.run_source || "") ? t("rep.manual") : t("rep.scheduled");
  return `<p><span class="tag">${esc(src)}</span> ${t("rep.period")}: <b>${esc(rep.period)}</b> · ${t("rep.run")}: ${isDate(rep.run_date) ? esc(rep.run_date) : t("rep.runTbd")}</p>
    ${rep.placeholder ? `<p><span class="ph-tag">${t("ph")}</span></p>` : ""}
    <h3>${t("rep.qb")}</h3><p>${esc(loc(rep.q_burger_implication))}</p>${adv ? `<div class="rep-adv"><b>💡 ${t("rep.adv")}</b><p>${esc(loc(adv))}</p></div>` : ""}
    <h3>${t("rep.events")}</h3><ul class="ev-list">${(rep.events || []).map((e) => `<li><span class="ev-date">${esc((e.date || "").slice(5).replace("-", "/"))}</span><div><b>${esc(e.brand)}</b><br>${esc(loc(e.summary))} ${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${t("rep.src")} ↗</a>` : ""}</div></li>`).join("") || "<li>—</li>"}</ul>`;
}
function renderReport() { const c = state.current; $("#reportView").innerHTML = c ? reportHTML(c.rep, c.meta) + (c.rep ? pdfButton("report") : "") : ""; }

// ---------- PDF export: fills a one-page layout and opens the browser's print window (Save as PDF) ----------
const pdfButton = (kind) => `<p class="pdf-row"><button type="button" class="pdf-btn" data-pdf="${kind}">⬇ ${t("pdf.btn")}</button><span class="note">${t("pdf.hint")}</span></p>`;
let agentPdf = null;
function showAgent(html, info) {
  agentPdf = { html, when: new Date(), ...info };
  $("#agentOut").innerHTML = html + pdfButton("agent");
}
function exportPdf(kind) {
  const c = state.current, weekly = (rep, meta) => ({ title: `${t("pdf.week")} ${repName(meta)}`, file: `Breakfast-Atlas_${meta.file.replace(".json", "")}`, html: reportHTML(rep, meta), when: new Date() });
  const doc = kind === "report" ? c?.rep && weekly(c.rep, c.meta) : agentPdf;
  if (!doc) return;
  const d = doc.when, two = (n) => String(n).padStart(2, "0"), day = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  let el = $("#printDoc");
  if (!el) { el = document.createElement("article"); el.id = "printDoc"; document.body.append(el); }
  el.innerHTML = `<header><b>Breakfast Atlas</b><span>${t("pdf.made")}: ${day} ${two(d.getHours())}:${two(d.getMinutes())}</span></header>
    <h1>${esc(doc.title)}</h1>${doc.warn ? `<p class="pd-warn">⚠ ${esc(doc.warn)}</p>` : ""}<div class="pd-body">${doc.html}</div>
    <footer>${t("pdf.foot")}<br>${esc(location.origin + location.pathname)}</footer>`;
  const title = document.title;
  document.title = doc.file || `Breakfast-Atlas_${doc.brand}_${day}`;  // the browser suggests this as the file name
  document.body.classList.add("printing");
  window.addEventListener("afterprint", () => { document.title = title; document.body.classList.remove("printing"); }, { once: true });
  window.print();
}

// ---------- agent ----------
let lastAgentPayload = null;
let agentRequestId = 0;

// Course-only access. The ID stays in this browser tab and is checked by the service, never here.
let idLeft = null;
const courseId = () => { try { return sessionStorage.getItem("courseId") || ""; } catch { return ""; } };
function setCourseId(id, left) {
  try { id ? sessionStorage.setItem("courseId", id) : sessionStorage.removeItem("courseId"); } catch { /* private mode */ }
  idLeft = id && Number.isFinite(left) ? left : null;
}
function renderAccess(msg = "") {
  const box = $("#agentAccess");
  if (!box) return;
  box.hidden = !CONFIG.AGENT_LOGIN;
  if (box.hidden) return;
  box.innerHTML = idLeft !== null
    ? `<p class="ag-ok"><span>🔓 ${esc(t("id.ok").replace("{n}", idLeft))}</span><button type="button" id="idOut">${t("id.out")}</button></p><p class="note">${t("id.use")}</p>`
    : `<form id="idForm"><label for="idIn">🔒 ${t("id.label")}</label><div><input id="idIn" inputmode="numeric" autocomplete="off" maxlength="12" required aria-describedby="idMsg"><button type="submit">${t("id.go")}</button></div><p class="note" id="idMsg" role="status">${esc(msg || t("id.hint"))}</p></form>`;
}
async function checkId(id) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(CONFIG.AGENT_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ topic: "check_access", id }), signal: controller.signal });
    const r = await res.json();
    if (r.ok === true) { setCourseId(id, r.remaining); return ""; }
    if (r.error === "ACCESS_DENIED") { setCourseId(""); return t("id.denied"); }
    return t("id.fail");
  } catch { return t("id.fail"); } finally { clearTimeout(timer); }
}
document.addEventListener("submit", async (e) => {
  if (e.target.id !== "idForm") return;
  e.preventDefault();
  const id = $("#idIn").value.replace(/\s/g, ""), btn = e.target.querySelector("button");
  if (!id) return;
  btn.disabled = true; $("#idMsg").textContent = t("id.checking");
  renderAccess(await checkId(id));
  ($("#idIn") || $("#idOut")).focus();
});
document.addEventListener("click", (e) => { if (e.target.id === "idOut") { setCourseId(""); renderAccess(); $("#idIn").focus(); } });

// Live answers stay in memory, so switching language never asks the service again by itself.
const liveAnswers = {};
let agentBusy = 0;  // id of the live request still waiting
async function askAgent(payload, langSwitch = false) {
  if (langSwitch && agentBusy && agentBusy === agentRequestId) return;  // let the running request finish
  lastAgentPayload = { ...payload };
  agentPdf = null;
  const brandObj = state.density?.brands.find((b) => b.id === payload.brand), brandName = brandObj ? loc(brandObj.name) : "";
  const pdfTitle = `${t("pdf.live")}${brandName ? `${state.lang === "zh" ? "：" : ": "}${brandName}` : ""}`;
  const requestId = ++agentRequestId, askedLang = state.lang;
  const out = $("#agentOut");
  if (langSwitch && payload.type === "brand") {
    const same = liveAnswers[payload.brand + state.lang], other = liveAnswers[payload.brand + (state.lang === "zh" ? "en" : "zh")];
    if (same) return showAgent(same, { title: pdfTitle, brand: payload.brand, warn: t("pdf.warn") });
    if (other) {
      out.innerHTML = `<p class="note">${t("id.other")}</p><p><button type="button" data-brand="${esc(payload.brand)}">${t("id.again")}</button>${CONFIG.AGENT_LOGIN ? ` <small>${t("id.cost")}</small>` : ""}</p>${other}`;
      return;
    }
  }
  out.innerHTML = `<p><span class="spinner"></span>${t("agent.searching")}</p>`;

  const unavailable = state.lang === "zh"
    ? "即時 Agent 與週報目前都無法讀取，請稍後再試。"
    : "The live Agent and the weekly reports cannot be loaded right now. Please try again later.";

  const safeLink = (value, label) => {
    try {
      const url = new URL(value);
      if (url.protocol !== "https:") return "";
      return `<a href="${esc(url.href)}" target="_blank" rel="noopener">${esc(label || url.href)}</a>`;
    } catch {
      return "";
    }
  };

  // The current live endpoint handles brand news.
  const liveBrand = CONFIG.AGENT_BRANDS.includes(payload.brand);
  let locked = CONFIG.AGENT_LOGIN && liveBrand ? (idLeft === null ? "id.need" : idLeft === 0 ? "id.limit" : "") : "";
  if (CONFIG.AGENT_URL && payload.type === "brand" && liveBrand && !locked && !langSwitch) {
    agentBusy = requestId;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.AGENT_TIMEOUT_MS);

    try {
      const response = await fetch(CONFIG.AGENT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ topic: "brand_news", brand: payload.brand, lang: askedLang, ...(CONFIG.AGENT_LOGIN ? { id: courseId() } : {}) }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (CONFIG.AGENT_LOGIN) {
        if (result.error === "ACCESS_DENIED") { locked = "id.need"; setCourseId(""); }
        else if (result.error === "DAILY_LIMIT") { locked = "id.limit"; idLeft = 0; }
        else if (Number.isFinite(result.remaining)) idLeft = result.remaining;
        renderAccess();
      }
if (requestId !== agentRequestId) return;
      const summary = typeof result.summary === "string" ? result.summary.trim() : "";

      if (result.ok === true && result.mode === "live" && summary) {
        const sources = Array.isArray(result.sources) ? result.sources : [];
        const links = sources.map((source) => {
          const link = safeLink(source.source_url, source.title);
          return link
            ? `<li>${link} ${esc(source.published_at || "")}</li>`
            : "";
        }).join("");
        const label = state.lang === "zh"
          ? "AI 即時分析，未人工查核"
          : "Live AI analysis, not manually verified";

        liveAnswers[payload.brand + askedLang] = `<p class="note">${esc(label)}</p>${mdLite(summary)}` + (links ? `<ul class="ag-src">${links}</ul>` : "");
        if (askedLang !== state.lang) { agentBusy = 0; return askAgent(payload, true); }
        showAgent(liveAnswers[payload.brand + askedLang], { title: pdfTitle, brand: payload.brand, warn: t("pdf.warn") });
        return;
      }

      if (result.ok === true && result.mode === "fallback" && summary) {
        const period = [result.period?.start, result.period?.end]
          .filter(Boolean).join(" – ");
        const dates = [result.run_date, period].filter(Boolean).join(" · ");
        const link = safeLink(result.report_url);

        showAgent(`<p class="note">${t("agent.fallback")}</p>` +
          `${mdLite(summary)}` +
          (dates ? `<p class="note">${esc(dates)}</p>` : "") +
          (link ? `<p>${link}</p>` : ""), { title: t("pdf.week"), file: "Breakfast-Atlas_weekly-report", warn: t("pdf.warnWeek") });
        return;
      }
    } catch (error) {
      console.warn("Agent request failed, using website fallback:", error.message);
    } finally {
      clearTimeout(timer);
      if (agentBusy === requestId) agentBusy = 0;
    }
  }

  if (payload.district) {
    const answer = state.content?.district_fallback?.[payload.district];
    out.innerHTML = answer
      ? `<p class="note">${t("agent.fallback")}</p><p>${esc(loc(answer))}</p>`
      : `<p class="note">${esc(unavailable)}</p>`;
    return;
  }

  const candidates = [...state.reports].sort(
    (a, b) => (b.period || "").localeCompare(a.period || "")
  );

  for (const meta of candidates) {
    try {
      const report = await getJSON("data/reports/" + meta.file);
      if (
        report.approved === true &&
        report.placeholder === false &&
        (report.events || []).some((e) => !brandObj || e.brand === brandObj.name.en)
      ) {
        if (requestId !== agentRequestId) return;
        const why = locked && brandObj ? `${t(locked)} ${t("id.week").replace("{b}", brandName)}` : brandObj ? t(liveBrand ? "agent.fbBrand" : "agent.noLive").replace("{b}", brandName) : t("agent.fallback");
        showAgent(`<p class="note">${esc(why)}</p>` + reportHTML(report, meta),
          { title: `${t("pdf.week")} ${repName(meta)}`, file: `Breakfast-Atlas_${meta.file.replace(".json", "")}`, warn: t("pdf.warnWeek") });
        return;
      }
    } catch (error) {
      console.warn("Could not load fallback report:", meta.file);
    }
  }

  out.innerHTML = `<p class="note">${esc(brandObj && !liveBrand && candidates.length ? t("agent.noNews").replace("{b}", brandName) : unavailable)}</p>`;
}

// ---------- audio guide ----------
let speaking = null;
function pickVoice(lang) {
  const vs = speechSynthesis.getVoices();
  if (lang === "zh") return vs.find((v) => /Yating/i.test(v.name)) || vs.find((v) => /zh[-_]TW/i.test(v.lang)) || vs.find((v) => /^zh/i.test(v.lang));
  return vs.find((v) => /en[-_]GB/i.test(v.lang) && /\b(male|george|ryan|daniel|thomas)\b/i.test(v.name)) || vs.find((v) => /en[-_]GB/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang));
}
function speak(btn) {
  if (!("speechSynthesis" in window)) return;
  if (speaking === btn) { speechSynthesis.cancel(); return; }
  speechSynthesis.cancel();
  const sec = document.getElementById(btn.dataset.speak);
  const text = [...sec.querySelectorAll("h2,h3,p,li,.card b,.card span")].filter((e) => !e.closest(".srcs") && !e.parentElement.closest("p,li") && !e.querySelector(":scope > p")).map((e) => e.textContent.replace(t("ph"), "")).join(". ");
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice(state.lang);
  if (v) u.voice = v;
  u.lang = state.lang === "zh" ? "zh-TW" : "en-GB";
  u.onend = u.onerror = () => { speaking = null; btn.textContent = t("ui.listen"); };
  speaking = btn; btn.textContent = t("ui.stop");
  speechSynthesis.speak(u);
}

// ---------- motion ----------
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
function countUp(el, target) {
  if (target == null) { el.textContent = "—"; return; }
  if (REDUCED || document.hidden || el.dataset.done == String(target)) { el.textContent = target; return; }
  el.dataset.done = String(target);
  const t0 = performance.now(), dur = 900;
  const step = (now) => { const k = Math.min(1, (now - t0) / dur); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  setTimeout(() => (el.textContent = target), dur + 150);  // final value even if frames are paused
}
function setupReveal() {
  const els = document.querySelectorAll("section:not(.hero) > *, .hero > *");
  // Never risk hidden content: skip motion when it is off, unsupported, or the page starts in a background tab.
  if (REDUCED || document.hidden || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((el, i) => { el.classList.add("reveal"); el.style.transitionDelay = (el.parentElement.classList.contains("hero") ? i * 0.12 : 0) + "s"; io.observe(el); });
  // Safety net: if the observer never fires (some embedded or background views), show everything.
  setTimeout(() => { if (!document.querySelector(".reveal.in")) els.forEach((el) => el.classList.add("in")); }, 1500);
  document.addEventListener("visibilitychange", () => { if (document.hidden) els.forEach((el) => el.classList.add("in")); });
}

// ---------- wiring ----------
// ---------- brand colours, hero bars, store map ----------
// The maps stay light in both themes, so their colours do not change with the theme.
const MAP_COLORS = { qburger: "#d85a30", mwd: "#185fa5", laya: "#534ab7", macc: "#0f6e56" };
const mapColor = (id) => MAP_COLORS[id] || "#888";
const brandColor = (id) => getComputedStyle(document.documentElement).getPropertyValue("--" + id).trim() || "#888";
function brandCounts() {
  const d = state.density; const out = {};
  if (!d) return out;
  for (const b of d.brands) out[b.id] = d.stores.filter((r) => r.brand === b.id).reduce((a, r) => a + (r.count || 0), 0);
  return out;
}
// "≥" for a brand whose store list is incomplete (its count is a lower bound).
const LB = (id) => ((state.density?.stores || []).some((s) => s.brand === id && s.coverage !== "complete") ? "≥" : "");
function renderHero() {
  const d = state.density;
  if (!d) return;
  const counts = brandCounts();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const max = Math.max(...Object.values(counts), 1);
  countUp($("#statStores"), d.placeholder ? null : total);
  countUp($("#statReports"), state.reports.length || null);
  $("#brandBars").innerHTML = d.brands.map((b) => `<div class="brand-row"><span class="dot" style="background:${brandColor(b.id)}"></span>
    <span class="bn">${esc(loc(b.name))}${b.id === "qburger" ? `<span class="focal">${t("home.focal")}</span>` : ""}</span>
    <span class="bar"><i data-w="${(counts[b.id] / max) * 100}%" style="width:0;background:${brandColor(b.id)}"></i></span><span class="cnt">${LB(b.id)}${counts[b.id]}</span></div>`).join("");
  setTimeout(() => document.querySelectorAll("#brandBars .bar i").forEach((i) => (i.style.width = i.dataset.w)), 60);
  $("#brandBarsNote").innerHTML = d.placeholder ? `<span class="ph-tag">${t("ph")}</span>` : esc(t("an.lowerBound")) + " " + esc(srcLine());
  $("#brandChips").innerHTML = `<button class="chip" data-chipall="1">${t("map.showAll")}</button><button class="chip" data-chipall="0">${t("map.clear")}</button>` + d.brands.map((b) => {
    const n = (d.store_points || []).filter((p) => p.brand === b.id).length;
    const total = (d.stores || []).filter((s) => s.brand === b.id).reduce((x, s) => x + (s.count || 0), 0);
    const label = n === total ? `${LB(b.id)}${total}${state.lang === "zh" ? " 家" : " stores"}` : t("map.pins").replace("{t}", LB(b.id) + total).replace("{n}", n);
    return `<button class="chip" data-chip="${esc(b.id)}" aria-pressed="${state.hidden.has(b.id) ? "false" : "true"}"><span class="dot" style="background:${mapColor(b.id)}"></span>${esc(loc(b.name))} <small>${label}</small></button>`;
  }).join("");
}
let lmap = null, layers = {}, districtLayer = null, districtLayers = {}, districtNames = [];
function districtStyle(dist, hovered = false) {
  const selected = state.selectedDistrict === dist;
  const accent = MAP_COLORS.qburger;
  if (selected) {
    return {
      color: "#2b2118",
      weight: 3.5,
      opacity: 0.95,
      dashArray: null,
      fillColor: accent,
      fillOpacity: 0.14,
    };
  }
  // No fill on the big map: store dots already carry the four brand colours.
  const fillColor = "#2b2118", fillOpacity = 0.02;
  return {
    color: "#5b4f45",
    weight: hovered ? 3.2 : 2.2,
    opacity: hovered ? 0.95 : 0.8,
    dashArray: null,
    fillColor,
    fillOpacity: hovered ? fillOpacity + 0.06 : fillOpacity,
  };
}
function updateDistrictStyles() {
  for (const [dist, layer] of Object.entries(districtLayers)) {
    layer.setStyle(districtStyle(dist));
  }
  if (state.selectedDistrict && districtLayers[state.selectedDistrict]) {
    districtLayers[state.selectedDistrict].bringToFront();
  }
}
function updateDistrictCells() {
  document.querySelectorAll("#districtMap .dcell[data-district]").forEach((el) => {
    const active = el.dataset.district === state.selectedDistrict;
    el.classList.toggle("selected", active);
    el.setAttribute("aria-pressed", active ? "true" : "false");
  });
}
function selectDistrict(dist) {
  state.selectedDistrict = state.selectedDistrict === dist ? null : dist;
  updateDistrictStyles();
  updateDistrictCells();
}
function renderDistrictBoundaries() {
  const LF = window.L;
  if (!lmap || !LF) return;
  if (districtLayer) { districtLayer.remove(); districtLayer = null; }
  districtLayers = {}; districtNames.forEach((x) => x.remove()); districtNames = [];
  if (!state.districts?.features?.length) return;
  if (!lmap.getPane("districtPane")) {
    const pane = lmap.createPane("districtPane");
    pane.style.zIndex = 390; // above tiles (200), below store markers (400)
  }
  districtLayer = LF.geoJSON(state.districts, {
    pane: "districtPane",
    attribution: t("an.boundaryAttr"),
    style: (feat) => districtStyle(feat?.properties?.district),
    onEachFeature: (feat, layer) => {
      const dist = feat?.properties?.district;
      if (!dist) return;
      districtLayers[dist] = layer;
      let c = layer.getBounds().getCenter(); const nd = LABEL_NUDGE[dist]; if (nd) c = LF.latLng(c.lat + nd[0], c.lng + nd[1]);
      districtNames.push(LF.tooltip({ permanent: true, direction: "center", className: "map-label store-label", interactive: false }).setLatLng(c).setContent(esc(state.lang === "zh" ? dist : dName(dist))));
      layer.on("mouseover", () => { if (state.selectedDistrict !== dist) layer.setStyle(districtStyle(dist, true)); });
      layer.on("mouseout", () => { if (state.selectedDistrict !== dist) layer.setStyle(districtStyle(dist, false)); });
      layer.on("click", (ev) => { LF.DomEvent.stopPropagation(ev); selectDistrict(dist); });
    },
  }).addTo(lmap);
  districtNames.forEach((x) => x.addTo(lmap));
  updateDistrictStyles();
}
function renderStoreMap() {
  const box = $("#storeMap"), d = state.density;
  $("#storeMapNote").innerHTML = `${esc(t("an.pointsNote"))} ${t("an.boundaryNote")}`;
  const LF = window.L;  // Leaflet (our own loc() helper is for translations)
  if (!LF || !LF.map) { box.innerHTML = `<div class="map-empty">${t("an.noMap")}</div>`; return; }
  if (!lmap) {
    lmap = LF.map(box, { scrollWheelZoom: false, zoomControl: true, zoomSnap: 0.25 }).setView([25.06, 121.55], 12);
    LF.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, className: "soft-tiles", attribution: "© OpenStreetMap contributors" }).addTo(lmap);
  }
  renderDistrictBoundaries();
  Object.values(layers).forEach((g) => g.remove()); layers = {};
  const pts = d?.store_points || [];
  box.querySelector(".map-empty")?.remove();
  if (!pts.length) {
    const msg = document.createElement("div"); msg.className = "map-empty";
    msg.style.cssText = "position:absolute;inset:0;z-index:500;background:color-mix(in srgb,var(--surface) 70%,transparent)";
    msg.textContent = t("an.noPoints"); box.appendChild(msg); return;
  }
  const order = ["macc", "laya", "mwd", "qburger"];  // Q Burger drawn last, on top
  // Dense areas merge into one numbered circle; zooming in splits them (Leaflet.markercluster, MIT).
  const cluster = false && LF.markerClusterGroup ? LF.markerClusterGroup({ maxClusterRadius: 40, disableClusteringAtZoom: 15, showCoverageOnHover: false,
    iconCreateFunction: (c) => {
      // Ring = share of each brand inside the circle, in the brand colours.
      const kids = c.getAllChildMarkers(), n = kids.length, cnt = {};
      kids.forEach((m) => (cnt[m.options.brand] = (cnt[m.options.brand] || 0) + 1));
      let acc = 0; const stops = order.slice().reverse().filter((id) => cnt[id]).map((id) => { const a = acc; acc += (cnt[id] / n) * 360; return `${brandColor(id)} ${a}deg ${acc}deg`; }).join(",");
      const size = n >= 15 ? 42 : n >= 6 ? 36 : 30;
      return LF.divIcon({ className: "store-cluster", iconSize: [size, size], html: `<i style="background:conic-gradient(${stops})"></i><span>${n}</span>` });
    } }) : null;
  if (cluster) { cluster.addTo(lmap); layers.cluster = cluster; }
  for (const id of order) {
    const g = LF.layerGroup();
    for (const p of pts.filter((x) => x.brand === id)) {
      const focal = id === "qburger";
      LF.circleMarker([p.lat, p.lng], { brand: id, radius: focal ? 7 : 5, color: "#fff", weight: focal ? 2 : 1.5, fillColor: mapColor(id), fillOpacity: 0.95 })
        .bindPopup(`<b>${esc(p.name)}</b><br>${esc(p.address || "")}${p.coord_source === "nominatim_lane" ? `<br><small>${t("an.approx")}</small>` : ""}`)
        .addTo(g);
      const m = g.getLayers().at(-1);
      if (!REDUCED) m.on("add", () => { const el = m.getElement(); if (el) { el.style.animationDelay = Math.min(1.2, Math.random() * 1.2) + "s"; el.classList.add("pop"); } });
    }
    layers[id] = g;
    if (state.hidden.has(id)) continue;
    if (cluster) cluster.addLayers(g.getLayers()); else g.addTo(lmap);
  }
  const all = pts.filter((p) => !state.hidden.has(p.brand)).map((p) => [p.lat, p.lng]);
  if (districtLayer) lmap.fitBounds(districtLayer.getBounds(), { padding: [8, 8], animate: false });
  else if (all.length) lmap.fitBounds(all, { padding: [24, 24], maxZoom: 14 });
  setTimeout(() => lmap.invalidateSize(), 50);
}

function renderAll() { renderStatic(); renderContent(); renderHero(); renderMap(); renderStoreMap(); renderReportList(); renderReport(); }

function openBio(name) {
  const m = state.content?.team.find((x) => x.name === name), box = $("#bioBox"); if (!m) return;
  const year = loc(m.year);
  box.innerHTML = `<button class="bio-x" type="button" data-bioclose aria-label="${t("team.close")}">✕</button><h3 id="bioName">${esc(m.name)}</h3><p class="role">${esc(loc(m.role))}${year ? ` · ${esc(year)}` : ""}</p><div class="bio-body">${rich(m.bio)}</div>`;
  box.showModal();
}
$("#bioBox").addEventListener("click", (e) => { if (e.target.id === "bioBox" || e.target.closest("[data-bioclose]")) e.currentTarget.close(); });
document.addEventListener("click", (e) => {
  const cell = e.target.closest("#districtMap .dcell[data-district]");
  if (cell) { selectDistrict(cell.dataset.district); return; }
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "langBtn") {
  state.lang = state.lang === "en" ? "zh" : "en";
  store.set("lang", state.lang);
  speechSynthesis?.cancel();
  renderAll();

  if (lastAgentPayload) {
    askAgent(lastAgentPayload, true);
  }
}
  else if (b.id === "themeBtn") { const n = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = n; store.set("theme", n); renderAll(); }
  else if (b.dataset.chipall) { state.hidden = b.dataset.chipall === "1" ? new Set() : new Set(state.density.brands.map((x) => x.id)); renderHero(); renderStoreMap(); }
  else if (b.id === "toTop") window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" });
  else if (b.dataset.chip) { const id = b.dataset.chip; state.hidden.has(id) ? state.hidden.delete(id) : state.hidden.add(id); renderHero(); renderStoreMap(); }
  else if (b.id === "menuBtn") { const open = $("#nav").classList.toggle("open"); b.setAttribute("aria-expanded", open); }
  else if (b.dataset.bio) openBio(b.dataset.bio);
  else if (b.dataset.rep) openReport(b.dataset.rep);
  else if (b.dataset.pdf) exportPdf(b.dataset.pdf);
  else if (b.dataset.brand) askAgent({ type: "brand", brand: b.dataset.brand });
  else if (b.classList.contains("speak")) speak(b);
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const cell = e.target.closest("#districtMap .dcell[data-district]");
  if (cell) { e.preventDefault(); selectDistrict(cell.dataset.district); }
});
document.addEventListener("change", (e) => { if (e.target.id === "repSel") openReport(e.target.value); });
$("#nav").addEventListener("click", (e) => { if (e.target.tagName === "A") $("#nav").classList.remove("open"); });
$("#brandSel").addEventListener("change", () => { renderMap(); updateDistrictStyles(); });


// W15 edits sit in their own file so a rebuild of content.json does not overwrite them.
function withW15(base, w) {
  if (!w) return base;
  const c = { ...base, ...w };
  if (w.findings_table) c.insights_html = { en: w.insight_cards.en + "<h4>Comparison findings</h4>" + w.findings_table.en, zh: w.insight_cards.zh + "<h4>比較發現</h4>" + w.findings_table.zh };
  else if (w.insight_cards && base.insights_html) {
    c.insights_html = {};
    for (const l of ["en", "zh"]) { const h = base.insights_html[l] || "", i = h.indexOf("<h4>"); c.insights_html[l] = w.insight_cards[l] + (i >= 0 ? h.slice(i) : ""); }
  }
  if (w.mc_table && base.framework_tables) {
    c.framework_tables = {};
    for (const l of ["en", "zh"]) c.framework_tables[l] = base.framework_tables[l].replace(/(<h4>MC[\s\S]*?<\/h4>)<div[\s\S]*?<\/div>/, (m, h) => h + w.mc_table[l]).replace("<th>App ordering</th>", "<th>Own app ordering</th>").replace("<th>App 點餐</th>", "<th>自有 App 點餐</th>");
  }
  c.team = base.team.map((m) => ({ ...m, bio: w.team_bio?.[m.name] || m.bio, year: w.team_year?.[m.name] }));
  return c;
}
window.speechSynthesis?.getVoices();  // start loading voices early so the preferred ones are ready

(async function init() {
  const saved = store.get("theme");
  if (saved) document.documentElement.dataset.theme = saved;
  else if (matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.dataset.theme = "dark";
  renderStatic();
  setupReveal();
  const [content, density, districts, index, cfg, w15] = await Promise.allSettled([getJSON("data/content.json"), getJSON("data/density.json"), getJSON("data/taipei_districts.geojson"), getJSON("data/reports/index.json"), getJSON("data/config.json"), getJSON("data/w15_content.json")]);
  if (cfg.status === "fulfilled" && cfg.value.AGENT_URL) CONFIG.AGENT_URL = cfg.value.AGENT_URL;
  if (cfg.status === "fulfilled") CONFIG.AGENT_LOGIN = cfg.value.AGENT_LOGIN === true;
  if (CONFIG.AGENT_LOGIN && courseId()) checkId(courseId()).then(() => renderAccess());
  if (content.status === "fulfilled") state.content = withW15(content.value, w15.value); else console.error(content.reason);
  if (density.status === "fulfilled") state.density = density.value; else console.error(density.reason);
  if (districts.status === "fulfilled") state.districts = districts.value; else console.error(districts.reason);
  if (index.status === "fulfilled") {
    const all = [...index.value.reports].sort((a, b) => (a.period < b.period ? 1 : -1));
    // Hide placeholder reports: keep a report only if it has at least one real event.
// Show approved reports, including approved placeholders.
const keep = await Promise.all(
    all.map((entry) =>
        getJSON("data/reports/" + entry.file)
            .then((report) => {
                if (report.approved !== true) return false;
                if (report.placeholder === true) return true;
                if (report.placeholder !== false) return false;

                return (report.events || []).some(
                    (event) => event.event_id && !/TBD/.test(event.event_id)
                );
            })
            .catch(() => false)
    )
);
state.reports = all.filter((_, i) => keep[i]);
  }
  renderAll();
  if (state.reports[0]) openReport(state.reports[0].file);
})();

// Long text panels: show a preview and a "Read more" button.
const openPanels = new Set();
function clampLong(el) {
  if (!el) return;
  el.classList.add("clamp"); el.classList.toggle("open", openPanels.has(el.id));
  let btn = el.nextElementSibling;
  if (!btn || !btn.classList.contains("more-btn")) { btn = document.createElement("button"); btn.type = "button"; btn.className = "more more-btn"; el.after(btn); }
  const wasOpen = openPanels.has(el.id);
  btn.textContent = t(wasOpen ? "ui.less" : "ui.more"); btn.setAttribute("aria-expanded", wasOpen);
  if (!wasOpen && el.scrollHeight <= el.clientHeight + 4) { el.classList.add("open"); btn.hidden = true; return; }
  btn.hidden = false;
  btn.onclick = () => { const open = el.classList.toggle("open"); open ? openPanels.add(el.id) : openPanels.delete(el.id); btn.setAttribute("aria-expanded", open); btn.textContent = t(open ? "ui.less" : "ui.more"); };
}

addEventListener("scroll", () => { const b = document.getElementById("toTop"); if (b) b.hidden = scrollY < 600; }, { passive: true });
