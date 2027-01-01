// İngilizJam çalışma ekranı motoru. Erhan Bey hafta sonu sayfasındaki kontrol, puanlama ve
// ekran akışının aynısıdır; tek fark durumun (cevapların) dışarıya verilmesidir.
//
// Ders biçimi (JSON):
// { baslik, aciklama, tarih, konular,
//   gunler: [ { id:"d1", name:"Cuma", date:"1 Ocak", topics:"…",
//               rules:[["Başlık","Açıklama (<i>, <b> serbest)"]],
//               tr:[{q,h,a:[doğru cevaplar]}], en:[{q,a:[…]}],
//               mc:[{q,o:[seçenekler],c:doğru sıra,n:"not"}], ord:["Dizilecek cümle"] } ] }

export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Kurallarda yalnızca <i>, <b> etiketlerine izin verilir.
const guvenli = s => esc(s).replace(/&lt;(\/?)(i|b)&gt;/g, "<$1$2>");

// ---------- Cevap kontrolü ----------
function normEn(s) {
  s = s.toLowerCase().replace(/[’‘`´]/g, "'");
  s = s.replace(/\bwon't\b/g, "will not").replace(/\bcan't\b/g, "can not").replace(/\bcannot\b/g, "can not").replace(/n't\b/g, " not").replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ll\b/g, " will").replace(/'ve\b/g, " have").replace(/\bi'd\b/g, "i would");
  s = s.replace(/\ba\.?m\.?\b/g, "am").replace(/\bp\.?m\.?\b/g, "pm");
  s = s.replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  return s.replace(/\b(do|does|did|is|are|was|were|should|must|could|would|have|has|had)nt\b/g, "$1 not").replace(/\bdont\b/g, "do not").replace(/\bcant\b/g, "can not").replace(/\bwont\b/g, "will not").replace(/\bim\b/g, "i am").replace(/\bid like\b/g, "i would like").replace(/\b(i|you|we|they|he|she) ll\b/g, "$1 will");
}
const TRM = { "ı": "i", "ş": "s", "ğ": "g", "ü": "u", "ö": "o", "ç": "c", "â": "a", "î": "i", "û": "u" };
function normTr(s) {
  s = s.toLocaleLowerCase("tr").replace(/[ışğüöçâîû]/g, c => TRM[c]).replace(/['’`]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  return s.replace(/^(o|ben|sen|biz|siz|onlar) /, "");
}
function lev(a, b) { const m = a.length, n = b.length; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
const CRIT = new Set("do does did not is am are was were has have had will would can could should must to for of in on at with his him her he she their them they our us my me your you a an the this that these those because instead".split(" "));
export function judge(input, answers, lang) {
  const f = lang === "en" ? normEn : normTr, u = f(input); if (!u) return "empty";
  for (const a of answers) if (f(a) === u) return "ok";
  const uw = u.split(" ");
  for (const a of answers) {
    const aw = f(a).split(" "); if (aw.length !== uw.length) continue;
    const d = aw.map((w, i) => [w, uw[i]]).filter(([x, y]) => x !== y);
    if (d.length === 1) { const [x, y] = d[0]; if (!CRIT.has(x) && !CRIT.has(y) && !x.startsWith(y) && !y.startsWith(x) && x.length >= 4 && lev(x, y) <= (x.length > 7 ? 2 : 1)) return "near"; }
  }
  return "no";
}

// ---------- Puan ----------
export const BOLUMLER = [["t", "tr"], ["e", "en"], ["m", "mc"], ["o", "ord"]];
export function itemsOf(d, kind) {
  const L = [];
  BOLUMLER.forEach(([k, f]) => { if (!kind || kind === k) (d[f] || []).forEach((x, i) => L.push(d.id + "-" + k + i)); });
  return L;
}
export function dayScore(d, A) { const L = itemsOf(d); let done = 0, ok = 0; for (const k of L) { const r = A[k]; if (r && r.done) { done++; if (r.ok) ok++; } } return { total: L.length, done, ok }; }
export function dersPuani(ders, A) {
  const p = {}; let total = 0, done = 0, ok = 0;
  (ders.gunler || []).forEach(d => { const s = dayScore(d, A); p[d.id] = s; total += s.total; done += s.done; ok += s.ok; });
  return { gunler: p, total, done, ok };
}
// Soru anahtarından soruyu bulur (Sonuçlar ve İlerlemem için).
export function soruBul(ders, k) {
  const m = /^(.+)-([temo])(\d+)$/.exec(k); if (!m) return null;
  const d = (ders.gunler || []).find(x => x.id === m[1]); if (!d) return null;
  const f = { t: "tr", e: "en", m: "mc", o: "ord" }[m[2]], x = (d[f] || [])[+m[3]]; if (x == null) return null;
  const metin = typeof x === "string" ? x : x.q, cevap = m[2] === "m" ? x.o[x.c] : m[2] === "o" ? x : (x.a || [])[0];
  return { gun: d, tur: m[2], metin, cevap };
}
export function yanlislar(ders, A) {
  return Object.keys(A).filter(k => A[k] && A[k].done && !A[k].ok).map(k => Object.assign({ k }, soruBul(ders, k))).filter(x => x.gun);
}

// ---------- Ders dosyası kontrolü (öğretmen paneli) ----------
export function dersDogrula(x) {
  const h = [];
  if (!x || typeof x !== "object") return ["Dosya bir ders nesnesi değil."];
  if (!x.baslik) h.push("baslik eksik.");
  if (!Array.isArray(x.gunler) || !x.gunler.length) return h.concat("gunler listesi eksik ya da boş.");
  const ids = new Set();
  x.gunler.forEach((d, n) => {
    const g = `${n + 1}. gün`;
    if (!d.id || !/^[a-z0-9_]+$/i.test(d.id)) h.push(`${g}: id eksik ya da geçersiz (ör. d1).`);
    if (ids.has(d.id)) h.push(`${g}: id tekrar ediyor (${d.id}).`); ids.add(d.id);
    if (!d.name) h.push(`${g}: name (gün adı) eksik.`);
    (d.rules || []).forEach((r, i) => { if (!Array.isArray(r) || r.length !== 2) h.push(`${g}: ${i + 1}. kural [başlık, açıklama] biçiminde değil.`); });
    (d.tr || []).concat(d.en || []).forEach((q, i) => { if (!q || !q.q || !Array.isArray(q.a) || !q.a.length) h.push(`${g}: çeviri sorusu ${i + 1} eksik (q ve a gerekli).`); });
    (d.mc || []).forEach((q, i) => { if (!q || !q.q || !Array.isArray(q.o) || q.o.length < 2 || !(q.c >= 0 && q.c < q.o.length)) h.push(`${g}: test sorusu ${i + 1} hatalı (q, o, c).`); });
    (d.ord || []).forEach((s, i) => { if (typeof s !== "string" || s.split(" ").length < 2) h.push(`${g}: cümle dizme ${i + 1} hatalı.`); });
    if (!itemsOf(d).length) h.push(`${g}: hiç soru yok.`);
  });
  return h;
}

// ---------- Ekran ----------
function seeded(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; }; }
function shuffled(words, id) {
  const r = seeded(id), a = words.map((w, i) => [w, i]);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  if (a.every(([w, i], k) => i === k)) a.push(a.shift());
  return a.map(x => x[1]);
}
const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
function speak(t) { try { const u = new SpeechSynthesisUtterance(t); u.lang = "en-GB"; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
const spk = t => canSpeak ? `<button type="button" class="ojb ghost sm" data-say="${esc(t)}">Dinle</button>` : "";

export function cicekSvg(oran, boyut) {
  const N = 12, on = Math.round(N * oran); let h = "";
  for (let i = 0; i < N; i++) h += `<ellipse class="pt${i < on ? " on" : ""}" cx="100" cy="52" rx="20" ry="42" transform="rotate(${i * 30} 100 100)"/>`;
  h += `<circle cx="100" cy="100" r="30" class="gobek"/><text x="100" y="108" text-anchor="middle" font-size="22">%${Math.round(100 * oran)}</text>`;
  return `<svg class="cicek" viewBox="0 0 200 200" ${boyut ? `width="${boyut}" height="${boyut}"` : ""} role="img" aria-label="İlerleme çiçeği, yüzde ${Math.round(100 * oran)}">${h}</svg>`;
}

// el: kapsayıcı; ders: ders nesnesi; S: {a:{}, tab:"d1"}
// opt.degisti(S, olay): her değişiklikte; olay.bolumBitti = "d1-t" gibi, bir bölüm yeni tamamlandıysa.
export function dersEkrani(el, ders, S, opt = {}) {
  const DAYS = ders.gunler;
  S.a = S.a || {};
  if (!DAYS.some(d => d.id === S.tab)) S.tab = DAYS[0].id;
  let arm = null;
  const $ = id => el.querySelector("#" + CSS.escape(id));
  const bolumDurum = d => BOLUMLER.map(([k]) => { const L = itemsOf(d, k); return L.length > 0 && L.every(x => S.a[x] && S.a[x].done); });

  function fbTrans(k, ans, lang, r) {
    if (!r || !r.done) return "";
    const model = esc(ans[0]), say = lang === "en" ? spk(ans[0]) : "";
    if (r.ok) return `<div class="fb ok"><strong>${r.self ? "Tamam, doğru sayıldı" : r.near ? "Çok yakın, küçük bir yazım farkı var" : "Doğru!"}</strong>${r.near || r.self ? `<div class="model">${model}</div>` : ""}${say ? `<div class="acts">${say}</div>` : ""}</div>`;
    return `<div class="fb no"><strong>${r.shown ? "Doğru cevap" : "Tam olmadı. Doğrusu:"}</strong><div class="model">${model}</div>${ans.length > 1 ? `<div class="note">Başka doğru yol: ${esc(ans[1])}</div>` : ""}<div class="acts">${say}${r.shown ? "" : `<button type="button" class="ojb ghost sm" data-self="${k}">Benimki de doğruydu</button>`}<button type="button" class="ojb ghost sm" data-redo="${k}">Tekrar dene</button></div></div>`;
  }
  function transCard(d, x, i, kind) {
    const k = `${d.id}-${kind}${i}`, r = S.a[k] || {}, lang = kind === "t" ? "en" : "tr", done = !!r.done;
    return `<div class="q" id="q-${k}"><div><span class="n">${i + 1}</span><span class="txt">${esc(x.q)}</span></div>${x.h ? `<div class="hint">İpucu: ${esc(x.h)}</div>` : ""}
 <form class="row" data-form="${k}"><input id="in-${k}" value="${esc(r.val || "")}" ${done ? "disabled" : ""} autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="${lang === "en" ? "İngilizcesini yaz" : "Türkçesini yaz"}" aria-label="Cevap ${i + 1}">
 ${done ? "" : `<button class="ojb" type="submit">Kontrol et</button><button class="ojb ghost" type="button" data-show="${k}">Göster</button>`}</form>
 <div id="fb-${k}">${fbTrans(k, x.a, lang, r)}</div></div>`;
  }
  function mcCard(d, x, i) {
    const k = `${d.id}-m${i}`, r = S.a[k], done = r && r.done;
    return `<div class="q" id="q-${k}"><div><span class="n">${i + 1}</span><span class="txt">${esc(x.q)}</span></div><div class="opts">${x.o.map((o, j) => { let c = ""; if (done) { if (j === x.c) c = "right"; else if (j === r.pick) c = "wrong"; } return `<button type="button" data-mc="${k}" data-j="${j}" class="${c}" ${done ? "disabled" : ""}>${esc(o)}</button>`; }).join("")}</div>${done ? `<div class="note">${r.ok ? "Doğru. " : "Doğrusu: <b>" + esc(x.o[x.c]) + "</b>. "}${esc(x.n || "")}</div>` : ""}</div>`;
  }
  function ordCard(d, s, i) {
    const k = `${d.id}-o${i}`, r = S.a[k] || {}, w = s.split(" "), order = shuffled(w, k), picked = r.p || [], done = !!r.done;
    const inLine = picked.map(j => `<button type="button" class="chip" data-ordx="${k}" data-j="${j}" ${done ? "disabled" : ""}>${esc(w[j])}</button>`).join("");
    const bank = order.filter(j => !picked.includes(j)).map(j => `<button type="button" class="chip" data-ord="${k}" data-j="${j}" ${done ? "disabled" : ""}>${esc(w[j])}</button>`).join("");
    const q = s.endsWith("?") || /^(Do|Does|Will|Are|Is|Would|Can|How|What|Should)\b/.test(s), son = /[.?!]$/.test(s) ? "" : q ? "?" : ".";
    let fb = ""; if (done) fb = r.ok ? `<div class="fb ok"><strong>Doğru!</strong><div class="model">${esc(s)}${son}</div><div class="acts">${spk(s)}</div></div>` : `<div class="fb no"><strong>Doğrusu:</strong><div class="model">${esc(s)}${son}</div><div class="acts">${spk(s)}<button type="button" class="ojb ghost sm" data-redo="${k}">Tekrar dene</button></div></div>`;
    return `<div class="q" id="q-${k}"><div><span class="n">${i + 1}</span><span class="txt">Kelimeleri doğru sıraya koy</span></div><div class="line">${inLine}</div><div class="bank">${bank}</div>
 ${done ? "" : `<div class="row"><button type="button" class="ojb" data-ordc="${k}" ${picked.length === w.length ? "" : "disabled"}>Kontrol et</button><button type="button" class="ojb ghost" data-ordr="${k}">Temizle</button></div>`}${fb}</div>`;
  }

  function render() {
    const d = DAYS.find(x => x.id === S.tab) || DAYS[0], s = dayScore(d, S.a), tum = dersPuani(ders, S.a);
    const pct = s.total ? Math.round(100 * s.ok / s.total) : 0;
    const msg = s.done < s.total ? `${s.total - s.done} soru kaldı. Bitince puanın burada kesinleşir.` : pct >= 85 ? "Harika iş çıkardınız! Bu kalıplar oturmuş." : pct >= 65 ? "Çok iyi! Kırmızı çıkanlara bir kez daha göz atın." : "Güzel başlangıç. Yanlış çıkanları tekrar deneyin, derste de üzerinden geçeriz.";
    const sec = (id, no, ad, alt, ic) => `<section class="blk" id="${d.id}-${id}"><h3>${no}. ${ad} <span>${alt}</span></h3>${ic}</section>`;
    const planlar = [];
    if ((d.rules || []).length) planlar.push([`${d.id}-kural`, "Hatırla"]);
    if ((d.tr || []).length) planlar.push([`${d.id}-tr`, "Türkçe → İngilizce"]);
    if ((d.en || []).length) planlar.push([`${d.id}-en`, "İngilizce → Türkçe"]);
    if ((d.mc || []).length) planlar.push([`${d.id}-test`, "Test"]);
    if ((d.ord || []).length) planlar.push([`${d.id}-dizme`, "Cümle dizme"]);
    let no = 0, govde = "";
    if ((d.rules || []).length) govde += sec("kural", ++no, "Hatırla", "kısa kurallar", `<div class="rules">${d.rules.map(r => `<div class="rule"><b>${esc(r[0])}</b><p>${guvenli(r[1])}</p></div>`).join("")}</div>`);
    if ((d.tr || []).length) govde += sec("tr", ++no, "Türkçe → İngilizce", `${d.tr.length} cümle`, `<p class="intro">Cümleyi İngilizce yaz ve Kontrol et'e bas. Büyük-küçük harf ve noktalama önemli değil; don't / do not ikisi de olur.</p>${d.tr.map((x, i) => transCard(d, x, i, "t")).join("")}`);
    if ((d.en || []).length) govde += sec("en", ++no, "İngilizce → Türkçe", `${d.en.length} cümle`, `<p class="intro">Türkçede aynı şeyi söylemenin birçok yolu var. Sizin cevabınız farklı ama doğruysa "Benimki de doğruydu"ya basın.</p>${d.en.map((x, i) => transCard(d, x, i, "e")).join("")}`);
    if ((d.mc || []).length) govde += sec("test", ++no, "Test", `${d.mc.length} soru · ilk seçim sayılır`, d.mc.map((x, i) => mcCard(d, x, i)).join(""));
    if ((d.ord || []).length) govde += sec("dizme", ++no, "Cümle dizme", `${d.ord.length} cümle`, d.ord.map((x, i) => ordCard(d, x, i)).join(""));
    const idx = DAYS.indexOf(d);
    el.innerHTML = `
<div class="ojhero"><div class="ojwrap ojhero-in">
  <div>${opt.ust || ""}<h1>${esc(ders.baslik)}</h1>${ders.aciklama ? `<p>${esc(ders.aciklama)}</p>` : ""}
  <div class="meta">${DAYS.map(x => `<span class="pill">${esc(x.name)}${x.date ? " " + esc(x.date) : ""}</span>`).join("")}</div></div>
  ${cicekSvg(tum.total ? tum.ok / tum.total : 0)}
</div></div>
<div class="ojtabs"><div class="ojwrap" role="tablist" aria-label="Günler">${DAYS.map((x, n) => { const sc = dayScore(x, S.a); return `<button type="button" role="tab" aria-selected="${x.id === d.id}" data-tab="${x.id}">${n + 1}. gün · ${esc(x.name)}<small>${sc.done ? sc.ok + " / " + sc.total : esc(x.date || "")}</small></button>`; }).join("")}</div></div>
<div class="ojwrap ojgun">
 <div class="dayhead"><h2>${esc(d.name)}${d.date ? ", " + esc(d.date) : ""}</h2>${d.topics ? `<p>Konular: ${esc(d.topics)}</p>` : ""}
 <div class="plan">${planlar.map(([h, t]) => `<a href="#" data-git="${h}">${t}</a>`).join("")}</div></div>
 ${govde}
 <div class="score"><div class="big">${s.ok}<small> / ${s.total}</small></div><div><h3>${esc(d.name)} puanı</h3><p>${msg}</p><div class="bar"><i style="width:${s.total ? 100 * s.done / s.total : 0}%"></i></div>
 <div class="acts">${idx < DAYS.length - 1 ? `<button type="button" class="ojb" data-tab="${DAYS[idx + 1].id}" data-top="1">Sonraki güne geç</button>` : ""}<button type="button" class="ojb ghost" data-reset="1">${arm === d.id ? "Emin misiniz? Tekrar basın" : "Bu günü sıfırla"}</button></div></div></div>
 ${opt.alt ? `<p class="ojalt">${opt.alt}</p>` : ""}
</div>`;
  }

  // Sitenin üst çubuğu yapışkan: gün sekmeleri onun altında dursun, kaydırmalar ikisini de hesaba katsın.
  const siteUst = () => { const h = document.querySelector("body > header"); return h ? h.offsetHeight : 0; };
  const pay = () => (el.closest("dialog") ? 0 : siteUst()) + ((el.querySelector(".ojtabs") || {}).offsetHeight || 0) + 12;
  const git = t => scrollTo({ top: t.getBoundingClientRect().top + scrollY - pay(), behavior: "instant" });
  document.documentElement.style.setProperty("--oj-ust", siteUst() + "px");
  function degisti(olay) { opt.degisti && opt.degisti(S, olay || {}); }
  // Bölüm tamamlanma durumunu değişiklikten önceki hâliyle karşılaştırmak için saklarız.
  const onceki = {};
  DAYS.forEach(d => onceki[d.id] = bolumDurum(d));
  function commit(k) {
    const d = DAYS.find(x => x.id === S.tab), once = onceki[d.id];
    keepScroll(render);
    const sonra = bolumDurum(d); onceki[d.id] = sonra;
    const yeni = BOLUMLER.map(([b], i) => !once[i] && sonra[i] ? d.id + "-" + b : null).filter(Boolean);
    degisti({ k, bolumBitti: yeni[0] || null, gunBitti: sonra.every((x, i) => x || !itemsOf(d, BOLUMLER[i][0]).length) && yeni.length > 0 });
  }
  function keepScroll(fn) { const y = scrollY; fn(); scrollTo({ top: y, behavior: "instant" }); }
  function findTrans(k) { const m = /^(.+)-([te])(\d+)$/.exec(k), d = DAYS.find(x => x.id === m[1]); return { x: (m[2] === "t" ? d.tr : d.en)[+m[3]], lang: m[2] === "t" ? "en" : "tr" }; }
  function check(k, show) {
    const { x, lang } = findTrans(k), inp = $("in-" + k), val = inp ? inp.value : "";
    if (show) S.a[k] = { val, done: 1, ok: 0, shown: 1 };
    else { const j = judge(val, x.a, lang); if (j === "empty") { inp.focus(); return; } S.a[k] = { val, done: 1, ok: j !== "no" ? 1 : 0, near: j === "near" ? 1 : 0 }; }
    commit(k);
  }
  const itemOf = (k, f) => { const m = /^(.+)-[a-z](\d+)$/.exec(k); return DAYS.find(x => x.id === m[1])[f][+m[2]]; };

  el.addEventListener("submit", e => { const f = e.target.closest("[data-form]"); if (!f) return; e.preventDefault(); check(f.dataset.form, false); });
  el.addEventListener("click", e => {
    const a = e.target.closest("[data-git]");
    if (a) { e.preventDefault(); const t = $(a.dataset.git); if (t) git(t); return; }
    const b = e.target.closest("button"); if (!b) return; const ds = b.dataset;
    if (ds.tab) { S.tab = ds.tab; arm = null; render(); degisti({ gunDegisti: 1 }); if (ds.top) git(el.querySelector(".ojgun")); return; }
    if (ds.show) { check(ds.show, true); return; }
    if (ds.say) { speak(ds.say); return; }
    if (ds.self) { S.a[ds.self].ok = 1; S.a[ds.self].self = 1; commit(ds.self); return; }
    if (ds.redo) { const k = ds.redo, v = S.a[k] && S.a[k].val; S.a[k] = { val: v || "", retry: 1 }; commit(k); const inp = $("in-" + k); if (inp) { inp.focus(); inp.select(); } return; }
    if (ds.mc) { const k = ds.mc; if (S.a[k] && S.a[k].done) return; const x = itemOf(k, "mc"), j = +ds.j; S.a[k] = { done: 1, pick: j, ok: j === x.c ? 1 : 0 }; commit(k); return; }
    if (ds.ord) { const k = ds.ord, r = S.a[k] || (S.a[k] = { p: [] }); r.p = (r.p || []).concat(+ds.j); keepScroll(render); return; }
    if (ds.ordx) { const r = S.a[ds.ordx]; r.p = r.p.filter(j => j !== +ds.j); keepScroll(render); return; }
    if (ds.ordr) { S.a[ds.ordr] = { p: [] }; keepScroll(render); return; }
    if (ds.ordc) { const k = ds.ordc, s = itemOf(k, "ord"), w = s.split(" "), r = S.a[k]; r.done = 1; r.ok = r.p.map(j => w[j]).join(" ") === s ? 1 : 0; commit(k); return; }
    if (ds.reset) {
      if (arm === S.tab) { const d = DAYS.find(x => x.id === S.tab); itemsOf(d).forEach(k => delete S.a[k]); onceki[d.id] = bolumDurum(d); arm = null; render(); degisti({ sifirlandi: 1, bolumBitti: "sifir" }); scrollTo({ top: 0, behavior: "instant" }); }
      else { arm = S.tab; keepScroll(render); }
    }
  });
  el.addEventListener("input", e => { const m = e.target.id && e.target.id.match(/^in-(.+)$/); if (!m) return; S.a[m[1]] = Object.assign(S.a[m[1]] || {}, { val: e.target.value }); degisti({ yazi: 1 }); });

  render();
  return {
    render,
    goster(k) { // belirli bir soruya git (İlerlemem'den "tekrar et")
      const m = /^(.+)-[temo]\d+$/.exec(k || ""); if (!m) return;
      if (S.tab !== m[1]) { S.tab = m[1]; render(); }
      const q = $("q-" + k); if (q) { git(q); q.classList.add("vurgu"); }
    }
  };
}
