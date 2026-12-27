"""Siteyi derler ve yayından önce kontrol eder.

Kullanım (repo kökünden):
    python3 araclar/kontrol/kontrol.py [çıktı klasörü]

Varsayılan çıktı klasörü: /tmp/ingilizjam-site
Kontroller:
  - jekyll build hatasız bitiyor mu
  - her sayfadaki JSON-LD geçerli JSON mu
  - site içi linkler (/blog/, /gramer/, /duzensiz-fiiller/ vb.) gerçek bir sayfaya gidiyor mu
  - blog yazılarında işlenmemiş markdown (**, ~~, |---) kalmış mı
  - search.json ve sitemap.xml kayıt sayıları
  - yazı türlerine göre sayılar
Bilinen yanlış alarm: index.html içindeki JS dizesi /blog/'+s+'/ kırık link sayılır, yok sayılır.
"""
import json, os, re, subprocess, sys, collections, glob

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/ingilizjam-site"
r = subprocess.run(["jekyll", "build", "-q", "-s", REPO, "-d", OUT], capture_output=True, text=True)
if r.returncode:
    print(r.stdout, r.stderr); sys.exit("DERLEME HATASI")
bad_ld, broken, leftover = [], set(), []
for root, _, files in os.walk(OUT):
    for f in files:
        if not f.endswith(".html"): continue
        p = os.path.join(root, f); t = open(p, encoding="utf-8").read()
        for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S):
            try: json.loads(m)
            except Exception: bad_ld.append(p)
        for h in re.findall(r'href="(/[^"#?]*)"', t):
            if "'" in h or h.startswith("//"): continue
            q = OUT + h
            if not (os.path.exists(q + "index.html") if h.endswith("/") else (os.path.exists(q) or os.path.exists(q + ".html"))):
                broken.add(h)
        if "/blog/" in p and re.search(r"\*\*|~~|\|---", re.sub(r"<script.*?</script>", "", t, flags=re.S)):
            leftover.append(p)
s = json.load(open(os.path.join(OUT, "search.json"), encoding="utf-8"))
sm = open(os.path.join(OUT, "sitemap.xml"), encoding="utf-8").read().count("<loc>")
tur = collections.Counter()
for f in glob.glob(os.path.join(REPO, "_posts", "*.md")):
    t = open(f, encoding="utf-8").read(800)
    m = re.search(r"^tur: (.+)$", t, re.M) or re.search(r"^category: (.+)$", t, re.M)
    tur[m.group(1).strip('" ') if m else "?"] += 1
print("Yazı sayıları:", dict(tur), "toplam", sum(tur.values()))
print("search.json:", len(s), "· sitemap:", sm)
print("Geçersiz JSON-LD:", bad_ld or "yok")
print("Kırık link:", sorted(broken) or "yok")
print("İşlenmemiş markdown:", leftover[:10] or "yok")
sys.exit(1 if (bad_ld or broken or leftover) else 0)
