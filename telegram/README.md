# İngilizJam Telegram kanalı

Bu klasör sitede yayınlanmaz (`_config.yml` içinde `exclude`).

- `icerik.json`: kanala gidecek günlük içerikler. `baslangic` tarihi Gün 1'dir. Yeni ay için `gunler` listesinin sonuna yeni kayıtlar eklenir.
- `gonder.py`: o günün içeriğini Telegram'a gönderir. Ek paket gerekmez.
- `.github/workflows/telegram-gunluk.yml`: her sabah 08:00 (İstanbul) çalışır. Actions sekmesinden "Run workflow" ile belirli bir gün elle de gönderilebilir.

## Bir kerelik kurulum

1. Telegram'da herkese açık kanal: İngilizJam, bağlantı `t.me/ingilizjam`.
2. @BotFather ile bot aç, botu kanala yönetici olarak ekle (yalnızca "Mesaj gönder" izni yeterli).
3. GitHub > repo Settings > Secrets and variables > Actions:
   - Secrets: `TELEGRAM_BOT_TOKEN` = BotFather'ın verdiği anahtar (anahtar hiçbir dosyaya yazılmaz).
   - Variables: `TELEGRAM_KANAL` = `@ingilizjam`
4. Kanal bağlantısı değişirse `_config.yml` içindeki `telegram_url` satırını güncelle.

## Deneme

Kendi bilgisayarında, hiçbir şey göndermeden mesajı görmek için:

```
GUN=1 KURU=1 python3 telegram/gonder.py
```

## Kanala sabitlenecek karşılama mesajı (önerilen)

```
İngilizJam'e hoş geldin! 🌸

Her sabah 08.00'de burada bir İngilizce kalıp, beş örnek cümle ve mini bir görev bulacaksın.
Türkçeler gizli gelir: önce kendin çevir, sonra gri alana dokunup kontrol et.
Her 7. gün kısa bir tekrar var.

Kalıpları konuşarak çalışmak için: pollangu.com
Ders ve programlar için: ingilizjam.com
```
