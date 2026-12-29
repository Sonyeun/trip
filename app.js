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
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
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
let byId = {}, days = [], day = 0;
try { day = +localStorage.getItem("ourtrip-day") || 0; } catch {}
function setData(docs) {
  byId = {};
  for (const [id, p] of Object.entries(docs.places.p || {})) {
    if (!p || !CATS[p.cat] || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) continue;
    byId[id] = { ...p, id, w: toWgs(p.lat, p.lng) };
  }
  days = [];
  for (let i = 0; docs["day" + i]; i++) {
    const d = docs["day" + i];
    days.push({ title: d.title, base: d.base, s: Object.entries(d.s || {}).filter(([, s]) => s && byId[s.p]).map(([k, s]) => ({ k, ...s })).sort((a, b) => a.o - b.o || (a.k < b.k ? -1 : 1)) });
  }
  if (!days[day]) day = 0;
  draw(); if (!setData.once) { setData.once = true; fitDay(); }
}
const all = () => Object.values(byId), today = () => days[day].s;
const curIdx = () => today().findIndex(s => !s.done), cur = () => today()[curIdx()], step = k => today().find(s => s.k === k);
const upd = (patch, d = day) => Store.update("day" + d, patch);
const uid = () => "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- 고덕지도 ---------- */
const searchUrl = p => `https://uri.amap.com/search?keyword=${encodeURIComponent(p.zh || p.ko)}&city=${encodeURIComponent("上海")}&src=trip&callnative=1`;
const navUrl = p => `https://uri.amap.com/navigation?to=${p.lng.toFixed(6)},${p.lat.toFixed(6)},${encodeURIComponent(p.ko.replace(/,/g, " "))}&mode=${me && dist(me, p.w) > 1500 ? "bus" : "walk"}&src=trip&callnative=1`;
const amapLink = u => { try { const h = new URL(u); return h.protocol === "https:" && /(^|\.)(amap|gaode)\.com$/.test(h.hostname) ? h.href : ""; } catch { return ""; } };
// 폰에서는 고덕지도 앱을 바로 연다. 안드로이드는 앱이 없으면 웹으로 넘어가고, 아이폰은 아래 웹 링크로 연다.
const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Mac/.test(UA) && navigator.maxTouchPoints > 1), DROID = /Android/.test(UA);
const app = (ios, droid, web) => IOS ? "iosamap://" + ios : DROID ? `intent://${droid[1]}#Intent;scheme=${droid[0]};S.browser_fallback_url=${encodeURIComponent(web)};end` : web;
const E = encodeURIComponent;
const viewApp = p => { const q = `poi?sourceApplication=trip&keywords=${E(p.zh || p.ko)}&dev=0`; return app(q, ["androidamap", q], searchUrl(p)); };
const navApp = p => { const q = `sourceApplication=trip&dlat=${p.lat.toFixed(6)}&dlon=${p.lng.toFixed(6)}&dname=${E(p.zh || p.ko)}&dev=0&t=${me && dist(me, p.w) > 1500 ? 1 : 2}`; return app("path?" + q, ["amapuri", "route/plan/?" + q], navUrl(p)); };
const A = (u, t, c) => `<a class="b ${c}" href="${esc(u)}" ${u.startsWith("http") ? 'target="_blank"' : ""} rel="noopener">${ic("map")}${t}</a>`;
const amapView = (p, c = "") => { const l = amapLink(p.link); return l ? A(l, "고덕지도에서 보기", c) : p.zh ? A(viewApp(p), "고덕지도에서 보기", c) : ""; };
const amapBtn = (p, c = "") => p.approx && (p.zh || amapLink(p.link)) ? amapView(p, "p " + c) : A(navApp(p), "고덕지도로 길 찾기", "p " + c);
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
  map.on("dragstart", () => { follow = false; $("#locate").classList.remove("on"); });
}
const pin = (html, cls, size) => L.divIcon({ className: "", html: `<div class="pin ${cls}">${html}</div>`, iconSize: [size, size] });
function drawMap() {
  layer.clearLayers();
  const c = curIdx(), used = new Set(today().map(s => s.p)), z = map.getZoom(), pts = today().map(s => byId[s.p].w);
  const cut = c < 0 ? pts.length : c;
  if (cut > 0) L.polyline(pts.slice(0, cut + 1), { color: "#9aa3a9", weight: 4, opacity: .6 }).addTo(layer);
  if (cut < pts.length - 1) L.polyline(pts.slice(cut), { color: MAIN, weight: 4, opacity: .65, dashArray: "1 9", lineCap: "round" }).addTo(layer);
  for (const p of all()) {
    if (used.has(p.id) || (mapCat && p.cat !== mapCat)) continue;
    const big = z >= 15, m = L.marker(p.w, { icon: pin(big ? ic(p.cat) : "", `${big ? "m" : "s"} ${p.cat}`, big ? 26 : 13), title: p.ko, alt: p.ko }).addTo(layer).on("click", () => openPlace(p.id));
    if (z >= 17) m.bindTooltip(esc(p.ko), { permanent: true, direction: "bottom", offset: [0, 11], className: "lbl" });
  }
  today().forEach((s, i) => {
    const p = byId[s.p], on = i === c, size = on ? 46 : 30;
    const m = L.marker(p.w, { icon: pin(s.done ? ic("check") : i + 1, `${p.cat} ${s.done ? "d" : ""} ${on ? "cur" : ""}`, size), zIndexOffset: on ? 2000 : 1000 - i, title: p.ko, alt: `${i + 1}번 ${p.ko}` }).addTo(layer).on("click", () => openPlace(p.id, s.k));
    if (on || z >= 16) m.bindTooltip(esc(p.ko), { permanent: true, direction: "bottom", offset: [0, size / 2 - 2], className: "lbl" + (on ? " on" : "") });
  });
}
function fitDay() { const b = today().filter(s => !s.done).map(s => byId[s.p].w); if (b.length) map.fitBounds(b, { paddingTopLeft: [40, 80], paddingBottomRight: [40, 90], maxZoom: 16 }); }

let nowOpen = false;
function drawNow() {
  const s = cur(), e = $("#now"), x = `<button class="x" data-now="0" aria-label="닫기">${ic("x")}</button>`;
  if (!nowOpen) { e.className = "pill"; e.innerHTML = `<button class="b" data-now="1">${s ? "다음 갈 곳" : `${day + 1}일차 끝`}</button>`; return; }
  if (!s) { e.className = ""; e.innerHTML = `<div class="fin">${ic("all")}<div><h2>${day + 1}일차 끝!</h2><p>오늘도 많이 걸었어요. 푹 쉬어요.</p></div></div>${x}`; return; }
  const p = byId[s.p];
  e.className = p.cat;
  e.innerHTML = `<button class="nowtop" data-open="${esc(p.id)}" data-k="${s.k}"><span class="badge">${ic(p.cat)}</span><span class="nt"><small>다음은 여기${s.t ? " · " + esc(s.t) : ""}</small><b>${esc(p.ko)}</b><span>${esc(p.what)}</span></span>${me ? `<em>${fmt(dist(me, p.w))}</em>` : ""}</button>
  <div class="row">${amapBtn(p, "w")}${p.cat === "meal" ? `<button class="b" data-swap="${s.k}">다른 거 먹을래</button>` : `<button class="b" data-nearof="${esc(p.id)}">이 근처</button>`}<button class="b ok" data-done="${s.k}">${ic("check")}다녀왔어요</button></div>${x}`;
}

/* ---------- 목록 ---------- */
const card = (p, right = "") => `<li class="card ${p.cat}"><button class="go" data-open="${esc(p.id)}"><span class="badge">${ic(p.cat)}</span><span class="tx"><b>${esc(p.ko)}</b><span>${esc(p.what)}</span><i>${esc(p.sub || CATS[p.cat])}${p.by ? " · " + esc(p.by) + " 추가" : ""}</i></span></button>${right}</li>`;
function drawPlan() {
  const c = curIdx(), t = today(), n = t.filter(s => s.done).length;
  $("#v-plan").innerHTML = `<div class="top"><h1>${esc(days[day].title)}</h1><div class="bar" role="img" aria-label="${t.length}곳 중 ${n}곳 다녀옴"><i style="width:${t.length ? n / t.length * 100 : 0}%"></i></div><p>${t.length}곳 중 ${n}곳 다녀왔어요</p></div><ol class="line">` +
    t.map((s, i) => {
      const p = byId[s.p], q = t[i + 1] && byId[t[i + 1].p], d = q && dist(p.w, q.w);
      return `<li class="${p.cat} ${s.done ? "done" : ""} ${i === c ? "cur" : ""}"><div class="time">${esc(s.t || "추가")}</div><div class="dot">${s.done ? ic("check") : i + 1}</div><div class="card"><button class="go" data-open="${esc(p.id)}" data-k="${s.k}"><span class="tx">${i === c ? "<small>다음은 여기</small>" : ""}<b>${esc(p.ko)}</b><span>${esc(p.what)}</span>${s.by ? `<i>${esc(s.by)} 추가</i>` : ""}</span></button><button class="chk" data-done="${s.k}" aria-label="${esc(p.ko)} 다녀왔어요" aria-pressed="${!!s.done}">${ic("check")}</button></div>${d > 30 ? `<div class="leg">직선 ${fmt(d)}</div>` : ""}</li>`;
    }).join("") + `</ol><div class="row"><button class="b" data-add>${ic("plus")}장소 추가</button><button class="b" data-reset>처음 일정으로</button></div>`;
}
const nearList = (from, cat, skip, n = 25) => all().filter(p => (!cat || p.cat === cat) && p.id !== skip).map(p => [dist(from, p.w), p]).sort((a, b) => a[0] - b[0]).slice(0, n);
const far = d => `<div class="dist">${fmt(d)}</div>`;
function drawNear() {
  const s = cur() || today().at(-1);
  if (nearFrom && !byId[nearFrom]) nearFrom = "";
  const base = nearFrom ? byId[nearFrom] : me ? null : s && byId[s.p], from = base ? base.w : me;
  const L0 = from ? nearList(from, nearCat, base && base.id) : [];
  $("#v-near").innerHTML = `<div class="top"><h1>${base ? esc(base.ko) + " 근처" : "지금 내 근처"}</h1></div>
  <div class="row from">${me ? `<button class="b ${nearFrom ? "" : "p"}" data-frome>${ic("near")}내 위치</button>` : `<button class="b p" data-gps>${ic("near")}내 위치로 찾기</button>`}<select id="from" aria-label="기준 장소"><option value="">일정에서 고르기</option>${today().map((x, i) => `<option value="${esc(x.p)}" ${nearFrom === x.p ? "selected" : ""}>${i + 1}. ${esc(byId[x.p].ko)}</option>`).join("")}</select></div>
  ${geoErr ? `<p class="hint">${esc(geoErr)}</p>` : ""}<div class="chips">${chips(nearCat, "near")}</div><ul class="cards">${L0.map(([d, p]) => card(p, far(d))).join("")}</ul>`;
}
const KO = Object.keys(CATS);
function allItems() {
  const q = allQ.trim().toLowerCase(), inPlan = {};
  days.forEach((d, i) => d.s.forEach(s => inPlan[s.p] ??= i + 1));
  const L0 = all().filter(p => (!allCat || p.cat === allCat) && (!q || [p.ko, p.zh, p.sub, p.what, p.order].join(" ").toLowerCase().includes(q))).sort((a, b) => KO.indexOf(a.cat) - KO.indexOf(b.cat) || !!b.top - !!a.top || (b.sub === "향수") - (a.sub === "향수") || (a.sub || "").localeCompare(b.sub || "", "ko") || a.ko.localeCompare(b.ko, "ko"));
  return L0.map(p => card(p, inPlan[p.id] ? `<div class="dist day">${inPlan[p.id]}일차</div>` : "")).join("") || `<li class="none">찾는 곳이 없어요. 위에서 직접 추가할 수 있어요.</li>`;
}
function drawAll() {
  $("#v-all").innerHTML = `<div class="top"><h1>가고 싶은 곳 ${all().length}</h1></div><div class="row from"><input id="q" type="search" placeholder="국수, 커피, 향수" aria-label="검색" value="${esc(allQ)}"><button class="b p" data-add>${ic("plus")}추가</button></div><div class="chips">${chips(allCat, "all")}</div><ul class="cards">${allItems()}</ul><div class="row"><label class="b file">일정 파일 다시 넣기<input id="mergef" type="file" accept=".json,application/json"></label></div>${Store.cloud ? "" : `<p class="hint">미리보기라서 이 기기에만 저장돼요.</p>`}`;
}
const TABS = [["map", "지도"], ["plan", "일정"], ["near", "이 근처"], ["all", "가고 싶은 곳"]];
function draw() {
  if (!days.length || $("#app").hidden) return;
  const sc = $("#days").scrollLeft;
  $("#days").innerHTML = days.map((d, i) => `<button data-day="${i}" ${i === day ? 'aria-current="true"' : ""}><b>${i + 1}일차</b><span>${esc(d.title)}</span></button>`).join(""); $("#days").scrollLeft = sc;
  $("#tabs").innerHTML = TABS.map(([k, t]) => `<button data-v="${k}" ${view === k ? 'aria-current="page"' : ""}>${ic(k)}<span>${t}</span></button>`).join("");
  document.querySelectorAll(".view").forEach(v => v.hidden = v.id !== "v-" + view);
  if (view === "map") { $("#mapcats").innerHTML = chips(mapCat, "map"); map.invalidateSize(); drawMap(); drawNow(); return; }
  const v = $("#v-" + view), y = v.scrollTop, typing = document.activeElement?.id === "q";
  if (view === "plan") drawPlan(); if (view === "near") drawNear(); if (view === "all") typing ? v.querySelector(".cards").innerHTML = allItems() : drawAll();
  v.scrollTop = y;
}
function go(v, top = true) { view = v; draw(); if (top && v !== "map") $("#v-" + v).scrollTop = 0; if (v === "plan" && curIdx() > 1) $("#v-plan .cur")?.scrollIntoView({ block: "center" }); }

/* ---------- 창 ---------- */
let back = null;
function sheet(html, cls = "") { const s = $("#sheet"); if (s.hidden) back = document.activeElement; s.className = cls; s.innerHTML = `<button class="x" data-close aria-label="닫기">${ic("x")}</button>` + html; s.hidden = $("#shade").hidden = false; s.scrollTop = 0; s.querySelector(".x").focus({ preventScroll: true }); if (!history.state?.sheet) history.pushState({ sheet: 1 }, ""); }
function closeSheet() { $("#sheet").hidden = $("#shade").hidden = true; if (back?.isConnected) back.focus({ preventScroll: true }); }
addEventListener("popstate", () => { if (!$("#show").hidden) $("#show").hidden = true; else closeSheet(); });
function openPlace(id, k) {
  const p = byId[id]; if (!p) return;
  const i = today().findIndex(s => k ? s.k === k : s.p === id), s = today()[i], d = (t, v) => v ? `<dt>${t}</dt><dd>${esc(v)}</dd>` : "";
  sheet(`<div class="hero"><span class="badge">${ic(p.cat)}</span><div><small>${s ? `${i + 1}번째 · ` : ""}${esc(p.sub || CATS[p.cat])}</small><h2>${esc(p.ko)}</h2>${p.zh ? `<div class="zh" lang="zh">${esc(p.zh)}</div>` : ""}</div></div>
  <p class="what">${esc(p.what)}</p>
  ${p.order ? `<div class="order"><small>${p.cat === "meal" || p.cat === "cafe" ? "이거 시켜요" : "이거 해요"}</small>${esc(p.order)}</div>` : ""}
  <dl>${d("일정", s && s.t)}${d("영업", p.hours)}${d("주소", p.addr)}${me ? d("거리", "여기서 " + fmt(dist(me, p.w))) : ""}</dl>
  ${p.approx ? `<p class="warn">핀 위치는 대략이에요. 고덕지도에서 이름으로 찾아가세요.</p>` : ""}
  <div class="row">${amapBtn(p, "w")}${p.approx ? "" : amapView(p, "w")}${p.zh ? `<button class="b" data-show="${esc(p.id)}">중국어 크게 보기</button>` : ""}${s ? `<button class="b ok" data-done="${s.k}">${ic("check")}${s.done ? "완료 취소" : "다녀왔어요"}</button>` : `<button class="b ok" data-ins="${esc(p.id)}">${ic("plus")}일정에 넣기</button>`}</div>
  <div class="row">${s && p.cat === "meal" ? `<button class="b" data-swap="${s.k}">다른 거 먹을래</button>` : ""}<button class="b" data-nearof="${esc(p.id)}">이 근처 보기</button></div>${IOS ? `<div class="mini"><a href="${esc(p.approx ? searchUrl(p) : navUrl(p))}" target="_blank" rel="noopener">앱이 안 열리면 웹으로 보기</a></div>` : ""}
  ${s ? `<div class="mini"><button data-mv="-1" data-k="${s.k}">앞으로</button><button data-mv="1" data-k="${s.k}">뒤로</button><button data-rm="${s.k}">일정에서 빼기</button></div>` : p.mine ? `<div class="mini"><button data-del="${esc(p.id)}">이 장소 지우기</button></div>` : ""}`, p.cat);
}
function openShow(id) {
  const p = byId[id], words = [...new Set((p.order || "").match(/[\u4e00-\u9fff]{2,}/g) || [])];
  $("#show").innerHTML = `<button class="x" data-showx aria-label="닫기">${ic("x")}</button><p>직원이나 기사님께 보여주세요</p><div class="big" lang="zh">${esc(p.zh)}</div>${/[\u4e00-\u9fff]/.test(p.addr || "") ? `<div class="ad" lang="zh">${esc(p.addr)}</div>` : ""}${words.length ? `<p>${p.cat === "meal" || p.cat === "cafe" ? "메뉴와 부탁할 말" : "관련 단어"}</p><ul lang="zh">${words.map(w => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}`;
  $("#show").hidden = false; $("#show .x").focus();
}
function openSwap(k) {
  const s = step(k), p = byId[s.p], used = new Set(today().map(x => x.p)), mine = me && dist(me, p.w) < 3000, from = mine ? me : p.w;
  const L0 = nearList(from, "meal", p.id, 60).filter(([, q]) => !used.has(q.id)).slice(0, 12);
  sheet(`<h2 class="st">뭐 먹을까요?</h2><p class="hint">${esc(p.ko)} 대신, ${mine ? "지금 내 위치" : "그 근처"}에서 가까운 순서예요.</p><ul class="cards">${L0.map(([d, q]) => card(q, `<div class="sw"><span>${fmt(d)}</span><button class="b p" data-pick="${esc(q.id)}" data-k="${k}">이걸로</button></div>`)).join("")}</ul>`);
}
function openIns(id) {
  sheet(`<h2 class="st">${esc(byId[id].ko)}</h2><p class="hint">언제 갈까요?</p><div class="row"><button class="b p w" data-insday="${day}" data-id="${esc(id)}" data-next="1">지금 바로</button>${days.map((d, i) => `<button class="b h" data-insday="${i}" data-id="${esc(id)}">${i + 1}일차 마지막에</button>`).join("")}</div>`);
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
  draft = null; Store.update("places", { ["p." + id]: p });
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
  else if (D.day) { day = +D.day; try { localStorage.setItem("ourtrip-day", day); } catch {} nearFrom = ""; follow = false; $("#locate").classList.remove("on"); go(view); if (view === "map") fitDay(); }
  else if (D.v) go(D.v);
  else if (b.id === "locate") gps();
  else if ("gps" in D) { nearFrom = ""; gps(); }
  else if ("frome" in D) { nearFrom = ""; draw(); }
  else if ("map" in D) { mapCat = D.map; draw(); }
  else if ("near" in D) { nearCat = D.near; draw(); }
  else if ("all" in D) { allCat = D.all; draw(); }
  else if (D.now) { nowOpen = D.now === "1"; drawNow(); }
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
  else if (D.del) { closeSheet(); days.forEach((d, i) => { const o = {}; d.s.forEach(s => { if (s.p === D.del) o["s." + s.k] = DEL; }); if (Object.keys(o).length) upd(o, i); }); Store.update("places", { ["p." + D.del]: DEL }); }
  else if ("add" in D) openAdd();
  else if ("pickno" in D || "pickok" in D) { const c = map.getCenter(); $("#pick").hidden = true; $("#v-map").classList.remove("picking"); const f = draft; if ("pickok" in D) { f.pt = [c.lat, c.lng]; savePlace(f, f.pt); } else openAdd(f); }
  else if ("reset" in D) sheet(`<h2 class="st">${day + 1}일차를 처음 일정으로 되돌릴까요?</h2><p class="hint">${Store.cloud ? "둘 다 폰에서 같이 바뀌어요. " : ""}바꾼 순서와 다녀온 표시가 사라져요.</p><div class="row"><button class="b" data-close>그냥 둘게요</button><button class="b p" data-reset2>되돌리기</button></div>`);
  else if ("reset2" in D) { closeSheet(); upd({ s: days[day].base }); }
  else if ("enter" in D) { const v = $("#keyin").value; if (Store.readKey(v).k) { location.hash = v.split("#").pop().trim(); location.reload(); } else toast("받은 링크를 전부 붙여넣어 주세요"); }
});
document.addEventListener("change", e => {
  if (e.target.id === "from") { nearFrom = e.target.value; e.target.blur(); draw(); }
  if (e.target.id === "mergef") { const f = e.target.files[0]; f && f.text().then(t => merge(JSON.parse(t))).catch(() => toast("이 파일은 넣을 수 없어요")); }
  if (e.target.id === "seedf") { const f = e.target.files[0]; f && f.text().then(t => { const d = JSON.parse(t); if (!Store.validSeed(d)) throw 0; return Store.seed(d); }).catch(() => toast("이 파일로는 시작할 수 없어요")); }
});
document.addEventListener("input", e => {
  if (e.target.id === "q") { allQ = e.target.value; $("#v-all .cards").innerHTML = allItems(); }
  if (e.target.id === "a1" && draft) draft.auto = false;
  if (e.target.id === "a0") { clearTimeout(applyShare.h); applyShare.h = setTimeout(() => $("#a0") && applyShare(), 350); }
});
document.addEventListener("submit", e => {
  e.preventDefault(); const f = readForm(); if (!f.ko) return;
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
  if (!Store.validSeed(d)) throw 0;
  const n = Object.keys(d.places.p).filter(k => !byId[k]).length, sig = o => Object.keys(o).sort().map(k => [k, o[k].t, o[k].p, !!o[k].done, o[k].o].join()).join("|");
  Store.update("places", Object.fromEntries(Object.entries(d.places.p).map(([k, p]) => ["p." + k, p])));
  d.days.forEach((x, i) => { const now = days[i]; if (!now) return; const s = Object.fromEntries(now.s.map(({ k, ...v }) => [k, v])); upd(sig(s) === sig(now.base) ? { base: x.base, s: x.s } : { base: x.base }, i); });
  toast(`새 장소 ${n}곳을 넣었어요`);
}
const GATE = {
  loading: ["우리 여행", "일정을 불러오고 있어요", ""],
  link: ["우리 여행", "받은 링크를 붙여넣어 주세요", KEYIN],
  denied: ["링크가 맞지 않아요", "받은 링크를 다시 붙여넣어 주세요", KEYIN],
  offline: ["연결하지 못했어요", "인터넷을 확인하고 새로고침해 주세요", ""],
  seed: ["첫 준비", "받아둔 shanghai-data.json 파일을 넣으면 일정이 채워져요", `<label class="b p file">파일 고르기<input id="seedf" type="file" accept=".json,application/json"></label>`],
};
function state(s) {
  const ok = s === "ready"; $("#gate").hidden = ok; $("#app").hidden = !ok;
  if (ok) return initMap();
  setData.once = false; days = []; closeSheet();
  const [t, d, b] = GATE[s]; $("#gate").innerHTML = `${SKY}<div><h1>${t}</h1><p>${d}</p>${b}</div>`;
}
$("#locate").innerHTML = ic("near") + "<span>내 위치</span>";
const sharedIn = new URLSearchParams(location.search), sharedText = ["title", "text", "url"].map(k => sharedIn.get(k)).filter(Boolean).join("\n");
if (sharedText) history.replaceState(null, "", location.pathname);
state("loading");
Store.start({ state, error: toast, data(d) { setData(d); if (sharedText && !Store.shared) { Store.shared = true; openAdd({ raw: sharedText }); applyShare(); } } });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
