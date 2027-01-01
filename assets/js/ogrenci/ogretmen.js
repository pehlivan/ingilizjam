// İngilizJam öğretmen paneli (/ogretmen/): öğrenciler, dersler, sonuçlar.
// Yetki Firestore kurallarındadır: yalnızca öğretmenin Google hesabı okuyup yazabilir.
import { api, DEMO, normMail, gecerliMail, yeniKimlik, demoSifirla } from "./veri.js";
import { esc, dersEkrani, dersDogrula, dersPuani, yanlislar, soruBul } from "./ders.js";

const KOK = document.getElementById("oj");
let A = null, KIM = null, SEKME = "ogrenciler";
let OGR = [], DRS = [], CAL = [];
const zaman = v => v && v.toMillis ? v.toMillis() : (v || 0);
const hitap = o => [o.ad, o.unvan].filter(Boolean).join(" ");
const tarihYaz = ms => {
  if (!ms) return "–";
  const d = new Date(ms), now = new Date(), gun = Math.floor((new Date(now.toDateString()) - new Date(d.toDateString())) / 864e5);
  const saat = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  return gun === 0 ? "Bugün " + saat : gun === 1 ? "Dün " + saat : gun < 7 ? gun + " gün önce" : d.toLocaleDateString("tr-TR");
};
function bildir(t, hata) {
  let b = document.getElementById("ojbildirim");
  if (!b) { b = document.createElement("div"); b.id = "ojbildirim"; b.setAttribute("role", "status"); document.body.appendChild(b); }
  b.className = hata ? "hata" : ""; b.textContent = t; b.hidden = false;
  clearTimeout(bildir.z); bildir.z = setTimeout(() => b.hidden = true, hata ? 7000 : 3500);
}
const demoNot = () => DEMO ? `<div class="ojdemo">Deneme modu: hiçbir şey Firebase'e gitmez, veriler yalnızca bu tarayıcıda durur. <button type="button" class="ojb ghost sm" id="demoSifir">Deneme verisini sıfırla</button></div>` : "";

async function basla() {
  A = await api();
  await A.ogretmenDinle(async u => { KIM = u; if (!u) return girisEkrani(); await yukle(); });
}

function girisEkrani(uyari) {
  KOK.innerHTML = demoNot() + `<div class="ojwrap ojdar"><div class="ojkart">
    <div class="ojbant"><div class="ojmarka">İngilizJam</div><h1>Öğretmen paneli</h1></div>
    <div class="ojic">
      <p>Panel yalnızca Mustafa Hoca'nın Google hesabıyla açılır.</p>
      ${uyari ? `<p class="ojuyari" role="alert">${uyari}</p>` : ""}
      <button type="button" class="ojb genis" id="gGiris">Google ile giriş yap</button>
    </div></div></div>`;
  document.getElementById("gGiris").onclick = async () => {
    try { await A.googleGiris(); }
    catch (e) { girisEkrani(e && e.code === "auth/unauthorized-domain" ? "Bu adres Firebase'de yetkili alan adı değil (Authentication › Settings › Authorized domains)." : "Giriş yapılamadı: " + esc(e && (e.code || e.message))); }
  };
  demoBagla();
}
function demoBagla() { const b = document.getElementById("demoSifir"); if (b) b.onclick = () => { demoSifirla(); location.reload(); }; }

async function yukle() {
  KOK.innerHTML = `<div class="ojwrap ojorta"><p class="ojsoluk">Yükleniyor…</p></div>`;
  try { [OGR, DRS, CAL] = await Promise.all([A.ogrenciler(), A.dersler(), A.calismalar()]); }
  catch (e) {
    if (e.tur === "yok") { const kim = KIM ? KIM.mail : "Bu hesap"; await A.cikis(); return girisEkrani(`${esc(kim)} panele yetkili değil. Doğru Google hesabıyla girin; kurallar henüz yapıştırılmadıysa önce Firestore kurallarını yükleyin.`); }
    KOK.innerHTML = `<div class="ojwrap ojorta"><p>Bağlantı kurulamadı.</p><button class="ojb" onclick="location.reload()">Tekrar dene</button></div>`; return;
  }
  OGR.sort((a, b) => (a.aktif === b.aktif ? 0 : a.aktif ? -1 : 1) || hitap(a).localeCompare(hitap(b), "tr"));
  DRS.forEach(d => d.olusturma = zaman(d.olusturma));
  DRS.sort((a, b) => b.olusturma - a.olusturma);
  ciz();
}

function ciz() {
  const sek = [["ogrenciler", "Öğrenciler"], ["dersler", "Dersler"], ["sonuclar", "Sonuçlar"]];
  KOK.innerHTML = demoNot() + `<div class="ojpanel">
    <aside class="ojyan"><div class="ojmarka">İngilizJam</div><div class="ojyan-b">Öğretmen paneli</div>
      <div class="ojyan-m" role="tablist">${sek.map(([k, t]) => `<button type="button" role="tab" aria-selected="${SEKME === k}" data-sekme="${k}">${t}</button>`).join("")}</div>
      <div class="ojyan-alt"><span>${esc(KIM.mail)}</span><button type="button" class="ojb ghost sm acik" id="pCikis">Çıkış</button></div>
    </aside>
    <main class="ojicerik" id="icerik"></main></div>`;
  KOK.querySelectorAll("[data-sekme]").forEach(b => b.onclick = () => { SEKME = b.dataset.sekme; yukle(); }); // her sekmede güncel veri
  document.getElementById("pCikis").onclick = () => A.cikis();
  demoBagla();
  ({ ogrenciler: ogrencilerEkrani, dersler: derslerEkrani, sonuclar: sonuclarEkrani })[SEKME](document.getElementById("icerik"));
}

const sonCalisma = m => Math.max(0, ...CAL.filter(c => c.mail === m).map(c => c.son));

// ---------- Öğrenciler ----------
function ogrencilerEkrani(el) {
  el.innerHTML = `<div class="ojbaslik-sat"><h1>Öğrenciler</h1><div class="ojdugmeler">
      <button type="button" class="ojb ghost" id="topluAc">Excel'den toplu ekle</button><button type="button" class="ojb" id="tekAc">+ Öğrenci ekle</button></div></div>
    <form class="ojkart ojic ojform" id="tekForm" hidden>
      <h2>Yeni öğrenci</h2>
      <div class="ojizgara">
        <label>Ad<input name="ad" required autocomplete="off" placeholder="Erhan"></label>
        <label>Hitap<select name="unvan"><option>Bey</option><option>Hanım</option></select></label>
        <label class="genis">E-posta<input name="mail" type="email" required autocomplete="off" placeholder="ornek@mail.com"></label>
        <label class="genis">Not (isteğe bağlı, yalnızca siz görürsünüz)<input name="not" autocomplete="off"></label>
      </div>
      <p class="ojsoluk kucuk">Öğrenci ekranda "Merhaba Erhan Bey" diye karşılanır. Yalnızca ilk ad yeterli.</p>
      <div class="ojdugmeler"><button class="ojb" type="submit">Kaydet</button><button class="ojb ghost" type="button" id="tekKapat">Vazgeç</button></div>
    </form>
    <div class="ojkart ojic ojform" id="topluKutu" hidden>
      <h2>Excel'den toplu ekle</h2>
      <p>Excel'de <b>Ad</b>, <b>Bey/Hanım</b> ve <b>E-posta</b> sütunlarını seçip kopyalayın, aşağıya yapıştırın. CSV dosyası da seçebilirsiniz. Sütun sırası önemli değil; maili ve Bey/Hanım'ı kendisi bulur.</p>
      <textarea id="topluMetin" rows="6" placeholder="Erhan&#9;Bey&#9;erhan@mail.com&#10;Ayşe&#9;Hanım&#9;ayse@mail.com"></textarea>
      <div class="ojdugmeler"><label class="ojb ghost dosya">CSV dosyası seç<input type="file" id="topluDosya" accept=".csv,.txt,text/csv,text/plain"></label><button type="button" class="ojb ghost" id="topluOnizle">Önizle</button></div>
      <div id="topluSonuc"></div>
    </div>
    <div class="ojkart ojtablo-kutu"><table class="ojtablo">
      <thead><tr><th>Ad</th><th>E-posta</th><th>Ders</th><th>Son çalışma</th><th>Durum</th><th><span class="gizli">İşlemler</span></th></tr></thead>
      <tbody>${OGR.map(o => `<tr class="${o.aktif ? "" : "pasif"}">
        <td><b>${esc(hitap(o))}</b>${o.not ? `<div class="ojsoluk kucuk">${esc(o.not)}</div>` : ""}</td>
        <td>${esc(o.id)}</td><td>${(o.dersler || []).length}</td><td>${tarihYaz(sonCalisma(o.id))}</td>
        <td><span class="etiket ${o.aktif ? "yesil" : "gri"}">${o.aktif ? "Aktif" : "Pasif"}</span></td>
        <td class="islem"><button type="button" class="ojb ghost sm" data-aktif="${esc(o.id)}">${o.aktif ? "Pasif yap" : "Aktif yap"}</button><button type="button" class="ojb ghost sm tehlike" data-sil="${esc(o.id)}">Sil</button></td>
      </tr>`).join("") || `<tr><td colspan="6" class="ojsoluk">Henüz öğrenci yok. "+ Öğrenci ekle" ile başlayın.</td></tr>`}</tbody>
    </table>
    <p class="ojsoluk kucuk ojic">Pasif öğrenci giriş yapamaz, verisi durur. Sil, öğrenciyi ve tüm cevaplarını kalıcı olarak kaldırır.</p></div>`;
  const tf = el.querySelector("#tekForm"), tk = el.querySelector("#topluKutu");
  el.querySelector("#tekAc").onclick = () => { tf.hidden = false; tk.hidden = true; tf.ad.focus(); };
  el.querySelector("#tekKapat").onclick = () => tf.hidden = true;
  el.querySelector("#topluAc").onclick = () => { tk.hidden = false; tf.hidden = true; };
  tf.onsubmit = async e => {
    e.preventDefault();
    const m = normMail(tf.mail.value), ad = tf.ad.value.trim();
    if (!ad) return bildir("Ad yazın.", 1);
    if (!gecerliMail(m)) return bildir("E-posta adresi geçersiz.", 1);
    const var_ = OGR.find(o => o.id === m);
    try {
      await A.ogrenciKaydet(m, Object.assign({ ad, unvan: tf.unvan.value, mail: m, not: tf.not.value.trim() }, var_ ? {} : { aktif: true, dersler: [] }));
      bildir(var_ ? "Öğrenci güncellendi." : `${ad} ${tf.unvan.value} eklendi.`); await yukle();
    } catch (err) { bildir("Kaydedilemedi: " + err.message, 1); }
  };
  el.querySelector("#topluDosya").onchange = async e => { const f = e.target.files[0]; if (f) { el.querySelector("#topluMetin").value = await f.text(); el.querySelector("#topluOnizle").click(); } };
  el.querySelector("#topluOnizle").onclick = () => {
    const satirlar = topluCoz(el.querySelector("#topluMetin").value), kutu = el.querySelector("#topluSonuc");
    const iyi = satirlar.filter(s => !s.hata), kotu = satirlar.filter(s => s.hata);
    kutu.innerHTML = `<p><b>${iyi.length}</b> öğrenci eklenmeye hazır${kotu.length ? `, <b>${kotu.length}</b> satır atlanacak` : ""}.</p>
      ${iyi.length ? `<ul class="ojkucuk-liste">${iyi.slice(0, 50).map(s => `<li>${esc(s.ad)} ${esc(s.unvan)} · ${esc(s.mail)}${OGR.some(o => o.id === s.mail) ? " <i>(zaten var, güncellenir)</i>" : ""}</li>`).join("")}${iyi.length > 50 ? `<li>… ve ${iyi.length - 50} kişi daha</li>` : ""}</ul>` : ""}
      ${kotu.length ? `<ul class="ojkucuk-liste hata">${kotu.map(s => `<li>${esc(s.satir)}: ${esc(s.hata)}</li>`).join("")}</ul>` : ""}
      ${iyi.length ? `<button type="button" class="ojb" id="topluEkle">${iyi.length} öğrenciyi ekle</button>` : ""}`;
    const b = kutu.querySelector("#topluEkle");
    if (b) b.onclick = async () => {
      b.disabled = true;
      try {
        await A.ogrencileriKaydet(iyi.map(s => { const v = OGR.find(o => o.id === s.mail); return [s.mail, Object.assign({ ad: s.ad, unvan: s.unvan, mail: s.mail }, v ? {} : { aktif: true, dersler: [], not: "" })]; }));
        bildir(iyi.length + " öğrenci eklendi."); await yukle();
      } catch (err) { b.disabled = false; bildir("Eklenemedi: " + err.message, 1); }
    };
  };
  el.querySelectorAll("[data-aktif]").forEach(b => b.onclick = async () => {
    const o = OGR.find(x => x.id === b.dataset.aktif);
    try { await A.ogrenciKaydet(o.id, { aktif: !o.aktif }); bildir(`${hitap(o)} ${o.aktif ? "pasif yapıldı" : "aktif yapıldı"}.`); await yukle(); } catch (err) { bildir("Değiştirilemedi: " + err.message, 1); }
  });
  el.querySelectorAll("[data-sil]").forEach(b => b.onclick = async () => {
    const o = OGR.find(x => x.id === b.dataset.sil);
    if (!confirm(`${hitap(o)} (${o.id}) ve tüm cevapları kalıcı olarak silinsin mi?`)) return;
    try { await A.ogrenciSil(o.id); bildir(hitap(o) + " silindi."); await yukle(); } catch (err) { bildir("Silinemedi: " + err.message, 1); }
  });
}

function topluCoz(metin) {
  return metin.split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(satir => {
    const h = satir.split(/\t|;|,/).map(x => x.trim().replace(/^"|"$/g, "")).filter(Boolean);
    const mail = normMail(h.find(x => x.includes("@")) || "");
    const unvanH = h.find(x => /^(bey|hanım|hanim|bay|bayan)$/i.test(x));
    let ad = h.filter(x => x !== unvanH && !x.includes("@")).join(" ");
    let unvan = unvanH ? (/^(bey|bay)$/i.test(unvanH) ? "Bey" : "Hanım") : "";
    const son = ad.match(/^(.*)\s+(Bey|Hanım)$/i); if (!unvan && son) { ad = son[1]; unvan = /bey/i.test(son[2]) ? "Bey" : "Hanım"; }
    if (/^(ad|isim|adı|name)$/i.test(ad) && !gecerliMail(mail)) return { satir, hata: "başlık satırı" };
    if (!gecerliMail(mail)) return { satir, hata: "geçerli e-posta yok" };
    if (!ad) return { satir, hata: "ad yok" };
    if (!unvan) return { satir, hata: "Bey / Hanım yazılmamış" };
    return { satir, ad, unvan, mail };
  });
}

// ---------- Dersler ----------
let YENI = null; // yüklenen ders dosyası
function derslerEkrani(el) {
  const kimde = id => OGR.filter(o => (o.dersler || []).includes(id));
  el.innerHTML = `<div class="ojbaslik-sat"><h1>Dersler</h1></div>
    <div class="ojkart ojic ojvurgulu">
      <h2>Yeni ders yayınla</h2>
      <ol class="ojadim"><li>Ders dosyasını (.json) seçin.</li><li>Önizleyin, öğrencileri seçin.</li><li>Yayınla: öğrenci Derslerim'de görür.</li></ol>
      <div class="ojdugmeler"><label class="ojb ghost dosya">Dosya seç<input type="file" id="dersDosya" accept=".json,application/json"></label></div>
      <div id="yeniDers"></div>
    </div>
    <h2 class="ojaltbaslik">Yayınlanan dersler</h2>
    ${DRS.length ? DRS.map(d => { const k = kimde(d.id); return `<div class="ojkart ojic ojders-satir">
      <div class="bas"><div><b>${esc(d.baslik)}</b> <span class="etiket ${d.yayinda ? "yesil" : "gri"}">${d.yayinda ? "Yayında" : "Gizli"}</span>
        <div class="ojsoluk kucuk">${[d.tarih, (d.gunler || []).length + " gün", d.konular].filter(Boolean).map(esc).join(" · ")}</div></div>
        <div class="ojdugmeler"><button type="button" class="ojb ghost sm" data-onizle="${d.id}">Önizle</button><button type="button" class="ojb ghost sm" data-gizle="${d.id}">${d.yayinda ? "Gizle" : "Yayınla"}</button><button type="button" class="ojb ghost sm tehlike" data-dsil="${d.id}">Sil</button></div></div>
      <div class="ojatanan">Atanan: ${k.length ? k.map(o => `<span class="etiket">${esc(hitap(o))} <button type="button" class="x" title="Atamayı kaldır" aria-label="${esc(hitap(o))} atamasını kaldır" data-kaldir="${d.id}" data-m="${esc(o.id)}">×</button></span>`).join(" ") : "<i>kimse</i>"}
        <button type="button" class="ojb ghost sm" data-ata="${d.id}">+ Öğrenci ata</button></div>
      <div class="ojata" id="ata-${d.id}" hidden></div>
    </div>`; }).join("") : `<p class="ojsoluk">Henüz ders yok.</p>`}
    <div id="onizleme"></div>`;
  el.querySelector("#dersDosya").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    let x = null, h = [];
    try { x = JSON.parse(await f.text()); h = dersDogrula(x); } catch (err) { h = ["Dosya okunamadı ya da geçerli JSON değil: " + err.message]; }
    YENI = h.length ? null : x;
    yeniDersGoster(el, h, f.name);
  };
  el.querySelectorAll("[data-onizle]").forEach(b => b.onclick = () => onizle(DRS.find(d => d.id === b.dataset.onizle)));
  el.querySelectorAll("[data-gizle]").forEach(b => b.onclick = async () => {
    const d = DRS.find(x => x.id === b.dataset.gizle);
    try { await A.dersKaydet(d.id, { yayinda: !d.yayinda }); bildir(d.yayinda ? "Ders gizlendi; öğrenciler göremez." : "Ders yayında."); await yukle(); } catch (err) { bildir("Değiştirilemedi: " + err.message, 1); }
  });
  el.querySelectorAll("[data-dsil]").forEach(b => b.onclick = async () => {
    const d = DRS.find(x => x.id === b.dataset.dsil);
    if (!confirm(`"${d.baslik}" dersi ve öğrencilerin bu dersteki cevapları kalıcı olarak silinsin mi?`)) return;
    try { await A.dersSil(d.id, kimde(d.id).map(o => o.id)); bildir("Ders silindi."); await yukle(); } catch (err) { bildir("Silinemedi: " + err.message, 1); }
  });
  el.querySelectorAll("[data-kaldir]").forEach(b => b.onclick = async () => {
    try { await A.atamaKaldir(b.dataset.kaldir, b.dataset.m); bildir("Atama kaldırıldı."); await yukle(); } catch (err) { bildir("Kaldırılamadı: " + err.message, 1); }
  });
  el.querySelectorAll("[data-ata]").forEach(b => b.onclick = () => {
    const id = b.dataset.ata, kutu = el.querySelector("#ata-" + id), var_ = kimde(id).map(o => o.id);
    kutu.hidden = !kutu.hidden; if (kutu.hidden) return;
    kutu.innerHTML = ogrenciSecici("ata" + id, var_) + `<button type="button" class="ojb sm" data-atakaydet="${id}">Seçilenlere ata</button>`;
    kutu.querySelector("[data-atakaydet]").onclick = async () => {
      const ml = secilenler(kutu); if (!ml.length) return bildir("Öğrenci seçin.", 1);
      try { await A.ata(id, ml); bildir(ml.length + " öğrenciye atandı."); await yukle(); } catch (err) { bildir("Atanamadı: " + err.message, 1); }
    };
  });
  if (YENI) yeniDersGoster(el, [], "");
}
function ogrenciSecici(ad, haric) {
  const l = OGR.filter(o => o.aktif && !(haric || []).includes(o.id));
  if (!l.length) return `<p class="ojsoluk">Seçilecek aktif öğrenci yok. Önce Öğrenciler sekmesinden ekleyin.</p>`;
  return `<fieldset class="ojsecici"><legend>Öğrenciler</legend>${l.map(o => `<label><input type="checkbox" value="${esc(o.id)}"> ${esc(hitap(o))} <span class="ojsoluk kucuk">${esc(o.id)}</span></label>`).join("")}</fieldset>`;
}
const secilenler = kutu => Array.from(kutu.querySelectorAll(".ojsecici input:checked")).map(i => i.value);

function yeniDersGoster(el, hatalar, dosya) {
  const k = el.querySelector("#yeniDers");
  if (hatalar.length) { k.innerHTML = `<div class="ojuyari"><b>${esc(dosya)}</b> yüklenemedi:<ul>${hatalar.slice(0, 20).map(h => `<li>${esc(h)}</li>`).join("")}</ul></div>`; return; }
  const x = YENI, say = (x.gunler || []).reduce((t, d) => t + ["tr", "en", "mc", "ord"].reduce((u, f) => u + (d[f] || []).length, 0), 0);
  k.innerHTML = `<div class="ojozet"><b>${esc(x.baslik)}</b><div class="ojsoluk kucuk">${[x.tarih, x.gunler.length + " gün", say + " soru", x.konular].filter(Boolean).map(esc).join(" · ")}</div>
    <div class="ojdugmeler"><button type="button" class="ojb ghost sm" id="yeniOnizle">Önizle</button></div></div>
    ${ogrenciSecici("yeni", [])}
    <div class="ojdugmeler"><button type="button" class="ojb" id="yayinla">Yayınla</button><button type="button" class="ojb ghost" id="yeniVazgec">Vazgeç</button></div>`;
  k.querySelector("#yeniOnizle").onclick = () => onizle(x);
  k.querySelector("#yeniVazgec").onclick = () => { YENI = null; k.innerHTML = ""; el.querySelector("#dersDosya").value = ""; };
  k.querySelector("#yayinla").onclick = async () => {
    const ml = secilenler(k);
    if (!ml.length && !confirm("Hiç öğrenci seçmediniz. Ders yine de yayınlansın mı? (Sonra atayabilirsiniz.)")) return;
    const id = yeniKimlik(), b = k.querySelector("#yayinla"); b.disabled = true;
    const veri = { baslik: x.baslik, aciklama: x.aciklama || "", tarih: x.tarih || "", konular: x.konular || "", gunler: x.gunler, yayinda: true };
    try { await A.dersKaydet(id, veri, true); if (ml.length) await A.ata(id, ml); YENI = null; bildir("Ders yayınlandı" + (ml.length ? ", " + ml.length + " öğrenciye atandı." : ".")); await yukle(); }
    catch (err) { b.disabled = false; bildir("Yayınlanamadı: " + err.message, 1); }
  };
}

function onizle(d) {
  const o = document.getElementById("onizleme") || document.body;
  let dlg = document.getElementById("ojOnizleDlg");
  if (!dlg) { dlg = document.createElement("dialog"); dlg.id = "ojOnizleDlg"; dlg.className = "ojdialog oj"; document.body.appendChild(dlg); }
  dlg.innerHTML = `<div class="ojdialog-ust"><b>Önizleme: öğrencinin göreceği ekran</b><button type="button" class="ojb sm" id="dlgKapat">Kapat</button></div><div class="oj" id="dlgIc"></div>`;
  dlg.querySelector("#dlgKapat").onclick = () => dlg.close();
  dersEkrani(dlg.querySelector("#dlgIc"), d, { a: {}, tab: "" }, { ust: `<span class="ojgeri">Önizleme · cevaplar kaydedilmez</span>` });
  dlg.showModal(); dlg.scrollTop = 0; void o;
}

// ---------- Sonuçlar ----------
function sonuclarEkrani(el) {
  const dersOf = id => DRS.find(d => d.id === id);
  const kartlar = OGR.filter(o => o.aktif || CAL.some(c => c.mail === o.id)).map(o => {
    const cl = CAL.filter(c => c.mail === o.id && dersOf(c.ders)).sort((a, b) => b.son - a.son);
    const son = cl.length ? cl[0].son : 0;
    const satirlar = (o.dersler || []).map(dersOf).filter(Boolean).map(d => {
      const c = cl.find(x => x.ders === d.id), p = dersPuani(d, c ? c.a : {});
      return `<li><b>${esc(d.baslik)}</b>: ${(d.gunler || []).map(g => { const s = p.gunler[g.id]; return `${esc(g.name)} ${s.done ? `${s.ok} / ${s.total}${s.done < s.total ? " (devam)" : ""}` : "başlamadı"}`; }).join(" · ")}</li>`;
    });
    const hata = cl.flatMap(c => yanlislar(dersOf(c.ders), c.a));
    return { o, son, html: `<div class="ojkart ojic ojsonuc">
      <div class="bas"><h2>${esc(hitap(o))}</h2><span class="ojsoluk kucuk">Son çalışma: ${tarihYaz(son)}</span></div>
      ${satirlar.length ? `<ul class="ojkucuk-liste">${satirlar.join("")}</ul>` : `<p class="ojsoluk">Atanmış ders yok.</p>`}
      ${hata.length ? `<h3 class="ojaltbaslik">En çok zorlandığı cümleler</h3><ul class="ojzor">${hata.slice(0, 10).map(h => `<li><span>${esc(h.metin)}</span><small>${esc(h.gun.name)} · doğrusu: ${esc(h.cevap)}</small></li>`).join("")}</ul>${hata.length > 10 ? `<p class="ojsoluk kucuk">… ve ${hata.length - 10} yanlış daha.</p>` : ""}<p class="ojsoluk kucuk">Derse bunlarla başlayabilirsiniz.</p>` : ""}
    </div>` };
  }).sort((a, b) => b.son - a.son);
  el.innerHTML = `<div class="ojbaslik-sat"><h1>Sonuçlar</h1><button type="button" class="ojb ghost" id="yenile">Yenile</button></div>
    ${kartlar.length ? kartlar.map(k => k.html).join("") : `<p class="ojsoluk">Henüz sonuç yok.</p>`}`;
  el.querySelector("#yenile").onclick = yukle;
  void soruBul;
}

basla();
