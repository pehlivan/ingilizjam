"""Konuşma kalıbı yazılarını üretir.

Kullanım (repo kökünden):
    python3 araclar/kalip/uret.py araclar/kalip/veri/yeni.py 2026-12-28T10:00:00

Veri dosyası bir Python dosyasıdır ve P adında bir liste tanımlar. Her kayıt:
    (sira, slug, title, description, body_markdown)
Örnekler için veri/ klasöründeki posts*.py, b*.py, c*.py dosyalarına bakın
(b*.py ve c*.py içindeki add() yardımcısı body'yi standart bölümlerle kurar).

Tarih: ilk kayıt verilen saatte, sonrakiler 10'ar dakika önce yazılır (İstanbul saati).
Tarih geçmişte olmalı; site future: false ile derlenir.
Sitede zaten olan slug'lar atlanmaz, hata verir.
"""
import importlib.util, os, re, sys, glob
from datetime import datetime, timedelta

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src, newest = sys.argv[1], datetime.fromisoformat(sys.argv[2])
spec = importlib.util.spec_from_file_location("veri", src)
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
posts = os.path.join(REPO, "_posts")
existing = {re.sub(r"^\d{4}-\d\d-\d\d-|\.md$", "", os.path.basename(f)) for f in glob.glob(posts + "/*.md")}
errs = [p[1] for p in m.P if p[1] in existing]
if errs: sys.exit("Zaten var: " + ", ".join(errs))
q = lambda s: s.replace('"', '\\"')
for i, (n, slug, title, desc, body) in enumerate(sorted(m.P)):
    dt = newest - timedelta(minutes=10 * i)
    fm = ["---", "layout: post", f'title: "{q(title)}"', "category: Kalıp", "tur: Konuşma kalıbı",
          f"date: {dt.strftime('%Y-%m-%d %H:%M:%S')} +0300", f'description: "{q(desc)}"', "---", ""]
    open(os.path.join(posts, f"{dt:%Y-%m-%d}-{slug}.md"), "w", encoding="utf-8").write("\n".join(fm) + body.strip() + "\n")
print(len(m.P), "kalıp yazıldı")
