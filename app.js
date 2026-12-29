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
  home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>', find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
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
let HOME = null, focusId = "", byId = {}, items = {}, W = {}, C = {}, links = {}, days = [], nd = [], names = {}, planNew = false, day = 0;
try { day = +localStorage.getItem("ourtrip-day") || 0; } catch {}
function setData(docs) {
  byId = {};
  for (const [id, p] of Object.entries(docs.places.p || {})) {
    if (p?.cat === "home") HOME = { ...p, id, w: toWgs(p.lat, p.lng) };
    if (!p || !CATS[p.cat] || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) continue;
    byId[id] = { ...p, id, w: toWgs(p.lat, p.lng) };
  }
  items = {}; W = docs.places.w || {}; C = docs.places.c || {}; links = docs.places.l || {};
  for (const [id, x] of Object.entries(docs.places.i || {})) if (x && CATS[x.cat]) items[id] = { ...x, id, ps: (x.ps || []).filter(p => byId[p]) };
  days = [];
  for (let i = 0; docs["day" + i]; i++) {
    const d = docs["day" + i];
    days.push({ title: d.title, bt: d.bt, base: d.base, s: Object.entries(d.s || {}).filter(([, s]) => s && byId[s.p]).map(([k, s]) => ({ k, ...s })).sort((a, b) => a.o - b.o || (a.k < b.k ? -1 : 1)) });
  }
  // 새로 짜는 일정은 places 문서의 n(칸)과 nt(이날 이름)에 따로 둔다. 지금 일정은 건드리지 않는다.
  nd = days.map(() => []); names = docs.places.nt || {};
  for (const [k, x] of Object.entries(docs.places.n || {})) if (x && nd[x.d] && byId[x.p]) nd[x.d].push({ k, ...x });
  nd.forEach(a => a.sort((a, b) => a.o - b.o || (a.k < b.k ? -1 : 1)));
  if (!days[day]) day = 0;
  draw(); reopen(); if (!setData.once) { setData.once = true; fitDay(); }
}
const all = () => Object.values(byId), today = () => days[day].s;
const curIdx = () => today().findIndex(s => !s.done), cur = () => today()[curIdx()], step = k => today().find(s => s.k === k);
const upd = (patch, d = day) => Store.update("day" + d, patch);
// 사진: [위키미디어 파일, 찍은 사람, 라이선스]. 못 불러오면 그림 아이콘이 그대로 보인다.
const imgUrl = (im, w) => { const f = encodeURIComponent(im[0].replace(/ /g, "_")).replace(/'/g, "%27"); return `https://upload.wikimedia.org/wikipedia/commons/thumb/${im[3]}/${f}/${w}px-${f}`; };
const pic = src => `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`;
const imOf = p => p.im || itemsAt(p.id).find(x => x.im)?.im;
const badge = (cat, im) => `<span class="badge">${ic(cat)}${im ? pic(imgUrl(im, 250)) : ""}</span>`;
const photo = (im, food) => im ? `<figure class="ph">${pic(imgUrl(im, 500))}<figcaption>${food ? "파는 가게 사진이 아니라 예시예요. " : ""}<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(im[0].replace(/ /g, "_"))}" target="_blank" rel="noopener">사진 ${esc(im[1])}, ${esc(im[2])}</a></figcaption></figure>` : "";
const ytId = u => (/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/.exec(u) || [])[1];
const patchP = o => Store.update("places", o), who = () => Store.who || "나";
// ♥ 가고 싶어요: W["p_가게" 또는 "i_할것"] = {이름: true}. pre는 미리 붙여둔 것.
const lovers = k => Object.keys(W[k] || {}).filter(n => W[k][n]), loved = k => lovers(k).length > 0;
const loveText = k => { const n = lovers(k).filter(x => x !== "pre"); return n.length > 1 ? "둘 다 가고 싶어요" : n.length ? n[0] + " 가고 싶어요" : "가고 싶어요"; };
function toggleLove(k) { const n = who(), mine = W[k]?.[n], pre = W[k]?.pre; patchP(mine || (pre && lovers(k).length === 1) ? { [`w.${k}.${n}`]: false, [`w.${k}.pre`]: false } : { [`w.${k}.${n}`]: true }); }
const itemsAt = pid => Object.values(items).filter(x => x.ps.includes(pid)).sort((a, b) => loved("i_" + b.id) - loved("i_" + a.id) || a.ko.localeCompare(b.ko, "ko"));
const VERB = { meal: ["먹을 것", "먹었어요", "먹을 수 있는 곳"], cafe: ["먹을 것", "먹었어요", "먹을 수 있는 곳"], shop: ["살 것", "샀어요", "살 수 있는 곳"], see: ["볼 것", "봤어요", "볼 수 있는 곳"] };
const planOf = pid => { for (let i = 0; i < days.length; i++) { const s = days[i].s.find(x => x.p === pid); if (s) return { d: i, t: s.t }; } };
const heart = k => `<button class="ht" data-love="${esc(k)}" aria-pressed="${loved(k)}" aria-label="가고 싶어요">${ic("all")}</button>`;
const tick = x => `<button class="chk" data-tick="${esc(x.id)}" aria-pressed="${!!C[x.id]}" aria-label="${esc(x.ko)} ${VERB[x.cat][1]}">${ic("check")}</button>`;
const uid = () => "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- 고덕지도 ---------- */
const amapLink = u => { try { const h = new URL(u); return h.protocol === "https:" && /(^|\.)(amap|gaode)\.com$/.test(h.hostname) ? h.href : ""; } catch { return ""; } };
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
const amapBtn = (p, c = "") => { const u = amapLink(p.link) || amapUrl(p); return `<a class="b p ${c}" href="${esc(u)}" ${u.startsWith("http") ? 'target="_blank"' : ""} rel="noopener">${ic("map")}고덕지도에서 보기</a>`; };
const photoUrl = p => `https://www.bing.com/images/search?q=${E("上海 " + keyword(p) + " " + ((p.order || "").match(/[\u4e00-\u9fff]{2,}/) || [""])[0])}`;
// 고덕지도 공유 글에서 링크, 이름, 주소, 좌표를 뽑는다. 짧은 링크(surl)는 좌표가 없어서 위치를 직접 정해야 한다.
function parseShare(text) {
  const out = { link: "", name: "", addr: "", pos: null };
  let t = String(text || "").trim(); if (!t) return out;
  const urls = t.match(/https?:\/\/[^\s"'<>，。]+/g) || [];
  out.link = urls.map(amapLink).find(Boolean) || "";
  const inChina = (la, ln) => la > 3 && la < 54 && ln > 73 && ln < 136;
  for (const u of urls) {
    let q; try { q = new URL(u).searchParams; } catch { continue; }
    const p = (q.get("p") || "").split(",");
    if (p.length >= 4 && inChina(+p[1], +p[2])) { out.pos = [+p[1], +p[2]]; out.name ||= p[3]; out.addr ||= p[4] || ""; }
    const a = (q.get("q") || "").split(",");
    if (!out.pos && a.length >= 2 && inChina(+a[0], +a[1])) { out.pos = [+a[0], +a[1]]; out.name ||= a[2] || ""; }
    const l = (q.get("position") || q.get("to") || q.get("lnglat") || q.get("dest") || "").split(",");
    if (!out.pos && l.length >= 2 && inChina(+l[1], +l[0])) { out.pos = [+l[1], +l[0]]; out.name ||= l[2] || ""; }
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
function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove("on"), 2200); }
const chips = (sel, attr) => [["", "전체"], ...Object.entries(CATS)].map(([k, v]) => `<button class="${k}" data-${attr}="${k}" aria-pressed="${sel === k}">${k ? ic(k) : ""}${v}</button>`).join("");
const MAIN = "#2c3e4a";
let map, layer, meMk, meAcc;
function initMap() {
  if (map) return;
  map = L.map("map", { zoomControl: false }).setView([31.2335, 121.474], 14);
  map.attributionControl.setPrefix(false);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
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
// 지도에서 골라 보기: 링크 id, "p:가게", "i:할 것", "q:검색어", 새 일정(~new)
const linksOf = pid => Object.entries(links).filter(([, l]) => l && okUrl(l.url) && linkPlaces(l).some(p => p.id === pid));
const pHit = q => { const n = p => p.ko.toLowerCase().startsWith(q) ? 0 : p.ko.toLowerCase().includes(q) ? 1 : 2; return all().filter(p => [p.ko, p.zh, p.sub, p.what, p.order, CATS[p.cat], ...itemsAt(p.id).map(x => x.ko + " " + (x.zh || "")), ...linksOf(p.id).map(([, l]) => l.t || "")].join(" ").toLowerCase().includes(q)).sort((a, b) => n(a) - n(b) || a.ko.localeCompare(b.ko, "ko")); };
function focusPlaces() {
  const v = focusId.slice(2);
  if (focusId.startsWith("p:")) return byId[v] ? [byId[v]] : null;
  if (focusId.startsWith("i:")) return items[v] ? items[v].ps.map(p => byId[p]) : null;
  if (focusId.startsWith("q:")) return pHit(v);
  return links[focusId] ? linkPlaces(links[focusId]) : null;
}
function drawFind() {
  const q = $("#mq").value.trim().toLowerCase(), e = $("#mres"); if (!q) { e.hidden = true; e.innerHTML = ""; return; }
  const P = pHit(q), I = Object.values(items).filter(x => [x.ko, x.zh, x.why].join(" ").toLowerCase().includes(q)), K = Object.entries(links).filter(([, l]) => l && okUrl(l.url) && (l.t || "").toLowerCase().includes(q));
  const row = (at, cat, b, t, right = "") => `<li><button ${at} class="go ${cat}">${ic(cat || "link")}<span class="tx"><b>${esc(b)}</b><span>${esc(t)}</span></span>${right}</button></li>`;
  e.innerHTML = (P.length > 1 ? `<li><button class="go every" data-showon="q:${esc(q)}">${ic("map")}<span class="tx"><b>찾은 ${P.length}곳 모두 지도에서 보기</b></span></button></li>` : "")
    + (I.length ? `<li class="gh">먹을 것 · 살 것 · 볼 것</li>` + I.map(x => row(`data-showon="i:${esc(x.id)}"`, x.cat, x.ko, x.ps.length ? `${byId[x.ps[0]].ko}${x.ps.length > 1 ? ` 외 ${x.ps.length - 1}곳` : ""}` : "가게를 아직 못 정했어요")).join("") : "")
    + (P.length ? `<li class="gh">가게</li>` + P.map(p => row(`data-showon="p:${esc(p.id)}"`, p.cat, p.ko, p.what, dayTag(planOf(p.id)))).join("") : "")
    + (K.length ? `<li class="gh">링크</li>` + K.map(([id, l]) => row(`data-link="${esc(id)}"`, "", l.t, SITE(l.url))).join("") : "")
    || `<li class="none">찾는 것이 없어요.</li>`;
  e.hidden = false;
}
const endFind = () => { $("#mq").value = ""; $("#mq").blur(); drawFind(); };
const NEW = "~new";
function showLink(id) { focusId = id; follow = false; $("#locate").classList.remove("on"); closeSheet(); go("map"); const b = (id === NEW ? nd[day].map(x => byId[x.p]) : focusPlaces() || []).map(p => p.w); if (b.length) map.fitBounds(b, { paddingTopLeft: [50, 150], paddingBottomRight: [50, 170], maxZoom: 16 }); }
function openHome() {
  const h = HOME;
  sheet(`<div class="hero home"><span class="badge">${ic("home")}</span><div><small>우리 숙소</small><h2>${esc(h.ko)}</h2><div class="zh" lang="zh">${esc(h.zh)}</div></div></div>
  <dl><dt>기간</dt><dd>${esc(h.when)}</dd><dt>주소</dt><dd>${esc(h.addr)}</dd><dt>전화</dt><dd><a href="tel:${esc(h.tel.replace(/[^+\d]/g, ""))}">${esc(h.tel)}</a></dd>${me ? `<dt>거리</dt><dd>여기서 ${fmt(dist(me, h.w))}</dd>` : ""}</dl>
  <div class="row">${amapBtn(h, "w")}<button class="b" data-show="hotel">중국어 크게 보기</button><button class="b" data-nearhome>이 근처 보기</button></div>`);
  openSheet = openHome;
}
function fitDay() { const b = today().filter(s => !s.done).map(s => byId[s.p].w); if (b.length) map.fitBounds(b, { paddingTopLeft: [40, 130], paddingBottomRight: [40, 90], maxZoom: 16 }); }

let nowOpen = false;
function drawNow() {
  if (focusId === NEW) { const e = $("#now"); e.className = ""; e.innerHTML = `<div class="nowtop"><span class="nt"><small>새로 짜는 일정</small><b>${day + 1}일차 · ${nd[day].length}곳</b></span></div><button class="x" data-unfocus aria-label="새 일정 보기 끝내기">${ic("x")}</button><div class="row"><button class="b" data-pmode="new">일정으로 돌아가기</button></div>`; return; }
  const F = /^[piq]:/.test(focusId) && focusPlaces();
  if (F) {
    const e = $("#now"), v = focusId.slice(2), k = focusId[0], x = items[v], p = F[0]; e.className = k === "p" ? p.cat : "";
    e.innerHTML = `<div class="nowtop">${k === "p" ? badge(p.cat, imOf(p)) : ""}<span class="nt"><small>${k === "p" ? esc(p.sub || CATS[p.cat]) : k === "i" ? `${VERB[x.cat][2]} ${F.length}` : `찾은 곳 ${F.length}`}</small><b>${esc(k === "p" ? p.ko : k === "i" ? x.ko : v)}</b>${k === "p" ? `<span>${esc(p.what)}</span>` : ""}</span></div><button class="x" data-unfocus aria-label="그만 보기">${ic("x")}</button>${k === "p" ? `<div class="row"><button class="b p" data-open="${esc(v)}">자세히</button><button class="b" data-ins="${esc(v)}">${ic("plus")}일정에 넣기</button></div>` : k === "i" ? `<div class="row"><button class="b" data-item="${esc(v)}">자세히</button></div>` : ""}`;
    return;
  }
  const l = links[focusId];
  if (l) { const e = $("#now"), n = focusPlaces().length; e.className = ""; e.innerHTML = `<div class="nowtop"><span class="nt"><small>${esc(SITE(l.url))}에 나온 곳 ${n}</small><b>${esc(l.t || "저장한 링크")}</b></span></div><button class="x" data-unfocus aria-label="링크 보기 끝내기">${ic("x")}</button><div class="row"><a class="b" href="${esc(l.url)}" target="_blank" rel="noopener">원본 보기</a><button class="b" data-linfo="${esc(focusId)}">자세히</button></div>`; return; }
  const s = cur(), e = $("#now"), x = `<button class="x" data-now="0" aria-label="닫기">${ic("x")}</button>`;
  if (!nowOpen) { e.className = "pill"; e.innerHTML = `<button class="b" data-now="1">${s ? "다음 갈 곳" : `${day + 1}일차 끝`}</button>`; return; }
  if (!s) { e.className = ""; e.innerHTML = `<div class="fin">${ic("all")}<div><h2>${day + 1}일차 끝!</h2><p>오늘도 많이 걸었어요. 푹 쉬어요.</p></div></div>${x}`; return; }
  const p = byId[s.p];
  e.className = p.cat;
  e.innerHTML = `<button class="nowtop" data-open="${esc(p.id)}" data-k="${s.k}"><span class="badge">${ic(p.cat)}</span><span class="nt"><small>다음은 여기${s.t ? " · " + esc(s.t) : ""}</small><b>${esc(p.ko)}</b><span>${esc(p.what)}</span></span>${me ? `<em>${fmt(dist(me, p.w))}</em>` : ""}</button>
  <div class="row">${amapBtn(p, "w")}${p.cat === "meal" ? `<button class="b" data-swap="${s.k}">다른 거 먹을래</button>` : `<button class="b" data-nearof="${esc(p.id)}">이 근처</button>`}<button class="b ok" data-done="${s.k}">${ic("check")}다녀왔어요</button></div>${x}`;
}

/* ---------- 목록 ---------- */
const cntText = p => { const n = itemsAt(p.id).length; return n ? ` · ${VERB[p.cat][0]} ${n}` : ""; };
const card = (p, right = "") => `<li class="card ${p.cat}"><button class="go" data-open="${esc(p.id)}">${badge(p.cat, imOf(p))}<span class="tx"><b>${esc(p.ko)}</b><span>${esc(p.what)}</span><i>${esc(p.sub || CATS[p.cat])}${cntText(p)}${p.by ? " · " + esc(p.by) + " 추가" : ""}</i></span></button>${right}</li>`;
const planSeg = () => `<div class="seg" role="group" aria-label="일정 고르기"><button data-pmode="now" aria-pressed="${!planNew}">지금 일정</button><button data-pmode="new" aria-pressed="${planNew}">새로 짜기</button></div>`;
let pickCat = "love", pickQ = "";
const PH0 = "이날 이름 (예: 난징동루 구경)";
function newList() {
  const L = nd[day], sum = L.reduce((n, x, i) => i ? n + dist(byId[L[i - 1].p].w, byId[x.p].w) : 0, 0);
  if (!L.length) return `<p class="empty">아직 비어 있어요. 아래에서 가고 싶은 곳을 골라 넣으세요.</p>${days[day].s.length ? `<div class="row"><button class="b" data-ncopy>지금 ${day + 1}일차 가져와서 고치기</button></div>` : ""}`;
  return `<ol class="line">` + L.map((x, i) => {
    const p = byId[x.p], q = L[i + 1] && byId[L[i + 1].p], d = q && dist(p.w, q.w);
    return `<li class="${p.cat}"><button class="time tb" data-nedit="${esc(x.k)}" aria-label="${esc(p.ko)} 시간 정하기">${esc(x.t || "시간")}</button><div class="dot">${i + 1}</div><div class="card"><button class="go" data-nedit="${esc(x.k)}"><span class="tx"><b>${esc(p.ko)}</b><span>${esc(p.what)}</span></span></button><span class="ud"><button data-nmv="-1" data-k="${esc(x.k)}" aria-label="${esc(p.ko)} 위로" ${i ? "" : "disabled"}>${ic("up")}</button><button data-nmv="1" data-k="${esc(x.k)}" aria-label="${esc(p.ko)} 아래로" ${q ? "" : "disabled"}>${ic("down")}</button></span></div>${d > 30 ? `<div class="leg">직선 ${fmt(d)}</div>` : ""}</li>`;
  }).join("") + `</ol><p class="hint sum">${L.length}곳${sum > 30 ? ` · 직선으로 모두 ${fmt(sum)}` : ""}</p><div class="row"><button class="b" data-newmap>${ic("map")}지도에서 보기</button><button class="b p" data-apply>이 일정으로 쓰기</button></div>`;
}
// 넣을 곳 고르기. 마지막에 넣은 곳(없으면 숙소)에서 가까운 순서.
function newPicks() {
  const inLink = new Set(Object.values(links).flatMap(l => l ? linkPlaces(l).map(p => p.id) : [])), last = nd[day].at(-1), from = last ? byId[last.p].w : HOME?.w, q = pickQ.trim().toLowerCase(), where = {};
  nd.forEach((a, i) => a.forEach(x => where[x.p] ??= i));
  const L = all().filter(p => (q || !pickCat || (pickCat === "love" ? loved("p_" + p.id) || itemsAt(p.id).some(x => loved("i_" + x.id)) : pickCat === "link" ? inLink.has(p.id) : p.cat === pickCat)) && (!q || [p.ko, p.zh, p.sub, p.what, ...itemsAt(p.id).map(x => x.ko)].join(" ").toLowerCase().includes(q)))
    .map(p => [from ? dist(from, p.w) : 0, p]).sort((a, b) => (a[1].id in where) - (b[1].id in where) || a[0] - b[0]);
  return L.map(([d, p]) => card(p, p.id in where ? `<div class="dist day">${where[p.id] + 1}일차</div>` : `${from ? far(d) : ""}<button class="put" data-put="${esc(p.id)}" aria-label="${esc(p.ko)} ${day + 1}일차에 넣기">${ic("plus")}</button>`)).join("") || `<li class="none">찾는 곳이 없어요.</li>`;
}
function drawNew() {
  const last = nd[day].at(-1);
  $("#v-plan").innerHTML = planSeg() + `<div class="top nw"><h1>${day + 1}일차</h1><input id="nname" maxlength="16" value="${esc(names[day] || "")}" placeholder="${PH0}" aria-label="이날 이름"></div><div id="nlist">${newList()}</div>
  <h2 class="sec pk">어디를 넣을까요?</h2><p class="hint" id="nfrom">${last ? esc(byId[last.p].ko) : "숙소"}에서 가까운 순서</p>
  <input id="nq" type="search" placeholder="국수, 커피, 향수" aria-label="넣을 곳 검색" value="${esc(pickQ)}"><div class="chips"><button class="lv" data-pcat="love" aria-pressed="${pickCat === "love"}">${ic("all")}가고 싶은 곳</button><button data-pcat="link" aria-pressed="${pickCat === "link"}">링크에서 본 곳</button>${chips(pickCat, "pcat")}</div><ul class="cards" id="npick">${newPicks()}</ul>
  <div class="row"><button class="b" data-add>${ic("plus")}목록에 없는 곳 추가</button></div>`;
}
const nUpd = o => patchP(Object.fromEntries(Object.entries(o).map(([k, v]) => ["n." + k, v])));
const nAdd = (d, p, more = {}) => nUpd({ [uid()]: { d, p, t: "", o: (nd[d].at(-1)?.o ?? 0) + 10, ...(Store.who ? { by: Store.who } : {}), ...more } });
const nFind = k => { for (let d = 0; d < nd.length; d++) { const i = nd[d].findIndex(x => x.k === k); if (i >= 0) return { d, i, x: nd[d][i] }; } };
function openNew(k) {
  const f = nFind(k); if (!f) return closeSheet(); const p = byId[f.x.p];
  sheet(`<h2 class="st">${esc(p.ko)}</h2><label for="nt">시간</label><input id="nt" type="time" value="${esc(f.x.t)}" data-k="${esc(k)}"><p class="hint">시간을 정하면 그 순서에 맞게 옮겨져요. 비워 둬도 돼요.</p>
  <h3 class="sec">다른 날로 옮기기</h3><div class="row dd">${days.map((_, i) => `<button class="b ${i === f.d ? "p" : ""}" data-nday="${i}" data-k="${esc(k)}" ${i === f.d ? "disabled" : ""}>${i + 1}일차</button>`).join("")}</div>
  <div class="row"><button class="b" data-open="${esc(p.id)}">어떤 곳인지 보기</button><button class="b" data-nrm="${esc(k)}">빼기</button></div>`, p.cat);
  openSheet = () => openNew(k);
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
// 채운 날만 지금 일정으로 옮긴다. 처음 일정(base)은 남겨서 되돌릴 수 있다.
function applyNew(ds) {
  for (const d of ds) {
    const s = {}; nd[d].forEach((x, i) => s["n" + x.k] = { t: x.t || "", p: x.p, done: !!days[d].s.find(y => y.p === x.p)?.done, o: (i + 1) * 10, ...(x.by ? { by: x.by } : {}) });
    upd({ s, title: names[d] || "우리가 짠 일정", bt: days[d].bt || days[d].title }, d);
  }
}
function drawPlan() {
  if (planNew) return drawNew();
  const c = curIdx(), t = today(), n = t.filter(s => s.done).length;
  $("#v-plan").innerHTML = planSeg() + `<div class="top"><h1>${esc(days[day].title)}</h1><div class="bar" role="img" aria-label="${t.length}곳 중 ${n}곳 다녀옴"><i style="width:${t.length ? n / t.length * 100 : 0}%"></i></div><p>${t.length}곳 중 ${n}곳 다녀왔어요</p></div><ol class="line">` +
    t.map((s, i) => {
      const p = byId[s.p], q = t[i + 1] && byId[t[i + 1].p], d = q && dist(p.w, q.w);
      return `<li class="${p.cat} ${s.done ? "done" : ""} ${i === c ? "cur" : ""}"><div class="time">${esc(s.t || "추가")}</div><div class="dot">${s.done ? ic("check") : i + 1}</div><div class="card"><button class="go" data-open="${esc(p.id)}" data-k="${s.k}"><span class="tx">${i === c ? "<small>다음은 여기</small>" : ""}<b>${esc(p.ko)}</b><span>${esc(p.what)}</span>${itemsAt(p.id).filter(x => loved("i_" + x.id)).map(x => `<i class="want ${C[x.id] ? "ok" : ""}">${ic(C[x.id] ? "check" : "all")}${esc(x.ko)}</i>`).join("")}${s.by ? `<i>${esc(s.by)} 추가</i>` : ""}</span></button><button class="chk" data-done="${s.k}" aria-label="${esc(p.ko)} 다녀왔어요" aria-pressed="${!!s.done}">${ic("check")}</button></div>${d > 30 ? `<div class="leg">직선 ${fmt(d)}</div>` : ""}</li>`;
    }).join("") + `</ol><div class="row"><button class="b" data-add>${ic("plus")}장소 추가</button><button class="b" data-reset>처음 일정으로</button></div>`;
}
const nearList = (from, cat, skip, n = 25) => all().filter(p => (!cat || p.cat === cat) && p.id !== skip).map(p => [dist(from, p.w), p]).sort((a, b) => a[0] - b[0]).slice(0, n);
const far = d => `<div class="dist">${fmt(d)}</div>`;
function drawNear() {
  const s = cur() || today().at(-1);
  const at = id => id === "hotel" ? HOME : byId[id];
  if (nearFrom && !at(nearFrom)) nearFrom = "";
  const base = nearFrom ? at(nearFrom) : me ? null : s && byId[s.p], from = base ? base.w : me;
  const L0 = from ? nearList(from, nearCat, base && base.id) : [];
  $("#v-near").innerHTML = `<div class="top"><h1>${base ? esc(base.ko) + " 근처" : "지금 내 근처"}</h1></div>
  <div class="row from">${me ? `<button class="b ${nearFrom ? "" : "p"}" data-frome>${ic("near")}내 위치</button>` : `<button class="b p" data-gps>${ic("near")}내 위치로 찾기</button>`}<select id="from" aria-label="기준 장소"><option value="">일정에서 고르기</option>${HOME ? `<option value="hotel" ${nearFrom === "hotel" ? "selected" : ""}>숙소</option>` : ""}${today().map((x, i) => `<option value="${esc(x.p)}" ${nearFrom === x.p ? "selected" : ""}>${i + 1}. ${esc(byId[x.p].ko)}</option>`).join("")}</select></div>
  ${geoErr ? `<p class="hint">${esc(geoErr)}</p>` : ""}<div class="chips">${chips(nearCat, "near")}</div><ul class="cards">${L0.map(([d, p]) => card(p, far(d) + heart("p_" + p.id))).join("")}</ul>`;
}
const KO = Object.keys(CATS);
let mode = "shop", onlyLove = false;
const byLove = k => (a, b) => loved(k + b.id) - loved(k + a.id);
const dayTag = d => d ? `<div class="dist day">${d.d + 1}일차</div>` : "";
function allItems() {
  const q = allQ.trim().toLowerCase(), hit = (...t) => !q || t.join(" ").toLowerCase().includes(q), ord = (a, b) => KO.indexOf(a.cat) - KO.indexOf(b.cat);
  if (mode === "list") return Object.values(items).filter(x => (!allCat || x.cat === allCat) && (!onlyLove || loved("i_" + x.id)) && hit(x.ko, x.zh, x.why, ...x.ps.map(p => byId[p].ko)))
    .sort((a, b) => byLove("i_")(a, b) || ord(a, b) || a.ko.localeCompare(b.ko, "ko"))
    .map(x => { const d = x.ps.map(planOf).filter(Boolean).sort((a, b) => a.d - b.d)[0]; return `<li class="card it ${x.cat} ${C[x.id] ? "done" : ""}">${tick(x)}<button class="go" data-item="${esc(x.id)}">${badge(x.cat, x.im)}<span class="tx"><b>${esc(x.ko)}</b><span>${x.ps[0] ? esc(byId[x.ps[0]].ko) + (x.ps.length > 1 ? ` 외 ${x.ps.length - 1}곳` : "") : "가게를 아직 못 정했어요"}</span></span></button>${dayTag(d)}${heart("i_" + x.id)}</li>`; }).join("") || `<li class="none">${onlyLove ? "아직 ♥한 것이 없어요." : "찾는 것이 없어요."}</li>`;
  return all().filter(p => (!allCat || p.cat === allCat) && (!onlyLove || loved("p_" + p.id)) && hit(p.ko, p.zh, p.sub, p.what, p.order, ...itemsAt(p.id).map(x => x.ko)))
    .sort((a, b) => byLove("p_")(a, b) || ord(a, b) || !!b.top - !!a.top || (b.sub === "향수") - (a.sub === "향수") || (a.sub || "").localeCompare(b.sub || "", "ko") || a.ko.localeCompare(b.ko, "ko"))
    .map(p => card(p, dayTag(planOf(p.id)) + heart("p_" + p.id))).join("") || `<li class="none">${onlyLove ? "아직 ♥한 곳이 없어요." : "찾는 곳이 없어요. 위에서 직접 추가할 수 있어요."}</li>`;
}
const SITE = u => { try { const h = new URL(u).hostname.replace(/^(www|m)\./, ""); return /(^|\.)(youtube\.com|youtu\.be)$/.test(h) ? "유튜브" : /(^|\.)instagram\.com$/.test(h) ? "인스타" : h; } catch { return ""; } };
const okUrl = u => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
function linkCards() {
  return Object.entries(links).filter(([, l]) => l && okUrl(l.url)).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).map(([id, l]) => {
    const P = (l.ps || []).filter(p => byId[p]), X = (l.is || []).filter(x => items[x]), t = l.st === "ok" ? [P.length && `가게 ${P.length}`, X.length && `할 것 ${X.length}`].filter(Boolean).join(" · ") || "정리 끝" : l.st === "no" ? "못 읽음 · 캡처 필요" : "정리 전";
    return `<li class="card lk"><button class="go" data-link="${esc(id)}"><span class="badge">${ic("link")}${ytId(l.url) ? pic(`https://i.ytimg.com/vi/${ytId(l.url)}/mqdefault.jpg`) : ""}</span><span class="tx"><b>${esc(l.t || SITE(l.url) + " 링크")}</b><span>${esc([SITE(l.url), l.by].filter(Boolean).join(" · "))}</span><span class="tag ${l.st === "ok" ? "" : "no"}">${t}</span></span></button></li>`;
  }).join("") || `<li class="none">인스타나 유튜브에서 본 링크를 붙여넣으세요.</li>`;
}
function drawAll() {
  $("#v-all").innerHTML = `<div class="top"><h1>가고 싶은 곳</h1></div><div class="seg" role="group" aria-label="보기 방식">${[["shop", "가게로 보기"], ["list", "목록으로 보기"], ["link", "링크"]].map(([k, t]) => `<button data-mode="${k}" aria-pressed="${mode === k}">${t}</button>`).join("")}</div>` + (mode === "link"
    ? `<div class="row from"><input id="lurl" type="url" inputmode="url" placeholder="링크 붙여넣기" aria-label="인스타나 유튜브 링크"><button class="b p" data-addlink>${ic("plus")}넣기</button></div><p class="hint">모아둔 뒤 채팅에서 "링크 정리해줘"라고 하면 돼요.</p><ul class="cards">${linkCards()}</ul>`
    : `<div class="row from"><input id="q" type="search" placeholder="국수, 커피, 향수" aria-label="검색" value="${esc(allQ)}"><button class="b p" data-add>${ic("plus")}추가</button></div><div class="chips"><button class="lv" data-only aria-pressed="${onlyLove}" aria-label="♥만 보기">${ic("all")}</button>${chips(allCat, "all")}</div><ul class="cards">${allItems()}</ul>`) + (Store.cloud ? "" : `<p class="hint">미리보기라서 이 기기에만 저장돼요.</p>`);
}
const TABS = [["map", "지도"], ["plan", "일정"], ["near", "이 근처"], ["all", "가고 싶은 곳"]];
function draw() {
  if (!days.length || $("#app").hidden) return;
  const sc = $("#days").scrollLeft;
  $("#days").innerHTML = days.map((d, i) => `<button data-day="${i}" ${i === day ? 'aria-current="true"' : ""}><b>${i + 1}일차</b><span>${esc(planNew && (view === "plan" || focusId === NEW) ? names[i] || (nd[i].length ? nd[i].length + "곳" : "비어 있음") : d.title)}</span></button>`).join(""); $("#days").scrollLeft = sc;
  $("#tabs").innerHTML = TABS.map(([k, t]) => `<button data-v="${k}" ${view === k ? 'aria-current="page"' : ""}>${ic(k)}<span>${t}</span></button>`).join("");
  document.querySelectorAll(".view").forEach(v => v.hidden = v.id !== "v-" + view);
  if (view === "map") { $("#mapcats").innerHTML = chips(mapCat, "map"); map.invalidateSize(); drawMap(); drawNow(); return; }
  const v = $("#v-" + view), y = v.scrollTop, typing = document.activeElement?.id === "q" && mode !== "link", lurl = $("#lurl")?.value;
  const ae = document.activeElement?.id;
  if (view === "plan" && planNew && (ae === "nq" || ae === "nname")) { $("#nlist").innerHTML = newList(); $("#npick").innerHTML = newPicks(); }
  else if (view === "plan") drawPlan(); if (view === "near") drawNear(); if (view === "all") typing ? v.querySelector(".cards").innerHTML = allItems() : drawAll();
  if (lurl && $("#lurl")) $("#lurl").value = lurl;
  v.scrollTop = y;
}
function go(v, top = true) { view = v; draw(); if (top && v !== "map") $("#v-" + v).scrollTop = 0; if (v === "plan" && !planNew && curIdx() > 1) $("#v-plan .cur")?.scrollIntoView({ block: "center" }); }

/* ---------- 창 ---------- */
let back = null;
function sheet(html, cls = "") { openSheet = null; const s = $("#sheet"); if (s.hidden) back = document.activeElement; s.className = cls; s.innerHTML = `<button class="x" data-close aria-label="닫기">${ic("x")}</button>` + html; s.hidden = $("#shade").hidden = false; s.scrollTop = 0; s.querySelector(".x").focus({ preventScroll: true }); if (!history.state?.sheet) history.pushState({ sheet: 1 }, ""); }
function closeSheet() { openSheet = null; $("#sheet").hidden = $("#shade").hidden = true; if (back?.isConnected) back.focus({ preventScroll: true }); }
addEventListener("popstate", () => { if (!$("#show").hidden) $("#show").hidden = true; else closeSheet(); });
const linkRow = (id, l) => `<div><a class="go" href="${esc(l.url)}" target="_blank" rel="noopener"><span class="tx"><b>${esc(l.t || SITE(l.url) + " 링크")}</b><span>${esc(SITE(l.url))}에서 보기</span></span></a><button class="b on" data-link="${esc(id)}">${ic("map")}지도</button></div>`;
function openPlace(id, k) {
  const p = byId[id]; if (!p) return;
  const i = today().findIndex(s => k ? s.k === k : s.p === id), s = today()[i], d = (t, v) => v ? `<dt>${t}</dt><dd>${esc(v)}</dd>` : "";
  sheet(`<div class="hero"><span class="badge">${ic(p.cat)}</span><div><small>${s ? `${i + 1}번째 · ` : ""}${esc(p.sub || CATS[p.cat])}</small><h2>${esc(p.ko)}</h2>${p.zh ? `<div class="zh" lang="zh">${esc(p.zh)}</div>` : ""}</div></div>
  ${photo(imOf(p), !p.im && p.cat !== "see")}<p class="what">${esc(p.what)}</p>
  <button class="love" data-love="p_${esc(p.id)}" aria-pressed="${loved("p_" + p.id)}">${ic("all")}${loveText("p_" + p.id)}</button>
  ${linksOf(p.id).length ? `<h3 class="sec">이 곳이 나온 링크</h3><div class="todo">${linksOf(p.id).map(([id, l]) => linkRow(id, l)).join("")}</div>` : ""}
  <h3 class="sec">여기서 ${VERB[p.cat][0]}</h3><div class="todo ${p.cat}">${itemsAt(p.id).map(x => `<div class="${C[x.id] ? "done" : ""}">${tick(x)}<button class="go" data-item="${esc(x.id)}"><span class="tx"><b>${esc(x.ko)}</b><span>${esc(x.price || x.zh || "")}</span></span></button>${heart("i_" + x.id)}</div>`).join("")}<form data-newitem="${esc(p.id)}"><input maxlength="40" required placeholder="${VERB[p.cat][0]} 직접 추가" aria-label="${VERB[p.cat][0]} 직접 추가"><button class="b">${ic("plus")}</button></form></div>
  ${p.order && !itemsAt(p.id).length ? `<div class="order"><small>${p.cat === "meal" || p.cat === "cafe" ? "이거 시켜요" : "이거 해요"}</small>${esc(p.order)}</div>` : ""}
  ${p.tip ? `<p class="tip">${esc(p.tip)}</p>` : ""}
  <dl>${d("일정", s && s.t)}${d("영업", p.hours)}${d("주소", p.addr)}${me ? d("거리", "여기서 " + fmt(dist(me, p.w))) : ""}</dl>
  ${p.approx ? `<p class="warn">핀 위치는 대략이에요. 고덕지도가 근처에서 이름으로 찾아줘요.</p>` : ""}
  <p class="hint chkd">지금 영업하는지는 아직 확인 전이에요.</p>
  <div class="row">${amapBtn(p, "w")}${p.zh ? `<button class="b" data-show="${esc(p.id)}">중국어 크게 보기</button>` : ""}${s ? `<button class="b ok" data-done="${s.k}">${ic("check")}${s.done ? "완료 취소" : "다녀왔어요"}</button>` : `<button class="b ok" data-ins="${esc(p.id)}">${ic("plus")}일정에 넣기</button>`}</div>
  <div class="row">${s && p.cat === "meal" ? `<button class="b" data-swap="${s.k}">다른 거 먹을래</button>` : ""}<button class="b" data-nearof="${esc(p.id)}">이 근처 보기</button><a class="b" href="${esc(photoUrl(p))}" target="_blank" rel="noopener">사진 보기</a></div>${IOS ? `<div class="mini"><a href="${esc(webUrl(p))}" target="_blank" rel="noopener">앱이 안 열리면 웹으로 보기</a></div>` : ""}
  ${s ? `<div class="mini"><button data-mv="-1" data-k="${s.k}">앞으로</button><button data-mv="1" data-k="${s.k}">뒤로</button><button data-rm="${s.k}">일정에서 빼기</button></div>` : p.mine ? `<div class="mini"><button data-del="${esc(p.id)}">이 장소 지우기</button></div>` : ""}`, p.cat);
  openSheet = () => openPlace(id, k);
}
// 값이 바뀌면 열려 있는 창도 새로 그린다. 글을 쓰는 중이면 건드리지 않는다.
function reopen() { const o = openSheet, e = $("#sheet"), f = document.activeElement; if (!o || e.hidden || (e.contains(f) && f.tagName === "INPUT" && f.value)) return; const y = e.scrollTop; o(); e.classList.add("still"); e.scrollTop = y; }
let openSheet = null;
function openItem(id) {
  const x = items[id]; if (!x) return;
  const from = me || byId[cur()?.p]?.w, S = x.ps.map(p => ({ p: byId[p], pl: planOf(p), m: from ? dist(from, byId[p].w) : 0 })).sort((a, b) => !!b.pl - !!a.pl || a.m - b.m), k = "i_" + id;
  const L = Object.entries(links).filter(([, l]) => l && okUrl(l.url) && (l.is || []).includes(id));
  sheet(`<div class="hero"><span class="badge">${ic(x.cat)}</span><div><small>${VERB[x.cat][0]}</small><h2>${esc(x.ko)}</h2>${x.zh ? `<div class="zh" lang="zh">${esc(x.zh)}</div>` : ""}</div></div>
  ${photo(x.im, x.cat !== "see")}${x.why ? `<p class="what">${esc(x.why)}</p>` : ""}
  <button class="love" data-love="${k}" aria-pressed="${loved(k)}">${ic("all")}${loveText(k)}</button>
  <dl>${x.price ? `<dt>가격</dt><dd>${esc(x.price)}</dd>` : ""}${x.au ? `<dt>호주</dt><dd>${esc(x.au)}</dd>` : ""}<dt>출처</dt><dd>${(x.src || []).filter(okUrl).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">글 ${i + 1}</a>`).join(" · ") || (x.mine ? `${esc(x.by || "우리")} 직접 추가` : "확인 전")}</dd></dl>
  <h3 class="sec">${VERB[x.cat][2]}</h3><div class="todo ${x.cat}">${S.map(({ p, pl, m }) => `<div><button class="go" data-open="${esc(p.id)}"><span class="tx"><b>${esc(p.ko)}</b><span>${pl ? `${pl.d + 1}일차 ${esc(pl.t || "")}` : "일정에 없음"}</span></span></button>${from && m > 0 ? `<div class="dist">${fmt(m)}</div>` : ""}</div>`).join("") || `<p class="hint">아직 못 정했어요.</p>`}</div>
  ${L.length ? `<h3 class="sec">나온 링크</h3><div class="todo">${L.map(([i, l]) => linkRow(i, l)).join("")}</div>` : ""}
  <div class="row">${S.length ? `<button class="b p w" data-showon="i:${esc(id)}">${ic("map")}지도에서 보기</button>` : ""}${x.zh ? `<button class="b" data-showi="${esc(id)}">중국어 크게 보기</button>` : ""}<button class="b ok" data-tick="${esc(id)}">${ic("check")}${C[id] ? "표시 지우기" : VERB[x.cat][1]}</button></div>
  ${x.mine ? `<div class="mini"><button data-delitem="${esc(id)}">목록에서 지우기</button></div>` : ""}`, x.cat);
  openSheet = () => openItem(id);
}
function openLink(id) {
  const l = links[id]; if (!l) return;
  const P = (l.ps || []).filter(p => byId[p]), X = (l.is || []).filter(x => items[x]);
  sheet(`<h2 class="st">${esc(l.t || SITE(l.url) + " 링크")}</h2><p class="hint">${l.st === "ok" ? esc(l.n || "") : l.st === "no" ? "내용을 읽지 못했어요. 채팅에 캡처를 올려 주세요." : "아직 정리 전이에요."}</p>
  <div class="row"><a class="b w" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(SITE(l.url))}에서 보기</a></div>
  ${X.length ? `<h3 class="sec">나온 것</h3><div class="todo">${X.map(x => `<div><button class="go" data-item="${esc(x)}"><span class="tx"><b>${esc(items[x].ko)}</b></span></button></div>`).join("")}</div>` : ""}${P.length ? `<h3 class="sec">나온 가게</h3><div class="todo">${P.map(p => `<div><button class="go" data-open="${esc(p)}"><span class="tx"><b>${esc(byId[p].ko)}</b></span></button></div>`).join("")}</div>` : ""}
  <div class="mini"><button data-dellink="${esc(id)}">링크 지우기</button></div>`);
  openSheet = () => openLink(id);
}
function addLink(text) {
  const u = (String(text).match(/https:\/\/[^\s"'<>]+/) || [])[0];
  if (!u || !okUrl(u)) return toast("https로 시작하는 링크를 넣어 주세요");
  if (Object.values(links).some(l => l && l.url === u)) return toast("이미 넣은 링크예요");
  patchP({ ["l." + uid()]: { url: u, by: Store.who || "", at: Date.now() } }); toast("링크를 넣었어요");
}
function openShow(id) {
  const p = byId[id] || items[id] || HOME, words = [...new Set((p.order || "").match(/[\u4e00-\u9fff]{2,}/g) || [])];
  $("#show").innerHTML = `<button class="x" data-showx aria-label="닫기">${ic("x")}</button><p>직원이나 기사님께 보여주세요</p><div class="big" lang="zh">${esc(p.zh || p.ko)}</div>${/[\u4e00-\u9fff]/.test(p.addr || "") ? `<div class="ad" lang="zh">${esc(p.addr)}</div>` : ""}${words.length ? `<p>${p.cat === "meal" || p.cat === "cafe" ? "메뉴와 부탁할 말" : "관련 단어"}</p><ul lang="zh">${words.map(w => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}`;
  $("#show").hidden = false; $("#show .x").focus();
}
function openSwap(k) {
  const s = step(k), p = byId[s.p], used = new Set(today().map(x => x.p)), mine = me && dist(me, p.w) < 3000, from = mine ? me : p.w;
  const L0 = nearList(from, "meal", p.id, 60).filter(([, q]) => !used.has(q.id)).slice(0, 12);
  sheet(`<h2 class="st">뭐 먹을까요?</h2><p class="hint">${esc(p.ko)} 대신, ${mine ? "지금 내 위치" : "그 근처"}에서 가까운 순서예요.</p><ul class="cards">${L0.map(([d, q]) => card(q, `<div class="sw"><span>${fmt(d)}</span><button class="b p" data-pick="${esc(q.id)}" data-k="${k}">이걸로</button></div>`)).join("")}</ul>`);
}
function openIns(id) {
  sheet(`<h2 class="st">${esc(byId[id].ko)}</h2><p class="hint">언제 갈까요?</p><div class="row"><button class="b p w" data-insday="${day}" data-id="${esc(id)}" data-next="1">지금 바로</button>${days.map((d, i) => `<button class="b h" data-insday="${i}" data-id="${esc(id)}">${i + 1}일차 마지막에</button>`).join("")}</div><h3 class="sec">새로 짜는 일정에 넣기</h3><div class="row dd">${days.map((_, i) => `<button class="b" data-put="${esc(id)}" data-d="${i}">${i + 1}일차</button>`).join("")}</div>`);
}
function openAdd(f = {}) {
  const v = k => esc(f[k] || "");
  sheet(`<h2 class="st">새로운 곳 추가</h2><form id="addf">
  <label for="a0">고덕지도에서 공유한 글</label><textarea id="a0" rows="3" placeholder="고덕지도에서 공유 → 링크 복사 후 여기에 붙여넣기">${v("raw")}</textarea><p class="hint" id="a0m">${esc(f.msg || "")}</p>
  <label for="a1">이름</label><input id="a1" required maxlength="40" value="${v("ko")}" placeholder="우리가 알아볼 이름">
  <label for="a2">중국어 이름</label><input id="a2" maxlength="60" lang="zh" value="${v("zh")}">
  <fieldset><legend>어떤 곳이에요?</legend><div class="chips">${Object.entries(CATS).map(([k, t], i) => `<label class="${k}"><input type="radio" name="cat" value="${k}" ${f.cat ? f.cat === k ? "checked" : "" : i ? "" : "checked"}><span>${ic(k)}${t}</span></label>`).join("")}</div></fieldset>
  <label for="a4">메모</label><input id="a4" maxlength="100" value="${v("memo")}" placeholder="예: 크림빵이 맛있어 보임">
  <fieldset><legend>위치</legend><div class="chips">${[["link", "링크 위치", f.pos], ["me", "지금 내 위치", me], ["pick", f.pt ? "찍은 위치" : "지도에서 찍기", true]].filter(x => x[2]).map(([k, t], i) => `<label><input type="radio" name="loc" value="${k}" ${(f.loc ? f.loc === k : i === 0) ? "checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>
  <div class="row"><button class="b p w">추가하기</button></div></form>`);
  draft = f;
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
  const g = w ? toGcj(...w) : f.pos, id = uid();
  const p = { cat: f.cat, sub: "직접 추가", ko: f.ko, zh: f.zh, what: f.memo || "우리가 찾은 곳", lat: g[0], lng: g[1], mine: true };
  if (f.link) p.link = f.link; if (f.addr) p.addr = f.addr; if (f.link && f.loc === "pick") p.approx = true; if (Store.who) p.by = Store.who;
  draft = null; patchP({ ["p." + id]: p, [`w.p_${id}.${who()}`]: true });
  toast("추가했어요: " + f.ko); setTimeout(() => byId[id] && openIns(id), 60);
}

/* ---------- GPS ---------- */
function gps() {
  if (!navigator.geolocation) return toast("이 브라우저는 위치를 지원하지 않아요");
  follow = true; $("#locate").classList.add("on");
  if (me) map.setView(me, Math.max(map.getZoom(), 16));
  if (watch !== null) return;
  toast("위치를 찾는 중이에요");
  let last = 0;
  watch = navigator.geolocation.watchPosition(g => {
    const first = !me; geoErr = ""; me = [g.coords.latitude, g.coords.longitude];
    if (!meMk) { meAcc = L.circle(me, { radius: 1, weight: 0, fillColor: "#2f80ed", fillOpacity: .14, interactive: false }).addTo(map); meMk = L.marker(me, { icon: L.divIcon({ className: "", html: '<div class="me"></div>', iconSize: [22, 22] }), zIndexOffset: 5000, interactive: false }).addTo(map); }
    meMk.setLatLng(me); meAcc.setLatLng(me).setRadius(g.coords.accuracy);
    if (follow && view === "map") first ? map.setView(me, 16) : map.panTo(me);
    if (first || Date.now() - last > 5000) { last = Date.now(); if (view === "map") drawNow(); if (view === "near" && document.activeElement?.id !== "from") draw(); }
  }, e => {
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
  else if (D.show) openShow(D.show);
  else if (D.day) { day = +D.day; focusId = ""; try { localStorage.setItem("ourtrip-day", day); } catch {} nearFrom = ""; follow = false; $("#locate").classList.remove("on"); go(view); if (view === "map") fitDay(); }
  else if (D.v) { if (focusId === NEW) focusId = ""; go(D.v); }
  else if (D.pmode) { planNew = D.pmode === "new"; if (focusId === NEW) focusId = ""; go("plan"); }
  else if ("pcat" in D) { pickCat = D.pcat; pickQ = ""; draw(); }
  else if (D.put) { const d = D.d ? +D.d : day; if (D.d) closeSheet(); nAdd(d, D.put); toast(`${d + 1}일차에 넣었어요: ${byId[D.put].ko}`); }
  else if (D.nedit) openNew(D.nedit);
  else if (D.nmv) { const f = nFind(D.k), y = f && nd[f.d][f.i + +D.nmv]; if (y) nUpd({ [D.k + ".o"]: y.o, [y.k + ".o"]: f.x.o }); }
  else if (D.nday) { const d = +D.nday; closeSheet(); nUpd({ [D.k + ".d"]: d, [D.k + ".o"]: (nd[d].at(-1)?.o ?? 0) + 10 }); toast(`${d + 1}일차로 옮겼어요`); }
  else if (D.nrm) { closeSheet(); nUpd({ [D.nrm]: DEL }); toast("뺐어요"); }
  else if ("ncopy" in D) nUpd(Object.fromEntries(today().map((x, i) => [uid() + i, { d: day, p: x.p, t: x.t || "", o: (i + 1) * 10 }])));
  else if ("newmap" in D) showLink(NEW);
  else if ("apply" in D) { const n = nd.filter(a => a.length).length; sheet(`<h2 class="st">지금 일정을 바꿀까요?</h2><p class="hint">${Store.cloud ? "둘 다 폰에서 같이 바뀌어요. " : ""}나중에 지금 일정에서 '처음 일정으로'를 누르면 원래 일정으로 돌아와요.</p><div class="row"><button class="b p w" data-apply2="${day}">${day + 1}일차만 바꾸기</button>${n > 1 ? `<button class="b w" data-apply2="all">채운 ${n}일 모두 바꾸기</button>` : ""}<button class="b w" data-close>아직 안 바꿀래요</button></div>`); }
  else if (D.apply2) { closeSheet(); applyNew(D.apply2 === "all" ? nd.flatMap((a, i) => a.length ? [i] : []) : [+D.apply2]); planNew = false; go("plan"); toast("지금 일정을 바꿨어요"); }
  else if (b.id === "locate") gps();
  else if ("gps" in D) { nearFrom = ""; gps(); }
  else if ("frome" in D) { nearFrom = ""; draw(); }
  else if ("map" in D) { mapCat = D.map; draw(); }
  else if ("near" in D) { nearCat = D.near; draw(); }
  else if ("all" in D) { allCat = D.all; draw(); }
  else if (D.now) { nowOpen = D.now === "1"; drawNow(); }
  else if (D.love) { toggleLove(D.love); }
  else if (D.tick) { patchP({ ["c." + D.tick]: C[D.tick] ? DEL : { by: Store.who || "" } }); }
  else if (D.item) openItem(D.item);
  else if (D.showi) openShow(D.showi);
  else if (D.link) { endFind(); links[D.link] && linkPlaces(links[D.link]).length ? showLink(D.link) : openLink(D.link); }
  else if (D.linfo) openLink(D.linfo);
  else if (D.showon) { endFind(); showLink(D.showon); }
  else if ("mqx" in D) endFind();
  else if (D.mode) { mode = D.mode; go("all"); }
  else if ("only" in D) { onlyLove = !onlyLove; draw(); }
  else if ("addlink" in D) { const v = $("#lurl"); const t = v.value; v.value = ""; addLink(t); }
  else if (D.delitem) { closeSheet(); patchP({ ["i." + D.delitem]: DEL }); }
  else if (D.dellink) { closeSheet(); patchP({ ["l." + D.dellink]: DEL }); }
  else if ("unfocus" in D) { focusId = ""; draw(); fitDay(); }
  else if ("nearhome" in D) { closeSheet(); nearFrom = "hotel"; nearCat = ""; go("near"); }
  else if (D.open) openPlace(D.open, D.k);
  else if (D.done) { const s = step(D.done), on = !s.done; closeSheet(); upd({ [`s.${s.k}.done`]: on }); const n = cur(); if (on && n && view === "map" && !follow) map.panTo(byId[n.p].w); }
  else if (D.swap) openSwap(D.swap);
  else if (D.pick) { closeSheet(); upd({ [`s.${D.k}.p`]: D.pick }); toast("바꿨어요: " + byId[D.pick].ko); }
  else if (D.ins) openIns(D.ins);
  else if (D.insday) {
    const d = +D.insday, a = days[d].s, c = D.next ? a.findIndex(s => !s.done) : -1;
    const o = c < 0 ? (a.at(-1)?.o ?? 0) + 10 : c === 0 ? a[0].o - 10 : (a[c - 1].o + a[c].o) / 2;
    closeSheet(); upd({ ["s." + uid()]: { t: "", p: D.id, done: false, o, ...(Store.who ? { by: Store.who } : {}) } }, d); toast("일정에 넣었어요");
  }
  else if (D.nearof) { const p = byId[D.nearof]; closeSheet(); if (today().some(s => s.p === p.id)) { nearFrom = p.id; nearCat = ""; go("near"); } else sheet(`<h2 class="st">${esc(p.ko)} 근처</h2><ul class="cards">${nearList(p.w, "", p.id, 15).map(([d, q]) => card(q, far(d))).join("")}</ul>`); }
  else if (D.mv) { const a = today(), i = a.findIndex(s => s.k === D.k), j = i + +D.mv; if (a[j]) { const x = a[i], y = a[j]; upd({ [`s.${x.k}.o`]: y.o, [`s.${y.k}.o`]: x.o }); openPlace(x.p, x.k); } else toast("더 옮길 수 없어요"); }
  else if (D.rm) { closeSheet(); upd({ ["s." + D.rm]: DEL }); toast("일정에서 뺐어요"); }
  else if (D.del) { closeSheet(); days.forEach((d, i) => { const o = {}; d.s.forEach(s => { if (s.p === D.del) o["s." + s.k] = DEL; }); if (Object.keys(o).length) upd(o, i); }); Store.update("places", { ["p." + D.del]: DEL, ...Object.fromEntries(nd.flat().filter(x => x.p === D.del).map(x => ["n." + x.k, DEL])) }); }
  else if ("add" in D) openAdd();
  else if ("pickno" in D || "pickok" in D) { const c = map.getCenter(); $("#pick").hidden = true; $("#v-map").classList.remove("picking"); const f = draft; if ("pickok" in D) { f.pt = [c.lat, c.lng]; savePlace(f, f.pt); } else openAdd(f); }
  else if ("reset" in D) sheet(`<h2 class="st">${day + 1}일차를 처음 일정으로 되돌릴까요?</h2><p class="hint">${Store.cloud ? "둘 다 폰에서 같이 바뀌어요. " : ""}바꾼 순서와 다녀온 표시가 사라져요.</p><div class="row"><button class="b" data-close>그냥 둘게요</button><button class="b p" data-reset2>되돌리기</button></div>`);
  else if ("reset2" in D) { closeSheet(); upd({ s: days[day].base, ...(days[day].bt ? { title: days[day].bt } : {}) }); }
  else if ("enter" in D) { const v = $("#keyin").value; if (Store.readKey(v).k) { location.hash = v.split("#").pop().trim(); location.reload(); } else toast("받은 링크를 전부 붙여넣어 주세요"); }
});
document.addEventListener("change", e => {
  if (e.target.id === "nname") patchP({ ["nt." + day]: e.target.value.trim() });
  if (e.target.id === "nt") setTime(e.target.dataset.k, e.target.value);
  if (e.target.id === "from") { nearFrom = e.target.value; e.target.blur(); draw(); }
});
document.addEventListener("input", e => {
  if (e.target.id === "q") { allQ = e.target.value; $("#v-all .cards").innerHTML = allItems(); }
  if (e.target.id === "mq") drawFind();
  if (e.target.id === "nq") { pickQ = e.target.value; $("#npick").innerHTML = newPicks(); }
  if (e.target.id === "a1" && draft) draft.auto = false;
  if (e.target.id === "a0") { clearTimeout(applyShare.h); applyShare.h = setTimeout(() => $("#a0") && applyShare(), 350); }
});
document.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "mfind") { const q = $("#mq").value.trim().toLowerCase(), P = q ? pHit(q) : []; if (P.length) { endFind(); showLink(P.length > 1 ? "q:" + q : "p:" + P[0].id); } return; }
  const np = e.target.dataset.newitem;
  if (np) { const inp = e.target.querySelector("input"), t = inp.value.trim(), id = uid(); inp.value = ""; if (t) { patchP({ ["i." + id]: { ko: t, cat: byId[np].cat, ps: [np], mine: true, by: Store.who || "" }, [`w.i_${id}.${who()}`]: true }); } return; }
  const f = readForm(); if (!f.ko) return;
  closeSheet();
  if (f.loc === "pick") { draft = f; go("map"); follow = false; $("#pick").hidden = false; $("#v-map").classList.add("picking"); if (map.getZoom() < 16) map.setZoom(16); }
  else savePlace(f, f.loc === "me" ? me : null);
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { if (!$("#show").hidden) $("#show").hidden = true; else if (!$("#sheet").hidden) closeSheet(); } });

/* ---------- 시작 ---------- */
const SKY = `<svg class="sky" viewBox="0 0 400 190" aria-hidden="true"><circle cx="312" cy="50" r="26" fill="#d9c28a"/><g fill="#b9c3c9"><path d="M0 190V120h34v-20h30v90zM300 190v-84h30v24h34v-34h36v94z"/><path d="M232 190V66q0-34 24-52 10 16 10 52v124z"/></g><g fill="#2c3e4a"><path d="M150 190l12-70h12l12 70z"/><circle cx="168" cy="112" r="17"/><circle cx="168" cy="62" r="11"/><path d="M165 16h6v90h-6z"/><path d="M196 190V88h28v102zM80 190v-56h46v56z"/></g><path d="M0 172q50-14 100 0t100 0 100 0 100 0v18H0z" fill="#7f929d" opacity=".9"/></svg>`;
const KEYIN = `<input id="keyin" aria-label="받은 링크" autocomplete="off"><button class="b p" data-enter>들어가기</button>`;
// 새 파일의 장소를 더한다. 직접 추가한 장소와 이미 손댄 날의 일정은 그대로 둔다.
function merge(d) {
  const I = d.places.i || {}, n = Object.keys(d.places.p).filter(k => !byId[k] && k !== "hotel").length, sig = o => Object.keys(o).sort().map(k => [k, o[k].t, o[k].p, !!o[k].done, o[k].o].join()).join("|");
  Store.update("places", Object.fromEntries(Object.entries(d.places.p).map(([k, p]) => ["p." + k, p]).concat(Object.entries(I).map(([k, x]) => ["i." + k, x]), Object.keys(items).filter(k => !I[k] && !items[k].mine).map(k => ["i." + k, DEL]), (d.hearts || []).filter(k => W[k]?.pre === undefined).map(k => [`w.${k}.pre`, true]), (d.unheart || []).filter(k => W[k]?.pre).map(k => [`w.${k}.pre`, false]), Object.entries(links).flatMap(([k, l]) => Object.entries((l && (d.links || {})[l.url]) || (d.links || {})[k] || {}).map(([f, v]) => [`l.${k}.${f}`, v])), [["rev", d.rev]])));
  d.days.forEach((x, i) => { const now = days[i]; if (!now) return; const s = Object.fromEntries(now.s.map(({ k, ...v }) => [k, v])); upd(sig(s) === sig(now.base) ? { base: x.base, s: x.s } : { base: x.base }, i); });
  toast(n ? `새 장소 ${n}곳이 들어왔어요` : "일정이 새로 바뀌었어요");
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
$("#locate").innerHTML = ic("near") + "<span>내 위치</span>";
const sharedIn = new URLSearchParams(location.search), sharedText = ["title", "text", "url"].map(k => sharedIn.get(k)).filter(Boolean).join("\n");
if (sharedText) history.replaceState(null, "", location.pathname);
state("loading");
Store.start({ state, error: toast, plan: merge, data(d) { setData(d); if (sharedText && !Store.shared) { Store.shared = true; if (/instagram\.com|youtu\.?be/.test(sharedText)) { mode = "link"; go("all"); addLink(sharedText); } else { openAdd({ raw: sharedText }); applyShare(); } } } });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
