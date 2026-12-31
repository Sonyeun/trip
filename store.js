// 저장소. FIREBASE 설정이 있으면 둘이 함께 쓰는 Firestore, 없으면 이 기기의 localStorage.
// 문서: places {p:{id:장소}}, day0..3 {title, s:{key:일정}, base:{처음 일정}}
// 바꿀 때는 필드 하나씩만 고쳐서, 둘이 동시에 눌러도 서로 덮어쓰지 않는다.
const DEL = Symbol("delete");
const Store = (() => {
  const KEY = "ourtrip-v2";
  let docs = {}, onData = () => {}, onState = () => {}, onError = () => {}, onPlan = () => {}, col = null, me = "", planKey = "";
  const load = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const readKey = t => { const q = new URLSearchParams(String(t).split("#").pop().trim()), k = q.get("k") || ""; return /^[A-Za-z0-9]{20,64}$/.test(k) ? { k, n: (q.get("n") || "").slice(0, 10) } : {}; };
  const clone = o => JSON.parse(JSON.stringify(o));
  const seedDocs = d => { const o = { places: { p: d.places.p, i: d.places.i || {}, w: Object.fromEntries((d.hearts || []).map(k => [k, { pre: true }])), c: {}, l: Object.fromEntries(Object.entries(d.links || {}).filter(([, l]) => l.id).map(([u, l]) => [l.id, { url: u, ...l }])), v: {}, alt: d.alt || {}, trip: d.trip || {}, m: d.memo || {}, rev: d.rev || 0 } }; d.days.forEach((x, i) => o["day" + i] = { title: x.title || "", s: x.s, base: x.base, city: x.city || "sha", ...(x.date ? { date: x.date } : {}) }); return o; };
  // Firestore는 한 문서에 색인을 4만 개까지만 받는다. 장소와 살 것은 하나를 글 한 줄(JSON)로 묶어 저장하고, 읽을 때 다시 푼다.
  const PACK = ["p", "i"]; let loose = {}; const memo = {};
  const packed = v => v && typeof v === "object" ? JSON.stringify(v) : v;
  const pack = o => { const r = {}; for (const [k, v] of Object.entries(o)) r[k] = v === DEL ? v : k === "alt" || /^[pi]\.[^.]+$/.test(k) ? packed(v) : PACK.includes(k) ? Object.fromEntries(Object.entries(v || {}).map(([a, b]) => [a, packed(b)])) : v; return r; };
  const unpack = (id, d) => {
    if (id !== "places") return d;
    const r = { ...d }; loose = {};
    const un = v => { if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return undefined; } };
    for (const m of PACK) { r[m] = {}; for (const [k, v] of Object.entries(d[m] || {})) { if (typeof v !== "string") loose[m + "." + k] = 1; const c = memo[m + k], x = typeof v === "string" && c && c[0] === v ? c[1] : un(v); memo[m + k] = [v, x]; if (x) r[m][k] = x; } }
    if (typeof d.alt === "string") r.alt = un(d.alt) || {};
    return r;
  };
  const validSeed = d => d && d.v === 2 && d.places && d.places.p && Array.isArray(d.days) && d.days.length > 0;

  function patchLocal(id, patch) {
    for (const [path, v] of Object.entries(patch)) {
      const k = path.split("."); let o = docs[id];
      while (k.length > 1) o = o[k[0]] ??= {}, k.shift();
      if (v === DEL) delete o[k[0]]; else o[k[0]] = clone(v);
    }
    try { localStorage.setItem(KEY, JSON.stringify(docs)); } catch { onError("이 브라우저에 저장하지 못했어요"); }
    onData(docs);
  }
  // plan.bin: 잠근 일정 파일. 비밀 링크의 열쇠로만 풀린다. 새 판(rev)이면 장소와 일정을 자동으로 반영한다.
  async function readPlan(key) {
    const r = await fetch("plan.bin", { cache: "no-store" }); if (!r.ok) throw 0;
    const b = new Uint8Array(await r.arrayBuffer()), h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("plan:" + key));
    const k = await crypto.subtle.importKey("raw", h, "AES-GCM", false, ["decrypt"]);
    const d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, k, b.slice(12))));
    if (!validSeed(d)) throw 0; return d;
  }
  // 사진(img/)과 예약 서류(doc/, 이름이 d-로 시작)도 plan.bin처럼 잠가 둔다. 볼 때 풀어서 이 기기 안에서만 보여준다.
  let sk = null; const shots = {}, files = {};
  const file = (id, type) => files[id] ||= (async () => {
    if (!/^(d-)?[0-9a-f]{16}$/.test(id) || !planKey) throw 0;
    sk ||= crypto.subtle.digest("SHA-256", new TextEncoder().encode("plan:" + planKey)).then(h => crypto.subtle.importKey("raw", h, "AES-GCM", false, ["decrypt"]));
    const r = await fetch(`${id[1] === "-" ? "doc" : "img"}/${id}.bin`); if (!r.ok) throw 0; const b = new Uint8Array(await r.arrayBuffer());
    return new Blob([await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, await sk, b.slice(12))], { type });
  })().catch(e => { delete files[id]; throw e; });
  const shot = id => shots[id] ||= file(id, "image/webp").then(b => { delete files[id]; return URL.createObjectURL(b); }).catch(e => { delete shots[id]; throw e; });
  // 서버에 있는 최신 내용과 견준 뒤에만 고친다. 오래된 저장본으로 상대방이 바꾼 것을 덮지 않기 위해서다.
  async function syncPlan(key) {
    // 새 판이 없으면 큰 파일을 받지 않고 끝낸다.
    try { const v = +(await (await fetch("plan.rev", { cache: "no-store" })).text()); for (let i = 0; i < 40 && !docs.places; i++) await new Promise(r => setTimeout(r, 100)); if (v && docs.day0 && docs.places?.rev >= v) return; } catch {}
    let plan; try { plan = await readPlan(key); } catch { return docs.places ? 0 : onState("offline"); }
    try {
      const now = {}; (await col.get({ source: "server" })).forEach(d => now[d.id] = unpack(d.id, d.data()));
      if (!now.places || !now.day0) return await Cloud.seed(plan);
      if ((now.places.rev || 0) < plan.rev) { docs = now; onState("ready"); onData(docs); onPlan(plan); }
    } catch (e) { if (!docs.places) onState(e.code === "permission-denied" ? "denied" : "offline"); }
  }
  const Local = {
    async start() {
      try { docs = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { docs = {}; }
      if (!docs.places) { try { await load("local-data.js"); docs = seedDocs(window.SEED); } catch { return onState("offline"); } }
      onState("ready"); onData(docs);
    },
    update: patchLocal,
    create(id, o) { docs[id] = clone(o); patchLocal(id, {}); },
    async seed(d) { docs = seedDocs(d); patchLocal("places", {}); onState("ready"); },
  };
  const Cloud = {
    async start() {
      // 비밀 링크 #k=열쇠&n=이름 을 한 번 열면 이 기기가 기억한다. 열쇠는 이 저장소에 적지 않는다.
      const saved = k => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
      const h = readKey(location.hash);
      if (h.k) { try { localStorage.setItem("ourtrip-key", h.k); if (h.n) localStorage.setItem("ourtrip-name", h.n); } catch {} }
      const key = h.k || saved("ourtrip-key"); me = (h.n || saved("ourtrip-name")).replace(/[~*\/\[\].]/g, "");
      if (!key) return onState("link");
      planKey = key;
      onState("loading");
      try { await load("lib/firebase-app-compat.js"); await load("lib/firebase-firestore-compat.js"); } catch { return onState("offline"); }
      firebase.initializeApp(window.FIREBASE);
      const db = firebase.firestore();
      db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
      col = db.collection("trips").doc(key).collection("d");
      let last = null, wait = 0;
      const take = () => { const q = last; wait = 0;
        docs = {}; q.forEach(d => docs[d.id] = unpack(d.id, d.data()));
        if (docs.places && docs.day0) { onState("ready"); onData(docs); }
        else onState("loading");
      };
      // 여러 문서가 잇달아 바뀌면 마지막 한 번만 그린다.
      col.onSnapshot(q => { const first = !last; last = q; if (first) take(); else if (!wait) wait = setTimeout(take, 40); }, e => onState(e.code === "permission-denied" ? "denied" : "offline"));
      syncPlan(key);
    },
    fields(id, patch) { const F = firebase.firestore.FieldValue, o = {}; for (const [k, v] of Object.entries(id === "places" ? pack(patch) : patch)) o[k] = v === DEL ? F.delete() : clone(v); return o; },
    bulk(all) { const b = firebase.firestore().batch(); for (const id in all) b.update(col.doc(id), this.fields(id, all[id])); b.commit().catch(() => onError("새 내용을 받지 못했어요. 다시 열어 주세요")); },
    update(id, patch) {
      col.doc(id).update(this.fields(id, patch)).catch(e => onError(e.code === "permission-denied" ? "이 링크로는 바꿀 수 없어요" : "저장하지 못했어요. 다시 눌러 주세요"));
    },
    create(id, o) { col.doc(id).set(clone(o)).catch(() => {}); },
    async seed(d) { const b = firebase.firestore().batch(), o = seedDocs(d); for (const k in o) b.set(col.doc(k), k === "places" ? pack(o[k]) : o[k]); await b.commit(); },
  };
  const impl = window.FIREBASE ? Cloud : Local;
  return {
    cloud: !!window.FIREBASE, validSeed, get who() { return me; }, shot, file,
    start(h) { onData = h.data; onState = h.state; onError = h.error; onPlan = h.plan; return impl.start(); },
    update: (id, p) => impl.update(id, p), bulk: a => impl.bulk ? impl.bulk(a) : Object.entries(a).forEach(([id, p]) => impl.update(id, p)), create: (id, o) => impl.create(id, o), seed: d => impl.seed(d), readKey, loose: k => !!loose[k],
  };
})();
