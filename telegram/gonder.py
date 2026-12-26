"""İngilizJam Telegram kanalına günün içeriğini gönderir.

GitHub Actions her sabah çalıştırır. Gerekenler:
  TELEGRAM_BOT_TOKEN  (repo Secrets) : BotFather'ın verdiği anahtar. Hiçbir dosyaya yazılmaz.
  TELEGRAM_KANAL      (repo Variables): kanalın kullanıcı adı, örnek @ingilizjam
İsteğe bağlı:
  GUN       : belirli bir günü göndermek için (1, 2, 3 ...). Boşsa bugünün günü hesaplanır.
  KURU      : "1" ise hiçbir şey göndermez, mesajı ekrana yazar (deneme).
"""
import datetime
import html
import json
import os
import sys
import urllib.error
import urllib.request

KLASOR = os.path.dirname(os.path.abspath(__file__))
ISTANBUL = datetime.timezone(datetime.timedelta(hours=3))


def e(metin):
    return html.escape(metin, quote=False)


def href(adres):
    return html.escape(adres, quote=True)


def pollangu_link(veri, gun):
    return href(veri["pollangu_url"] + "&utm_content=gun" + str(gun))


def kalip_mesaji(veri, gun, k):
    satirlar = [
        f"🌸 <b>Günün çiçeği · Gün {gun}</b>",
        "",
        f"<b>{e(k['kalip'])}</b>",
        f"<i>{e(k['anlam'])}</i>",
        "",
        f"🌱 {e(k['tohum'])}",
        "",
        "🍃 <b>Yapraklar</b> (Türkçesini görmek için gri alana dokun)",
    ]
    for i, (en, tr) in enumerate(k["ornekler"], 1):
        satirlar.append(f"{i}. {e(en)}")
        satirlar.append(f"<tg-spoiler>{e(tr)}</tg-spoiler>")
    satirlar += [
        "",
        f"✍️ <b>Görev:</b> {e(k['gorev'])}",
        "",
        f"<a href=\"{pollangu_link(veri, gun)}\">Bu kalıbı Pollangu'da konuşarak çalış →</a>",
    ]
    return "\n".join(satirlar)


def soru_listesi(sorular):
    satirlar = []
    for i, (soru, cevap) in enumerate(sorular, 1):
        satirlar.append(f"{i}. {e(soru)}")
        satirlar.append(f"   Cevap: <tg-spoiler>{e(cevap)}</tg-spoiler>")
    return satirlar


def tekrar_mesaji(veri, gun, k):
    satirlar = [
        f"🔁 <b>{e(k['baslik'])} · Gün {gun}</b>",
        "",
        "Boşlukları doldur, sonra cevaba dokunup kontrol et.",
        "",
    ] + soru_listesi(k["sorular"]) + [
        "",
        f"🌼 {e(k['pollangu'])}",
        f"<a href=\"{pollangu_link(veri, gun)}\">Pollangu'yu aç →</a>",
    ]
    return "\n".join(satirlar)


def ay_sonu_mesaji(veri, gun, k):
    satirlar = [
        f"🏁 <b>{e(k['baslik'])} · Gün {gun}</b>",
        "",
    ] + soru_listesi(k["sorular"]) + [
        "",
        e(k["kapanis"]),
        "",
        f"🌼 {e(k['pollangu'])}",
        f"<a href=\"{pollangu_link(veri, gun)}\">Pollangu'yu aç →</a>",
        f"Daha fazlası için: <a href=\"{href(veri['site_url'] + '/?utm_source=telegram')}\">ingilizjam.com</a>",
    ]
    return "\n".join(satirlar)


def mesaj(veri, gun):
    k = veri["gunler"][gun - 1]
    if k["tur"] == "kalip":
        return kalip_mesaji(veri, gun, k)
    if k["tur"] == "tekrar":
        return tekrar_mesaji(veri, gun, k)
    if k["tur"] == "ay_sonu":
        return ay_sonu_mesaji(veri, gun, k)
    raise ValueError("Bilinmeyen tür: " + k["tur"])


def bugunun_gunu(veri):
    bugun = datetime.datetime.now(ISTANBUL).date()
    baslangic = datetime.date.fromisoformat(veri["baslangic"])
    return (bugun - baslangic).days + 1


def gonder(token, kanal, metin):
    adres = f"https://api.telegram.org/bot{token}/sendMessage"
    govde = json.dumps({
        "chat_id": kanal,
        "text": metin,
        "parse_mode": "HTML",
        "link_preview_options": {"is_disabled": True},
    }).encode()
    istek = urllib.request.Request(adres, data=govde, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(istek, timeout=30) as yanit:
            sonuc = json.load(yanit)
    except urllib.error.HTTPError as hata:
        sonuc = json.load(hata)
    if not sonuc.get("ok"):
        # Telegram'ın hata açıklamasını yaz; anahtar hiçbir zaman yazılmaz.
        print("Telegram hata verdi:", sonuc.get("description"))
        sys.exit(1)
    print("Gönderildi, mesaj no:", sonuc["result"]["message_id"])


def main():
    with open(os.path.join(KLASOR, "icerik.json"), encoding="utf-8") as f:
        veri = json.load(f)

    gun_env = os.environ.get("GUN", "").strip()
    gun = int(gun_env) if gun_env else bugunun_gunu(veri)
    if gun < 1 or gun > len(veri["gunler"]):
        print(f"Gün {gun} için içerik yok (toplam {len(veri['gunler'])} gün, başlangıç {veri['baslangic']}). Gönderim yapılmadı.")
        return

    metin = mesaj(veri, gun)
    if len(metin) > 4096:
        print(f"Gün {gun} mesajı Telegram sınırını aşıyor ({len(metin)} karakter).")
        sys.exit(1)

    if os.environ.get("KURU") == "1":
        print(metin)
        return

    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    kanal = os.environ.get("TELEGRAM_KANAL", "").strip()
    if not token or not kanal:
        print("TELEGRAM_BOT_TOKEN ya da TELEGRAM_KANAL ayarlı değil. Gönderim yapılmadı.")
        return
    gonder(token, kanal, metin)


if __name__ == "__main__":
    main()
