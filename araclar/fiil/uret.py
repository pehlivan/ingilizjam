import sys, glob, os, re
from datetime import datetime, timedelta
src, posts, outdir, newest = sys.argv[1], sys.argv[2], sys.argv[3], datetime.fromisoformat(sys.argv[4])
W, cur = [], None
for f in sorted(glob.glob(os.path.join(src, "v*.txt"))):
    for line in open(f, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip(): continue
        if line.startswith("@"):
            p = [x.strip() for x in line[1:].split("|")]
            assert len(p) == 7, line
            cur = dict(slug=p[0], v=p[1], mean=p[2], ipa=p[3], pron=p[4], forms=p[5], fam=p[6],
                       D="", A=[], C=[], M=[], K=[], B=[], Q=[])
            W.append(cur); continue
        k, v = line[:2], line[2:].strip()
        parts = [x.strip() for x in v.split(" | ")]
        if k == "D:": cur["D"] = v
        elif k in ("M:", "K:"): cur[k[0]].append(v)
        elif k in ("A:", "C:", "B:", "Q:"): cur[k[0]].append(parts)
        else: raise SystemExit("bad line: " + line)
# existing posts
existing, pv = set(), {}
for f in glob.glob(os.path.join(posts, "*.md")):
    s = re.sub(r"^\d{4}-\d\d-\d\d-|\.md$", "", os.path.basename(f)); existing.add(s)
    t = open(f, encoding="utf-8").read()
    if "\ntur: Phrasal verb" in t:
        m = re.search(r"\*\*(.+?)\*\* \(phrasal verb\): (.+)", t)
        pv[s] = (m.group(1), m.group(2)) if m else (s.replace("-", " "), "")
errs = []
for w in W:
    s = w["slug"]
    if len(w["C"]) != 8 or any(len(x) != 4 for x in w["C"]): errs.append((s, "C", len(w["C"])))
    if len(w["Q"]) != 3 or any(len(x) != 2 or "______" not in x[0] for x in w["Q"]): errs.append((s, "Q"))
    if not w["D"] or len(w["M"]) < 2 or len(w["B"]) != 2: errs.append((s, "DMB"))
    if any(len(x) != 3 for x in w["A"]): errs.append((s, "A"))
    if any(len(x) != 2 for x in w["B"]): errs.append((s, "B"))
    if s in existing and not os.path.exists(os.path.join(outdir, "MARK")): errs.append((s, "exists"))
if len({w["slug"] for w in W}) != len(W): errs.append("dup")
if errs: print(errs); sys.exit(1)
order = sorted(w["slug"] for w in W)
def q(s): return s.replace('"', '\\"')
for w in W:
    i = order.index(w["slug"]); dt = newest - timedelta(seconds=i)
    V = w["v"]; multi = len(w["A"]) > 1
    an = "Anlamları" if multi else "Anlamı"
    c12 = ", ".join(re.sub(r"\*", "", c[0]) for c in w["C"][:2])
    title = f"{V} ne demek? {an}, kelime ortakları ve örnek cümleler"
    desc = f"{V} ne demek, nasıl kullanılır? {V} {an.lower()} ({w['mean']}), okunuşu, çekimi, en sık kullanılan 8 kelime ortağı ({c12}…) ve örnek cümleler."
    b = ["---", "layout: post", f'title: "{q(title)}"', "category: Kelime", "tur: Fiil",
         f"date: {dt.strftime('%Y-%m-%d %H:%M:%S')} +0300", f'description: "{q(desc)}"', "---",
         f"**{V}** (fiil): {w['mean']}", "",
         f"- **Okunuşu:** /{w['ipa']}/, \"{w['pron']}\"",
         f"- **Çekimi:** {w['forms']}"]
    if w["fam"] and w["fam"] != "-": b.append(f"- **Kelime ailesi:** {w['fam']}")
    b += ["", f"## {V} ne demek?", "", w["D"]]
    if multi:
        b += ["", "## Anlamları", "", "| Anlam | Örnek |", "|---|---|"]
        b += [f"| **{m}** | *{en}* ({tr}) |" for m, en, tr in w["A"]]
    b += ["", f"## Çiçeklendirin: {V} ile 8 kelime ortağı", "", "Fiil sabit kalır, ona eşlik eden kelime değişir:", ""]
    for n, (col, tr, en, entr) in enumerate(w["C"], 1):
        b += [f"{n}. {col}: {tr}<br>", f"   *{en}* ({entr})"]
    b += ["", "## Sık yapılan hatalar", ""] + [f"- {m}" for m in w["M"]]
    if w["K"]: b += ["", "## Karıştırmayın", ""] + [f"- {k}" for k in w["K"]]
    rel = sorted(s for s in pv if s.startswith(w["slug"] + "-"))
    if rel:
        b += ["", f"## {V} ile kurulan phrasal verb'ler", ""]
        for s in rel[:8]:
            name, mean = pv[s]
            b.append(f"- **[{name}](/blog/{s}/)**" + (f": {mean}" if mean else ""))
    b += ["", f"## Günlük hayatta ve iş İngilizcesinde {V}", ""] + [f"- *{en}* ({tr})" for en, tr in w["B"]]
    b += ["", "## Kendini dene", ""] + [f"{n}. " + qq.replace("______", r"\_\_\_\_\_\_") for n, (qq, a) in enumerate(w["Q"], 1)]
    ans = " · ".join(f"{n}. {a}" for n, (qq, a) in enumerate(w["Q"], 1))
    b += ["", f'<details class="answers"><summary>Cevapları göster</summary><p>{ans}</p></details>', ""]
    open(os.path.join(outdir, f"{dt.strftime('%Y-%m-%d')}-{w['slug']}.md"), "w", encoding="utf-8").write("\n".join(b))
print(len(W), "verbs written")
