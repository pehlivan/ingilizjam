// İngilizJam öğrenci bölümü (/ogrenci/): giriş, Derslerim, çalışma ekranı, İlerlemem.
import { api, DEMO, normMail, gecerliMail, VeriHatasi } from "./veri.js";
import { esc, dersEkrani, dersPuani, yanlislar, cicekSvg } from "./ders.js";

const KOK = document.getElementById("oj");
const MKEY = "ij-ogrenci-mail";
const WA = "447828796574";
const zaman = v => v && v.toMillis ? v.toMillis() : (v || 0);
let OG = null;          // öğrenci kaydı
let DERSLER = [];       // {id, ...ders, ilerleme}
let aktifOturum = null; // açık dersin kayıt işlevleri

const yerelAl = (m, id) => { try { return JSON.parse(localStorage.getItem(`ij-ilerleme:${m}:${id}`) || "null"); } catch (e) { return null; } };
const yerelYaz = (m, id, x) => { try { localStorage.setItem(`ij-ilerleme:${m}:${id}`, JSON.stringify(x)); } catch (e) {} };
const hitap = o => [o.ad, o.unvan].filter(Boolean).join(" ") || o.hitap || "";
const demoNot = () => DEMO ? `<div class="ojdemo">Deneme modu: hiçbir şey Firebase'e gitmez, veriler yalnızca bu tarayıcıda durur. Deneme maili: <b>deneme@ingilizjam.com</b></div>` : "";

function sayfa(html) { KOK.innerHTML = demoNot() + html; scrollTo({ top: 0, behavior: "instant" }); }
function yukleniyor(t) { sayfa(`<div class="ojwrap ojorta"><p class="ojsoluk">${esc(t || "Yükleniyor…")}</p></div>`); }

// ---------- Giriş ----------
function giris(uyari) {
  document.title = "Derslerine gir – İngilizJam";
  sayfa(`<div class="ojwrap ojdar">
  <div class="ojkart ojgiris">
    <div class="ojbant"><div class="ojmarka">İngilizJam · Flower Method</div><h1>Derslerine gir</h1></div>
    <form class="ojic" id="girisForm" novalidate>
      <p>Mustafa Hoca'nın öğrencilerine özel. Şifre yok: mailini yaz, derslerin açılsın.</p>
      ${uyari ? `<p class="ojuyari" role="alert">${uyari}</p>` : ""}
      <label for="mail">E-posta adresin</label>
      <input id="mail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required placeholder="ornek@mail.com">
      <button class="ojb genis" type="submit">Derslerime gir</button>
      <p class="ojsoluk kucuk">Yalnızca hocanın listesindeki mailler girebilir. Bu cihaz mailini hatırlar. <a href="/ogrenci/aydinlatma/">Aydınlatma metni</a></p>
    </form>
  </div></div>`);
  const f = document.getElementById("girisForm"), inp = document.getElementById("mail");
  inp.focus();
  f.addEventListener("submit", async e => {
    e.preventDefault();
    const m = normMail(inp.value);
    if (!gecerliMail(m)) { inp.setAttribute("aria-invalid", "true"); inp.focus(); return giris_hata("Mail adresini kontrol et: ornek@mail.com gibi olmalı."); }
    const b = f.querySelector("button"); b.disabled = true; b.textContent = "Bakılıyor…";
    try {
      OG = await (await api()).ogrenciGetir(m);
      localStorage.setItem(MKEY, m);
      if (location.hash === "#/") yonlendir(); else location.hash = "#/";
    } catch (err) {
      if (err instanceof VeriHatasi && err.tur === "yok") kayitsiz(m);
      else { b.disabled = false; b.textContent = "Derslerime gir"; giris_hata("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene."); }
    }
  });
  function giris_hata(t) { let p = f.querySelector(".ojuyari"); if (!p) { p = document.createElement("p"); p.className = "ojuyari"; p.setAttribute("role", "alert"); f.querySelector("label").before(p); } p.textContent = t; }
}

function kayitsiz(m) {
  const metin = encodeURIComponent(`Merhaba Mustafa Hoca, İngilizJam öğrenci bölümüne girmek istiyorum. Mailim: ${m}`);
  sayfa(`<div class="ojwrap ojdar"><div class="ojkart ojic ojortala">
    <svg width="110" height="110" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" class="ikon-zemin"/><circle cx="60" cy="60" r="30" fill="none" class="ikon-cizgi" stroke-width="4"/><path d="M60 44 L60 64" class="ikon-cizgi" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="75" r="3.5" class="ikon-dolgu"/></svg>
    <h1 class="ojbaslik">Bu mail kayıtlı değil</h1>
    <p><b>${esc(m)}</b> öğrenci listesinde görünmüyor. Yazımı kontrol et ya da Mustafa Hoca'ya yaz, seni eklesin.</p>
    <a class="ojb genis" href="https://wa.me/${WA}?text=${metin}" target="_blank" rel="noopener">WhatsApp'tan yaz</a>
    <button type="button" class="ojb ghost genis" id="tekrar">Başka mail dene</button>
  </div></div>`);
  document.getElementById("tekrar").onclick = () => giris();
}

// ---------- Üst çubuk ----------
function ust(secili) {
  return `<div class="ojust"><div class="ojwrap ojust-in">
    <div><div class="ojsoluk kucuk">Merhaba</div><div class="ojad">${esc(hitap(OG))}</div></div>
    <nav class="ojsekme" aria-label="Öğrenci menüsü"><a href="#/" ${secili === "d" ? 'aria-current="page"' : ""}>Derslerim</a><a href="#/ilerleme" ${secili === "i" ? 'aria-current="page"' : ""}>İlerlemem</a></nav>
    <button type="button" class="ojb ghost sm" id="cikis">Çıkış</button>
  </div></div>`;
}
function ustBagla() {
  const c = document.getElementById("cikis");
  if (c) c.onclick = async () => { await oturumKapat(); localStorage.removeItem(MKEY); OG = null; DERSLER = []; location.hash = ""; giris(); };
}

async function dersleriYukle() {
  const A = await api();
  const sonuc = await Promise.all((OG.dersler || []).map(async id => {
    try {
      const [d, il] = await Promise.all([A.dersGetir(id), A.ilerlemeGetir(OG.id || normMail(OG.mail), id).catch(() => null)]);
      const yerel = yerelAl(OG.id, id);
      let a = il ? il.a : {}, kirli = false;
      if (yerel && !yerel.synced && yerel.t > (il ? il.son : 0)) { a = yerel.a; kirli = true; }
      return Object.assign(d, { id, olusturma: zaman(d.olusturma), _a: a, _gun: (kirli && yerel.tab) || (il && il.gun) || (yerel && yerel.tab) || "", _kirli: kirli, _yeni: !il && !(yerel && Object.keys(yerel.a || {}).length) });
    } catch (e) { return null; } // gizlenmiş ya da silinmiş ders
  }));
  DERSLER = sonuc.filter(Boolean).sort((x, y) => (y.olusturma || 0) - (x.olusturma || 0));
}

async function ogrenciTazele() {
  const m = localStorage.getItem(MKEY);
  if (!m) return false;
  try { OG = await (await api()).ogrenciGetir(m); return true; }
  catch (e) {
    if (e instanceof VeriHatasi && e.tur === "yok") { localStorage.removeItem(MKEY); giris("Bu mail artık listede görünmüyor. Bir sorun olduğunu düşünüyorsan Mustafa Hoca'ya yaz."); return null; }
    sayfa(`<div class="ojwrap ojorta"><p>Bağlantı kurulamadı.</p><button class="ojb" onclick="location.reload()">Tekrar dene</button></div>`); return null;
  }
}

// ---------- Derslerim ----------
async function derslerim() {
  await oturumKapat();
  document.title = "Derslerim – İngilizJam";
  yukleniyor("Derslerin getiriliyor…");
  await dersleriYukle();
  const kart = d => {
    const p = dersPuani(d, d._a), bitti = p.total && p.done === p.total, yuzde = p.total ? Math.round(100 * p.done / p.total) : 0;
    const gunBitti = (d.gunler || []).filter(g => p.gunler[g.id].total && p.gunler[g.id].done === p.gunler[g.id].total).length;
    return `<a class="ojders ${d._yeni ? "yeni" : ""}" href="#/ders/${encodeURIComponent(d.id)}">
      <span class="ust"><b>${esc(d.baslik)}</b>${d._yeni ? '<span class="rozet">Yeni</span>' : ""}</span>
      <span class="ojsoluk kucuk">${[d.tarih, (d.gunler || []).length + " gün", d.konular].filter(Boolean).map(esc).join(" · ")}</span>
      <span class="cubuk"><i class="${bitti ? "tamam" : ""}" style="width:${yuzde}%"></i></span>
      <span class="durum ${bitti ? "tamam" : ""}">${bitti ? `Tamamlandı · ${p.ok} / ${p.total}` : d._yeni ? "Henüz başlamadın" : `%${yuzde} · ${gunBitti ? gunBitti + ". gün bitti" : "devam ediyor"}`}</span>
    </a>`;
  };
  sayfa(ust("d") + `<div class="ojwrap ojliste">
    <h2 class="ojbaslik">Derslerim</h2>
    ${DERSLER.length ? DERSLER.map(kart).join("") : `<div class="ojkart ojic"><p>Henüz sana atanmış bir ders yok. Mustafa Hoca ders yayınlayınca burada görünecek.</p></div>`}
  </div>`);
  ustBagla();
}

// ---------- Çalışma ekranı ----------
async function oturumKapat() { if (aktifOturum) { const o = aktifOturum; aktifOturum = null; await o.kapat(); } }

async function dersAc(id, soru) {
  await oturumKapat();
  if (!DERSLER.length) { yukleniyor(); await dersleriYukle(); }
  const d = DERSLER.find(x => x.id === id);
  if (!d) { location.hash = "#/"; return; }
  document.title = d.baslik + " – İngilizJam";
  const A = await api(), m = OG.id;
  const S = { a: JSON.parse(JSON.stringify(d._a || {})), tab: d._gun || "" };
  let kirli = !!d._kirli, zamanlayici = null, durumEl = null;
  sayfa(ust("d") + `<div id="calisma"></div>`);
  ustBagla();
  const kapsayici = document.getElementById("calisma");
  const ekran = dersEkrani(kapsayici, d, S, {
    ust: `<a class="ojgeri" href="#/">‹ Derslerim</a>`,
    alt: `<span id="kayitDurum">Cevapların hesabına kaydedilir; telefondan başlayıp bilgisayardan devam edebilirsin.</span>`,
    degisti(S2, olay) {
      d._a = S2.a; d._gun = S2.tab; d._yeni = false; d._kirli = false;
      yerelYaz(m, id, { a: S2.a, tab: S2.tab, t: Date.now(), synced: false });
      kirli = true;
      if (olay.bolumBitti || olay.gunDegisti) kaydet();
      else if (!olay.yazi) { clearTimeout(zamanlayici); zamanlayici = setTimeout(kaydet, 120000); } // en geç 2 dakikada bir
    }
  });
  durumEl = () => document.getElementById("kayitDurum");
  async function kaydet() {
    clearTimeout(zamanlayici);
    if (!kirli) return;
    kirli = false;
    const sade = {};
    Object.entries(S.a).forEach(([k, r]) => { if (r && r.done) { const x = { done: 1, ok: r.ok ? 1 : 0 }; ["val", "pick", "p", "near", "self", "shown"].forEach(f => { if (r[f] != null && r[f] !== 0 && r[f] !== "") x[f] = r[f]; }); sade[k] = x; } });
    try {
      await A.ilerlemeYaz(m, id, { a: sade, puan: dersPuani(d, S.a).gunler, gun: S.tab });
      const y = yerelAl(m, id); if (y && !kirli) { y.synced = true; yerelYaz(m, id, y); }
      const e = durumEl(); if (e) e.textContent = "Kaydedildi ✓ Cevapların hesabında.";
    } catch (err) {
      kirli = true;
      const e = durumEl(); if (e) e.textContent = "Şu an kaydedilemedi; cevapların bu cihazda duruyor, bağlantı gelince tekrar denenecek.";
    }
  }
  const gizlen = () => { if (document.visibilityState === "hidden") kaydet(); };
  document.addEventListener("visibilitychange", gizlen);
  addEventListener("pagehide", kaydet);
  addEventListener("online", kaydet);
  aktifOturum = { kapat: async () => { document.removeEventListener("visibilitychange", gizlen); removeEventListener("pagehide", kaydet); removeEventListener("online", kaydet); await kaydet(); } };
  if (kirli) kaydet();
  if (soru) setTimeout(() => ekran.goster(soru), 50);
}

// ---------- İlerlemem ----------
async function ilerlemem() {
  await oturumKapat();
  document.title = "İlerlemem – İngilizJam";
  yukleniyor();
  await dersleriYukle();
  let total = 0, ok = 0, gun = 0; const hatalar = [];
  DERSLER.forEach(d => {
    const p = dersPuani(d, d._a); total += p.total; ok += p.ok;
    Object.values(p.gunler).forEach(g => { if (g.total && g.done === g.total) gun++; });
    yanlislar(d, d._a).forEach(y => hatalar.push(Object.assign(y, { ders: d })));
  });
  const tur = { t: "Türkçe → İngilizce", e: "İngilizce → Türkçe", m: "Test", o: "Cümle dizme" };
  sayfa(ust("i") + `<div class="ojwrap ojliste">
    <div class="ojkart ojilerleme"><div class="ojbant ortala"><h2>İlerlemem</h2>${cicekSvg(total ? ok / total : 0, 150)}</div>
    <div class="ojic">
      <div class="ojsayilar"><div><b>${gun}</b><span>gün bitti</span></div><div><b>${ok}</b><span>doğru</span></div><div><b>${DERSLER.length}</b><span>ders</span></div></div>
      <h3 class="ojaltbaslik">Tekrar etmen gerekenler</h3>
      ${hatalar.length ? `<ul class="ojhatalar">${hatalar.slice(0, 40).map(h => `<li><a href="#/ders/${encodeURIComponent(h.ders.id)}/${encodeURIComponent(h.k)}"><span>${esc(h.metin)}</span><small>${esc(h.ders.baslik)} · ${esc(h.gun.name)} · ${tur[h.tur]}</small></a></li>`).join("")}</ul>
      <p class="ojsoluk kucuk">Birine dokun: o soruya gidersin, "Tekrar dene" ile yeniden çöz.</p>` : `<p class="ojsoluk">Yanlış yaptığın soru yok. Böyle devam!</p>`}
    </div></div>
  </div>`);
  ustBagla();
}

// ---------- Yönlendirme ----------
async function yonlendir() {
  const h = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  if (!OG) { const t = await ogrenciTazele(); if (t === null) return; if (!t) return giris(); }
  if (h[0] === "ders" && h[1]) return dersAc(h[1], h[2]);
  if (h[0] === "ilerleme") return ilerlemem();
  return derslerim();
}
addEventListener("hashchange", yonlendir);
yonlendir();
