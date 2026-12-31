const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const CATS = { meal: "식사", cafe: "카페·간식", shop: "쇼핑", see: "구경" };

/* ---------- 아이콘 ---------- */
const IC = {
  meal: '<path d="M3 11h18a9 9 0 0 1-6 8.5V21H9v-1.500A9 9 0 0 1 3 11zM8 3v5M12 2.500v5.500M16 3v5"/>',
  cafe: '<path d="M6 8h12l-1.500 13h-9zM5 8h14M12 8l1.500-6H16"/><path d="M10 17h.01M13 18.500h.01M14 15.500h.01"/>',
  shop: '<path d="M5 8h14l1 13H4zM8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>',
  see: '<path d="M4 7h4l1.500-2.500h5L16 7h4v13H4z"/><circle cx="12" cy="13" r="3.500"/>',
  map: '<path d="M12 21s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>',
  plan: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',
  near: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1.500V5M12 19v3.500M1.500 12H5M19 12h3.500"/>',
  all: '<path d="M12 20S3.500 14.700 3.500 8.900A4.600 4.600 0 0 1 12 6.400a4.600 4.600 0 0 1 8.500 2.500C20.500 14.700 12 20 12 20z"/>',
  data: '<path d="M4 7h6l2 2h8v10H4z"/><path d="M8 13h8M8 16h5"/>',
  plane: '<path d="M10.500 13.500L3 11l1-1.500 8 .5 4.500-5c1-1 3-1.500 3.500-1s0 2.500-1 3.500l-5 4.500.5 8-1.500 1z"/><path d="M6 15l-2 1 3 1 1 3 1-2"/>', car: '<path d="M4 16v-4l2-5.500h12l2 5.500v4zM4 12h16"/><path d="M6.500 16v2.500M17.500 16v2.500M7.500 14h.01M16.500 14h.01"/>', train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M12 3v8M8.500 14h.01M15.500 14h.01M8 17l-2 4M16 17l2 4"/>', bus: '<rect x="4" y="4" width="16" height="14" rx="2.500"/><path d="M4 11h16M8 14.500h.01M16 14.500h.01M7 18v2.500M17 18v2.500"/>', ship: '<path d="M12 3v3M7 11V6h10v5M4 16l-1-4 9-3 9 3-1 4"/><path d="M3 20c1.500 0 1.500-1 3-1s1.500 1 3 1 1.500-1 3-1 1.500 1 3 1 1.500-1 3-1 1.500 1 3 1"/>', walk: '<circle cx="13" cy="4.500" r="1.800"/><path d="M12.500 8.500l-1.500 6 3.500 3 .8 4M11 14.500l-2.500 6.500M12.500 8.500l-3.500 2-.8 3M13 9l2 3 3 .8"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', down2: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', memo: '<path d="M5 4h14v12l-4 4H5z"/><path d="M8.500 9h7M8.500 13h4"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>', play: '<path d="M7 4.500v15l12-7.500z"/>', find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- 좌표: 고덕(GCJ-02) <-> GPS(WGS-84) ---------- */
function gcjOffset(lat, lng) {
  const a = 6378245, ee = 0.00669342162296594323, P = Math.PI, x = lng - 105, y = lat - 35, s = Math.sin, r = Math.sqrt(Math.abs(x));
  const dLat = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * r + (20 * s(6 * x * P) + 20 * s(2 * x * P)) * 2 / 3 + (20 * s(y * P) + 40 * s(y / 3 * P)) * 2 / 3 + (160 * s(y / 12 * P) + 320 * s(y * P / 30)) * 2 / 3;
  const dLng = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * r + (20 * s(6 * x * P) + 20 * s(2 * x * P)) * 2 / 3 + (20 * s(x * P) + 40 * s(x / 3 * P)) * 2 / 3 + (150 * s(x / 12 * P) + 300 * s(x / 30 * P)) * 2 / 3;
  const rad = lat / 180 * P, m = 1 - ee * s(rad) ** 2, q = Math.sqrt(m);
  return [dLat * 180 / (a * (1 - ee) / (m * q) * P), dLng * 180 / (a / q * Math.cos(rad) * P)];
}
const toGcj = (la, ln) => { const [a, b] = gcjOffset(la, ln); return [la + a, ln + b]; };
function toWgs(la, ln) { let w = [la, ln]; for (let i = 0; i < 4; i++) { const g = toGcj(...w); w = [w[0] + la - g[0], w[1] + ln - g[1]]; } return w; }
function dist(a, b) { const r = Math.PI / 180, h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(h)); }
const fmt = m => m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + "m" : (m / 1000).toFixed(1) + "km";

/* ---------- 데이터 ---------- */
// 상하이만 고덕 좌표(GCJ-02)이고, 호주는 GPS 좌표를 그대로 쓴다. 도시가 없는 자료는 상하이다.
const CITY = { sha: { name: "상하이", at: [31.2335, 121.474], cn: true }, bne: { name: "브리즈번", at: [-27.4705, 153.026] }, gc: { name: "골드코스트", at: [-28.0027, 153.4300] } };
let city = "sha", RAW = {}, ORG = {};
try { const c = localStorage.getItem("ourtrip-city"); if (CITY[c]) city = c; } catch {}
const cityOf = o => o?.city || "sha", CN = () => !!CITY[city].cn, geo = (la, ln, c = city) => CITY[c]?.cn ? toWgs(la, ln) : [la, ln];
let M = {}, V = {}, HOME = null, focusId = "", byId = {}, items = {}, W = {}, C = {}, links = {}, days = [], nd = [], names = {}, planNew = false, planAlt = false, day = 0;
try { day = +localStorage.getItem("ourtrip-day") || 0; } catch {}
// 지운 것은 places.x에 적어 두고 화면에서만 뺀다. 그래서 새 자료가 들어와도 다시 나타나지 않고, 되돌릴 수도 있다.
// x["종류_id"] = {k: 종류, id, n: 이름, c: 도시, by, at}. 종류: p 가게, i 음식·물건, s 한 가게의 음식(p에 가게), l 글, a 예비 일정, m 메모, d 예약 서류, b 준비할 것, c 디즈니 순서(p에 장소)
const hash = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const trashed = () => Object.entries(ORG.places?.x || {}).filter(([, x]) => x);
function hideTrash(docs) {
  const T = Object.entries(docs.places?.x || {}).filter(([, x]) => x); if (!T.length) return docs;
  const D = new Set(T.map(([k]) => k)), P = { ...docs.places }, cut = (o, k) => Object.fromEntries(Object.entries(o || {}).filter(([id]) => !D.has(k + "_" + id)));
  P.p = cut(P.p, "p"); P.l = cut(P.l, "l"); P.alt = cut(P.alt, "a"); P.m = cut(P.m, "m"); P.i = cut(P.i, "i"); P.td = cut(P.td, "b");
  for (const [id, p] of Object.entries(P.p)) if (p?.course) P.p[id] = { ...p, course: p.course.filter(x => !D.has(`c_${id}_${hash(x.split("|")[1])}`)) };
  for (const [id, x] of Object.entries(P.i)) { if (!x?.ps?.length) continue; const ps = x.ps.filter(q => P.p[q] && !D.has(`s_${id}_${q}`)); if (!ps.length) delete P.i[id]; else if (ps.length < x.ps.length) P.i[id] = { ...x, ps }; }
  if (P.trip) P.trip = { ...P.trip, docs: (P.trip.docs || []).filter(d => !D.has("d_" + d.id)), book: (P.trip.book || []).filter(b => !D.has("b_" + b.id)), warn: (P.trip.warn || []).filter(w => !D.has("w_" + w.id)) };
  return { ...docs, places: P };
}
function setData(org) {
  ORG = org; const docs = RAW = hideTrash(org);
  // 여행 중이면 그날 있는 도시와 날짜를 먼저 연다.
  if (!setData.once) { const t = new Date(), k = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; for (let i = 0, n = {}; docs["day" + i]; i++) { const c = cityOf(docs["day" + i]); n[c] = (n[c] ?? -1) + 1; if (docs["day" + i].date === k) { city = c; day = n[c]; } } }
  byId = {}; HOME = null; V = docs.places.v || {}; M = docs.places.m || {};
  for (const [id, p] of Object.entries(docs.places.p || {})) {
    if (!p || cityOf(p) !== city && p.also !== city || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) continue;
    if (p.cat === "home" && cityOf(p) === city) HOME = { ...p, id, w: geo(p.lat, p.lng) };
    if (CATS[p.cat]) byId[id] = { ...p, id, w: geo(p.lat, p.lng) };
  }
  items = {}; W = docs.places.w || {}; C = docs.places.c || {}; links = {};
  for (const [id, x] of Object.entries(docs.places.i || {})) if (x && CATS[x.cat] && cityOf(x) === city) items[id] = { ...x, id, im: x.sh?.length ? { sh: shotsOf(x)[0][0] } : x.im, ps: (x.ps || []).filter(p => byId[p]) };
  const read = new Set(Object.values(docs.places.l || {}).filter(l => l?.st === "ok").map(l => igId(l.url) || ytId(l.url)).filter(Boolean)); // 정리가 끝난 글을 넣어 둔 "정리 전" 링크는 숨긴다
  for (const [id, l] of Object.entries(docs.places.l || {})) if (l && !(l.st !== "ok" && read.has(igId(l.url) || ytId(l.url))) && (l.city ? l.city === city : l.st !== "ok" || city === "sha")) links[id] = l;
  days = [];
  for (let i = 0; docs["day" + i]; i++) {
    const d = docs["day" + i]; if (cityOf(d) !== city) continue;
    days.push({ id: i, date: d.date, title: d.title, bt: d.bt, base: d.base, s: Object.entries(d.s || {}).filter(([, s]) => s && byId[s.p]).map(([k, s]) => ({ k, ...s })).sort((a, b) => a.o - b.o || (a.k < b.k ? -1 : 1)) });
  }
  // 새로 짜는 일정은 places 문서의 n(칸)과 nt(이날 이름)에 따로 둔다. 날짜는 전체 날짜 번호로 적는다.
  nd = days.map(() => []); const nt = docs.places.nt || {}; names = days.map(d => nt[d.id]);
  for (const [k, x] of Object.entries(docs.places.n || {})) { const i = x ? days.findIndex(d => d.id === x.d) : -1; if (i >= 0 && byId[x.p]) nd[i].push({ k, ...x }); }
  nd.forEach(a => a.sort((a, b) => a.o - b.o || (a.k < b.k ? -1 : 1)));
  if (!days[day]) day = 0; appPlaces();
  draw(); reopen(); if (!setData.once) { setData.once = true; fitDay(); settle(); setTimeout(prefetch, 3000); autoGps(); }
}
function setCity(c) {
  if (!CITY[c] || c === city) return;
  city = c; day = 0; allCat = ""; mode = ""; focusId = nearFrom = allSub = allCat = allQ = pickQ = ""; follow = false; pickAt = []; pickLast = ""; pickCat = "love";
  try { localStorage.setItem("ourtrip-city", c); } catch {}
  rm = false; setData(ORG); fitDay(); const v = $("#v-" + view); if (v) v.scrollTop = 0;
}
// 이동(공항, 숙소, 버스)과 다른 도시 가게는 일정에만 나온다.
const all = () => Object.values(byId).filter(p => !p.mv && cityOf(p) === city), today = () => days[day]?.s || [];
const curIdx = () => today().findIndex(s => !s.done), cur = () => today()[curIdx()], step = k => today().find(s => s.k === k);
const upd = (patch, d = day) => Store.update("day" + days[d].id, patch);
// 사진: [위키미디어 파일, 찍은 사람, 라이선스]. 못 불러오면 그림 아이콘이 그대로 보인다.
const imgUrl = (im, w) => { if (im.sh) return "sh:" + im.sh; const f = encodeURIComponent(im[0].replace(/ /g, "_")).replace(/'/g, "%27"); return `https://upload.wikimedia.org/wikipedia/commons/thumb/${im[3]}/${f}/${w}px-${f}`; };
const pic = src => src.startsWith("sh:") ? `<img data-sh="${esc(src.slice(3))}" alt="" decoding="async">` : `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`;
const shotsOf = o => (o.sh || []).map(s => s.split("|"));
const shotFig = ([id, u]) => { const l = Object.values(links).find(l => l?.url === u); return `<figure class="ph sh"><button data-big="${esc(id)}" aria-label="사진 크게 보기">${pic("sh:" + id)}</button><figcaption><a href="${esc(okUrl(u) ? u : "")}" target="_blank" rel="noopener">${esc(l ? (igId(u) ? "인스타 · " : ytId(u) ? "유튜브 · " : "") + (l.t || "글 보기") : "사진 " + SITE(u))}</a></figcaption></figure>`; };
// 화면에 가까워진 사진만 풀어서 보여준다.
const shotIO = new IntersectionObserver(E => E.forEach(({ isIntersecting, target: e }) => { if (!isIntersecting) return; shotIO.unobserve(e); Store.shot(e.dataset.sh).then(u => e.src = u, () => e.remove()); }), { rootMargin: "300px" });
new MutationObserver(() => document.querySelectorAll("img[data-sh]:not([data-on])").forEach(e => { e.dataset.on = 1; shotIO.observe(e); })).observe(document.documentElement, { childList: true, subtree: true });
const imOf = p => (p.sh?.length && { sh: shotsOf(p)[0][0] }) || p.im || itemsAt(p.id).find(x => x.im)?.im || (c => c && { sh: c })(linksOf(p.id).find(([, l]) => l.cv)?.[1].cv);
const itemIm = x => x.im || x.ps.map(q => byId[q]).map(q => q.sh?.length ? { sh: shotsOf(q)[0][0] } : q.im).find(Boolean);
const igId = u => (/instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]+)/.exec(u) || [])[1];
// 사진 묶음. 여러 장이면 1/3, 2/3처럼 몇 번째인지 보여준다.
const reel = F => `<div class="media ${F.length > 1 ? "many" : ""}">${F.map((f, i) => F.length > 1 ? f.replace("</figure>", `<span class="no">${i + 1}/${F.length}</span></figure>`) : f).join("")}</div>`;
const commons = im => `<figure class="ph">${pic(imgUrl(im, 500))}<figcaption><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(im[0].replace(/ /g, "_"))}" target="_blank" rel="noopener">사진 ${esc(im[1])}, ${esc(im[2])}</a></figcaption></figure>`;
const ytFig = (l, t) => `<figure class="ph yt"><button data-yt="${ytId(l.url)}" data-t="${t || 0}" aria-label="${esc(l.t)} 영상 보기">${pic(`https://i.ytimg.com/vi/${ytId(l.url)}/hqdefault.jpg`)}<i>${ic("play")}</i></button><figcaption>유튜브 · ${esc(l.t)}</figcaption></figure>`;
// 카드 맨 위 사진. 가게 사진 → 유튜브 → 이 가게가 나온 글의 첫 장 순서.
function media(p, auto) {
  const F = shotsOf(p).map(shotFig), L = linksOf(p.id).map(([, l]) => l), has = new Set(shotsOf(p).map(s => s[0]));
  if (p.im && !p.im.sh) F.push(commons(p.im));
  for (const l of L) if (ytId(l.url)) F.push(ytFig(l, +l.m?.[p.id]?.t));
  for (const l of L) if (l.cv && F.length < 8 && !has.has(l.cv)) { has.add(l.cv); F.push(shotFig([l.cv, l.url])); }
  if (!F.length) for (const l of L) if (igId(l.url)) F.push(`<figure class="ph ig">${auto && !F.length ? igFrame(igId(l.url)) : `<button class="b" data-ig="${igId(l.url)}">${ic("play")}인스타 보기</button>`}<figcaption>인스타 · ${esc(l.t)}</figcaption></figure>`);
  return F.length ? reel(F) : `<div class="media no"><span>${ic(p.cat)}아직 사진이 없어요</span></div>`;
}
// 살 것·먹을 것 사진. 품목 사진이 없으면 파는 가게 사진을 가게 이름과 함께 보여준다.
function itemMedia(x) {
  const F = shotsOf(x).map(shotFig), has = new Set(shotsOf(x).map(s => s[0])); if (x.im && !x.im.sh) F.push(commons(x.im));
  if (F.length < 3) for (const q of x.ps.map(q => byId[q])) for (const s of shotsOf(q).slice(0, 2)) if (!has.has(s[0]) && F.length < 5) { has.add(s[0]); F.push(shotFig(s).replace("<figcaption>", `<figcaption>${esc(q.ko)} · `)); }
  return F.length ? reel(F) : "";
}
const igFrame = id => `<iframe src="https://www.instagram.com/p/${id}/embed/" title="인스타 게시물" loading="lazy" allowfullscreen></iframe>`;
const badge = (cat, im) => `<span class="badge">${ic(cat)}${im ? pic(imgUrl(im, 250)) : ""}</span>`;
const ytId = u => (/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/.exec(u) || [])[1];
const patchP = o => Store.update("places", o), who = () => Store.who || "나";
// ♥ 가고 싶어요: W["p_가게" 또는 "i_할것"] = {이름: true}. pre는 미리 붙여둔 것.
const lovers = k => Object.keys(W[k] || {}).filter(n => W[k][n]), loved = k => lovers(k).length > 0;
const loveText = k => { const n = lovers(k).filter(x => x !== "pre"); return n.length > 1 ? "둘 다 가고 싶어요" : n.length ? n[0] + " 가고 싶어요" : "가고 싶어요"; };
function toggleLove(k) { const n = who(), mine = W[k]?.[n], pre = W[k]?.pre; patchP(mine || (pre && lovers(k).length === 1) ? { [`w.${k}.${n}`]: false, [`w.${k}.pre`]: false } : { [`w.${k}.${n}`]: true }); }
// 가게마다 전체를 다시 뒤지지 않게, 자료가 바뀔 때 한 번만 묶어 둔다.
let idxI = null, idxL = null;
const push = (m, k, v) => (m.get(k) || m.set(k, []).get(k)).push(v);
const itemsAt = pid => { if (idxI?.of !== items) { idxI = new Map(); idxI.of = items; for (const x of Object.values(items)) for (const q of new Set(x.ps)) push(idxI, q, x); } return [...(idxI.get(pid) || [])].sort((a, b) => loved("i_" + b.id) - loved("i_" + a.id) || a.ko.localeCompare(b.ko, "ko")); };
const VERB = { meal: ["먹을 것", "먹었어요", "먹을 수 있는 곳"], cafe: ["먹을 것", "먹었어요", "먹을 수 있는 곳"], shop: ["살 것", "샀어요", "살 수 있는 곳"], see: ["볼 것", "봤어요", "볼 수 있는 곳"] };
const planOf = pid => { for (let i = 0; i < days.length; i++) { const s = days[i].s.find(x => x.p === pid); if (s) return { d: i, t: s.t }; } };
// 지우기 모드에서는 ♥와 체크 자리에 ✕가 나온다. rm은 목록, rmS는 열려 있는 창.
let rm = false, rmS = false;
const rx = (k, id, p = "") => `<button class="rx" data-trash="${esc(k)}" data-id="${esc(id)}" data-in="${esc(p)}" aria-label="지우기">${ic("x")}</button>`, rxOn = (...a) => rm || rmS ? rx(...a) : "";
const rmBtn = () => `<button class="b rmb" data-rmode aria-pressed="${rm}">${rm ? "끝내기" : "지우기"}</button>`;
const rmBar = () => rm ? `<div class="rmbar"><span>지울 것의 ✕를 누르세요</span>${trashed().length ? `<button data-dseg="trash">지운 것 ${trashed().length}</button>` : ""}</div>` : "";
const TK = { p: "가게·장소", i: "먹을 것·살 것", s: "이 가게의 메뉴", l: "글", a: "예비 일정", m: "메모", d: "예약 서류", w: "주의할 것", b: "준비할 것", c: "디즈니 순서" };
function trash(k, id, p) {
  const P = RAW.places, o = k === "p" ? P.p[id] : k === "i" || k === "s" ? P.i[id] : k === "l" ? P.l[id] : k === "a" ? P.alt[id] : k === "m" ? P.m[id] : k === "d" ? docs().find(d => d.id === id) : k === "b" ? todos().find(b => b.id === id) : k === "w" ? warns().find(w => w.id === id) : null;
  const c = k === "c" ? P.p[p].course.map(x => x.split("|")[1]).find(x => hash(x) === id) : "";
  if (!o && !c) return;
  const n = String(c || (k === "s" ? `${o.ko} (${P.p[p].ko})` : k === "l" ? o.t || SITE(o.url) + " 링크" : k === "m" || k === "d" || k === "w" ? o.t : k === "a" ? o.title : k === "b" ? o.a : o.ko)).slice(0, 60), key = `${k}_${k === "c" ? p + "_" + id : k === "s" ? id + "_" + p : id}`;
  if (!rmS) closeSheet();
  patchP({ ["x." + key]: { k, id, n, at: Date.now(), ...(p ? { p } : {}), ...(Store.who ? { by: Store.who } : {}), ...("pisalc".includes(k) ? { c: k === "c" ? cityOf(P.p[p]) : cityOf(o) } : {}) } });
  toast("지웠어요: " + n, () => patchP({ ["x." + key]: DEL }));
}
const trashList = () => trashed().sort((a, b) => b[1].at - a[1].at).map(([k, x]) => { const d = new Date(x.at); return `<li><span class="tx"><b>${esc(x.n)}</b><span>${esc([TK[x.k], CITY[x.c]?.name, x.by, `${d.getMonth() + 1}/${d.getDate()}`].filter(Boolean).join(" · "))}</span></span><button class="b" data-untrash="${esc(k)}">되살리기</button></li>`; }).join("") || `<li class="none">지운 것이 없어요.</li>`;
const heart = k => rm || rmS ? rx(k[0], k.slice(2)) : `<button class="ht" data-love="${esc(k)}" aria-pressed="${loved(k)}" aria-label="가고 싶어요">${ic("all")}</button>`;
// 체크는 살 것에만 둔다. 먹을 것과 볼 것은 가게의 "다녀왔어요"로 충분하다.
const got = x => x.cat === "shop" && !!C[x.id];
const tick = x => x.cat !== "shop" || rm || rmS ? "" : `<button class="chk" data-tick="${esc(x.id)}" aria-pressed="${got(x)}" aria-label="${esc(x.ko)} ${VERB[x.cat][1]}">${ic("check")}</button>`;
const uid = () => "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- 고덕지도 ---------- */
const amapLink = u => { try { const h = new URL(u); return h.protocol === "https:" && (/(^|\.)(amap|gaode)\.com$/.test(h.hostname) || h.hostname === "maps.app.goo.gl" || /^(www|maps)\.google\.[a-z.]+$/.test(h.hostname)) ? h.href : ""; } catch { return ""; } };
// 폰에서는 고덕지도 앱을 바로 연다. 안드로이드는 앱이 없으면 웹으로 넘어가고, 아이폰은 아래 웹 링크로 연다.
const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Mac/.test(UA) && navigator.maxTouchPoints > 1), DROID = /Android/.test(UA);
const app = (ios, droid, web) => IOS ? "iosamap://" + ios : DROID ? `intent://${droid[1]}#Intent;scheme=${droid[0]};S.browser_fallback_url=${encodeURIComponent(web)};end` : web;
const E = encodeURIComponent;
// 핀이 정확하면 좌표로 바로 표시하고, 대략이면 그 근처(약 1.5km)에서 이름으로 찾는다. 범위를 안 주면 지금 있는 도시에서 찾아 상하이 가게가 안 나온다.
const keyword = p => { const z = (p.zh || p.ko).replace(/[(（].*?[)）]/g, "").trim(); return /[\u4e00-\u9fff]/.test(z) ? z.replace(/[A-Za-z&.é]+/g, " ").replace(/\s+/g, " ").trim() : z; };
const byName = p => p.approx && p.zh;
function amapUrl(p) {
  const n = E(keyword(p)), la = p.lat, ln = p.lng, r = .015;
  if (byName(p)) {
    const box = `lat1=${(la - r).toFixed(6)}&lon1=${(ln - r).toFixed(6)}&lat2=${(la + r).toFixed(6)}&lon2=${(ln + r).toFixed(6)}&dev=0`;
    return app(`poi?sourceApplication=trip&name=${n}&${box}`, ["androidamap", `poi?sourceApplication=trip&keywords=${n}&${box}`], webUrl(p));
  }
  const q = `viewMap?sourceApplication=trip&poiname=${n}&lat=${la.toFixed(6)}&lon=${ln.toFixed(6)}&dev=0`;
  return app(q, ["androidamap", q], webUrl(p));
}
const webUrl = p => byName(p) ? `https://uri.amap.com/search?keyword=${E(keyword(p))}&center=${p.lng.toFixed(6)},${p.lat.toFixed(6)}&city=310000&src=trip&callnative=1` : `https://uri.amap.com/marker?position=${p.lng.toFixed(6)},${p.lat.toFixed(6)}&name=${E(keyword(p))}&src=trip&coordinate=gaode&callnative=1`;
const gmapUrl = p => `https://www.google.com/maps/search/?api=1&query=${E(p.addr ? (p.en || p.ko) + ", " + p.addr : p.lat + "," + p.lng)}${p.gid ? "&query_place_id=" + E(p.gid) : ""}`;
const amapBtn = (p, c = "") => { const u = amapLink(p.link) || (CN() ? amapUrl(p) : gmapUrl(p)); return `<a class="b p ${c}" href="${esc(u)}" ${u.startsWith("http") ? 'target="_blank"' : ""} rel="noopener">${ic("map")}${CN() ? "고덕지도" : "구글지도"}에서 보기</a>`; };
// 고덕지도 공유 글에서 링크, 이름, 주소, 좌표를 뽑는다. 짧은 링크(surl)는 좌표가 없어서 위치를 직접 정해야 한다.
function parseShare(text) {
  const out = { link: "", name: "", addr: "", pos: null };
  let t = String(text || "").trim(); if (!t) return out;
  const urls = t.match(/https?:\/\/[^\s"'<>，。]+/g) || [];
  out.link = urls.map(amapLink).find(Boolean) || "";
  const inChina = (la, ln) => CN() ? la > 3 && la < 54 && ln > 73 && ln < 136 : la > -45 && la < -9 && ln > 110 && ln < 155;
  for (const u of urls) {
    let q; try { q = new URL(u).searchParams; } catch { continue; }
    const p = (q.get("p") || "").split(",");
    if (p.length >= 4 && inChina(+p[1], +p[2])) { out.pos = [+p[1], +p[2]]; out.name ||= p[3]; out.addr ||= p[4] || ""; }
    const a = (q.get("q") || "").split(",");
    if (!out.pos && a.length >= 2 && inChina(+a[0], +a[1])) { out.pos = [+a[0], +a[1]]; out.name ||= a[2] || ""; }
    const l = (q.get("position") || q.get("to") || q.get("lnglat") || q.get("dest") || "").split(",");
    if (!out.pos && l.length >= 2 && inChina(+l[1], +l[0])) { out.pos = [+l[1], +l[0]]; out.name ||= l[2] || ""; }
    const g = decodeURIComponent(u).match(/\/place\/([^/@]+)\/@(-?[\d.]+),(-?[\d.]+)/); if (g && !out.pos && inChina(+g[2], +g[3])) { out.pos = [+g[2], +g[3]]; out.name ||= g[1].replace(/\+/g, " "); }
    out.name ||= q.get("name") || q.get("poiname") || "";
  }
  t = t.replace(/https?:\/\/[^\s"'<>，。]+/g, " ");
  const br = t.match(/[【「《\[]([^】」》\]]{1,40})[】」》\]]/);
  const lines = t.split(/[\n\r]+/).map(s => s.replace(/^(我在|我正在|这里是|分享|位置|名称|地址)[:：\s]*/, "").replace(/[【】「」《》\[\]]/g, "").trim()).filter(s => s && !/^(高德地图|来自高德|点击|复制|打开|查看)/.test(s));
  if (!out.name) out.name = br && !/高德/.test(br[1]) ? br[1] : lines[0] || "";
  if (!out.addr) out.addr = lines.find(s => s !== out.name && /[路街道号弄区]/.test(s)) || "";
  out.name = out.name.trim().slice(0, 40); out.addr = out.addr.trim().slice(0, 80);
  return out;
}

/* ---------- 지도 ---------- */
let view = "map", me = null, follow = false, mapCat = "", nearCat = "", nearFrom = "", allCat = "", allQ = "", watch = null, geoErr = "", draft = null;
function toast(t, undo) { const e = $("#toast"); e.textContent = t; toast.undo = undo; if (undo) e.insertAdjacentHTML("beforeend", "<button data-undo>되돌리기</button>"); e.className = undo ? "on un" : "on"; clearTimeout(toast.h); toast.h = setTimeout(() => { e.className = ""; toast.undo = null; }, undo ? 6000 : 2200); }
const chips = (sel, attr) => [["", "전체"], ...Object.entries(CATS).filter(([k]) => all().some(p => p.cat === k))].map(([k, v]) => `<button class="${k}" data-${attr}="${k}" aria-pressed="${sel === k}">${k ? ic(k) : ""}${v}</button>`).join("");
const MAIN = "#2c3e4a";
let map, layer, meMk, meAcc;
function initMap() {
  if (map) return;
  map = L.map("map", { zoomControl: false }).setView([31.2335, 121.474], 14);
  map.attributionControl.setPrefix(false);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
  map.setView(CITY[city].at, 13);
  layer = L.layerGroup().addTo(map);
  map.on("zoomend", () => days.length && drawMap());
  map.on("click", () => { $("#mq").blur(); $("#mres").hidden = true; });
  map.on("dragstart", () => { $("#mq").blur(); follow = false; $("#locate").classList.remove("on"); });
}
const pin = (html, cls, size) => L.divIcon({ className: "", html: `<div class="pin ${cls}">${html}</div>`, iconSize: [size, size] });
const hp = id => loved("p_" + id) || itemsAt(id).some(x => loved("i_" + x.id)) ? `<span class="h">${ic("all")}</span>` : "";
function drawMap() {
  layer.clearLayers();
  const c = curIdx(), used = new Set(today().map(s => s.p)), z = map.getZoom(), pts = today().map(s => byId[s.p].w);
  const cut = c < 0 ? pts.length : c;
  if (cut > 0) L.polyline(pts.slice(0, cut + 1), { color: "#9aa3a9", weight: 4, opacity: .6 }).addTo(layer);
  if (cut < pts.length - 1) L.polyline(pts.slice(cut), { color: MAIN, weight: 4, opacity: .65, dashArray: "1 9", lineCap: "round" }).addTo(layer);
  if (HOME) L.marker(HOME.w, { icon: pin(ic("home"), "home", 34), zIndexOffset: 1500, title: "숙소", alt: "숙소" }).addTo(layer).on("click", openHome);
  if (focusId === NEW) {
    layer.eachLayer(l => l instanceof L.Polyline && layer.removeLayer(l));
    if (nd[day].length > 1) L.polyline(nd[day].map(x => byId[x.p].w), { color: MAIN, weight: 4, opacity: .65, dashArray: "1 9", lineCap: "round" }).addTo(layer);
    nd[day].forEach((x, i) => { const p = byId[x.p]; L.marker(p.w, { icon: pin(i + 1, p.cat, 30), zIndexOffset: 3000 - i, title: p.ko, alt: `${i + 1}번 ${p.ko}` }).addTo(layer).on("click", () => openPlace(p.id)).bindTooltip(esc(p.ko), { permanent: true, direction: "bottom", offset: [0, 13], className: "lbl" }); });
    return;
  }
  const F = focusPlaces();
  if (F && F.length) { if (!focusId.startsWith("p:")) layer.eachLayer(l => l instanceof L.Polyline && layer.removeLayer(l)); if (focusId.startsWith("p:")) { L.marker(F[0].w, { icon: pin(ic(F[0].cat) + hp(F[0].id), "f " + F[0].cat, 38), zIndexOffset: 4000, title: F[0].ko, alt: F[0].ko }).addTo(layer).on("click", () => openPlace(F[0].id)).bindTooltip(esc(F[0].ko), { permanent: true, direction: "bottom", offset: [0, 17], className: "lbl on" }); }
    else F.forEach(p => L.marker(p.w, { icon: pin(ic(p.cat), "f " + p.cat, 38), zIndexOffset: 3000, title: p.ko, alt: p.ko }).addTo(layer).on("click", () => openPlace(p.id)).bindTooltip(esc(p.ko), { permanent: true, direction: "bottom", offset: [0, 17], className: "lbl" })); if (!focusId.startsWith("p:")) return; }
  for (const p of all()) {
    if (used.has(p.id) || focusId === "p:" + p.id || (mapCat && p.cat !== mapCat)) continue;
    const big = z >= 15, m = L.marker(p.w, { icon: pin((big ? ic(p.cat) : "") + hp(p.id), `${big ? "m" : "s"} ${p.cat}`, big ? 26 : 13), title: p.ko, alt: p.ko }).addTo(layer).on("click", () => openPlace(p.id));
    if (z >= 17) m.bindTooltip(esc(p.ko), { permanent: true, direction: "bottom", offset: [0, 11], className: "lbl" });
  }
  today().forEach((s, i) => {
    const p = byId[s.p], on = i === c, size = on ? 46 : 30;
    const m = L.marker(p.w, { icon: pin((s.done ? ic("check") : i + 1) + hp(p.id), `${p.cat} ${s.done ? "d" : ""} ${on ? "cur" : ""}`, size), zIndexOffset: on ? 2000 : 1000 - i, title: p.ko, alt: `${i + 1}번 ${p.ko}` }).addTo(layer).on("click", () => openPlace(p.id, s.k));
    if (on || z >= 16) m.bindTooltip(esc(p.ko), { permanent: true, direction: "bottom", offset: [0, size / 2 - 2], className: "lbl" + (on ? " on" : "") });
  });
}
// 링크 하나가 말하는 곳만 지도에 보여준다.
const linkPlaces = l => { const a = (l.ps || []).filter(p => byId[p]); return [...new Set(a.length ? a : (l.is || []).flatMap(x => items[x]?.ps || []))].map(p => byId[p]); };
const NEW = "~new";
// 지도에서 골라 보기: 링크 id, "p:가게", "i:할 것", "q:검색어", 새 일정(~new)
const linksOf = pid => { if (idxL?.of !== links) { idxL = new Map(); idxL.of = links; for (const e of Object.entries(links)) if (e[1] && okUrl(e[1].url)) for (const p of linkPlaces(e[1])) push(idxL, p.id, e); } return idxL.get(pid) || []; };
// 검색: 한글, 영어 원래 이름, 중국어 모두 찾는다. 대소문자, 띄어쓰기, 기호, é 같은 표시는 무시하고, 여러 낱말이면 다 들어 있는 것만 나온다.
const sq = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\n]/gu, "");
const words = q => String(q).split(/\s+/).map(sq).filter(Boolean), found = (q, ...t) => { const h = sq(t.filter(Boolean).join("\n")); return words(q).every(w => h.includes(w) || (w === "mt" && h.includes("mount"))); };
const pText = p => [p.ko, p.en, p.al, p.zh, p.sub, p.what, p.order, p.addr, CATS[p.cat]], iText = x => [x.ko, x.en, x.al, x.zh, x.why];
const pHit = q => { const w = sq(q), N = p => [p.ko, p.en, p.al, p.zh].map(sq), n = p => N(p).some(t => t.startsWith(w)) ? 0 : N(p).some(t => t.includes(w)) ? 1 : 2; return all().filter(p => found(q, ...pText(p), ...itemsAt(p.id).flatMap(x => [x.ko, x.en, x.al, x.zh]), ...linksOf(p.id).map(([, l]) => l.t))).sort((a, b) => n(a) - n(b) || a.ko.localeCompare(b.ko, "ko")); };
function focusPlaces() {
  const v = focusId.slice(2);
  if (focusId.startsWith("p:")) return byId[v] ? [byId[v]] : null;
  if (focusId.startsWith("i:")) return items[v] ? items[v].ps.map(p => byId[p]) : null;
  if (focusId.startsWith("q:")) return pHit(v);
  return links[focusId] ? linkPlaces(links[focusId]) : null;
}
function drawFind() {
  const q = $("#mq").value.trim().toLowerCase(), e = $("#mres"); if (!q) { e.hidden = true; e.innerHTML = ""; return; }
  const P = pHit(q), I = Object.values(items).filter(x => found(q, ...iText(x))), K = Object.entries(links).filter(([, l]) => l && okUrl(l.url) && found(q, l.t));
  const O = Object.entries(RAW.places.p || {}).filter(([, p]) => p && CATS[p.cat] && !p.mv && cityOf(p) !== city && found(q, p.ko, p.en, p.al, p.zh, p.sub)).slice(0, 12);
  const row = (at, cat, b, t, right = "") => `<li><button ${at} class="go ${cat}">${ic(cat || "link")}<span class="tx"><b>${esc(b)}</b><span>${esc(t)}</span></span>${right}</button></li>`;
  e.innerHTML = (P.length > 1 ? `<li><button class="go every" data-showon="q:${esc(q)}">${ic("map")}<span class="tx"><b>찾은 ${P.length}곳 모두 지도에서 보기</b></span></button></li>` : "")
    + (P.length ? `<li class="gh">가게</li>` + P.map(p => row(`data-showon="p:${esc(p.id)}"`, p.cat, p.ko, [p.en || p.zh, p.what].filter(Boolean).join(" · "), dayTag(planOf(p.id)))).join("") : "")
    + (I.length ? `<li class="gh">먹을 것 · 살 것 · 볼 것</li>` + I.map(x => row(`data-showon="i:${esc(x.id)}"`, x.cat, x.ko, x.ps.length ? `${byId[x.ps[0]].ko}${x.ps.length > 1 ? ` 외 ${x.ps.length - 1}곳` : ""}` : "가게를 아직 못 정했어요")).join("") : "")
    + (K.length ? `<li class="gh">링크</li>` + K.map(([id, l]) => row(`data-link="${esc(id)}"`, "", l.t, SITE(l.url))).join("") : "")
    + (O.length ? `<li class="gh">다른 도시</li>` + O.map(([id, p]) => row(`data-jump="${cityOf(p)}|p|${esc(id)}"`, p.cat, p.ko, [CITY[cityOf(p)].name, p.en || p.zh].filter(Boolean).join(" · "))).join("") : "")
    || `<li class="none">찾는 것이 없어요.</li>`;
  e.hidden = false;
}
const endFind = () => { $("#mq").value = ""; $("#mq").blur(); drawFind(); };

function showLink(id) { focusId = id; follow = false; $("#locate").classList.remove("on"); closeSheet(); go("map"); const b = (id === NEW ? nd[day].map(x => byId[x.p]) : focusPlaces() || []).map(p => p.w); if (b.length) map.fitBounds(b, { paddingTopLeft: [50, 150], paddingBottomRight: [50, 170], maxZoom: 16 }); }
function openHome() {
  const h = HOME;
  sheet(`<div class="hero home"><span class="badge">${ic("home")}</span><div><small>우리 숙소</small><h2>${esc(h.ko)}</h2>${h.zh ? `<div class="zh" lang="zh">${esc(h.zh)}</div>` : ""}</div></div>
  <dl><dt>기간</dt><dd>${esc(h.when)}</dd><dt>주소</dt><dd>${esc(h.addr)}</dd>${h.tel ? `<dt>전화</dt><dd><a href="tel:${esc(h.tel.replace(/[^+\d]/g, ""))}">${esc(h.tel)}</a></dd>` : ""}${me ? `<dt>거리</dt><dd>여기서 ${fmt(dist(me, h.w))}</dd>` : ""}</dl>
  <div class="row">${amapBtn(h, "w")}${h.zh ? `<button class="b" data-show="hotel">중국어 크게 보기</button>` : ""}<button class="b" data-nearhome>이 근처 보기</button></div>${docsOf(h.id).map(d => `<button class="tkt" data-doc="${esc(d.id)}">${ic("data")}<span class="tx"><b>예약 확정서 보기</b><span>${esc(d.no[0].split("|").join(" "))}</span></span></button>`).join("")}`);
  keep("home", openHome);
}
function fitDay() { const b = today().filter(s => !s.done).map(s => byId[s.p].w); if (b.length) map.fitBounds(b, { paddingTopLeft: [40, 130], paddingBottomRight: [40, 90], maxZoom: 16 }); else map.setView(CITY[city].at, 13); }

let nowOpen = false;
function drawNow() {
  if (focusId === NEW) { const e = $("#now"); e.className = ""; e.innerHTML = `<div class="nowtop"><span class="nt"><small>새로 짜는 일정</small><b>${dn(day)} · ${nd[day].length}곳</b></span></div><button class="x" data-unfocus aria-label="새 일정 보기 끝내기">${ic("x")}</button><div class="row"><button class="b" data-pmode="new">일정으로 돌아가기</button></div>`; return; }
  const F = /^[piq]:/.test(focusId) && focusPlaces();
  if (F) {
    const e = $("#now"), v = focusId.slice(2), k = focusId[0], x = items[v], p = F[0]; e.className = k === "p" ? p.cat : "";
    e.innerHTML = `<div class="nowtop">${k === "p" ? badge(p.cat, imOf(p)) : ""}<span class="nt"><small>${k === "p" ? esc(kind(p)) : k === "i" ? `${VERB[x.cat][2]} ${F.length}` : `찾은 곳 ${F.length}`}</small><b>${esc(k === "p" ? p.ko : k === "i" ? x.ko : v)}</b>${k === "p" ? `<span>${esc(p.what)}</span>` : ""}</span></div><button class="x" data-unfocus aria-label="그만 보기">${ic("x")}</button>${k === "p" ? `<div class="row"><button class="b p" data-open="${esc(v)}">자세히</button><button class="b" data-ins="${esc(v)}">${ic("plus")}일정에 넣기</button></div>` : k === "i" ? `<div class="row"><button class="b" data-item="${esc(v)}">자세히</button></div>` : ""}`;
    return;
  }
  const l = links[focusId];
  if (l) { const e = $("#now"), n = focusPlaces().length; e.className = ""; e.innerHTML = `<div class="nowtop"><span class="nt"><small>${esc(SITE(l.url))}에 나온 곳 ${n}</small><b>${esc(l.t || "저장한 링크")}</b></span></div><button class="x" data-unfocus aria-label="링크 보기 끝내기">${ic("x")}</button><div class="row"><a class="b" href="${esc(l.url)}" target="_blank" rel="noopener">원본 보기</a><button class="b" data-linfo="${esc(focusId)}">자세히</button></div>`; return; }
  const s = cur(), e = $("#now"), x = `<button class="x" data-now="0" aria-label="닫기">${ic("x")}</button>`;
  if (!today().length) { e.className = "pill"; e.innerHTML = ""; return; }
  if (!nowOpen) { e.className = "pill"; e.innerHTML = `<button class="b" data-now="1">${s ? "다음 갈 곳" : `${dn(day)} 끝`}</button>`; return; }
  if (!s) { e.className = ""; e.innerHTML = `<div class="fin">${ic("all")}<div><h2>${dn(day)} 끝!</h2><p>오늘도 많이 걸었어요. 푹 쉬어요.</p></div></div>${x}`; return; }
  const p = byId[s.p];
  e.className = p.cat;
  e.innerHTML = `<button class="nowtop" data-open="${esc(p.id)}" data-k="${s.k}"><span class="badge">${ic(p.cat)}</span><span class="nt"><small>다음은 여기${s.t ? " · " + esc(s.t) : ""}</small><b>${esc(p.ko)}</b><span>${esc(p.what)}</span></span>${me ? `<em>${fmt(dist(me, p.w))}</em>` : ""}</button>
  <div class="row">${amapBtn(p, "w")}${p.cat === "meal" ? `<button class="b" data-swap="${s.k}">다른 거 먹을래</button>` : ""}<button class="b ok" data-done="${s.k}">${ic("check")}다녀왔어요</button></div>${x}`;
}

/* ---------- 목록 ---------- */
// 태그는 가게 종류 하나만. 직접 추가한 곳은 큰 분류로 보여준다.
const kind = p => p.mine ? CATS[p.cat] : p.sub || CATS[p.cat];
const herePart = id => [...new Set(itemsAt(id).map(x => VERB[x.cat][0]))].join(" · ");
const ctag = () => `<i class="ct">${CITY[city].name}</i>`;
const card = (p, right = "") => `<li class="card ${p.cat}"><button class="go" data-open="${esc(p.id)}">${badge(p.cat, imOf(p))}<span class="tx"><b>${esc(p.ko)}</b><span>${esc(p.what)}</span>${view === "all" ? ctag() : ""}<i class="kd">${esc(kind(p))}</i>${p.by ? `<i class="kd by">${esc(p.by)} 추가</i>` : ""}</span></button>${right}</li>`;
const bk = (at, t) => `<button class="bk" ${at}>${ic("back")}${t}</button>`;
const planSeg = () => bk(`data-pmode="now"`, "지금 일정"), planMore = () => `<div class="more"><button data-pmode="alt">예비 일정</button><button data-pmode="new">새로 짜기</button>${today().length ? `<button data-rmode aria-pressed="${rm}">${rm ? "끝내기" : "지우기"}</button>` : ""}</div>${rmBar()}`;
let pickCat = "love", pickQ = "";
const PH0 = "이날 이름 (예: 난징동루 구경)";
function newList() {
  const L = nd[day], sum = L.reduce((n, x, i) => i ? n + dist(byId[L[i - 1].p].w, byId[x.p].w) : 0, 0);
  if (!L.length) return `<p class="empty">아직 비어 있어요. 아래에서 가고 싶은 곳을 골라 넣으세요.</p>${days[day].s.length ? `<div class="row"><button class="b" data-ncopy>지금 ${dn(day)} 가져와서 고치기</button></div>` : ""}`;
  return `<ol class="line">` + L.map((x, i) => {
    const p = byId[x.p], q = L[i + 1] && byId[L[i + 1].p], d = q && dist(p.w, q.w);
    return `<li class="${p.cat}"><button class="time tb" data-nedit="${esc(x.k)}" aria-label="${esc(p.ko)} 시간 정하기">${esc(x.t || "시간")}</button><div class="dot">${i + 1}</div><div class="card"><button class="go" data-nedit="${esc(x.k)}"><span class="tx"><b>${esc(p.ko)}</b><span>${esc(p.what)}</span></span></button><span class="ud"><button data-nmv="-1" data-k="${esc(x.k)}" aria-label="${esc(p.ko)} 위로" ${i ? "" : "disabled"}>${ic("up")}</button><button data-nmv="1" data-k="${esc(x.k)}" aria-label="${esc(p.ko)} 아래로" ${q ? "" : "disabled"}>${ic("down")}</button></span></div>${d > 30 ? `<div class="leg">직선 ${fmt(d)}</div>` : ""}</li>`;
  }).join("") + `</ol><p class="hint sum">${L.length}곳${sum > 30 ? ` · 직선으로 모두 ${fmt(sum)}` : ""}</p><div class="row"><button class="b" data-newmap>${ic("map")}지도에서 보기</button><button class="b p" data-apply>이 일정으로 쓰기</button></div>`;
}
// 넣을 곳 고르기. 마지막에 넣은 곳(없으면 숙소)에서 가까운 순서.
function newPicks() {
  const inLink = new Set(Object.values(links).flatMap(l => l ? linkPlaces(l).map(p => p.id) : [])), last = nd[day].at(-1), from = last ? byId[last.p].w : HOME?.w || CITY[city].at, q = pickQ.trim().toLowerCase(), where = {};
  nd.forEach((a, i) => a.forEach(x => where[x.p] ??= i));
  const L = all().filter(p => (q || !pickCat || (pickCat === "love" ? loved("p_" + p.id) || itemsAt(p.id).some(x => loved("i_" + x.id)) : pickCat === "link" ? inLink.has(p.id) : p.cat === pickCat)) && (!q || found(q, ...pText(p), ...itemsAt(p.id).flatMap(iText))))
    .map(p => [from ? dist(from, p.w) : 0, p]).sort((a, b) => (a[1].id in where) - (b[1].id in where) || a[0] - b[0]);
  return L.map(([d, p]) => card(p, p.id in where ? `<div class="dist day">${dn(where[p.id])}</div>` : `${from ? far(d) : ""}<button class="put" data-put="${esc(p.id)}" aria-label="${esc(p.ko)} ${dn(day)}에 넣기">${ic("plus")}</button>`)).join("") || `<li class="none">찾는 곳이 없어요.</li>`;
}
function drawNew() {
  const last = nd[day].at(-1);
  $("#v-plan").innerHTML = planSeg() + `<div class="top nw"><h1>${dn(day)}</h1><input id="nname" maxlength="16" value="${esc(names[day] || "")}" placeholder="${PH0}" aria-label="이날 이름"></div><div id="nlist">${newList()}</div>
  <h2 class="sec pk">어디를 넣을까요?</h2><p class="hint" id="nfrom">${last ? esc(byId[last.p].ko) : HOME ? "숙소" : "도심"}에서 가까운 순서</p>
  <input id="nq" type="search" placeholder="한글이나 영어로 검색" aria-label="넣을 곳 검색" value="${esc(pickQ)}"><div class="chips"><button class="lv" data-pcat="love" aria-pressed="${pickCat === "love"}">${ic("all")}가고 싶은 곳</button><button data-pcat="link" aria-pressed="${pickCat === "link"}">링크에서 본 곳</button>${chips(pickCat, "pcat")}</div><ul class="cards" id="npick">${newPicks()}</ul>
  <div class="row"><button class="b" data-add>${ic("plus")}목록에 없는 곳 추가</button></div>`;
}
const nUpd = o => patchP(Object.fromEntries(Object.entries(o).map(([k, v]) => ["n." + k, v])));
const nAdd = (d, p, more = {}) => nUpd({ [uid()]: { d: days[d].id, p, t: "", o: (nd[d].at(-1)?.o ?? 0) + 10, ...(Store.who ? { by: Store.who } : {}), ...more } });
const nFind = k => { for (let d = 0; d < nd.length; d++) { const i = nd[d].findIndex(x => x.k === k); if (i >= 0) return { d, i, x: nd[d][i] }; } };
function openNew(k) {
  const f = nFind(k); if (!f) return closeSheet(); const p = byId[f.x.p];
  sheet(`<h2 class="st">${esc(p.ko)}</h2><label for="nt">시간</label><input id="nt" type="time" value="${esc(f.x.t)}" data-k="${esc(k)}"><p class="hint">시간을 정하면 그 순서에 맞게 옮겨져요. 비워 둬도 돼요.</p>
  <h3 class="sec">다른 날로 옮기기</h3><div class="row dd">${days.map((_, i) => `<button class="b ${i === f.d ? "p" : ""}" data-nday="${i}" data-k="${esc(k)}" ${i === f.d ? "disabled" : ""}>${dn(i)}</button>`).join("")}</div>
  <div class="row"><button class="b" data-open="${esc(p.id)}">어떤 곳인지 보기</button><button class="b" data-nrm="${esc(k)}">빼기</button></div>`, p.cat);
  keep("n" + k, () => openNew(k));
}
function setTime(k, t) {
  const f = nFind(k); if (!f || f.x.t === t) return; const o = { [k + ".t"]: t }, a = nd[f.d].filter(x => x.k !== k);
  if (t) {
    const lo = a.findLastIndex(x => x.t && x.t <= t), hi = a.findIndex(x => x.t && x.t > t); let to = f.i;
    if (to <= lo) to = lo + 1; else if (hi >= 0 && to > hi) to = hi;
    if (to !== f.i) o[k + ".o"] = !a[to] ? a[to - 1].o + 10 : to ? (a[to - 1].o + a[to].o) / 2 : a[0].o - 10;
  }
  nUpd(o);
}
// 지금 일정: 시간에 맞는 자리(o)를 찾는다. 시간이 없으면 다니는 중에는 바로 다음, 아니면 맨 끝.
function orderAt(a, t) {
  const mid = i => !a[i] ? (a.at(-1)?.o ?? 0) + 10 : i ? (a[i - 1].o + a[i].o) / 2 : a[0].o - 10;
  if (t) { const lo = a.findLastIndex(x => x.t && x.t <= t), hi = a.findIndex(x => x.t && x.t > t); return mid(lo >= 0 ? lo + 1 : hi >= 0 ? hi : a.length); }
  const c = a.some(x => x.done) ? a.findIndex(x => !x.done) : -1; return mid(c < 0 ? a.length : c);
}
function openWhen(k) {
  const s = step(k); if (!s) return; const p = byId[s.p];
  sheet(`<h2 class="st">${esc(p.ko)}</h2><label for="wt">시간</label><input id="wt" type="time" value="${esc(s.t)}"><p class="hint">시간에 맞는 자리로 옮겨져요.</p><div class="row"><button class="b p w" data-whensave="${esc(k)}">저장</button></div>
  <h3 class="sec">다른 날로 옮기기</h3><div class="row dd days2">${days.map((d, i) => `<button class="b" data-whenday="${i}" data-k="${esc(k)}" ${i === day ? "disabled" : ""}><span>${dn(i)}<small>${i === day ? "지금 여기" : esc(d.title || "")}</small></span></button>`).join("")}</div>
  <div class="mini"><button data-rm="${esc(k)}">이날 일정에서만 빼기</button></div>`, p.cat);
  keep("w" + k, () => openWhen(k));
}
function saveWhen(k) { const s = step(k), t = $("#wt").value; closeSheet(); if (!s || s.t === t) return; upd({ [`s.${k}.t`]: t, [`s.${k}.o`]: t ? orderAt(today().filter(x => x.k !== k), t) : s.o }); toast(t ? `${byId[s.p].ko} ${t}` : "시간을 지웠어요"); }
function moveDay(k, d) {
  const from = "day" + days[day].id, to = "day" + days[d].id, o = RAW[from].s[k], t = $("#wt")?.value || o.t || "", n = { ...o, t, done: false, o: orderAt(days[d].s, t) };
  closeSheet(); Store.update(to, { ["s." + k]: n }); Store.update(from, { ["s." + k]: DEL });
  toast(`${dn(d)}로 옮겼어요: ${byId[o.p].ko}`, () => { Store.update(from, { ["s." + k]: o }); Store.update(to, { ["s." + k]: DEL }); });
}
// 채운 날만 지금 일정으로 옮긴다. 처음 일정(base)은 남겨서 되돌릴 수 있다.
function applyNew(ds) {
  for (const d of ds) {
    const s = {}; nd[d].forEach((x, i) => s["n" + x.k] = { t: x.t || "", p: x.p, done: !!days[d].s.find(y => y.p === x.p)?.done, o: (i + 1) * 10, ...(x.by ? { by: x.by } : {}) });
    upd({ s, title: names[d] || "우리가 짠 일정", bt: days[d].bt || days[d].title }, d);
  }
}
// 예비 일정: 미리 만들어 둔 다른 하루. 누르면 그날 일정이 통째로 바뀐다.
const alts = () => Object.entries(RAW.places.alt || {}).filter(([, a]) => a && a.city === city).map(([id, a]) => ({ ...a, id, i: days.findIndex(d => d.id === a.d), L: Object.values(a.s || {}).filter(s => byId[s.p]).sort((x, y) => x.o - y.o) })).filter(a => a.i >= 0);
const altOn = a => days[a.i].title === a.title;
function drawAlt() {
  const A = alts().sort((a, b) => (b.i === day) - (a.i === day) || a.d - b.d || a.n - b.n);
  $("#v-plan").innerHTML = planSeg() + `<div class="top"><h1>예비 일정</h1><p>이렇게 보내는 방법도 있어요. 골라도 원래 일정으로 되돌릴 수 있어요.</p></div><div class="alts">${A.map(a => { const im = byId[a.cv] && imOf(byId[a.cv]); return `<button class="alt" data-alt="${esc(a.id)}">${im ? `<span class="im">${pic(imgUrl(im, 500))}</span>` : ""}<span class="tx"><small>${esc(dlab(days[a.i].date))} 대신${altOn(a) ? " · 지금 쓰는 일정" : ""}</small><b>${esc(a.title)}</b><span>${esc(a.why)}</span><em>${esc(a.price)}</em></span></button>`; }).join("") || `<p class="empty">이 도시는 예비 일정이 없어요.</p>`}</div>`;
}
function openAlt(id) {
  const a = alts().find(x => x.id === id); if (!a) return; const p = byId[a.cv], on = altOn(a), day1 = dlab(days[a.i].date);
  sheet(`${p ? media(p) : ""}<div class="hero t"><div><small>${esc(day1)} 대신</small><h2>${esc(a.title)}</h2></div></div><p class="what">${esc(a.why)}</p>
  <dl><dt>비용</dt><dd>${esc(a.price)}</dd>${a.book ? `<dt>예약</dt><dd>${esc(a.book)}</dd>` : ""}<dt>지금</dt><dd>${esc(days[a.i].title)}</dd></dl>${a.warn ? `<p class="warn">${esc(a.warn)}</p>` : ""}
  ${a.tips?.length ? `<h3 class="sec">알아두기</h3><dl class="tips">${a.tips.map(t => t.split("|")).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
  <h3 class="sec">하루 순서</h3><ol class="course">${a.L.map(s => `<li><time>${esc(s.t)}</time><button class="go" data-open="${esc(s.p)}"><span class="tx"><b>${esc(byId[s.p].ko)}</b>${s.m ? `<small>${esc(s.m)}</small>` : ""}</span></button></li>`).join("")}</ol>
  <div class="row">${on ? `<button class="b w" data-altoff="${esc(a.id)}">원래 일정으로 되돌리기</button>` : `<button class="b p w" data-altuse="${esc(a.id)}">${esc(day1)}을 이 일정으로 바꾸기</button>`}</div><p class="hint">${Store.cloud ? "둘 다 폰에서 같이 바뀌어요." : ""}</p><div class="mini"><button data-trash="a" data-id="${esc(a.id)}">예비 일정에서 지우기</button></div>`, p?.cat || "see");
  keep("a" + id, () => openAlt(id));
}
const changed = () => { const g = L => L.map(s => [s.t, s.p, s.o, !!s.done].join()).join("|"), b = Object.values(days[day].base || {}).filter(s => s && byId[s.p]).sort((a, b) => a.o - b.o); return g(today()) !== g(b); };
const partOf = t => { const h = parseInt(t, 10); return isNaN(h) ? "" : h < 12 ? "오전" : h < 18 ? "오후" : "저녁"; };
// 다음 곳까지: 가까우면 걷는 시간(어림), 멀거나 강을 건너면 직선 거리만 보여준다.
const overRiver = (a, b) => cityOf(a) === "sha" && Math.min(a.w[0], b.w[0]) > 31.233 && (a.w[1] - 121.4912) * (b.w[1] - 121.4912) < 0;
const legText = (p, q, d) => p.to || q.fr || (overRiver(p, q) ? `강 건너 · 직선 ${fmt(d)}` : d <= 1200 ? `걸어서 ${walk(d)}분쯤` : `차나 대중교통으로 · 직선 ${fmt(d)}`);
// 갈아타는 길을 그림처럼 보여준다. 같은 곳이 하루에 두 번 나오면 두 번째는 돌아오는 길이다.
const rideRows = (L, w) => `<ol class="ride" data-w="${w}">${L.map(x => x.split("|")).map(([t, k, a, m, f]) => `<li class="${f ? "must" : ""}"><time>${esc(t)}</time><i>${ic(IC[k] ? k : "walk")}</i><span><b>${esc(a)}${f ? ` <u>꼭</u>` : ""}</b><small>${esc(m)}</small></span></li>`).join("")}</ol>`;
// 누르면 그 줄만 자세히 펼쳐진다. 마지막 칸은 course의 몇 번째 설명인지다.
let howOpen = "";
const rideFold = (p, w) => `<ol class="ride fold">${p.ride[w].map(x => x.split("|")).map(([t, k, a, m, f, d], i) => { const D = (d ? d.split(",") : []).map(n => p.course?.[n]?.split("|")).filter(Boolean), key = `${p.id} ${w}${i}`; return `<li class="${f ? "must" : ""}"><time>${esc(t)}</time><i>${ic(IC[k] ? k : "walk")}</i><details data-how="${esc(key)}" ${howOpen === key ? "open" : ""}><summary><b>${esc(a)}${f ? ` <u>꼭</u>` : ""}</b><small>${esc(m)}</small></summary>${D.length ? `<ul>${D.map(([, b, c]) => `<li><b>${esc(b)}</b><small>${esc(c || "")}</small></li>`).join("")}</ul>` : ""}</details></li>`; }).join("")}</ol>`;
document.addEventListener("toggle", e => { const k = e.target.dataset?.how; if (k) { if (e.target.open) howOpen = k; else if (howOpen === k) howOpen = ""; } }, true);
// 일정에서 한 줄을 누르면 창에서 그 줄이 펼쳐진 채로 열린다.
document.addEventListener("click", e => {
  const b = e.target.closest?.(".line [data-open]"); if (!b) return;
  const li = e.target.closest(".ride li"); howOpen = li ? `${b.dataset.open} ${li.parentNode.dataset.w}${[...li.parentNode.children].indexOf(li)}` : "";
  if (li) setTimeout(() => $("#sheet .fold details[open]")?.scrollIntoView({ block: "center" }), 400);
}, true);
const timeNote = t => { const R = t.map((_, i) => rideOf(t, i)).filter(Boolean).flatMap(r => r.L.map(x => x.split("|"))); return t.some(s => s.fx) || R.some(r => r[4]) ? "'꼭' 표시만 지키면 돼요. 다른 시간은 어림이에요." : R.some(r => r[0] && /bus|ship/.test(r[1])) ? "버스와 배 시간만 맞춰요. 놓치면 다음 것을 타면 돼요." : "시간은 어림이에요. 편하게 움직여요."; };
const rideOf = (t, i) => { const p = byId[t[i].p]; if (!p.ride) return null; const back = t.slice(0, i).some(s => s.p === t[i].p); return { n: p.ride[back ? "backName" : "goName"], L: p.ride[back ? "back" : "go"], w: back ? "back" : "go" }; };
function drawPlan() {
  if (planAlt) return drawAlt();
  if (planNew) return drawNew();
  if (!today().length) { $("#v-plan").innerHTML = `<div class="top"><h1>${dn(day)}</h1></div>${planMore()}<p class="empty">아직 일정이 없어요.</p><div class="row"><button class="b p" data-pmode="new">직접 짜기</button><button class="b" data-v="all">갈 곳 고르기</button></div>${changed() ? `<div class="row"><button class="b" data-reset>처음 일정으로</button></div>` : ""}`; return; }
  const t = today(), n = t.filter(s => s.done).length, now = new Date(), live = n > 0 || days[day].date === `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`, c = live ? curIdx() : -1;
  $("#v-plan").innerHTML = `<div class="top"><h1>${esc(days[day].title)}</h1>${live ? `<div class="bar" role="img" aria-label="${t.length}곳 중 ${n}곳 다녀옴"><i style="width:${n / t.length * 100}%"></i></div><p>${t.length}곳 중 ${n}곳 다녀왔어요</p>` : `<p>${t.length}곳${t[0].t && t.at(-1).t ? ` · ${esc(t[0].t)}~${esc(t.at(-1).t)}` : ""}</p>`}</div>${planMore()}${dayWarn()}<p class="tnote">${esc(timeNote(t))}</p><ol class="line">` +
    t.map((s, i) => {
      const p = byId[s.p], q = t[i + 1] && byId[t[i + 1].p], R = rideOf(t, i), d = q && !p.ride && !q.ride && dist(p.w, q.w);
      const part = partOf(s.t); return `${part && part !== partOf(t[i - 1]?.t) ? `<li class="part">${part}</li>` : ""}<li class="${p.cat} ${s.done ? "done" : ""} ${i === c ? "cur" : ""}"><button class="time tb" data-when="${s.k}" aria-label="${esc(p.ko)} 시간 바꾸기">${esc(s.t || "시간")}</button><div class="dot">${s.done ? ic("check") : i + 1}</div><div class="card"><button class="go" data-open="${esc(p.id)}" data-k="${s.k}"><span class="tx">${i === c ? "<small>다음은 여기</small>" : ""}<b>${esc(R ? R.n : p.ko)}${s.fx ? ` <u>꼭</u>` : ""}</b>${s.m ? `<em>${esc(s.m)}</em>` : ""}${R ? rideRows(R.L, R.w) : `<span>${esc(p.what)}</span>`}${docsOf(p.id).length ? `<i class="tk">${ic("data")}예약 서류 있음</i>` : ""}${itemsAt(p.id).filter(x => loved("i_" + x.id)).map(x => `<i class="want ${got(x) ? "ok" : ""}">${ic(got(x) ? "check" : "all")}${esc(x.ko)}</i>`).join("")}${s.by ? `<i>${esc(s.by)} 추가</i>` : ""}</span></button>${rm ? `<button class="rx" data-rm="${s.k}" aria-label="${esc(p.ko)} 일정에서 빼기">${ic("x")}</button>` : `<button class="chk" data-done="${s.k}" aria-label="${esc(p.ko)} 다녀왔어요" aria-pressed="${!!s.done}">${ic("check")}</button>`}</div>${d > 30 ? `<div class="leg">${esc(legText(p, q, d))}</div>` : ""}</li>`;
    }).join("") + `</ol><div class="row">${rm ? `<button class="b" data-rmday>이날 전부 빼기</button>` : `<button class="b" data-add>${ic("plus")}장소 추가</button>`}${changed() ? `<button class="b" data-reset>처음 일정으로</button>` : ""}</div>`;
}
// 영업시간 글을 읽어 지금 여는지 알아낸다. 조금이라도 모르는 말이 섞여 있으면 null(보여주지 않음).
function weekOf(h) {
  if (!h) return null;
  const W = "월화수목금토일", D = "[월화수목금토일](?:~[월화수목금토일])?", T = "\\d{1,2}:\\d{2}~\\d{1,2}:\\d{2}", R = new RegExp(`^(?:(매일|평일|주말|${D}(?:·${D})*)\\s*)?((?:${T})(?:[,·]\\s*(?:${T}))*|쉼)(?:\\s*[,/]\\s*|$)`);
  const days = Array.from({ length: 7 }, () => null); let x = h.replace(/새벽 |쯤$| \(입장 [\d:]+까지\)$/g, "").trim(), last = null;
  while (x) {
    const m = R.exec(x); if (!m) return null; x = x.slice(m[0].length);
    let L = []; if (!m[1]) { if (last) L = last; else L = [0, 1, 2, 3, 4, 5, 6]; } else if (m[1] === "매일") L = [0, 1, 2, 3, 4, 5, 6]; else if (m[1] === "평일") L = [0, 1, 2, 3, 4]; else if (m[1] === "주말") L = [5, 6];
    else for (const p of m[1].split("·")) { const [a, b] = p.split("~").map(c => W.indexOf(c)); if (b === undefined) L.push(a); else for (let i = a; ; i = (i + 1) % 7) { L.push(i); if (i === b) break; } }
    last = L; for (const d of L) if (m[2] === "쉼") days[d] ??= []; else (days[d] ??= []).push(...m[2].match(new RegExp(T, "g")).map(t => t.split("~").map(v => +v.split(":")[0] * 60 + +v.split(":")[1])).map(([a, b]) => [a, b <= a ? b + 1440 : b]));
  }
  return days;
}
function openNow(h, now = new Date()) {
  if (/^(24시간|늘 열려 있어요)$/.test(h || "")) return { on: true, t: "" };
  const days = weekOf(h); if (!days) return null;
  const d = (now.getDay() + 6) % 7, n = now.getHours() * 60 + now.getMinutes(), f = v => v === 1440 ? "24:00" : `${String(Math.floor(v / 60) % 24).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
  const y = (days[(d + 6) % 7] || []).find(([, b]) => n + 1440 < b); if (y) return { on: true, t: f(y[1]) };
  if (!days[d]?.length) return { on: false, rest: true }; const c = days[d].find(([a, b]) => n >= a && n < b); if (c) return { on: true, t: f(c[1]), soon: c[1] - n <= 30 };
  const q = days[d].filter(([a]) => a > n).sort((a, b) => a[0] - b[0])[0]; return { on: false, t: q ? f(q[0]) : "" };
}
// 걷는 시간: 길은 직선보다 1.3배쯤 길고, 1분에 75m쯤 걷는다.
const walk = m => Math.max(1, Math.round(m * 1.3 / 75));
const STEP = [[5, "걸어서 5분 안"], [10, "걸어서 10분 안"], [20, "걸어서 20분 안"], [1e9, "더 먼 곳"]];
function nearRows(L, live) {
  const G = STEP.map(() => []); for (const x of L) G[STEP.findIndex(([n]) => walk(x[0]) <= n)].push(x);
  return G.map((A, i) => A.length ? `<h2 class="sec ng">${STEP[i][1]} <small>${A.length}</small></h2><ul class="cards">${A.map(([d, p]) => {
    const o = live ? openNow(p.hours) : null, w = planOf(p.id), t = !o ? "" : o.on ? !o.t ? "늘 열려 있어요" : `${o.soon ? "곧 닫아요. " : ""}${o.t}까지` : o.t ? `지금 닫힘, ${o.t}에 열어요` : o.rest ? "오늘은 쉬어요" : "오늘은 끝났어요";
    const eat = itemsAt(p.id).filter(x => !x.g).slice(0, 3).map(x => x.ko).join(", ");
    return `<li class="card ${p.cat}"><button class="go" data-open="${esc(p.id)}">${badge(p.cat, imOf(p))}<span class="tx"><b>${esc(p.ko)}</b><span>${esc(p.what)}</span>${eat ? `<span class="eat">${esc(eat)}</span>` : ""}${t ? `<i class="op ${o.on ? o.soon ? "soon" : "" : "off"}">${esc(t)}${p.ck ? "" : " (확인 전)"}</i>` : ""}<i class="kd">${esc(kind(p))}</i>${w ? `<i class="kd by">${dn(w.d)} 일정</i>` : ""}</span></button><div class="dist"><small>${p.approx ? "대략" : "걸어서"}</small>${STEP[i][0] > 1e8 ? fmt(d) : walk(d) + "분"}</div>${heart("p_" + p.id)}</li>`; }).join("")}</ul>` : "").join("") || `<p class="empty">이 근처에는 저장한 곳이 없어요.</p>`;
}
const nearList = (from, cat, skip, n = 25) => all().filter(p => (!cat || p.cat === cat) && p.id !== skip).map(p => [dist(from, p.w), p]).sort((a, b) => a[0] - b[0]).slice(0, n);
const far = d => `<div class="dist">${fmt(d)}</div>`;
function drawNear() {
  const s = cur() || today().at(-1);
  if (!HOME && !s && !me && !nearFrom) { $("#v-near").innerHTML = `${bk(`data-v="map"`, "지도")}<div class="top"><h1>이 근처</h1></div><div class="row"><button class="b p" data-gps>${ic("near")}내 위치로 찾기</button></div>${geoErr ? `<p class="hint">${esc(geoErr)}</p>` : ""}<p class="hint">${CITY[city].name} 도심에서 가까운 순서예요.</p><div class="chips">${chips(nearCat, "near")}</div><ul class="cards">${nearList(CITY[city].at, nearCat, "").map(([d, p]) => card(p, far(d) + heart("p_" + p.id))).join("")}</ul>`; return; }
  const at = id => id === "hotel" ? HOME : byId[id];
  if (nearFrom && !at(nearFrom)) nearFrom = "";
  const base = nearFrom ? at(nearFrom) : me ? null : s && byId[s.p], from = base ? base.w : me;
  const L0 = from ? nearList(from, nearCat, base && base.id) : [];
  $("#v-near").innerHTML = `${bk(`data-v="map"`, "지도")}<div class="top"><h1>${base ? esc(base.ko) + " 근처" : "지금 내 근처"}</h1></div>
  <div class="row from">${me ? `<button class="b ${nearFrom ? "" : "p"}" data-frome>${ic("near")}내 위치</button>` : `<button class="b p" data-gps>${ic("near")}내 위치로 찾기</button>`}<select id="from" aria-label="기준 장소"><option value="">일정에서 고르기</option>${HOME ? `<option value="hotel" ${nearFrom === "hotel" ? "selected" : ""}>숙소</option>` : ""}${today().map((x, i) => `<option value="${esc(x.p)}" ${nearFrom === x.p ? "selected" : ""}>${i + 1}. ${esc(byId[x.p].ko)}</option>`).join("")}</select></div>
  ${geoErr ? `<p class="hint">${esc(geoErr)}</p>` : ""}${me || APP ? `<div class="al"><span><b>가까워지면 알려주기</b><small>${APP ? "이 거리 안에 들어오면 떠요" : "이 사이트를 켜 둔 동안 떠요"}</small></span><select id="alsel" aria-label="가까워지면 알려주기">${Object.entries(AL).map(([k, t]) => `<option value="${k}" ${alMode === k ? "selected" : ""}>${t}</option>`).join("")}</select>${alMode === "off" ? "" : `<select id="almin" aria-label="알려줄 거리">${ALM.map(n => `<option value="${n}" ${alMin === n ? "selected" : ""}>걸어서 ${n}분</option>`).join("")}</select>`}</div>${APP && alMode !== "off" && appVer < 2 ? `<p class="hint">화면이 꺼져 있을 때는 아직 걸어서 3분 안에서만 알려줘요.</p>` : ""}${APP && alMode !== "off" ? `<button class="b w ${appOn ? "ok" : "p"}" data-appon="${appOn ? 0 : 1}">${appOn ? "화면이 꺼져도 알려주는 중. 끄기" : "화면이 꺼져 있어도 알림 받기"}</button>` : ""}` : ""}<div class="chips">${chips(nearCat, "near")}</div>${nearRows(L0, !base)}`;
}
const KO = Object.keys(CATS);
// mode: ""이면 목록, "pick"이면 한 장씩. part: 고른 종류 안에서 "p" 가게, "i" 살 것·먹을 것·볼 것
let mode = "", by = "d", part = "p", pickKind = "", pickAt = [], pickLast = "", pickDone = false, onlyLove = false, allSub = "";
const byLove = k => (a, b) => loved(k + b.id) - loved(k + a.id);
const dlab = x => { const [y, m, d] = x.split("-").map(Number); return `${m}/${d} ${"일월화수목금토"[new Date(y, m - 1, d).getDay()]}`; };
const dn = i => days[i]?.date ? dlab(days[i].date) : `${i + 1}일차`;
const dayTag = d => d ? `<div class="dist day">${dn(d.d)}</div>` : "";
const FOOD = c => c === "meal" || c === "cafe";
const catItems = c => Object.values(items).filter(x => x.cat === c || (x.eat && x.ps.some(p => byId[p].cat === c))), showItems = () => part === "i" && !!allCat && catItems(allCat).length > 0;
function allItems() {
  const q = allQ.trim().toLowerCase(), hit = (...t) => !q || found(q, ...t), ord = (a, b) => KO.indexOf(a.cat) - KO.indexOf(b.cat);
  if (showItems()) return catItems(allCat).filter(x => true && (!onlyLove || loved("i_" + x.id)) && hit(...iText(x), ...x.ps.flatMap(p => [byId[p].ko, byId[p].en, byId[p].al])))
    .sort((a, b) => byLove("i_")(a, b) || ord(a, b) || a.ko.localeCompare(b.ko, "ko"))
    .map(x => { const d = x.ps.map(planOf).filter(Boolean).sort((a, b) => a.d - b.d)[0]; return `<li class="card ${x.cat === "shop" ? "it" : ""} ${x.cat} ${got(x) ? "done" : ""}">${tick(x)}<button class="go" data-item="${esc(x.id)}">${badge(x.cat, itemIm(x))}<span class="tx"><b>${esc(x.ko)}</b><span>${x.ps[0] ? esc(byId[x.ps[0]].ko) + (x.ps.length > 1 ? ` 외 ${x.ps.length - 1}곳` : "") : "가게를 아직 못 정했어요"}</span></span></button>${dayTag(d)}${heart("i_" + x.id)}</li>`; }).join("") || `<li class="none">${onlyLove ? "아직 ♥한 것이 없어요." : "찾는 것이 없어요."}</li>`;
  return all().filter(p => (!allCat || p.cat === allCat) && (!allSub || kind(p) === allSub) && (!onlyLove || loved("p_" + p.id)) && hit(...pText(p), kind(p), ...itemsAt(p.id).flatMap(x => [x.ko, x.en, x.al, x.zh])))
    .sort((a, b) => byLove("p_")(a, b) || ord(a, b) || !!b.top - !!a.top || !!imOf(b) - !!imOf(a) || (b.sub === "향수") - (a.sub === "향수") || (a.sub || "").localeCompare(b.sub || "", "ko") || a.ko.localeCompare(b.ko, "ko"))
    .map(mini).join("") || `<li class="none">${onlyLove ? "아직 ♥한 곳이 없어요." : "찾는 곳이 없어요. 위에서 직접 추가할 수 있어요."}</li>`;
}
const SITE = u => { try { const h = new URL(u).hostname.replace(/^(www|m)\./, ""); return /(^|\.)(youtube\.com|youtu\.be)$/.test(h) ? "유튜브" : /(^|\.)instagram\.com$/.test(h) ? "인스타" : h; } catch { return ""; } };
const okUrl = u => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
function linkCards() {
  return Object.entries(links).filter(([, l]) => l && okUrl(l.url)).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).map(([id, l]) => {
    const P = (l.ps || []).filter(p => byId[p]), X = (l.is || []).filter(x => items[x]), t = l.st === "ok" ? [P.length && `가게 ${P.length}`, ...["먹을 것", "살 것", "볼 것"].map(v => { const n = X.filter(x => VERB[items[x].cat][0] === v).length; return n && `${v} ${n}`; })].filter(Boolean).join(" · ") || "정리 끝" : l.st === "no" ? "못 읽음 · 캡처 필요" : "정리 전";
    return `<li class="card lk"><button class="go" data-link="${esc(id)}"><span class="badge">${ic("link")}${ytId(l.url) ? pic(`https://i.ytimg.com/vi/${ytId(l.url)}/mqdefault.jpg`) : ""}</span><span class="tx"><b>${esc(l.t || SITE(l.url) + " 링크")}</b><span>${esc([SITE(l.url), l.by, l.date, l.ad && "협찬"].filter(Boolean).join(" · "))}</span><span class="tag ${l.st === "ok" ? "" : "no"}">${t}</span></span></button>${rm ? rx("l", id) : ""}</li>`;
  }).join("") || `<li class="none">인스타나 유튜브에서 본 링크를 붙여넣으세요.</li>`;
}
const subChips = () => {
  const n = {}; all().filter(p => p.cat === allCat).forEach(p => n[kind(p)] = (n[kind(p)] || 0) + 1);
  return `<div class="chips subs ${allCat}">${[["", "모두"], ...Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k]) => [k, k])].map(([k, t]) => `<button data-sub="${esc(k)}" aria-pressed="${allSub === k}">${esc(t)}</button>`).join("")}</div>`;
};
// 고르기: 좋아요는 ♥, 넘기기는 v[가게][이름] = -1. 여러 글에 나온 곳부터 보여준다.
const myPick = (id, n = who()) => W["p_" + id]?.[n] ? 1 : V[id]?.[n] === -1 ? -1 : 0;
const pickPool = (c = pickKind) => all().filter(p => (!c || p.cat === c) && !W["p_" + p.id]?.pre);
const pickQueue = () => pickPool().filter(p => !myPick(p.id)).map(p => [linksOf(p.id).length, p]).sort((a, b) => b[0] - a[0] || !!imOf(b[1]) - !!imOf(a[1]) || (a[1].id < b[1].id ? -1 : 1)).map(x => x[1]);
const others = id => [...new Set([...Object.keys(W["p_" + id] || {}).filter(n => W["p_" + id][n]), ...Object.keys(V[id] || {}).filter(n => V[id][n] === -1)])].filter(n => n !== "pre" && n !== who());
function drawPick() {
  const Q = pickQueue(), N = pickPool().length, p = Q[0], left = Q.length;
  const head = `<div class="chips">${chips(pickKind, "pk")}</div><div class="pkh"><span>${N - left} / ${N}</span><div class="bar"><i style="width:${N ? (N - left) / N * 100 : 0}%"></i></div><button data-pkres>${pickDone ? "이어서 고르기" : "고른 결과"}</button></div>`;
  if (pickDone || !p) return head + pickResult(!p);
  return head + `<article class="pick ${p.cat}">${media(p, true)}<div class="pb">${ctag()}<i class="kd">${esc(kind(p))}</i>${linksOf(p.id).some(([, l]) => !l.ad) ? `<i class="kd by">글 ${linksOf(p.id).filter(([, l]) => !l.ad).length}개에 나옴</i>` : ""}${planOf(p.id) ? `<i class="kd by">${dn(planOf(p.id).d)} 일정에 있음</i>` : ""}<h2>${esc(p.ko)}</h2>${p.zh || p.en ? `<div class="zh">${esc(p.zh || p.en)}</div>` : ""}<p class="what">${esc(p.what)}</p>${details(p)}</div></article>
  <div class="pact">${pickLast ? `<p aria-live="polite">${esc(pickLast)}<button data-pkundo>되돌리기</button></p>` : ""}<div class="row"><button class="b" data-pk2="-1" data-id="${esc(p.id)}">${ic("x")}넘기기</button><button class="b yes" data-pk2="1" data-id="${esc(p.id)}">${ic("all")}가고 싶어요</button></div></div>`;
}
function pickResult(end) {
  const G = [["둘 다 ♥", []], ["한 명만 ♥", []], ["둘 다 넘김", []]];
  for (const p of all()) { if (pickKind && p.cat !== pickKind) continue; const y = lovers("p_" + p.id), n = Object.values(V[p.id] || {}).filter(x => x === -1).length; if (y.includes("pre") || y.length > 1) G[0][1].push(p); else if (y.length) G[1][1].push(p); else if (n > 1) G[2][1].push(p); }
  return (end ? `<p class="empty">여기까지 다 골랐어요.</p>` : "") + G.map(([t, a]) => `<h2 class="sec pk">${t} ${a.length}</h2><ul class="cards">${a.map(p => card(p, dayTag(planOf(p.id)) + heart("p_" + p.id))).join("") || `<li class="none">아직 없어요.</li>`}</ul>`).join("");
}
function doPick(id, y) {
  const n = who(), p = byId[id]; if (!p) return;
  const o = others(id).map(x => `${x} ${myPick(x === n ? id : id, x) > 0 ? "♥" : "넘김"}`).join(", ");
  pickAt.push(id); pickLast = `${p.ko} ${y > 0 ? "♥" : "넘김"}${o ? ` · ${o}` : ""} `;
  patchP(y > 0 ? { [`w.p_${id}.${n}`]: true, [`v.${id}.${n}`]: 0 } : { [`v.${id}.${n}`]: -1, [`w.p_${id}.${n}`]: false });
  $("#v-all").scrollTop = 0;
}
// 품목 타일: 사진, 가격, 체크와 ♥.
const tile = (x, here) => { const im = itemIm(x); return `<li class="${x.cat} ${got(x) ? "done" : ""}"><button class="im" data-item="${esc(x.id)}" aria-label="${esc(x.ko)}">${ic(x.cat)}${im ? pic(imgUrl(im, 500)) : ""}${im && !x.im ? `<i>가게 사진</i>` : x.sh?.length > 1 ? `<i>${x.sh.length}장</i>` : ""}</button><button class="go" data-item="${esc(x.id)}"><span class="tx"><b>${esc(x.ko)}</b>${x.price ? `<span class="pr">${esc(x.price)}</span>` : ""}${here || !x.ps.length ? "" : `<span>${esc(byId[x.ps[0]].ko)}${x.ps.length > 1 ? ` 외 ${x.ps.length - 1}곳` : ""}</span>`}</span></button><div class="bt">${tick(x)}${heart("i_" + x.id)}</div></li>`; };
// 모아보기의 작은 카드. 누르면 큰 카드(가게 창)가 열린다.
const mini = p => { const im = imOf(p), d = planOf(p.id), n = shotsOf(p).length, y = linksOf(p.id).map(([, l]) => ytId(l.url)).find(Boolean); return `<li class="${p.cat}"><button class="im" data-open="${esc(p.id)}" aria-label="${esc(p.ko)} 카드 보기">${ic(p.cat)}${im ? pic(imgUrl(im, 330)) : y ? pic(`https://i.ytimg.com/vi/${y}/mqdefault.jpg`) : ""}${d ? `<i class="l">${dn(d.d)}</i>` : ""}${n > 1 ? `<i>${n}장</i>` : ""}</button><button class="go" data-open="${esc(p.id)}"><span class="tx"><b>${esc(p.ko)}</b><em>${esc(kind(p))}</em></span></button>${heart("p_" + p.id)}</li>`; };
// 살 것: 가게별로 묶어서 그 가게에서 살 것을 한 번에 보여준다.
function drawBuy() {
  const X = catItems("shop").filter(itemHit).sort((a, b) => got(a) - got(b) || byLove("i_")(a, b) || !!b.top - !!a.top || a.ko.localeCompare(b.ko, "ko")), G = {};
  if (!X.length) return `<p class="none">${onlyLove ? "아직 ♥한 것이 없어요." : "찾는 것이 없어요."}</p>`;
  if (by === "d") return `<ul class="buy">${X.map(x => tile(x)).join("")}</ul>`;
  for (const x of X) if (x.ps.length) for (const q of x.ps) (G[q] ??= []).push(x); else (G[""] ??= []).push(x);
  const K = Object.keys(G).sort((a, b) => !a - !b || G[b].length - G[a].length || byId[a].ko.localeCompare(byId[b].ko, "ko"));
  return K.map(q => `<section class="bs">${q ? `<button class="shopbar" data-open="${esc(q)}">${badge(byId[q].cat, imOf(byId[q]))}<span class="tx"><b>${esc(byId[q].ko)}</b><span>${esc(byId[q].what)}</span></span><em>${G[q].length}개</em></button>` : `<div class="shopbar"><span class="badge">${ic("shop")}</span><span class="tx"><b>큰 마트</b><span>따룬파 같은 마트에서 팔아요</span></span><em>${G[q].length}개</em></div>`}<ul class="buy">${G[q].map(x => tile(x, true)).join("")}</ul></section>`).join("");
}
// 종류를 먼저 고르고, 그 안에서 가게와 살 것(먹을 것, 볼 것)을 오간다.
const itemHit = x => (!onlyLove || loved("i_" + x.id)) && (!allQ.trim() || found(allQ, ...iText(x), x.fam, ...x.ps.flatMap(p => [byId[p].ko, byId[p].en, byId[p].al])));
const NONE = () => `<p class="none">${onlyLove ? "아직 ♥한 것이 없어요." : "찾는 것이 없어요."}</p>`;
const when = p => { const d = planOf(p); return d ? d.d * 100 + parseInt(d.t || "99") : 9999; }, byPlan = (a, b) => when(a) - when(b) || byId[a].ko.localeCompare(byId[b].ko, "ko");
// 음식 한 줄. here가 있으면 그 가게 안에서 보는 것이라 가게 이름을 빼고 그 집 가격과 설명을 쓴다.
const dish = (x, here) => { const a = here ? x.at?.[here] || {} : {}, im = (x.sh?.length || x.im) && itemIm(x), sub = [a.z || x.zh, a.price || (here && x.price)].filter(Boolean).join(" · "); return `<li class="dish ${x.cat}"><button class="go" data-item="${esc(x.id)}">${im ? `<span class="th">${pic(imgUrl(im, 250))}</span>` : ""}<span class="tx"><b>${esc(x.ko)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}${here && a.w ? `<span>${esc(a.w)}</span>` : ""}</span></button>${here && (rm || rmS) && x.ps.length > 1 ? rx("s", x.id, here) : heart("i_" + x.id)}${here ? "" : `<div class="at">${[...x.ps].sort(byPlan).map(p => { const d = planOf(p); return `<button data-open="${esc(p)}">${esc(byId[p].ko)}${d ? `<i>${dn(d.d)}</i>` : ""}</button>`; }).join("") || `<span>${esc(x.any || "가게 확인 전")}</span>`}</div>`}</li>`; };
// 먹을 것: 음식별(같은 음식을 파는 집끼리)이나 가게별로 본다.
function drawFood() {
  const X = catItems(allCat).filter(x => !x.g).filter(itemHit), D = catItems(allCat).filter(x => x.g).filter(itemHit);
  if (!X.length && !D.length) return NONE();
  const dis = D.length ? `<section class="fs2"><h3>디즈니랜드 안 <small>${D.length}</small></h3><ul class="menu">${D.map(x => dish(x, x.ps[0])).join("")}</ul></section>` : "";
  if (by === "d") {
    const G = {}; for (const x of X) (x.ps.length ? G[x.fam || x.ko] ??= [] : G["~"] ??= []).push(x);
    const n = L => new Set(L.flatMap(x => x.ps)).size;
    return Object.entries(G).sort(([a, A], [b, B]) => (a === "~") - (b === "~") || n(B) - n(A) || a.localeCompare(b, "ko")).map(([k, L]) => `<section class="fs2"><h3>${k === "~" ? "가게를 아직 확인 못 한 것" : esc(k)}${k === "~" ? "" : ` <small>가게 ${n(L)}곳</small>`}</h3><ul class="menu">${L.sort((a, b) => b.ps.length - a.ps.length || a.ko.localeCompare(b.ko, "ko")).map(x => dish(x)).join("")}</ul></section>`).join("") + dis;
  }
  const G = {}; for (const x of X) for (const p of x.ps) if (byId[p].cat === allCat) (G[p] ??= []).push(x);
  const no = allQ.trim() || onlyLove ? [] : all().filter(p => p.cat === allCat && !G[p.id]).map(p => p.id).sort(byPlan);
  return Object.keys(G).sort(byPlan).map(p => `<section class="fs2">${shopBar(p)}<ul class="menu">${G[p].map(x => dish(x, p)).join("")}</ul></section>`).join("") + dis + (no.length ? `<section class="fs2"><h3>메뉴를 아직 확인 못 한 가게 <small>${no.length}</small></h3><div class="at">${no.map(p => `<button data-open="${esc(p)}">${esc(byId[p].ko)}</button>`).join("")}</div></section>` : "");
}
const shopBar = (q, n) => { const p = byId[q], d = planOf(q), w = h => rm ? `<div class="sbw">${h}${rx("p", q)}</div>` : h; return w(`<button class="shopbar ${p.cat}" data-open="${esc(q)}">${badge(p.cat, imOf(p))}<span class="tx"><b>${esc(p.ko)}</b><span>${esc(p.what)}</span></span>${n ? `<em>${n}</em>` : d ? `<div class="dist day">${dn(d.d)}</div>` : ""}</button>`); };
function drawSee() {
  const G = {}; catItems("see").filter(itemHit).sort((a, b) => byLove("i_")(a, b) || (a.n ?? 99) - (b.n ?? 99) || a.ko.localeCompare(b.ko, "ko")).forEach(x => (G[x.g ? `디즈니랜드 ${x.g}` : "다른 곳"] ??= []).push(x));
  return Object.entries(G).sort(([a], [b]) => (a !== "다른 곳") - (b !== "다른 곳")).map(([k, L], _, A) => `<section class="fs2">${A.length > 1 ? `<h3>${esc(k)} <small>${L.length}</small></h3>` : ""}<ul class="menu">${L.map(x => { const im = itemIm(x), w = x.g ? x.why : x.ps[0] && byId[x.ps[0]].ko; return `<li class="dish see"><button class="go" data-item="${esc(x.id)}">${im ? `<span class="th">${pic(imgUrl(im, 250))}</span>` : ""}<span class="tx"><b>${esc(x.ko)}</b>${w ? `<span class="c2">${esc(w)}</span>` : ""}</span></button>${heart("i_" + x.id)}</li>`; }).join("")}</ul></section>`).join("") || NONE();
}
const allList = () => showItems() ? FOOD(allCat) ? drawFood() : allCat === "shop" ? drawBuy() : drawSee() : `<ul class="cards minis">${allItems()}</ul>`;
// 내용이 그대로면 화면을 다시 만들지 않는다.
const put = (e, h) => { if (e.last !== h || !e.firstChild) { e.innerHTML = h; e.last = h; } };
function setList() { $("#v-all").last = ""; $("#alist").innerHTML = allList(); }
function drawAll() {
  if (mode === "pick") { $("#v-all").last = ""; $("#v-all").innerHTML = bk(`data-mode="list"`, "목록") + drawPick(); return; }
  const n = allCat ? catItems(allCat).length : 0, left = pickPool("").filter(p => !myPick(p.id)).length;
  put($("#v-all"), `<div class="find"><input id="q" type="search" placeholder="한글이나 영어로 검색" aria-label="검색" value="${esc(allQ)}"><button class="b" data-add>${ic("plus")}추가</button>${rmBtn()}</div>${rmBar()}<div class="chips"><button class="lv" data-only aria-pressed="${onlyLove}" aria-label="♥만 보기">${ic("all")}</button>${chips(allCat, "all")}</div>${n ? `<div class="seg" role="group" aria-label="무엇을 볼까요">${[["p", allCat === "see" ? "장소" : "가게", all().filter(p => p.cat === allCat).length], ["i", VERB[allCat][0], n]].map(([k, t, c]) => `<button data-part="${k}" aria-pressed="${part === k}">${t} <small>${c}</small></button>`).join("")}</div>` : ""}${showItems() && allCat !== "see" ? `<div class="by" role="group" aria-label="묶는 방법">${[["d", allCat === "shop" ? "물건별" : "음식별"], ["p", "가게별"]].map(([k, t]) => `<button data-by="${k}" aria-pressed="${by === k}">${t}</button>`).join("")}</div>` : ""}${allCat && !showItems() ? subChips() : ""}${!allCat && left ? `<button class="pkgo" data-mode="pick"><b>한 장씩 넘기며 고르기</b><span>남은 곳 ${left}</span></button>` : ""}<div id="alist">${allList()}</div>${Store.cloud ? "" : `<p class="hint">미리보기라서 이 기기에만 저장돼요.</p>`}`);
}
const TABS = [["map", "지도"], ["plan", "일정"], ["all", "가고 싶은 곳"], ["data", "예약·메모"]];
function draw() {
  if (!days.length || $("#app").hidden) return;
  const sc = $("#days").scrollLeft;
  $("#days").innerHTML = days.map((d, i) => `<button data-day="${i}" ${i === day ? 'aria-current="true"' : ""}><b>${d.date ? dlab(d.date) : `${i + 1}일차`}</b><span>${esc(planNew && (view === "plan" || focusId === NEW) ? names[i] || (nd[i].length ? nd[i].length + "곳" : "비어 있음") : d.title || (d.s.length ? d.s.length + "곳" : "비어 있음"))}</span></button>`).join("");
  $("#city").innerHTML = Object.entries(CITY).map(([k, c]) => `<button data-city="${k}" aria-pressed="${k === city}">${c.name}</button>`).join(""); document.body.dataset.town = city; $("#days").hidden = view === "all" || view === "data"; $("#city").hidden = view === "data" && dseg !== "link"; $("#days").scrollLeft = sc; if (draw.d !== city + day) { draw.d = city + day; const e = $("#days [aria-current]"); if (e) $("#days").scrollLeft = e.offsetLeft - ($("#days").clientWidth - e.offsetWidth) / 2; }
  $("#tabs").innerHTML = TABS.map(([k, t]) => `<button data-v="${k}" ${view === k || (k === "map" && view === "near") ? 'aria-current="page"' : ""}>${ic(k)}<span>${t}</span></button>`).join("");
  document.querySelectorAll(".view").forEach(v => v.hidden = v.id !== "v-" + view);
  if (view === "map") { $("#mapcats").innerHTML = chips(mapCat, "map"); map.invalidateSize(); drawMap(); drawNow(); return; }
  const v = $("#v-" + view), y = v.scrollTop, typing = document.activeElement?.id === "q", lurl = $("#lurl")?.value;
  const ae = document.activeElement?.id;
  if (view === "plan" && planNew && (ae === "nq" || ae === "nname")) { $("#nlist").innerHTML = newList(); $("#npick").innerHTML = newPicks(); }
  else if (view === "plan") drawPlan(); if (view === "near") drawNear(); if (view === "data") { const mt = $("#mtext")?.value; if (ae === "dq") $("#dlist").innerHTML = dataList(); else if (ae === "mtext") $("#mlist").innerHTML = memoList(); else if (ae === "tdin") $("#tdlist").innerHTML = todoList(); else { drawData(); if (mt && $("#mtext")) $("#mtext").value = mt; } } if (view === "all") typing ? setList() : drawAll();
  if (lurl && $("#lurl")) $("#lurl").value = lurl;
  v.scrollTop = y;
  v.querySelectorAll(".chips").forEach(c => { const e = c.querySelector("[aria-pressed=true]:not(.lv)"); if (e) c.scrollLeft = e.offsetLeft - c.offsetLeft - (c.clientWidth - e.offsetWidth) / 2; });
}
function go(v, top = true) { if (v !== view) rm = false; view = v; draw(); if (top && v !== "map") $("#v-" + v).scrollTop = 0; if (v === "plan" && !planNew && !planAlt && curIdx() > 1) $("#v-plan .cur")?.scrollIntoView({ block: "center" }); }

/* ---------- 창 ---------- */
let back = null;
function sheet(html, cls = "") { openSheet = null; const s = $("#sheet"); if (s.hidden) back = document.activeElement; s.className = cls; s.innerHTML = `<button class="x" data-close aria-label="닫기">${ic("x")}</button>` + html; s.hidden = $("#shade").hidden = false; s.scrollTop = 0; s.querySelector(".x").focus({ preventScroll: true }); sheet.n = (sheet.n || 0) + 1; }
function closeSheet() { openSheet = null; rmS = false; $("#sheet").hidden = $("#shade").hidden = true; if (back?.isConnected) back.focus({ preventScroll: true }); }

/* ---------- 뒤로가기 ----------
   화면이 바뀔 때마다 지금 모습을 H에 적고, 뒤로가기를 누르면 바로 앞 모습으로 돌아간다.
   이미 지나온 모습으로 돌아가는 단추(닫기, 지도 등)는 기록도 그만큼 되감아서, 같은 화면이 두 번 나오지 않는다. */
let H = [], at = 0, busy = false, viaTab = false;
const SUB = d => d === "every" || d === "trash", lay = () => $(".big") ? "big" : !$("#show").hidden ? "show" : !$("#pick").hidden ? "pick" : !$("#mres").hidden ? "find" : "";
const snap = () => { const o = !$("#sheet").hidden; return { v: view, pm: view === "plan" ? (planNew ? "new" : planAlt ? "alt" : "") : view === "all" && mode === "pick" ? "pick" : view === "data" && SUB(dseg) ? dseg : "", f: view === "map" ? focusId : "", sk: o ? openSheet ? openSheet.key : "t" + sheet.n : "", fn: o ? openSheet : null, l: lay() }; };
const same = (a, b) => a && b && a.v === b.v && a.pm === b.pm && a.f === b.f && a.sk === b.sk && a.l === b.l;
const scrolls = () => ({ y: $("#v-" + view)?.scrollTop || 0, sy: $("#sheet").scrollTop });
function settle() {
  if (busy || !days.length) return;
  const S = snap(), T = H[at], tab = viaTab; viaTab = false;
  if (!T) { H = [S]; at = 0; return history.replaceState({ i: 0 }, ""); }
  if (same(S, T)) return void (T.fn = S.fn);
  for (let j = at - 1; j >= 0; j--) if (same(S, H[j])) { busy = true; H.length = j + 1; const n = at - j; at = j; return history.go(-n); }
  const plain = !S.sk && !S.l, swap = (T.l && !S.l) || (!T.sk && !T.l && plain && (tab ? T.tab : T.v === S.v && (T.f || T.pm) && !S.pm && (!S.f || T.f))) || (T.sk[0] === "t" && S.sk && !S.l);
  S.tab = swap ? T.tab || tab : tab;
  if (swap) { H[at] = S; H.length = at + 1; } else { H.length = ++at; H.push(S); history.pushState({ i: at }, ""); }
}
function restore(T) {
  $(".big")?.remove(); $("#show").hidden = true; if (!$("#pick").hidden) { $("#pick").hidden = true; $("#v-map").classList.remove("picking"); } if (!$("#mres").hidden) endFind();
  view = T.v; planNew = T.pm === "new"; planAlt = T.pm === "alt"; mode = T.pm === "pick" ? "pick" : ""; rm = false; if (SUB(T.pm)) dseg = T.pm; else if (SUB(dseg)) dseg = "book";
  focusId = T.v === "map" ? T.f : ""; if (focusId && focusId !== NEW && !focusPlaces()) focusId = "";
  draw(); $("#v-" + view).scrollTop = T.y || 0;
  if (T.fn) { closeSheet(); T.fn(); $("#sheet").classList.add("still"); $("#sheet").scrollTop = T.sy || 0; } else closeSheet();
  H[at] = { ...snap(), tab: T.tab, y: T.y, sy: T.sy };
}
addEventListener("popstate", e => {
  if (busy) { busy = false; return settle(); }
  const i = e.state?.i; if (!H.length) return;
  if (!(i >= 0) || !H[i] || i > at) { H = [snap()]; at = 0; return history.replaceState({ i: 0 }, ""); }
  at = i; H.length = i + 1; restore(H[i]);
});
// 누르기 직전의 스크롤 자리를 적어 둔다.
document.addEventListener("click", () => { if (H[at] && !busy) Object.assign(H[at], scrolls()); }, true);

/* ---------- 사진 크게 보기: 옆으로 넘기고, 다시 누르면 더 크게 ---------- */
function openBig(id, L) {
  const o = document.createElement("div"); o.className = "big"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "사진 크게 보기");
  o.innerHTML = `<div class="bigs">${L.map(([i, c], n) => `<figure><div class="bz">${pic("sh:" + i)}</div><figcaption>${esc(c)}${L.length > 1 ? ` ${n + 1}/${L.length}` : ""}</figcaption></figure>`).join("")}</div><button class="x" data-bigx aria-label="닫기">${ic("x")}</button>`;
  document.body.append(o); const n = L.findIndex(x => x[0] === id), w = o.firstChild; w.scrollLeft = n * w.clientWidth; o.querySelector(".x").focus();
  o.addEventListener("click", e => { if (e.target.tagName === "IMG") e.target.closest(".bz").classList.toggle("zoom"); else if (!e.target.closest("button")) closeBig(); });
}
const closeBig = () => $(".big")?.remove();
const linkRow = (id, l) => `<div><a class="go" href="${esc(l.url)}" target="_blank" rel="noopener"><span class="tx"><b>${esc(l.t || SITE(l.url) + " 링크")}</b><span>${esc(SITE(l.url))}에서 보기</span></span></a><button class="b on" data-link="${esc(id)}">${ic("map")}지도</button></div>`;
// 새로 짜는 화면에서 연 창은 새 일정에 넣는다.
const drafting = () => planNew && (view === "plan" || focusId === NEW);
// 디즈니처럼 할 것이 많은 곳은 종류별로 묶는다. ♥는 묶음 안에서 앞으로 온다.
const grouped = I => { const G = {}; [...I].sort((a, b) => loved("i_" + b.id) - loved("i_" + a.id) || (a.n ?? 99) - (b.n ?? 99)).forEach(x => (G[x.g || VERB[x.cat][0]] ??= []).push(x)); return Object.entries(G).sort((a, b) => Math.min(...a[1].map(x => x.n ?? 99)) - Math.min(...b[1].map(x => x.n ?? 99))).map(([g, L]) => `<h3 class="sec">${esc(g)} ${L.length}</h3><ul class="buy in">${L.map(x => tile(x, true)).join("")}</ul>`).join(""); };
// 카드 내용. 고르기와 가게 창이 같은 것을 쓴다.
function details(p, s) {
  const L = linksOf(p.id), d = (t, v) => v ? `<dt>${t}</dt><dd>${esc(v)}</dd>` : "", I = itemsAt(p.id);
  return `${p.why ? `<p class="why">${esc(p.why)}</p>` : ""}
  ${p.ride ? `<h3 class="sec">${p.ride.back ? "갈 때" : "가는 순서"} <small>누르면 자세히</small></h3>${rideFold(p, "go")}${p.ride.back ? `<p class="stay">${esc(p.ride.stay)}</p><h3 class="sec">올 때</h3>${rideFold(p, "back")}` : ""}${p.tip ? `<h3 class="sec">알아두기</h3><p class="htip">${esc(p.tip)}</p>` : ""}` : ""}
  ${p.course?.length && !p.ride ? `<h3 class="sec">이 순서로 ${p.mv ? "가요" : "돌아요"}</h3><ol class="course">${p.course.map(x => x.split("|")).map(([t, a, m]) => `<li><time>${esc(t)}</time><span><b>${esc(a)}</b>${m ? `<small>${esc(m)}</small>` : ""}</span>${rmS ? rx("c", hash(a), p.id) : ""}</li>`).join("")}</ol>${$("#sheet") && p.id === openPlace.id ? `<div class="mini l"><button data-rmsheet>${rmS ? "순서 지우기 끝내기" : "순서에서 지우기"}</button></div>` : ""}` : ""}
  ${I.some(x => x.g) ? grouped(I) : I.length ? [I.filter(x => FOOD(x.cat) || x.eat), I.filter(x => !FOOD(x.cat) && !x.eat)].map((L, i) => L.length ? `<h3 class="sec">여기서 ${i ? [...new Set(L.map(x => VERB[x.cat][0]))].join(" · ") : "먹을 것"} ${L.length}</h3>${i ? `<ul class="buy in">${L.map(x => tile(x, true)).join("")}</ul>` : `<ul class="menu">${L.map(x => dish(x, p.id)).join("")}</ul>`}` : "").join("") : ""}
  ${p.order && !I.length ? `<div class="order"><small>${FOOD(p.cat) ? "적어 둔 메뉴 · 아직 확인 전" : "이거 해요"}</small>${esc(p.order)}</div>` : ""}
  ${p.tip && !p.ride ? `<p class="tip">${esc(p.tip)}</p>` : ""}
  <dl>${d("일정", s && s.t)}${d("가격", p.price)}${d("영업", p.hours)}${d("예약", p.book)}${d("주소", p.addr)}${me ? d("거리", "여기서 " + fmt(dist(me, p.w))) : HOME ? d("거리", "숙소에서 직선 " + fmt(dist(HOME.w, p.w))) : ""}</dl>
  ${L.length ? `<h3 class="sec">이 곳이 나온 글 ${L.length}</h3><div class="todo refs">${L.map(([i, l]) => refRow(i, l, p.id)).join("")}</div>` : ""}
  ${p.approx ? `<p class="warn">핀 위치는 대략이에요. ${CN() ? "고덕지도" : "구글지도"}가 이름으로 찾아줘요.</p>` : ""}
  ${p.ck ? `<p class="hint chkd">${esc(p.ck)}</p>` : `<p class="hint chkd">지금 영업하는지는 아직 확인 전이에요.</p>`}`;
}
const refRow = (id, l, pid) => { const m = l.m?.[pid] || {}, t = +m.t || 0, u = t && ytId(l.url) ? `https://youtu.be/${ytId(l.url)}?t=${t}` : l.url; return `<div><a class="go" href="${esc(u)}" target="_blank" rel="noopener"><span class="tx"><b>${esc(l.t || SITE(l.url) + " 링크")}</b><span>${esc([SITE(l.url), l.date, l.ad && "협찬", t && `${Math.floor(t / 60)}분 ${t % 60}초부터`].filter(Boolean).join(" · "))}</span>${m.s ? `<em>${esc(m.s)}</em>` : ""}</span></a><button class="b on" data-link="${esc(id)}" aria-label="이 글에 나온 곳 지도에서 보기">${ic("map")}</button></div>`; };
function openPlace(id, k) {
  const p = byId[id]; if (!p) return; openPlace.id = id;
  const i = today().findIndex(s => k ? s.k === k : s.p === id), s = drafting() ? undefined : today()[i];
  sheet(`${media(p)}<div class="hero t"><div><small>${s ? `${i + 1}번째 · ` : ""}${esc(kind(p))}</small><h2>${esc(p.ko)}</h2>${p.zh || p.en ? `<div class="zh" lang="${p.zh ? "zh" : "en"}">${esc(p.zh || p.en)}</div>` : ""}</div></div>
  <p class="what">${esc(p.what)}</p>
  <button class="love" data-love="p_${esc(p.id)}" aria-pressed="${loved("p_" + p.id)}">${ic("all")}${loveText("p_" + p.id)}</button>
  ${docsOf(p.id).map(d => `<button class="tkt" data-doc="${esc(d.id)}">${ic("data")}<span class="tx"><b>${esc(d.k)} 보기</b><span>${esc(d.t)}</span></span></button>`).join("")}
  ${details(p, s)}
  ${memosOf(p.id).length ? `<h3 class="sec">메모</h3><ul class="memos">${memosOf(p.id).map(memoRow).join("")}</ul>` : ""}
  <div class="row">${s ? `<button class="b" data-when="${s.k}">시간 바꾸기</button>${p.cat === "meal" ? `<button class="b" data-swap="${s.k}">다른 거 먹을래</button>` : ""}` : ""}<button class="b" data-memofor="${esc(p.id)}">${ic("memo")}메모</button></div>${IOS ? `<div class="mini"><a href="${esc(webUrl(p))}" target="_blank" rel="noopener">앱이 안 열리면 웹으로 보기</a></div>` : ""}
  <div class="mini">${s ? `<button data-rm="${s.k}">이날 일정에서만 빼기</button>` : ""}${p.mv ? "" : `<button data-trash="p" data-id="${esc(p.id)}">${p.cat === "see" ? "장소" : "가게"} 완전히 지우기</button>`}</div>
  <div class="act row">${amapBtn(p)}${s ? `<button class="b ok" data-done="${s.k}">${ic("check")}${s.done ? "완료 취소" : "다녀왔어요"}</button>` : `<button class="b ok" data-ins="${esc(p.id)}">${ic("plus")}일정에 넣기</button>`}</div>`, p.cat);
  keep("p" + id + (k || ""), () => openPlace(id, k));
}
// 값이 바뀌면 열려 있는 창도 새로 그린다. 글을 쓰는 중이면 건드리지 않는다.
function reopen() { const o = openSheet, e = $("#sheet"), f = document.activeElement; if (!o || e.hidden || $("#medit") || $("#addf") || (e.contains(f) && f.tagName === "INPUT" && f.value)) return; const y = e.scrollTop; o(); e.classList.add("still"); e.scrollTop = y; }
let openSheet = null; const keep = (key, f) => { f.key = key; openSheet = f; };
function openItem(id) {
  const x = items[id]; if (!x) return;
  const from = me || byId[cur()?.p]?.w, S = x.ps.map(p => ({ p: byId[p], pl: planOf(p), m: from ? dist(from, byId[p].w) : 0 })).sort((a, b) => !!b.pl - !!a.pl || a.m - b.m), k = "i_" + id;
  const L = Object.entries(links).filter(([, l]) => l && okUrl(l.url) && (l.is || []).includes(id));
  sheet(`<div class="hero"><span class="badge">${ic(x.cat)}</span><div><small>${VERB[x.cat][0]}</small><h2>${esc(x.ko)}</h2>${x.zh ? `<div class="zh" lang="zh">${esc(x.zh)}</div>` : ""}</div></div>
  ${itemMedia(x)}${x.why ? `<p class="what">${esc(x.why)}</p>` : ""}
  <button class="love" data-love="${k}" aria-pressed="${loved(k)}">${ic("all")}${loveText(k)}</button>
  <dl>${x.price ? `<dt>${x.g && x.cat === "see" ? "정보" : "가격"}</dt><dd>${esc(x.price)}</dd>` : ""}${x.au ? `<dt>호주</dt><dd>${esc(x.au)}</dd>` : ""}</dl>
  <h3 class="sec">${VERB[x.eat ? "cafe" : x.cat][2]} ${S.length || ""}</h3><div class="todo ${x.cat}">${S.map(({ p, pl, m }) => `<div><button class="go" data-open="${esc(p.id)}"><span class="tx"><b>${esc(p.ko)}</b><span>${[pl ? `${dn(pl.d)} ${esc(pl.t || "")}` : "일정에 없음", esc(x.at?.[p.id]?.price)].filter(Boolean).join(" · ")}</span>${x.at?.[p.id]?.w ? `<span>${esc(x.at[p.id].w)}</span>` : ""}</span></button>${from && m > 0 ? `<div class="dist"><small>${me ? "여기서" : `${esc(byId[cur().p].ko)}에서`}</small>${fmt(m)}</div>` : ""}</div>`).join("") || `<p class="hint">${esc(x.any || "파는 가게를 아직 확인하지 못했어요.")}</p>`}</div>
  ${S.map(({ p }) => [p, itemsAt(p.id).filter(y => y.id !== id)]).filter(([, a]) => a.length).slice(0, 3).map(([p, a]) => `<h3 class="sec">${esc(p.ko)}에서 같이 볼 것 ${a.length}</h3><ul class="buy strip">${a.map(y => tile(y, true)).join("")}</ul>`).join("")}
  ${L.length ? `<h3 class="sec">나온 링크</h3><div class="todo">${L.map(([i, l]) => linkRow(i, l)).join("")}</div>` : ""}
  <div class="row">${S.length ? `<button class="b p w" data-showon="i:${esc(id)}">${ic("map")}지도에서 보기</button>` : ""}${x.cat === "shop" ? `<button class="b ok w" data-tick="${esc(id)}">${ic("check")}${got(x) ? "표시 지우기" : VERB[x.cat][1]}</button>` : ""}</div>
  <div class="mini"><button ${S.length > 1 ? `data-rmwhere="${esc(id)}"` : `data-trash="i" data-id="${esc(id)}"`}>목록에서 지우기</button></div>`, x.cat);
  keep("i" + id, () => openItem(id));
}
// 여러 가게에서 파는 음식은 어디에서 지울지 고른다.
function openRmWhere(id) {
  const x = items[id]; if (!x) return;
  sheet(`<h2 class="st">${esc(x.ko)}</h2><p class="hint">어디에서 지울까요?</p><div class="row"><button class="b w" data-trash="i" data-id="${esc(id)}">모든 가게에서 지우기</button>${x.ps.map(p => `<button class="b w" data-trash="s" data-id="${esc(id)}" data-in="${esc(p)}">${esc(byId[p].ko)}에서만 지우기</button>`).join("")}</div>`, x.cat);
  keep("rw" + id, () => openRmWhere(id));
}
function openLink(id) {
  const l = links[id]; if (!l) return;
  const P = (l.ps || []).filter(p => byId[p]), X = (l.is || []).filter(x => items[x]);
  sheet(`<h2 class="st">${esc(l.t || SITE(l.url) + " 링크")}</h2><p class="hint">${l.st === "ok" ? esc(l.n || "") : l.st === "no" ? "내용을 읽지 못했어요. 채팅에 캡처를 올려 주세요." : "아직 정리 전이에요."}</p>
  <div class="row"><a class="b w" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(SITE(l.url))}에서 보기</a></div>
  ${X.length ? `<h3 class="sec">나온 것</h3><div class="todo">${X.map(x => `<div><button class="go" data-item="${esc(x)}"><span class="tx"><b>${esc(items[x].ko)}</b></span></button></div>`).join("")}</div>` : ""}${P.length ? `<h3 class="sec">나온 가게</h3><div class="todo">${P.map(p => `<div><button class="go" data-open="${esc(p)}"><span class="tx"><b>${esc(byId[p].ko)}</b></span></button></div>`).join("")}</div>` : ""}
  <div class="mini"><button data-trash="l" data-id="${esc(id)}">링크 지우기</button></div>`);
  keep("l" + id, () => openLink(id));
}
function addLink(text) {
  const u = (String(text).match(/https:\/\/[^\s"'<>]+/) || [])[0];
  if (!u || !okUrl(u)) return toast("https로 시작하는 링크를 넣어 주세요");
  if (Object.values(links).some(l => l && l.url === u)) return toast("이미 넣은 링크예요");
  const old = trashed().find(([, x]) => x.k === "l" && ORG.places.l?.[x.id]?.url === u); if (old) { patchP({ ["x." + old[0]]: DEL }); return toast("지웠던 링크를 되살렸어요"); }
  patchP({ ["l." + uid()]: { url: u, by: Store.who || "", at: Date.now() } }); toast("링크를 넣었어요");
}
function openShow() {
  $("#show").innerHTML = `<button class="x" data-showx aria-label="닫기">${ic("x")}</button><p>기사님께 보여주세요</p><div class="zhb" lang="zh">${esc(HOME.zh)}</div><div class="ad" lang="zh">${esc(HOME.addr)}</div>`;
  $("#show").hidden = false; $("#show .x").focus();
}
function openSwap(k) {
  const s = step(k), p = byId[s.p], used = new Set(today().map(x => x.p)), mine = me && dist(me, p.w) < 3000, from = mine ? me : p.w;
  const L0 = nearList(from, "meal", p.id, 60).filter(([, q]) => !used.has(q.id)).slice(0, 12);
  sheet(`<h2 class="st">뭐 먹을까요?</h2><p class="hint">${esc(p.ko)} 대신, ${mine ? "지금 내 위치" : "그 근처"}에서 가까운 순서예요.</p><ul class="cards">${L0.map(([d, q]) => card(q, `<div class="sw"><span>${fmt(d)}</span><button class="b p" data-pick="${esc(q.id)}" data-k="${k}">이걸로</button></div>`)).join("")}</ul>`);
  keep("s" + k, () => openSwap(k));
}
function openIns(id) {
  sheet(`<h2 class="st">${esc(byId[id].ko)}</h2><p class="hint">${drafting() ? "새로 짜는 일정의 " : ""}언제 넣을까요?</p>${drafting() ? "" : `<label for="it">시간 <small>(안 정해도 돼요)</small></label><input id="it" type="time">`}<div class="row dd days2">${days.map((d, i) => `<button class="b" data-insday="${i}" data-id="${esc(id)}"><span>${dn(i)}<small>${esc(drafting() ? names[i] || "" : d.title || "")}</small></span></button>`).join("")}</div>`);
  keep("d" + id, () => openIns(id));
}
function openAdd(f = {}) {
  const v = k => esc(f[k] || "");
  sheet(`<h2 class="st">새로운 곳 추가</h2><form id="addf">
  <label for="a0">${CN() ? "고덕지도" : "구글지도"}에서 공유한 글</label><textarea id="a0" rows="3" placeholder="${CN() ? "고덕지도" : "구글지도"}에서 공유 → 링크 복사 후 여기에 붙여넣기">${v("raw")}</textarea><p class="hint" id="a0m">${esc(f.msg || "")}</p>
  <label for="a1">이름</label><input id="a1" required maxlength="40" value="${v("ko")}" placeholder="우리가 알아볼 이름">
  <label for="a2">${CN() ? "중국어" : "영어"} 이름</label><input id="a2" maxlength="60" lang="${CN() ? "zh" : "en"}" value="${v("zh")}">
  <fieldset><legend>어떤 곳이에요?</legend><div class="chips">${Object.entries(CATS).map(([k, t], i) => `<label class="${k}"><input type="radio" name="cat" value="${k}" ${f.cat ? f.cat === k ? "checked" : "" : i ? "" : "checked"}><span>${ic(k)}${t}</span></label>`).join("")}</div></fieldset>
  <label for="a4">메모</label><input id="a4" maxlength="100" value="${v("memo")}" placeholder="예: 크림빵이 맛있어 보임">
  <fieldset><legend>위치</legend><div class="chips">${[["link", "링크 위치", f.pos], ["me", "지금 내 위치", me], ["pick", f.pt ? "찍은 위치" : "지도에서 찍기", true]].filter(x => x[2]).map(([k, t], i) => `<label><input type="radio" name="loc" value="${k}" ${(f.loc ? f.loc === k : i === 0) ? "checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>
  <div class="row"><button class="b p w">추가하기</button></div></form>`);
  draft = f; keep("+add", () => openAdd(draft || f));
}
const readForm = () => ({ ...draft, raw: $("#a0").value, ko: $("#a1").value.trim(), zh: $("#a2").value.trim(), memo: $("#a4").value.trim(), cat: $("[name=cat]:checked").value, loc: $("[name=loc]:checked").value });
function applyShare() {
  const f = readForm(), r = parseShare(f.raw); if (!f.raw.trim()) return;
  if (r.name) { f.zh = r.name; if (!f.ko || f.auto) { f.ko = r.name; f.auto = true; } }
  f.link = r.link; f.addr = r.addr; f.pos = r.pos; if (r.pos) f.loc = "link"; else if (f.loc === "link") f.loc = "";
  f.msg = r.pos ? "이름과 위치를 찾았어요." : r.name || r.link ? "위치는 링크에서 못 읽어서 아래에서 골라 주세요." : "글에서 가게를 찾지 못했어요. 직접 적어 주세요.";
  openAdd(f);
}
function savePlace(f, w) {
  const g = w ? CN() ? toGcj(...w) : w : f.pos, id = uid();
  const p = { cat: f.cat, sub: "직접 추가", ko: f.ko, zh: f.zh, what: f.memo || "우리가 찾은 곳", lat: g[0], lng: g[1], mine: true };
  if (!CN()) p.city = city;
  if (f.link) p.link = f.link; if (f.addr) p.addr = f.addr; if (f.link && f.loc === "pick") p.approx = true; if (Store.who) p.by = Store.who;
  draft = null; patchP({ ["p." + id]: p, [`w.p_${id}.${who()}`]: true });
  toast("추가했어요: " + f.ko); setTimeout(() => { if (byId[id]) { openIns(id); settle(); } }, 60);
}

/* ---------- 가까워지면 알려주기 ----------
   사이트가 화면에 떠 있을 때만 된다. 웹사이트는 화면이 꺼지거나 다른 앱을 쓰는 동안 위치를 받지 못한다. */
let alMode = "love", alAt = 0, alSeen = new Set(); const AL = { love: "♥한 곳만", all: "저장한 곳 전부", off: "끄기" }, ALM = [3, 5, 10, 15, 20]; let alMin = 10; const alDist = () => Math.round(alMin * 75 / 1.3);
try { const n = +localStorage.getItem("ourtrip-alert-min"); if (ALM.includes(n)) alMin = n; } catch {}
try { alMode = AL[localStorage.getItem("ourtrip-alert")] ? localStorage.getItem("ourtrip-alert") : "love"; alSeen = new Set(JSON.parse(localStorage.getItem("ourtrip-alert-seen") || "[]")); } catch {}
const ymd = t => `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`;
function nearPing(acc) {
  if (alMode === "off" || acc > 100 || !me || document.hidden || $("#app").hidden) return;
  const now = Date.now(), k = ymd(new Date()); if (now - alAt < 180000) return;
  const done = new Set(days.flatMap(d => d.s.filter(s => s.done).map(s => s.p)));
  const L = all().filter(p => !p.approx && !done.has(p.id) && !alSeen.has(k + p.id) && (alMode === "all" || loved("p_" + p.id) || itemsAt(p.id).some(x => loved("i_" + x.id))) && openNow(p.hours)?.on !== false).map(p => [dist(me, p.w), p]).filter(([d]) => d <= alDist()).sort((a, b) => a[0] - b[0]);
  if (!L.length) return;
  alAt = now; alSeen = new Set([...alSeen].filter(x => x.startsWith(k))); L.forEach(([, p]) => alSeen.add(k + p.id)); toApp({ type: "seen", ids: L.map(([, p]) => p.id) }); try { localStorage.setItem("ourtrip-alert-seen", JSON.stringify([...alSeen])); } catch {}
  const e = $("#ping"), eat = p => itemsAt(p.id).filter(x => !x.g).slice(0, 2).map(x => x.ko).join(", ");
  e.innerHTML = `<div class="ph2"><b>가까이에 있어요</b><button class="x" data-pingx aria-label="닫기">${ic("x")}</button></div>${L.slice(0, 3).map(([d, p]) => `<button class="go ${p.cat}" data-ping="${esc(p.id)}">${badge(p.cat, imOf(p))}<span class="tx"><b>${esc(p.ko)}</b><span>${esc(eat(p) || p.what)}</span></span><em>${walk(d)}분</em></button>`).join("")}${L.length > 3 ? `<button class="mo" data-pingall>${L.length - 3}곳 더 보기</button>` : ""}`;
  e.hidden = false; try { navigator.vibrate?.([200, 100, 200]); } catch {} clearTimeout(nearPing.h); nearPing.h = setTimeout(() => e.hidden = true, 30000);
}
/* ---------- 안드로이드 앱 ----------
   앱은 이 사이트를 그대로 열고, 화면이 꺼져 있을 때의 알림만 더한다. 앱이 window.tripApp을 이 사이트에만 넣어 준다. */
const APP = window.tripApp || null; let appOn = false, appVer = 1;
const toApp = o => APP?.postMessage(JSON.stringify(o));
function appPlaces() {
  if (!APP || !ORG.places) return; clearTimeout(appPlaces.h);
  appPlaces.h = setTimeout(() => {
    const P = RAW.places.p, I = Object.values(RAW.places.i || {}).filter(Boolean), done = new Set(); for (let i = 0; RAW["day" + i]; i++) Object.values(RAW["day" + i].s || {}).forEach(s => s?.done && done.add(s.p));
    const L = Object.entries(P).filter(([id, p]) => p && CATS[p.cat] && !p.mv && !p.approx && !done.has(id) && Number.isFinite(p.lat)).map(([id, p]) => {
      const [la, ln] = geo(p.lat, p.lng, cityOf(p)), it = I.filter(x => (x.ps || []).includes(id));
      return { id, c: cityOf(p), n: p.ko, s: it.filter(x => !x.g).slice(0, 2).map(x => x.ko).join(", ") || p.what || "", la, ln, w: weekOf(p.hours), v: loved("p_" + id) || Object.entries(RAW.places.i || {}).some(([k, x]) => x?.ps?.includes(id) && loved("i_" + k)) };
    });
    toApp({ type: "places", mode: alMode, near: alDist(), list: L });
  }, 800);
}
if (APP) APP.onmessage = e => { const m = JSON.parse(e.data); if (m.type === "state") { appOn = !!m.on; if (m.v) appVer = m.v; if (view === "near") draw(); if (m.err) toast(m.err); } else if (m.type === "open" && RAW.places?.p[m.id]) { const p = RAW.places.p[m.id], c = cityOf(p); if (c !== city) setCity(c); closeSheet(); openPlace(m.id); settle(); } else if (m.type === "saved") toast(m.ok ? "내려받기 폴더에 넣었어요" : "저장하지 못했어요"); };
/* ---------- GPS ---------- */
function nearCount() { const n = me ? all().filter(p => walk(dist(me, p.w)) <= 10).length : 0; $("#nearbtn span").textContent = n ? `10분 안에 ${n}곳` : "이 근처"; }
// 여행 중이고 위치를 이미 허용했으면, 열자마자 내 위치부터 찾는다.
async function autoGps() { const t = new Date(), k = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; if (!days.some(d => d.date === k)) return; if (APP) return gps(); try { if ((await navigator.permissions.query({ name: "geolocation" })).state === "granted") gps(); } catch {} }
function gps() {
  if (!navigator.geolocation) return toast("이 브라우저는 위치를 지원하지 않아요");
  follow = true; $("#locate").classList.add("on");
  if (me) map.setView(me, Math.max(map.getZoom(), 16));
  if (watch !== null) return;
  toast("위치를 찾는 중이에요");
  let last = 0;
  watch = navigator.geolocation.watchPosition(g => {
    const first = !me; geoErr = ""; me = [g.coords.latitude, g.coords.longitude];
    if (first) { const [c, m] = Object.entries(CITY).map(([k, v]) => [k, dist(me, v.at)]).sort((a, b) => a[1] - b[1])[0]; if (m < 60000 && c !== city) { setCity(c); follow = true; toast(`${CITY[c].name}에 있어서 ${CITY[c].name}로 바꿨어요`); } }
    nearCount(); nearPing(g.coords.accuracy);
    if (!meMk) { meAcc = L.circle(me, { radius: 1, weight: 0, fillColor: "#2f80ed", fillOpacity: .14, interactive: false }).addTo(map); meMk = L.marker(me, { icon: L.divIcon({ className: "", html: '<div class="me"></div>', iconSize: [22, 22] }), zIndexOffset: 5000, interactive: false }).addTo(map); }
    meMk.setLatLng(me); meAcc.setLatLng(me).setRadius(g.coords.accuracy);
    if (follow && view === "map") first ? map.setView(me, 16) : map.panTo(me);
    if (first || Date.now() - last > 5000) { last = Date.now(); if (view === "map") drawNow(); if (view === "near" && !["from", "alsel", "almin"].includes(document.activeElement?.id)) draw(); }
  }, e => {
    if (me && e.code !== 1) return; // 걷다가 잠깐 끊긴 것은 알리지 않는다
    geoErr = e.code === 1 ? "위치 권한이 꺼져 있어요. 브라우저 설정에서 이 사이트의 위치를 허용해 주세요." : "위치를 찾지 못했어요. 밖에서 다시 눌러 주세요.";
    toast(geoErr); if (e.code === 1 || !me) { navigator.geolocation.clearWatch(watch); watch = null; follow = false; $("#locate").classList.remove("on"); }
    if (view === "near") draw();
  }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
}

/* ---------- 누르기 ---------- */
document.addEventListener("click", ev => {
  if (ev.target.id === "shade") return closeSheet();
  const b = ev.target.closest("button"); if (!b) return;
  const D = b.dataset;
  if ("close" in D) closeSheet();
  else if ("showx" in D) $("#show").hidden = true;
  else if (D.show) openShow();
  else if (D.day) { day = +D.day; focusId = ""; try { localStorage.setItem("ourtrip-day", day); } catch {} nearFrom = ""; follow = false; $("#locate").classList.remove("on"); go(view); if (view === "map") fitDay(); }
  else if (D.v) { if (focusId === NEW) focusId = ""; if (D.v === view) { if (view === "plan") planAlt = planNew = false; if (view === "all") mode = ""; if (view === "data" && SUB(dseg)) dseg = "book"; rm = false; } if (D.v === "near") closeSheet(); viaTab = !!b.closest("#tabs"); go(D.v); }
  else if (D.city) setCity(D.city);
  else if (D.yt) { b.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${E(D.yt)}?autoplay=1&playsinline=1&start=${+D.t || 0}" title="유튜브 영상" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; }
  else if (D.ig) b.outerHTML = igFrame(D.ig);
  else if (D.big) openBig(D.big, [...(b.closest(".media,.caps")?.querySelectorAll("[data-big]") || [b])].map(x => [x.dataset.big, x.dataset.cap || ""]));
  else if ("bigx" in D) closeBig();
  else if (D.doc) openDoc(D.doc);
  else if (D.file) getFile(D.file, D.name, b);
  else if (D.copy) copyText(D.copy);
  else if (D.dseg) { dseg = D.dseg; rm = false; go("data"); }
  else if ("rmode" in D) { rm = !rm; draw(); }
  else if ("rmsheet" in D) { const o = openSheet, y = $("#sheet").scrollTop; rmS = !rmS; o?.(); $("#sheet").classList.add("still"); $("#sheet").scrollTop = y; }
  else if (D.rmwhere) openRmWhere(D.rmwhere);
  else if (D.trash) trash(D.trash, D.id, D.in);
  else if (D.when) openWhen(D.when);
  else if (D.whensave) saveWhen(D.whensave);
  else if (D.whenday) moveDay(D.k, +D.whenday);
  else if (D.appon) toApp({ type: "alert", on: D.appon === "1" });
  else if ("pingx" in D) $("#ping").hidden = true;
  else if (D.ping) { $("#ping").hidden = true; openPlace(D.ping); }
  else if ("pingall" in D) { $("#ping").hidden = true; nearFrom = ""; nearCat = ""; closeSheet(); go("near"); }
  else if (D.todo) openTodo(D.todo);
  else if (D.todosave) saveTodo(D.todosave);
  else if (D.untrash) { const n = ORG.places.x[D.untrash].n; patchP({ ["x." + D.untrash]: DEL }); toast("되살렸어요: " + n); }
  else if ("undo" in D) { const f = toast.undo; if (f) { f(); toast("되돌렸어요"); } }
  else if ("memoadd" in D) { const t = $("#mtext"), v = t.value.trim(); if (v) { t.value = ""; t.blur(); addMemo(v); } else t.focus(); }
  else if (D.memo) openMemo(D.memo);
  else if ("memofor" in D) openMemo("", D.memofor);
  else if ("memosave" in D) saveMemo(D.memosave, D.p);
  else if ("pk" in D) { pickKind = D.pk; pickDone = false; pickLast = ""; go("all"); }
  else if ("pkres" in D) { pickDone = !pickDone; go("all"); }
  else if (D.pk2) doPick(D.id, +D.pk2);
  else if ("pkundo" in D) { const id = pickAt.pop(), n = who(); pickLast = ""; if (id) patchP({ [`w.p_${id}.${n}`]: false, [`v.${id}.${n}`]: 0 }); }
  else if (D.jump) { const [c, k, id] = D.jump.split("|"); if (!$("#mres").hidden) endFind(); if (c !== city) setCity(c); if (k === "p") openPlace(id); else if (k === "i") openItem(id); else openAlt(id); }
  else if (D.goday) { const d = RAW["day" + D.goday], c = cityOf(d); if (c !== city) setCity(c); day = Math.max(0, days.findIndex(x => x.id === +D.goday)); planAlt = planNew = false; go("plan"); }
  else if ("savejson" in D && APP) toApp({ type: "save", name: "trip-data.json", mime: "application/json", b64: btoa(Array.from(new TextEncoder().encode(JSON.stringify(ORG, null, 1)), c => String.fromCharCode(c)).join("")) });
  else if ("savejson" in D) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(ORG, null, 1)], { type: "application/json" })); a.download = "trip-data.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  else if (D.alt) openAlt(D.alt);
  else if (D.altuse || D.altoff) { const a = alts().find(x => x.id === (D.altuse || D.altoff)), d = days[a.i]; closeSheet(); if (D.altuse) upd({ s: a.s, title: a.title, bt: d.bt || d.title }, a.i); else upd({ s: d.base || {}, title: d.bt || d.title }, a.i); day = a.i; planAlt = false; go("plan"); toast(D.altuse ? `${dlab(d.date)} 일정을 바꿨어요` : "원래 일정으로 되돌렸어요"); }
  else if (D.pmode) { planAlt = D.pmode === "alt"; planNew = D.pmode === "new"; if (focusId === NEW) focusId = ""; go("plan"); }
  else if ("pcat" in D) { pickCat = D.pcat; pickQ = ""; draw(); }
  else if (D.put) { nAdd(day, D.put); toast(`${dn(day)}에 넣었어요: ${byId[D.put].ko}`); }
  else if (D.nedit) openNew(D.nedit);
  else if (D.nmv) { const f = nFind(D.k), y = f && nd[f.d][f.i + +D.nmv]; if (y) nUpd({ [D.k + ".o"]: y.o, [y.k + ".o"]: f.x.o }); }
  else if (D.nday) { const d = +D.nday; closeSheet(); nUpd({ [D.k + ".d"]: days[d].id, [D.k + ".o"]: (nd[d].at(-1)?.o ?? 0) + 10 }); toast(`${dn(d)}로 옮겼어요`); }
  else if (D.nrm) { const o = ORG.places.n[D.nrm]; closeSheet(); nUpd({ [D.nrm]: DEL }); toast("뺐어요", () => nUpd({ [D.nrm]: o })); }
  else if ("ncopy" in D) nUpd(Object.fromEntries(today().map((x, i) => [uid() + i, { d: days[day].id, p: x.p, t: x.t || "", o: (i + 1) * 10 }])));
  else if ("newmap" in D) showLink(NEW);
  else if ("apply" in D) { const n = nd.filter(a => a.length).length; sheet(`<h2 class="st">지금 일정을 바꿀까요?</h2><p class="hint">${Store.cloud ? "둘 다 폰에서 같이 바뀌어요. " : ""}나중에 지금 일정에서 '처음 일정으로'를 누르면 원래 일정으로 돌아와요.</p><div class="row"><button class="b p w" data-apply2="${day}">${dn(day)}만 바꾸기</button>${n > 1 ? `<button class="b w" data-apply2="all">채운 ${n}일 모두 바꾸기</button>` : ""}<button class="b w" data-close>아직 안 바꿀래요</button></div>`); }
  else if (D.apply2) { closeSheet(); applyNew(D.apply2 === "all" ? nd.flatMap((a, i) => a.length ? [i] : []) : [+D.apply2]); planNew = false; go("plan"); toast("지금 일정을 바꿨어요"); }
  else if (b.id === "locate") gps();
  else if ("gps" in D) { nearFrom = ""; gps(); }
  else if ("frome" in D) { nearFrom = ""; draw(); }
  else if ("map" in D) { mapCat = D.map; draw(); }
  else if ("near" in D) { nearCat = D.near; draw(); }
  else if ("all" in D) { allCat = D.all; allSub = ""; draw(); }
  else if ("sub" in D) { allSub = D.sub; draw(); }
  else if (D.now) { nowOpen = D.now === "1"; drawNow(); }
  else if (D.love) { toggleLove(D.love); }
  else if (D.tick) { patchP({ ["c." + D.tick]: C[D.tick] ? DEL : { by: Store.who || "" } }); }
  else if (D.item) openItem(D.item);
  else if (D.link) { endFind(); links[D.link] && linkPlaces(links[D.link]).length ? showLink(D.link) : openLink(D.link); }
  else if (D.linfo) openLink(D.linfo);
  else if (D.showon) { endFind(); showLink(D.showon); }
  else if ("mqx" in D) endFind();
  else if (D.mode) { mode = D.mode === "pick" ? "pick" : ""; go("all"); }
  else if (D.part) { part = D.part; draw(); }
  else if (D.by) { by = D.by; draw(); }
  else if ("only" in D) { onlyLove = !onlyLove; draw(); }
  else if ("addlink" in D) { const v = $("#lurl"); const t = v.value; v.value = ""; addLink(t); }
  else if ("unfocus" in D) { focusId = ""; draw(); fitDay(); }
  else if ("nearhome" in D) { closeSheet(); nearFrom = "hotel"; nearCat = ""; go("near"); }
  else if (D.open) openPlace(D.open, D.k);
  else if (D.done) { const s = step(D.done), on = !s.done; closeSheet(); upd({ [`s.${s.k}.done`]: on }); const n = cur(); if (on && n && view === "map" && !follow) map.panTo(byId[n.p].w); }
  else if (D.swap) openSwap(D.swap);
  else if (D.pick) { closeSheet(); upd({ [`s.${D.k}.p`]: D.pick }); toast("바꿨어요: " + byId[D.pick].ko); }
  else if (D.ins) openIns(D.ins);
  else if (D.insday) {
    const d = +D.insday, t = $("#it")?.value || ""; closeSheet(); toast(`${dn(d)}${t ? " " + t : ""}에 넣었어요: ${byId[D.id].ko}`);
    if (drafting()) nAdd(d, D.id);
    else upd({ ["s." + uid()]: { t, p: D.id, done: false, o: orderAt(days[d].s, t), ...(Store.who ? { by: Store.who } : {}) } }, d);
  }
  else if (D.rm) { const id = "day" + days[day].id, o = RAW[id].s[D.rm], n = byId[o.p]?.ko || ""; closeSheet(); upd({ ["s." + D.rm]: DEL }); toast("일정에서 뺐어요: " + n, () => Store.update(id, { ["s." + D.rm]: o })); }
  else if ("rmday" in D) { const id = "day" + days[day].id, o = RAW[id].s, d = dn(day); rm = false; upd({ s: {} }); toast(d + " 일정을 비웠어요", () => Store.update(id, { s: o })); }
  else if ("add" in D) openAdd();
  else if ("pickno" in D || "pickok" in D) { const c = map.getCenter(); $("#pick").hidden = true; $("#v-map").classList.remove("picking"); const f = draft; if ("pickok" in D) { f.pt = [c.lat, c.lng]; savePlace(f, f.pt); } else openAdd(f); }
  else if ("reset" in D) sheet(`<h2 class="st">${dn(day)}를 처음 일정으로 되돌릴까요?</h2><p class="hint">${Store.cloud ? "둘 다 폰에서 같이 바뀌어요. " : ""}바꾼 순서와 다녀온 표시가 사라져요.</p><div class="row"><button class="b" data-close>그냥 둘게요</button><button class="b p" data-reset2>되돌리기</button></div>`);
  else if ("reset2" in D) { closeSheet(); upd({ s: days[day].base, ...(days[day].bt ? { title: days[day].bt } : {}) }); }
  else if ("enter" in D) { const v = $("#keyin").value; if (Store.readKey(v).k) { location.hash = v.split("#").pop().trim(); location.reload(); } else toast("받은 링크를 전부 붙여넣어 주세요"); }
});
document.addEventListener("change", e => {
  if (e.target.id === "nname") patchP({ ["nt." + days[day].id]: e.target.value.trim() });
  if (e.target.id === "nt") setTime(e.target.dataset.k, e.target.value);
  if (e.target.id === "almin") { alMin = +e.target.value; alAt = 0; try { localStorage.setItem("ourtrip-alert-min", alMin); } catch {} e.target.blur(); appPlaces(); draw(); }
  if (e.target.id === "alsel") { alMode = e.target.value; alAt = 0; try { localStorage.setItem("ourtrip-alert", alMode); } catch {} e.target.blur(); appPlaces(); if (APP && alMode === "off") toApp({ type: "alert", on: false }); draw(); }
  if (e.target.id === "from") { nearFrom = e.target.value; e.target.blur(); draw(); }
});
document.addEventListener("input", e => {
  if (e.target.id === "q") { allQ = e.target.value; setList(); }
  if (e.target.id === "mq") { drawFind(); settle(); }
  if (e.target.id === "nq") { pickQ = e.target.value; $("#npick").innerHTML = newPicks(); }
  if (e.target.id === "a1" && draft) draft.auto = false;
  if (e.target.id === "a0") { clearTimeout(applyShare.h); applyShare.h = setTimeout(() => $("#a0") && applyShare(), 350); }
});
document.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "mfind") { const q = $("#mq").value.trim().toLowerCase(), P = q ? pHit(q) : []; if (P.length) { endFind(); showLink(P.length > 1 ? "q:" + q : "p:" + P[0].id); } return; }
  if (e.target.id === "tdf") { const i = $("#tdin"), a = i.value.trim(); if (!a) return i.focus(); i.value = ""; patchP({ ["td." + uid()]: { a, at: Date.now(), ...(Store.who ? { by: Store.who } : {}) } }); toast("추가했어요: " + a); return; }
  const f = readForm(); if (!f.ko) return;
  closeSheet();
  if (f.loc === "pick") { draft = f; go("map"); follow = false; $("#pick").hidden = false; $("#v-map").classList.add("picking"); if (map.getZoom() < 16) map.setZoom(16); }
  else savePlace(f, f.loc === "me" ? me : null);
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { if ($(".big")) $(".big").remove(); else if (!$("#show").hidden) $("#show").hidden = true; else if (!$("#sheet").hidden) closeSheet(); settle(); } });
// 단추를 누른 뒤 화면이 달라졌으면 뒤로가기 기록에 남긴다. (위의 누르기 처리 다음에 실행된다)
document.addEventListener("click", settle); document.addEventListener("submit", settle);

/* ---------- 예약 서류 ---------- */
let dseg = "book"; const trip = () => RAW.places?.trip || {}, docs = () => trip().docs || [], docsOf = pid => docs().filter(d => d.p === pid);
const caps = d => d.sh?.length ? `<div class="caps">${d.sh.map(x => x.split("|")).map(([i, t]) => `<button data-big="${esc(i)}" data-cap="${esc(t)}">${pic("sh:" + i)}<span>${esc(t)}</span></button>`).join("")}</div>` : "";
const docBody = d => `${d.id === "flight" ? flyList() : ""}<dl>${d.no.map(x => x.split("|")).map(([k, v]) => `<dt>${esc(k)}</dt><dd><button class="cp" data-copy="${esc(v)}" aria-label="${esc(k)} ${esc(v)} 복사">${esc(v)}<small>복사</small></button></dd>`).join("")}<dt>결제 금액</dt><dd>${esc(d.pay || "메일에 안 적혀 있어요")}</dd></dl>${d.m.map(t => `<p class="dn">${esc(t)}</p>`).join("")}${caps(d)}${d.f.length ? `<div class="fs">${d.f.map(x => x.split("|")).map(([i, n, z]) => `<button class="b" data-file="${esc(i)}" data-name="${esc(n)}">${ic("down2")}<span>${esc(n)}<small>${esc(z)}</small></span></button>`).join("")}</div>` : ""}`;
function openDoc(id) { const d = docs().find(x => x.id === id); if (!d) return; sheet(`<h2 class="st">${esc(d.t)}</h2><p class="hint">${esc(d.k)} · ${esc(d.d)}</p><div class="doc">${docBody(d)}</div><div class="mini"><button data-trash="d" data-id="${esc(d.id)}">목록에서 지우기</button></div>`); keep("doc" + id, () => openDoc(id)); }
function copyText(t) { (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => toast("복사했어요: " + t), () => toast("복사하지 못했어요. 길게 눌러 복사해 주세요")); }
async function getFile(id, name, b) {
  b.disabled = true;
  try {
    const blob = await Store.file(id, "application/pdf"), f = new File([blob], name, { type: "application/pdf" });
    if (IOS && navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] }).catch(() => {});
    if (APP) { const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = no; r.readAsDataURL(blob); }); return toApp({ type: "save", name, mime: "application/pdf", b64 }); }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast("내려받았어요: " + name);
  } catch { toast("파일을 받지 못했어요. 인터넷을 확인해 주세요"); } finally { b.disabled = false; }
}
// 서류는 미리 받아 둔다. 한 번 열어 본 폰에서는 인터넷이 없어도 입장권이 보인다.
async function prefetch() { for (const d of docs()) for (const [i, t] of [...d.sh.map(x => [x, "image/webp"]), ...d.f.map(x => [x, "application/pdf"])]) { const k = i.split("|")[0]; try { await (t === "image/webp" ? Store.shot(k) : Store.file(k, t)); } catch {} } }
const flyList = () => `<ul class="dl fly">${(trip().fly || []).map(f => `<li class="pl"><b>${esc(f.d)} ${esc(f.t)}</b><span>${esc(f.a)}, ${esc(f.m)}</span></li>`).join("")}</ul>`;
// 주의할 것: 그날 일정 위에 보이고, '준비할 것' 아래에 모두 모인다.
const warns = () => trip().warn || [];
const dayWarn = () => { const W = warns().filter(w => w.d === undefined ? w.p && today().some(s => s.p === w.p) : w.d === days[day].id && (!w.p || today().some(s => s.p === w.p))), box = (t, L, c = "") => L.length ? `<section class="warns${c}"><h2>${t}</h2><ul>${L.map(w => `<li><span>${esc(w.t)}</span>${rm ? rx("w", w.id) : ""}</li>`).join("")}</ul></section>` : ""; return box("챙길 것", W.filter(w => w.k === "pack"), " pack") + box("주의할 것", W.filter(w => w.k !== "pack")); };
function warnList() {
  const at = RAW.places?.p || {}, G = {}, row = w => { const D = w.d !== undefined && RAW["day" + w.d]; return `<li><span>${D && w.d !== 13 ? `<b>${dlab(D.date)}</b> ` : ""}${esc(w.t)}</span>${rm ? rx("w", w.id) : ""}</li>`; };
  const g = w => w.d === 13 ? "집에 오는 날" : w.d !== undefined ? CITY[w.d < 4 ? "sha" : w.d < 9 ? "bne" : "gc"].name : w.p && at[w.p] ? CITY[cityOf(at[w.p])].name : "늘 알아둘 것";
  const K = warns().filter(w => w.k === "pack").sort((a, b) => a.d - b.d), pack = K.length ? `<section class="warns pack"><h2>그날 챙길 것</h2><ul>${K.map(w => { const D = RAW["day" + w.d]; return `<li><span>${D ? `<b>${dlab(D.date)}</b> ` : ""}${esc(w.t)}</span>${rm ? rx("w", w.id) : ""}</li>`; }).join("")}</ul></section>` : "";
  const V = warns().filter(w => w.k === "move"), move = V.length ? `<section class="warns pack"><h2>이동하는 법</h2>${Object.entries(CITY).map(([c, n]) => { const L = V.filter(w => w.c === c); return L.length ? `<h3>${esc(n.name)}</h3><ul>${L.map(w => `<li><span>${esc(w.t)}</span>${rm ? rx("w", w.id) : ""}</li>`).join("")}</ul>` : ""; }).join("")}</section>` : "";
  warns().filter(w => !w.k).sort((a, b) => (a.d ?? 99) - (b.d ?? 99)).forEach(w => (G[g(w)] ??= []).push(w));
  return move + pack + ["늘 알아둘 것", ...Object.values(CITY).map(c => c.name), "집에 오는 날"].filter(k => G[k]).map((k, i) => `<section class="warns all">${i ? "" : "<h2>주의할 것</h2>"}<h3>${esc(k)}</h3><ul>${G[k].map(row).join("")}</ul></section>`).join("");
}
// 앞으로 쓸 돈: 이미 낸 것은 뺀 어림값
const moneyBox = () => { const m = trip().money; return m ? `<section class="money"><h2>앞으로 쓸 돈 <b>${esc(m.sum)}</b></h2><p>${esc(m.sub)}</p><ul>${Object.values(m.rows).map(r => `<li><span>${esc(r.a)}${r.m ? `<small>${esc(r.m)}</small>` : ""}</span><b>${esc(r.v)}</b></li>`).join("")}</ul><p>${esc(m.note)}</p></section>` : ""; };
// 준비할 것: 미리 정리한 것(trip.book)과 직접 넣은 것(places.td). 메모는 places.tn[id]에 따로 둬서 새 자료가 들어와도 남는다.
const todos = () => [...(trip().book || []), ...Object.entries(RAW.places?.td || {}).filter(([, x]) => x?.a).sort((a, b) => a[1].at - b[1].at).map(([id, x]) => ({ ...x, id, mine: true }))], tnote = id => RAW.places?.tn?.[id] || "";
const todoLeft = () => todos().filter(b => !C[b.id]);
const drawBook = () => `<ul class="docs">${docs().map(d => `<li class="doc">${rm ? rx("d", d.id) : ""}<small>${esc(d.d)} · ${esc(d.k)}</small><h2>${esc(d.t)}</h2>${docBody(d)}</li>`).join("")}</ul>${trip().sum ? `<p class="hint sum">${esc(trip().sum)}</p>` : ""}<div class="row"><button class="b" data-dseg="every">${ic("find")}전체 자료 찾아보기</button></div>`;
const todoRow = b => `<li class="ck ${C[b.id] ? "off" : ""}">${rm ? "" : `<button class="chk" data-tick="${esc(b.id)}" aria-pressed="${!!C[b.id]}" aria-label="${esc(b.a)} 했어요">${ic("check")}</button>`}<button class="go" data-todo="${esc(b.id)}"><span class="tx"><b>${esc(b.a)}</b>${b.m ? `<span>${esc(b.m)}</span>` : ""}${tnote(b.id) ? `<span class="tn">${linkify(tnote(b.id))}</span>` : ""}${b.mine && b.by ? `<span>${esc(b.by)} 추가</span>` : ""}</span>${rm ? "" : ic("memo")}</button>${rm ? rx("b", b.id) : ""}</li>`;
const todoList = () => { const G = {}; todos().forEach(b => (G[C[b.id] ? "다 한 것" : b.mine ? "우리가 추가한 것" : b.g || "그 밖에"] ??= []).push(b)); const last = k => k === "다 한 것";
  return Object.entries(G).sort(([a], [b]) => last(a) - last(b) || (b === "우리가 추가한 것") - (a === "우리가 추가한 것")).map(([k, L]) => `<li class="gh">${esc(k)} <small>${L.length}</small></li>${L.map(todoRow).join("")}`).join("") || `<li class="none">준비할 것이 없어요.</li>`; };
const drawTodo = () => `<form id="tdf" class="find"><input id="tdin" maxlength="80" enterkeyhint="done" autocomplete="off" placeholder="예: 유심 사기" aria-label="준비할 것 추가"><button class="b p">${ic("plus")}추가</button></form><ul class="dl flat td" id="tdlist">${todoList()}</ul>${warnList()}${moneyBox()}`;
function openTodo(id) {
  const b = todos().find(x => x.id === id); if (!b) return;
  sheet(`${b.mine ? `<h2 class="st">준비할 것</h2><input id="tdname" maxlength="80" value="${esc(b.a)}" aria-label="준비할 것 이름">` : `<h2 class="st">${esc(b.a)}</h2>${b.m ? `<p class="hint">${esc(b.m)}</p>` : ""}`}<label for="medit">메모</label><textarea id="medit" rows="4" maxlength="1000" placeholder="예: 둘이 같이 하기, 가격, 링크">${esc(tnote(id))}</textarea>
  <div class="row"><button class="b p w" data-todosave="${esc(id)}">저장</button></div><div class="mini"><button data-trash="b" data-id="${esc(id)}">목록에서 지우기</button></div>`);
  keep("td" + id, () => openTodo(id));
}
function saveTodo(id) {
  const n = $("#tdname"), a = n?.value.trim(); if (n && !a) return toast("이름을 적어 주세요");
  const m = $("#medit").value.trim(); closeSheet(); patchP({ ["tn." + id]: m || DEL, ...(n ? { [`td.${id}.a`]: a } : {}) }); toast("저장했어요");
}
const drawLinks = () => `<div class="find"><input id="lurl" type="url" inputmode="url" placeholder="인스타나 유튜브 링크" aria-label="인스타나 유튜브 링크"><button class="b p" data-addlink>${ic("plus")}넣기</button></div><p class="hint">모아둔 뒤 채팅에서 "링크 정리해줘"라고 하면 돼요.</p><ul class="cards">${linkCards()}</ul>`;

/* ---------- 메모 ---------- */
const memos = () => Object.entries(M).filter(([, m]) => m && m.t).map(([id, m]) => ({ id, ...m })).sort((a, b) => b.at - a.at), memosOf = pid => memos().filter(m => m.p === pid);
const linkify = t => esc(t).replace(/https:\/\/[^\s<&]+/g, u => `<u>${u}</u>`);
const memoRow = m => { const p = m.p && RAW.places.p[m.p], d = new Date(m.at); return `<li><button class="go" data-memo="${esc(m.id)}"><span class="tx"><b>${linkify(m.t)}</b><span>${esc([m.by === "엑셀" ? "" : m.by, `${d.getMonth() + 1}/${d.getDate()}`, p && p.ko].filter(Boolean).join(" · "))}</span></span></button>${rm ? rx("m", m.id) : ""}</li>`; };
const memoList = () => memos().map(memoRow).join("") || `<li class="none">아직 메모가 없어요.</li>`;
const addMemo = (t, p) => { patchP({ ["m." + uid()]: { t: t.slice(0, 1000), by: Store.who || "", at: Date.now(), ...(p ? { p } : {}) } }); toast("메모를 남겼어요"); };
function openMemo(id, pid) {
  const m = id ? M[id] : null; if (id && !m) return; const p = pid || m?.p, P = p && RAW.places.p[p], url = okUrl((m?.t.match(/https:\/\/\S+/) || [])[0]) && m.t.match(/https:\/\/\S+/)[0];
  sheet(`<h2 class="st">${id ? "메모" : "메모 남기기"}</h2>${P ? `<p class="hint">${esc(P.ko)}</p>` : ""}<textarea id="medit" rows="5" maxlength="1000" aria-label="메모 내용" placeholder="여기 가고 싶어했음">${esc(m?.t || "")}</textarea>
  <div class="row"><button class="b p w" data-memosave="${esc(id)}" ${p ? `data-p="${esc(p)}"` : ""}>저장</button>${url ? `<a class="b" href="${esc(url)}" target="_blank" rel="noopener">링크 열기</a>` : ""}${id && P ? `<button class="b" data-jump="${esc(`${cityOf(P)}|p|${p}`)}">장소 보기</button>` : ""}</div>${id ? `<div class="mini"><button data-trash="m" data-id="${esc(id)}">메모 지우기</button></div>` : ""}`);
  keep("m" + (id || "+" + pid), () => openMemo(id, pid)); if (!id) $("#medit").focus();
}
function saveMemo(id, p) { const t = $("#medit").value.trim(); if (!t) return toast("내용을 적어 주세요"); closeSheet(); if (id) { patchP({ [`m.${id}.t`]: t }); toast("고쳤어요"); } else addMemo(t, p); }

/* ---------- 전체 자료: 세 도시의 모든 내용을 한곳에서 ---------- */
let dataQ = ""; const dataOpen = new Set();
function dataList() {
  const q = dataQ.trim().toLowerCase(), P = Object.entries(RAW.places.p || {}).filter(([, p]) => p), hit = (...a) => !q || found(q, ...a);
  const row = (at, a, m, right = "") => `<li><button class="go" ${at}><span class="tx"><b>${esc(a)}</b>${m ? `<span>${esc(m)}</span>` : ""}</span>${right}</button></li>`;
  const box = (id, t, L) => L.length ? `<details data-box="${id}" ${q || dataOpen.has(id) ? "open" : ""}><summary>${esc(t)}<i>${L.length}</i></summary><ul class="dl">${L.join("")}</ul></details>` : "";
  const jump = (c, k, id) => `data-jump="${c}|${k}|${esc(id)}"`, D = []; for (let i = 0; RAW["day" + i]; i++) D.push(RAW["day" + i]);
  const at = Object.fromEntries(P), sum = d => Object.values(d.s || {}).filter(s => s && at[s.p]).sort((a, b) => a.o - b.o);
  let h = "";
  h += box("days", "전체 일정", D.map((d, i) => [d, i]).filter(([d]) => hit(d.title, ...sum(d).flatMap(s => [at[s.p].ko, at[s.p].en, at[s.p].al]))).map(([d, i]) => row(`data-goday="${i}"`, `${d.date ? dlab(d.date) : ""} ${d.title || ""}`, sum(d).map(s => `${s.t} ${at[s.p].ko}`).join(" → "))));
  h += box("alt", "예비 일정", Object.entries(RAW.places.alt || {}).filter(([, a]) => a && hit(a.title, a.why)).sort((a, b) => a[1].d - b[1].d).map(([id, a]) => row(jump(a.city, "a", id), a.title, `${dlab(D[a.d].date)} 대신. ${a.price}`)));
  for (const c in CITY) for (const k in CATS) h += box(c + k, `${CITY[c].name} ${CATS[k]}`, P.filter(([, p]) => cityOf(p) === c && p.cat === k && !p.mv && hit(...pText(p))).sort((a, b) => (a[1].sub || "").localeCompare(b[1].sub || "", "ko") || a[1].ko.localeCompare(b[1].ko, "ko")).map(([id, p]) => row(jump(c, "p", id), p.ko, [p.sub, p.hours, p.price].filter(Boolean).join(" · "), loved("p_" + id) ? `<i class="hh">${ic("all")}</i>` : "")));
  const I = Object.entries(RAW.places.i || {}).filter(([, x]) => x && hit(...iText(x)));
  h += box("items", "살 것·먹을 것·할 것", I.sort((a, b) => cityOf(a[1]).localeCompare(cityOf(b[1])) || a[1].ko.localeCompare(b[1].ko, "ko")).map(([id, x]) => row(jump(cityOf(x), "i", id), x.ko, [CITY[cityOf(x)].name, VERB[x.cat]?.[0], x.price].filter(Boolean).join(" · "))));
  h += box("links", "참고한 글", Object.values(RAW.places.l || {}).filter(l => l && okUrl(l.url) && hit(l.t, l.n)).sort((a, b) => (a.t || "").localeCompare(b.t || "", "ko")).map(l => `<li><a class="go" href="${esc(l.url)}" target="_blank" rel="noopener"><span class="tx"><b>${esc(l.t || SITE(l.url) + " 링크")}</b><span>${esc([CITY[l.city]?.name, SITE(l.url), l.date].filter(Boolean).join(" · "))}</span></span></a></li>`));
  return h || `<p class="empty">찾는 내용이 없어요.</p>`;
}
function drawData() {
  if (dseg === "every") { $("#v-data").innerHTML = `${bk(`data-dseg="book"`, "예약")}<div class="find"><input id="dq" type="search" placeholder="가게, 살 것, 글 검색" aria-label="자료에서 검색" value="${esc(dataQ)}"></div><div id="dlist">${dataList()}</div><div class="row"><button class="b w" data-savejson>전체 자료 내려받기 (JSON)</button></div><p class="hint">숙소와 예약번호가 들어 있으니 다른 사람에게 보내지 마세요.</p>`; return; }
  if (dseg === "trash") { $("#v-data").innerHTML = `${bk(`data-dseg="book"`, "예약·메모")}<div class="top"><h1>지운 것</h1><p>${Store.cloud ? "둘 다 폰에서 같이 지워지고 되살아나요." : ""}</p></div><ul class="dl flat tr">${trashList()}</ul>`; return; }
  const n = todoLeft().length;
  $("#v-data").innerHTML = `<div class="seg" role="group" aria-label="자료 고르기">${[["book", "예약"], ["todo", `준비할 것${n ? ` <small>${n}</small>` : ""}`], ["memo", "메모"], ["link", "링크"]].map(([k, t]) => `<button data-dseg="${k}" aria-pressed="${dseg === k}">${t}</button>`).join("")}</div>${rmBar()}` + (dseg === "book" ? drawBook() : dseg === "todo" ? drawTodo() : dseg === "link" ? drawLinks()
    : `<div class="mform"><textarea id="mtext" rows="3" maxlength="1000" aria-label="새 메모" placeholder="예: 여기 가고 싶어했음"></textarea><button class="b p" data-memoadd>남기기</button></div><ul class="memos" id="mlist">${memoList()}</ul>`) + `<div class="row">${rmBtn()}${trashed().length && !rm ? `<button class="b" data-dseg="trash">지운 것 ${trashed().length}</button>` : ""}</div>`;
}
document.addEventListener("toggle", e => { const b = e.target.dataset?.box; if (b && !dataQ) e.target.open ? dataOpen.add(b) : dataOpen.delete(b); }, true);
document.addEventListener("input", e => { if (e.target.id === "dq") { dataQ = e.target.value; $("#dlist").innerHTML = dataList(); } });

/* ---------- 시작 ---------- */
const SKY = `<svg class="sky" viewBox="0 0 400 190" aria-hidden="true"><circle cx="312" cy="50" r="26" fill="#d9c28a"/><g fill="#b9c3c9"><path d="M0 190V120h34v-20h30v90zM300 190v-84h30v24h34v-34h36v94z"/><path d="M232 190V66q0-34 24-52 10 16 10 52v124z"/></g><g fill="#2c3e4a"><path d="M150 190l12-70h12l12 70z"/><circle cx="168" cy="112" r="17"/><circle cx="168" cy="62" r="11"/><path d="M165 16h6v90h-6z"/><path d="M196 190V88h28v102zM80 190v-56h46v56z"/></g><path d="M0 172q50-14 100 0t100 0 100 0 100 0v18H0z" fill="#7f929d" opacity=".9"/></svg>`;
const KEYIN = `<input id="keyin" aria-label="받은 링크" autocomplete="off"><button class="b p" data-enter>들어가기</button>`;
// 새 파일의 장소를 더한다. 직접 추가한 장소와 이미 손댄 날의 일정은 그대로 둔다.
const canon = v => JSON.stringify(v, (_, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x);
function merge(d) {
  const all = {};
  const P = ORG.places.p || {}, X = ORG.places.i || {}, L = ORG.places.l || {}, w = ORG.places.w || {}, I = d.places.i || {}, o = {}, urls = new Set(Object.values(L).map(l => l?.url));
  const n = Object.keys(d.places.p).filter(k => !P[k] && d.places.p[k].cat !== "home").length, sig = o => Object.keys(o || {}).sort().map(k => [k, o[k].t, o[k].p, !!o[k].done, o[k].o].join()).join("|");
  for (const [k, p] of Object.entries(d.places.p)) if (Store.loose("p." + k) || JSON.stringify(P[k]) !== JSON.stringify(p)) o["p." + k] = p;
  for (const [k, x] of Object.entries(I)) if (Store.loose("i." + k) || JSON.stringify(X[k]) !== JSON.stringify(x)) o["i." + k] = x;
  for (const k in X) if (X[k] && !I[k] && !X[k].mine) o["i." + k] = DEL;
  for (const k of d.gone || []) if (P[k] && !P[k].mine) o["p." + k] = DEL;
  if (d.alt) o.alt = d.alt; if (d.trip) o.trip = d.trip;
  for (const [k, x] of Object.entries(d.memo || {})) if (ORG.places.m?.[k] === undefined) o["m." + k] = x;
  for (const k of d.hearts || []) if (w[k]?.pre === undefined) o[`w.${k}.pre`] = true;
  for (const k of d.unheart || []) if (w[k]?.pre) o[`w.${k}.pre`] = false;
  for (const [k, l] of Object.entries(L)) for (const [f, v] of Object.entries((l && (d.links || {})[l.url]) || {})) o[`l.${k}.${f}`] = v;
  // 내가 찾아 정리한 글(c로 시작하는 id)은 아직 없으면 새로 넣는다.
  for (const [u, l] of Object.entries(d.links || {})) if (l.id && !urls.has(u)) o["l." + l.id] = { url: u, ...l };
  d.days.forEach((x, i) => {
    const now = ORG["day" + i]; if (!now) return Store.create("day" + i, { title: x.title || "", s: x.s || {}, base: x.base || {}, city: x.city || "sha", ...(x.date ? { date: x.date } : {}) });
    const c = { ...(sig(now.s) === sig(now.base) ? { base: x.base, s: x.s, title: x.title || "" } : { base: x.base }), ...(x.date ? { date: x.date } : {}), city: x.city || "sha" }, ch = Object.fromEntries(Object.entries(c).filter(([k, v]) => canon(v) !== canon(now[k])));
    if (Object.keys(ch).length) all["day" + i] = ch;
  });
  all.places = { ...o, rev: d.rev }; Store.bulk(all);
  toast(n ? `새 장소 ${n}곳이 들어왔어요` : "새로 정리한 내용이 들어왔어요");
}
const GATE = {
  loading: ["우리 여행", "일정을 불러오고 있어요", ""],
  link: ["우리 여행", "받은 링크를 붙여넣어 주세요", KEYIN],
  denied: ["링크가 맞지 않아요", "받은 링크를 다시 붙여넣어 주세요", KEYIN],
  offline: ["연결하지 못했어요", "인터넷을 확인하고 새로고침해 주세요", ""],
};
function state(s) {
  const ok = s === "ready"; $("#gate").hidden = ok; $("#app").hidden = !ok;
  if (ok) return initMap();
  setData.once = false; days = []; closeSheet();
  const [t, d, b] = GATE[s]; $("#gate").innerHTML = `${SKY}<div><h1>${t}</h1><p>${d}</p>${b}</div>`;
}
$("#mfind i").innerHTML = ic("find"); $("#mfind button").innerHTML = ic("x");
$("#nearbtn").innerHTML = ic("plan") + "<span>이 근처</span>"; $("#locate").innerHTML = ic("near") + "<span>내 위치</span>";
const sharedIn = new URLSearchParams(location.search), sharedText = ["title", "text", "url"].map(k => sharedIn.get(k)).filter(Boolean).join("\n");
if (sharedText) history.replaceState(null, "", location.pathname);
state("loading"); toApp({ type: "hello" });
Store.start({ state, error: toast, plan: merge, data(d) { setData(d); if (sharedText && !Store.shared) { Store.shared = true; if (/instagram\.com|youtu\.?be/.test(sharedText)) { dseg = "link"; go("data"); addLink(sharedText); } else { openAdd({ raw: sharedText }); applyShare(); } settle(); } } });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
