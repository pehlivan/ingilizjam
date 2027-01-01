// İngilizJam öğrenci bölümü: veri katmanı.
// Gerçek mod: Firebase (ingilizjam-ogrenci projesi). Deneme modu: adrese ?demo=1 eklenince
// her şey bu tarayıcıda (localStorage) tutulur, Firebase'e hiç bağlanılmaz.
// Aşağıdaki yapılandırma gizli değildir; Firebase web uygulamaları için herkese açık olması normaldir.
// Güvenliği Firestore kuralları sağlar (araclar/ogrenci/firestore.rules).
// Hangi dersin kime atandığı yalnızca öğrenci kaydında (dersler listesi) tutulur; ders belgesinde öğrenci maili durmaz.

const CONFIG = {
  apiKey: "AIzaSyCkUIx5cUsTPXOE_BU8w1bYyjmiDe_7Q90",
  authDomain: "ingilizjam-ogrenci.firebaseapp.com",
  projectId: "ingilizjam-ogrenci",
  storageBucket: "ingilizjam-ogrenci.firebasestorage.app",
  messagingSenderId: "64628150594",
  appId: "1:64628150594:web:8e5f7e506e83708b16f8db"
};
const SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
const Q = new URLSearchParams(location.search);
export const DEMO = Q.has("demo");
const EMU = Q.has("emu") && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

export const normMail = m => String(m || "").trim().toLowerCase();
export const gecerliMail = m => /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(m);
export function yeniKimlik() {
  const abc = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = new Uint8Array(20);
  crypto.getRandomValues(b);
  return Array.from(b, x => abc[x % abc.length]).join("");
}

// Hata türleri: "yok" = kayıt yok ya da izin yok; "ag" = bağlantı sorunu.
export class VeriHatasi extends Error { constructor(tur, msg) { super(msg || tur); this.tur = tur; } }
const cevir = e => new VeriHatasi(e && (e.code === "permission-denied" || e.code === "not-found") ? "yok" : "ag", e && e.message);

// Firestore iç içe listeyi kabul etmez: kurallar [["başlık","açıklama"]] → [{b,p}] olarak saklanır.
const depoya = x => x && x.gunler ? Object.assign({}, x, { gunler: x.gunler.map(g => Object.assign({}, g, { rules: (g.rules || []).map(r => Array.isArray(r) ? { b: r[0], p: r[1] } : r) })) }) : x;
const depodan = x => x && x.gunler ? Object.assign({}, x, { gunler: x.gunler.map(g => Object.assign({}, g, { rules: (g.rules || []).map(r => Array.isArray(r) ? r : [r.b, r.p]) })) }) : x;

let _api = null;
export function api() { return _api || (_api = DEMO ? demoApi() : fbApi()); }

async function fbApi() {
  const [{ initializeApp }, F] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-firestore.js")]);
  const app = initializeApp(CONFIG);
  const db = F.getFirestore(app);
  if (EMU) F.connectFirestoreEmulator(db, "127.0.0.1", 8080);
  const d = (...p) => F.doc(db, ...p);
  const veri = s => s.exists() ? Object.assign({ id: s.id }, s.data()) : null;
  const zaman = v => v && v.toMillis ? v.toMillis() : (v || 0);
  const calisma = s => { const x = s.data(); return { mail: s.ref.parent.parent.id, ders: s.id, a: x.a || {}, puan: x.puan || {}, gun: x.gun || "", son: zaman(x.son) }; };
  const sar = f => async (...a) => { try { return await f(...a); } catch (e) { throw e instanceof VeriHatasi ? e : cevir(e); } };
  let auth = null, A = null;
  async function authAl() {
    if (auth) return auth;
    A = await import(SDK + "firebase-auth.js");
    auth = A.getAuth(app);
    if (EMU) A.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    return auth;
  }
  return {
    demo: false,
    // öğrenci
    ogrenciGetir: sar(async m => { const s = await F.getDoc(d("ogrenciler", m)); const x = veri(s); if (!x || !x.aktif) throw new VeriHatasi("yok"); return x; }),
    dersGetir: sar(async id => { const x = veri(await F.getDoc(d("dersler", id))); if (!x) throw new VeriHatasi("yok"); return depodan(x); }),
    ilerlemeGetir: sar(async (m, id) => { const s = await F.getDoc(d("ilerleme", m, "calismalar", id)); return s.exists() ? calisma(s) : null; }),
    ilerlemeYaz: sar(async (m, id, x) => { await F.setDoc(d("ilerleme", m, "calismalar", id), { a: x.a, puan: x.puan, gun: x.gun || "", son: F.serverTimestamp() }); }),
    // öğretmen
    ogretmenDinle: async cb => { const au = await authAl(); return A.onAuthStateChanged(au, u => cb(u ? { mail: u.email, ad: u.displayName } : null)); },
    googleGiris: async () => {
      const au = await authAl();
      // Yalnızca yerel testte (localhost + ?emu=1): emülatöre açılır pencere olmadan giriş.
      if (EMU) { const m = Q.get("emuMail") || "hoca@test.com"; return A.signInWithCredential(au, A.GoogleAuthProvider.credential(JSON.stringify({ sub: m, email: m, email_verified: true }))); }
      await A.signInWithPopup(au, new A.GoogleAuthProvider());
    },
    cikis: async () => { const au = await authAl(); await A.signOut(au); },
    ogrenciler: sar(async () => (await F.getDocs(F.collection(db, "ogrenciler"))).docs.map(veri)),
    ogrenciKaydet: sar(async (m, x) => { await F.setDoc(d("ogrenciler", m), x, { merge: true }); }),
    ogrencileriKaydet: sar(async liste => { for (let i = 0; i < liste.length; i += 400) { const b = F.writeBatch(db); liste.slice(i, i + 400).forEach(([m, x]) => b.set(d("ogrenciler", m), x, { merge: true })); await b.commit(); } }),
    ogrenciSil: sar(async m => {
      const c = await F.getDocs(F.collection(db, "ilerleme", m, "calismalar"));
      const b = F.writeBatch(db); c.docs.forEach(s => b.delete(s.ref)); b.delete(d("ogrenciler", m)); await b.commit();
    }),
    dersler: sar(async () => (await F.getDocs(F.collection(db, "dersler"))).docs.map(s => { const x = depodan(veri(s)); x.olusturma = zaman(x.olusturma); return x; })),
    dersKaydet: sar(async (id, x, yeni) => { x = depoya(x); await F.setDoc(d("dersler", id), yeni ? Object.assign({}, x, { olusturma: F.serverTimestamp() }) : x, { merge: true }); }),
    ata: sar(async (id, mailler) => {
      const b = F.writeBatch(db);
      mailler.forEach(m => b.update(d("ogrenciler", m), { dersler: F.arrayUnion(id) }));
      await b.commit();
    }),
    atamaKaldir: sar(async (id, m) => {
      await F.updateDoc(d("ogrenciler", m), { dersler: F.arrayRemove(id) });
    }),
    dersSil: sar(async (id, mailler) => {
      const b = F.writeBatch(db);
      mailler.forEach(m => { b.update(d("ogrenciler", m), { dersler: F.arrayRemove(id) }); b.delete(d("ilerleme", m, "calismalar", id)); });
      b.delete(d("dersler", id));
      await b.commit();
    }),
    calismalar: sar(async () => (await F.getDocs(F.collectionGroup(db, "calismalar"))).docs.map(calisma))
  };
}

// ---------- Deneme modu: her şey bu tarayıcıda ----------
const DKEY = "ij-demo-veri-v1";
async function demoApi() {
  let V = null;
  try { V = JSON.parse(localStorage.getItem(DKEY) || "null"); } catch (e) {}
  if (!V) {
    let ornek = null;
    try { ornek = await (await fetch("/assets/js/ogrenci/ornek-ders.json")).json(); } catch (e) {}
    V = { ogrenciler: {}, dersler: {}, ilerleme: {} };
    if (ornek) {
      V.dersler.ornek123 = Object.assign({}, ornek, { yayinda: true, olusturma: Date.now() });
      V.ogrenciler["deneme@ingilizjam.com"] = { ad: "Deneme", unvan: "Bey", mail: "deneme@ingilizjam.com", aktif: true, dersler: ["ornek123"], not: "Deneme öğrencisi" };
    }
  }
  const kaydet = () => localStorage.setItem(DKEY, JSON.stringify(V));
  kaydet();
  const kopya = x => x == null ? x : JSON.parse(JSON.stringify(x));
  const bekle = x => new Promise(r => setTimeout(() => r(kopya(x)), 120));
  const uniq = a => Array.from(new Set(a));
  let kim = null, dinleyici = null;
  return {
    demo: true,
    ogrenciGetir: async m => { const x = V.ogrenciler[m]; if (!x || !x.aktif) throw new VeriHatasi("yok"); return bekle(Object.assign({ id: m }, x)); },
    dersGetir: async id => { const x = V.dersler[id]; if (!x || !x.yayinda) throw new VeriHatasi("yok"); return bekle(Object.assign({ id }, x)); },
    ilerlemeGetir: async (m, id) => bekle((V.ilerleme[m] || {})[id] || null),
    ilerlemeYaz: async (m, id, x) => { (V.ilerleme[m] = V.ilerleme[m] || {})[id] = { mail: m, ders: id, a: x.a, puan: x.puan, gun: x.gun || "", son: Date.now() }; kaydet(); return bekle(null); },
    ogretmenDinle: async cb => { dinleyici = cb; cb(kim); return () => {}; },
    googleGiris: async () => { kim = { mail: "ogretmen@deneme", ad: "Mustafa Hoca (deneme)" }; dinleyici && dinleyici(kim); },
    cikis: async () => { kim = null; dinleyici && dinleyici(null); },
    ogrenciler: async () => bekle(Object.entries(V.ogrenciler).map(([id, x]) => Object.assign({ id }, x))),
    ogrenciKaydet: async (m, x) => { V.ogrenciler[m] = Object.assign({ dersler: [] }, V.ogrenciler[m], x); kaydet(); },
    ogrencileriKaydet: async liste => { liste.forEach(([m, x]) => V.ogrenciler[m] = Object.assign({ dersler: [] }, V.ogrenciler[m], x)); kaydet(); },
    ogrenciSil: async m => { delete V.ogrenciler[m]; delete V.ilerleme[m]; kaydet(); },
    dersler: async () => bekle(Object.entries(V.dersler).map(([id, x]) => Object.assign({ id }, x))),
    dersKaydet: async (id, x, yeni) => { V.dersler[id] = Object.assign({}, V.dersler[id], x, yeni ? { olusturma: Date.now() } : {}); kaydet(); },
    ata: async (id, mailler) => { mailler.forEach(m => { const o = V.ogrenciler[m]; o.dersler = uniq((o.dersler || []).concat(id)); }); kaydet(); },
    atamaKaldir: async (id, m) => { const o = V.ogrenciler[m]; if (o) o.dersler = (o.dersler || []).filter(y => y !== id); kaydet(); },
    dersSil: async (id, mailler) => { mailler.forEach(m => { const o = V.ogrenciler[m]; if (o) o.dersler = (o.dersler || []).filter(y => y !== id); if (V.ilerleme[m]) delete V.ilerleme[m][id]; }); delete V.dersler[id]; kaydet(); },
    calismalar: async () => bekle(Object.entries(V.ilerleme).flatMap(([m, o]) => Object.entries(o).map(([id, x]) => Object.assign({}, x, { mail: m, ders: id }))))
  };
}
export function demoSifirla() { localStorage.removeItem(DKEY); }
