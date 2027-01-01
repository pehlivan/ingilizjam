# İngilizJam: yönetim kılavuzu

Bu dosya, www.ingilizjam.com sitesinde çalışan her yeni Claude oturumunun ilk okuduğu talimatlardır.
Site sahibi Türkçe yazar: **her zaman Türkçe cevap ver**, kısa ve sade anlat, teknik terimi gerekmedikçe kullanma.
Dosya sitede yayınlanmaz (`_config.yml` → `exclude`).

## Site

- Jekyll + GitHub Pages, alan adı `www.ingilizjam.com`. Repo: `pehlivan/ingilizjam`, yayın dalı `main`.
- `future: false`: tarihi gelecekte olan yazı yayınlanmaz. Yeni yazının tarihi **şu anki İstanbul saatinden önce** olmalı (`TZ=Europe/Istanbul date`).
- Yazı adresi: `/blog/<slug>/` (dosya adı `YYYY-AA-GG-<slug>.md`, slug tarihi atlanmış dosya adıdır).
- Blogun adı **Kavanoz** (`/blog/`). Yazılar `category` ve `tur` ile filtrelenir.
- Yönetim paneli: `/admin/` (Sveltia CMS, `admin/config.yml`). Site sahibi buradan elle de yazı ekleyebilir.
- Pollangu (pollangu.com) ortak konuşma uygulamasıdır; bu oturumların proxy'si o alan adını engelleyebilir, başka host deneme.

### Yazı türleri ve front matter

| İçerik | category | tur | Üretici |
|---|---|---|---|
| Fiil | Kelime | Fiil | `araclar/fiil/uret.py` |
| Sıfat + edat kalıbı | Kelime | Sıfat | `araclar/sifat/uret.py` |
| Konuşma kalıbı | Kalıp | Konuşma kalıbı | `araclar/kalip/uret.py` |
| Phrasal verb | Kalıp | Phrasal verb | `araclar/phrasal-verb/uret.py` |
| Deyim | Kalıp | Deyim | `araclar/deyim/uret.py` |
| Gramer dersi | Gramer | (yok; `ders`, `kisa`, `bolum` alanları) | `araclar/gramer/uret.py` |
| Duyuru | Duyuru | (yok) | elle |

Her yazıda `layout: post`, `title`, `date: YYYY-AA-GG SS:DD:ss +0300`, `description` (Google için 140–160 karakter, "X ne demek?" sorusuyla başlar) bulunur.

### Diğer bölümler

- `/gramer/`: 55 ders, 8 bölüm (`gramer/index.html`, ders listesi `araclar/gramer/konu-listesi.md`).
- `/duzensiz-fiiller/`: 200 fiillik tablo. Veri `_data/duzensiz_fiiller.yml` (`araclar/duzensiz-fiiller/uret.py` üretir). Fiil yazısında o fiil tabloda varsa `_layouts/post.html` altta otomatik "Düzensiz fiil" bandı gösterir.
- `/konusma-sorulari/`: `_konusma/` koleksiyonu (layout `konusma`), her konu bir `.md` (YAML ağırlıklı).
- `/yds/`: `_yds/` koleksiyonu (layout `yds`), HTML gövdeli kalıp sayfaları.
- `/ielts/`: `ielts/` altındaki sayfalar (layout `ielts`).
- Seviye testi "Kendini dene" (`/#dene`): soru havuzu `assets/js/quiz-data.js`, `araclar/seviye-testi/uret.py` üretir.
- Site içi arama: `search.json` (yazılar otomatik; statik sayfalar dosyanın sonuna elle eklenir).
- Telegram kanalı: `telegram/` klasörü ve `telegram/README.md`. Her sabah 08.00 İstanbul, GitHub Actions (`.github/workflows/telegram-gunluk.yml`). Kanal linki `_config.yml` → `telegram_url`. **Bot anahtarı (TELEGRAM_BOT_TOKEN) yalnızca GitHub Secrets'tadır; asla isteme, yazma, gösterme.**
- **Öğrenci bölümü** (`/ogrenci/`, `/ogretmen/`): Firebase (`ingilizjam-ogrenci`) ile çalışır, ayrıntılar `araclar/ogrenci/README.md`. Öğrenciye hitap her zaman "Bey"/"Hanım" (ör. "Merhaba Erhan Bey"). Öğrenci mailleri ve öğrenciye özel ders dosyaları repoya konmaz. Değişiklikler önce önizlemede denenir, site sahibinin onayı olmadan main'e alınmaz.
- Ders/program sayfaları: `masadakiler/`, `mutfaktakiler/` (layout `program`), `flower-method/`, `hakkimizda/`.

## Yeni içerik ekleme (asıl iş)

Site sahibi genelde bir kelime listesi (metin ya da PDF) gönderir ve "aynı şekilde ekle" der. Akış:

1. **Listeyi çıkar**, sitede zaten olanları ele: `ls _posts | sed 's/^.\{11\}//; s/\.md$//'` ile slug'ları karşılaştır. Üretici betikler de var olan slug'da hata verir.
2. **Veri dosyası yaz**: ilgili `araclar/<tür>/veri/` klasöründeki mevcut dosyaların biçimini birebir kopyala (aşağıda özet). Büyük listeyi 10–15 kelimelik dosyalara böl (`v14.txt`, `v15.txt`...). Yeni grubu yeni alt klasöre koymak da olur (ör. `fiil/veri/4-yeni-liste/`).
3. **Üret**: betiği çalıştır, önce geçici klasöre üretip bir iki yazıyı oku, sonra `_posts`'a üret.
4. **Kontrol et**: `python3 araclar/kontrol/kontrol.py` (aşağıya bak). Gerekirse `araclar/kontrol/onizleme.js` ile ekran görüntüsü al.
5. **Yayınla** (aşağıdaki "Yayına alma").
6. Site sahibine Türkçe özet ver: kaç yazı eklendi, hangileri zaten olduğu için atlandı, örnek bir yazı linki.

### İçerik kuralları (tüm türler)

- Türkçe açıklama sade ve samimi, "siz" diliyle. Her örnek cümlenin Türkçesi var.
- Okunuş iki biçimde: IPA (`əkˈsept`) ve Türkçe harflerle (`ıksept`).
- **Flower Method**: kalıp sabit kalır, sonu değişir; "Çiçeklendirin: … ile 8 cümle" bölümü.
- 8 örnek cümle, kalın yazılan hedef kelime (`**go**`).
- "Sık yapılan hatalar": Türklerin gerçek hataları, yanlış hâli `~~üstü çizili~~`, doğrusu **kalın**.
- "İş İngilizcesinde" 2 cümle, sonunda 3 soruluk "Kendini dene" (boşluk `______`, cevaplar gizli `<details>`).
- İlgili yazılara link yalnızca gerçekten var olan slug'lara verilir (üreticiler kontrol eder).
- İngilizce doğal ve güncel olmalı; eski/edebi biçimleri (ör. *abode*) açıklamayla ver, modern biçimi öne koy.

### Veri biçimleri (özet; ayrıntı için mevcut dosyaları aç)

Satır başı harfleri: `@` başlık satırı (alanlar `|` ile), diğer satırlar `X: alan | alan`.

- **Fiil** (`araclar/fiil/veri/*/v*.txt`):
  `@slug|fiil|anlam|IPA|okunuş|V1 – V2 – V3|kelime ailesi`
  `D:` açıklama · `A:` anlam | örnek | Türkçe (birden çok anlam varsa) · `C:` 8 tane kelime ortağı `fiil **ortak** | Türkçe | örnek | Türkçe` · `M:` hatalar · `B:` 2 iş cümlesi · `Q:` 3 soru `cümle ______ | cevap`.
  Çalıştırma: `python3 araclar/fiil/uret.py <veri klasörü> _posts _posts <en yeni tarih ör. 2026-12-28T03:00:00>`
  (`uret-eski-is-fiilleri.py` ilk 100 iş fiilinin eski üreticisidir, arşiv.)
- **Sıfat** (`araclar/sifat/veri/a*.txt`): `@slug|sıfat|edat(lar)|anlam|IPA|okunuş|aile` · `K:` kalıp · `D:` · `P:` edat tablosu · `S:` 8 cümle · `M:` · `R:` benzerler `slug | kalıp | anlam | örnek` · `B:` · `Q:`.
  `python3 araclar/sifat/uret.py <veri klasörü> _posts <tarih>`
- **Phrasal verb** (`araclar/phrasal-verb/veri/p*.txt`): `@slug|pv|anlam|okunuş|çekim|ayrılabilir mi|vurgu[|isim hâli]` · `D:` `A:` `N:` (nesne yeri) `S:` `M:` `R:` `B:` `Q:`.
  `python3 araclar/phrasal-verb/uret.py <veri klasörü> _posts <tarih>`
- **Deyim** (`araclar/deyim/veri/i*.txt`): `@slug|deyim|anlam|okunuş|kelimesi kelimesine|Türkçe karşılıklar|kullanım yeri` · `D:` `O:` (kökeni) `K:` kalıp tablosu `S:` `M:` `R:` `B:` `Q:`.
  `python3 araclar/deyim/uret.py <veri klasörü> <çıktı klasörü> <tarih>` (çıktıyı `_posts` verin)
- **Konuşma kalıbı** (`araclar/kalip/veri/*.py`): Python listesi `P`, kayıt `(sıra, slug, başlık, açıklama, gövde)`. Gövde: giriş, "X nasıl kullanılır?", "Çiçeklendirin: 8 örnek cümle", olumsuz/soru hâli, ilgili link. `b1.py`'deki `add()` yardımcısını kullanın.
  `python3 araclar/kalip/uret.py araclar/kalip/veri/yeni.py <tarih>`
- **Gramer** (`araclar/gramer/veri/g*.txt`): `@@ no|slug|kısa ad|başlık|açıklama`, ardından markdown gövde (`> **Kısaca:**` zorunlu, tablolar serbest), `Q: soru | cevap` (en az 5), `L: slug | Etiket: açıklama` (ilgili yazılar). Betik "Bu derste" listesini, "Kendini dene" ve "İlgili Kavanoz yazıları" bölümlerini kendisi ekler.
  `python3 araclar/gramer/uret.py <veri klasörü> _posts _posts`. Not: tarih betikte sabit (2026-12-12); yeni ders eklerken tarihi ve `BOL` bölüm listesini güncelleyin.
- **Düzensiz fiil tablosu**: `araclar/duzensiz-fiiller/liste-200.txt` + betikteki `fix` sözlüğü → `_data/duzensiz_fiiller.yml`. Türkçe anlamlar fiil yazılarından okunur. Yeni düzensiz fiil eklenirse listeye ekleyip betiği yeniden çalıştırın.
- **Seviye testi**: `araclar/seviye-testi/sorular.txt` (`seviye|soru|doğru|yanlış|yanlış|yanlış|ilgili slug`) → `python3 araclar/seviye-testi/uret.py`.

### Tarih verme

Toplu eklemede en yeni yazı "şimdiden biraz önce" bir saat alır, diğerleri saniye/dakika aralıklarla geriye gider (betikler bunu yapar). Böylece yeni grup Kavanoz'un en üstünde görünür. Tarih asla gelecekte olmamalı.

## Kontrol

```
python3 araclar/kontrol/kontrol.py          # derler + JSON-LD, kırık link, artık markdown, sayılar
```
Önizleme (isteğe bağlı, Playwright kurulu):
```
(cd /tmp/ingilizjam-site && python3 -m http.server 8765 >/dev/null 2>&1 &)
node araclar/kontrol/onizleme.js /blog/go/ /duzensiz-fiiller/
pkill -f "http.server 8765"
```
Bilinen tuzaklar: global CSS'te `nav{height:64px}` her `<nav>`'ı etkiler; yeni bölüm CSS'leri `_layouts/default.html` içindeki stil bloğuna eklenir; mobilde yatay taşma olmamalı (390 px).

## Yayına alma

Çalışma dalı oturumun verdiği `claude/...` dalıdır. Site sahibi içerik gruplarının PR açılıp **main'e merge edilmesini onayladı**; her iş bitince:

```
git fetch -q origin main && git merge -q --no-edit origin/main
git add <dosyalar> && git commit -m "<Türkçe açıklama>"
git push -u origin <çalışma dalı>
gh api repos/pehlivan/ingilizjam/pulls -f title="..." -f head=<çalışma dalı> -f base=main -f body="..." --jq .number
gh api -X PUT repos/pehlivan/ingilizjam/pulls/<no>/merge -f merge_method=merge --jq .merged
```
GitHub Pages birkaç dakikada yayınlar. Başka kişilerin/oturumların PR'ları da main'e girer; her zaman önce main'i çek.

## Güvenlik ve gizlilik

- Token, şifre, bot anahtarı isteme ve dosyaya yazma.
- Site sahibinin e-posta ve kişisel bilgilerini dış servislere gönderme.
- Gerçek kişi/kurum taklidi, sahte yorum vb. içerik üretme.
