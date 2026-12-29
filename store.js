// 저장소. FIREBASE 설정이 있으면 둘이 함께 쓰는 Firestore, 없으면 이 기기의 localStorage.
// 문서: places {p:{id:장소}}, day0..3 {title, s:{key:일정}, base:{처음 일정}}
// 바꿀 때는 필드 하나씩만 고쳐서, 둘이 동시에 눌러도 서로 덮어쓰지 않는다.
const DEL = Symbol("delete");
const Store = (() => {
  const KEY = "ourtrip-v2";
  let docs = {}, onData = () => {}, onState = () => {}, onError = () => {}, col = null, me = "";
  const load = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const readKey = t => { const q = new URLSearchParams(String(t).split("#").pop().trim()), k = q.get("k") || ""; return /^[A-Za-z0-9]{20,64}$/.test(k) ? { k, n: (q.get("n") || "").slice(0, 10) } : {}; };
  const clone = o => JSON.parse(JSON.stringify(o));
  const seedDocs = d => { const o = { places: { p: d.places.p } }; d.days.forEach((x, i) => o["day" + i] = { title: x.title, s: x.s, base: x.base }); return o; };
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
  const Local = {
    async start() {
      try { docs = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { docs = {}; }
      if (!docs.places) { try { await load("local-data.js"); docs = seedDocs(window.SEED); } catch { return onState("seed"); } }
      onState("ready"); onData(docs);
    },
    update: patchLocal,
    async seed(d) { docs = seedDocs(d); patchLocal("places", {}); onState("ready"); },
  };
  const Cloud = {
    async start() {
      // 비밀 링크 #k=열쇠&n=이름 을 한 번 열면 이 기기가 기억한다. 열쇠는 이 저장소에 적지 않는다.
      const saved = k => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
      const h = readKey(location.hash);
      if (h.k) { try { localStorage.setItem("ourtrip-key", h.k); if (h.n) localStorage.setItem("ourtrip-name", h.n); } catch {} }
      const key = h.k || saved("ourtrip-key"); me = h.n || saved("ourtrip-name");
      if (!key) return onState("link");
      onState("loading");
      try { await load("lib/firebase-app-compat.js"); await load("lib/firebase-firestore-compat.js"); } catch { return onState("offline"); }
      firebase.initializeApp(window.FIREBASE);
      const db = firebase.firestore();
      db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
      col = db.collection("trips").doc(key).collection("d");
      col.onSnapshot(q => {
        docs = {}; q.forEach(d => docs[d.id] = d.data());
        if (docs.places && docs.day0) { onState("ready"); onData(docs); }
        else onState(q.metadata.fromCache ? "loading" : "seed");
      }, e => onState(e.code === "permission-denied" ? "denied" : "offline"));
    },
    update(id, patch) {
      const F = firebase.firestore.FieldValue, o = {};
      for (const [k, v] of Object.entries(patch)) o[k] = v === DEL ? F.delete() : clone(v);
      col.doc(id).update(o).catch(e => onError(e.code === "permission-denied" ? "이 링크로는 바꿀 수 없어요" : "저장하지 못했어요. 다시 눌러 주세요"));
    },
    async seed(d) { const b = firebase.firestore().batch(), o = seedDocs(d); for (const k in o) b.set(col.doc(k), o[k]); await b.commit(); },
  };
  const impl = window.FIREBASE ? Cloud : Local;
  return {
    cloud: !!window.FIREBASE, validSeed, get who() { return me; },
    start(h) { onData = h.data; onState = h.state; onError = h.error; return impl.start(); },
    update: (id, p) => impl.update(id, p), seed: d => impl.seed(d), readKey,
  };
})();
