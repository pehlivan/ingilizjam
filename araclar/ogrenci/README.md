# Öğrenci bölümü (Aşama 1)

- `/ogrenci/`: öğrenci girişi (yalnızca mail), Derslerim, çalışma ekranı, İlerlemem.
- `/ogretmen/`: öğretmen paneli (Google girişi): öğrenciler, dersler, sonuçlar.
- `/ogrenci/aydinlatma/`: KVKK aydınlatma metni (TASLAK, hukukçu kontrolü bekliyor).
- Kod: `assets/js/ogrenci/` (`veri.js` Firebase + deneme modu, `ders.js` çalışma ekranı, `ogrenci.js`, `ogretmen.js`), stil: `assets/css/ogrenci.css`.
- Firebase projesi: `ingilizjam-ogrenci` (Pollangu'dan ayrı). Firestore eur3.
- Kurallar: `firestore.rules` (repo herkese açık olduğu için öğretmen maili yerine `OGRETMEN_MAILI` yazılı).

## Veri

| Yol | İçerik | Kim yazar |
|---|---|---|
| `ogrenciler/{mail}` | ad, unvan (Bey/Hanım), mail, aktif, dersler:[dersId], not | öğretmen |
| `dersler/{dersId}` | baslik, aciklama, tarih, konular, gunler, yayinda, olusturma | öğretmen |
| `ilerleme/{mail}/calismalar/{dersId}` | a (cevaplar), puan, gun, son | öğrenci (kendi maili, atanmış ders) |

- Öğrenci listesi çekilemez; yalnızca tam yazılan maile ait tek kayıt okunur. Pasif öğrenci okunamaz.
- Ders belgesinde öğrenci maili durmaz (atama öğrenci kaydındadır); ders kimlikleri 20 karakterlik rastgele kimliklerdir.
- İlerleme her bölüm bitince, gün değişince, sayfa kapanınca ve en geç 2 dakikada bir yazılır (kota dostu).
- Firestore iç içe listeyi kabul etmediği için ders kuralları `[{b,p}]` olarak saklanır; `veri.js` dönüştürür.

## Ders dosyası (JSON)

Örnek: `assets/js/ogrenci/ornek-ders.json`. Biçim `assets/js/ogrenci/ders.js` başındaki açıklamada:

```
{ "baslik": "...", "aciklama": "...", "tarih": "1–3 Ocak 2027", "konular": "...",
  "gunler": [ { "id": "d1", "name": "Cuma", "date": "1 Ocak", "topics": "...",
    "rules": [["Başlık", "Açıklama, <i>vurgu</i>"]],
    "tr": [{"q": "Türkçe cümle", "h": "ipucu", "a": ["Doğru 1", "Doğru 2"]}],
    "en": [{"q": "English sentence", "a": ["Türkçe 1", "Türkçe 2"]}],
    "mc": [{"q": "She ___ English.", "o": ["know", "knows"], "c": 1, "n": "not"}],
    "ord": ["Dizilecek cümle kelimeleri"] } ] }
```

Öğrenciye özel ders dosyaları (ad içerdiği için) repoya konmaz; site sahibine dosya olarak verilir, panelden yüklenir.

## Deneme modu ve test

- Adrese `?demo=1` eklenince her şey tarayıcıda çalışır, Firebase'e gidilmez. Deneme maili: `deneme@ingilizjam.com`.
- Yerel emülatör: `localhost` + `?emu=1` (öğretmen girişi `&emuMail=...` ile, açılır pencere olmadan).
- Kural testleri: Firebase emülatörü + `@firebase/rules-unit-testing` (28 senaryo; oturum notlarında).

## Canlıya almadan önce (site sahibinin adımları)

1. Firebase konsolu › Firestore › Rules: `firestore.rules` içeriğini yapıştır, `OGRETMEN_MAILI` yerine öğretmen Gmail adresini yaz, Publish.
2. Authentication › Settings › Authorized domains: `ingilizjam.com`, `www.ingilizjam.com` (önizleme için önizleme alan adı da).
3. Aydınlatma metnini hukukçuya göster, köşeli parantezleri doldur.
4. `/ogretmen/` panelinden öğrencileri ekle, ders dosyasını yükleyip ata.
