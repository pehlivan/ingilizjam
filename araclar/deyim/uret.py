import sys, glob, os, re
from datetime import datetime, timedelta
src, out, newest = sys.argv[1], sys.argv[2], datetime.fromisoformat(sys.argv[3])
W, cur = [], None
for f in sorted(glob.glob(os.path.join(src, "i*.txt"))):
    for line in open(f, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip(): continue
        if line.startswith("@"):
            p = [x.strip() for x in line[1:].split("|")]
            assert len(p) == 7, line
            cur = dict(slug=p[0], I=p[1], mean=p[2], pron=p[3], lit=p[4], tr=p[5], use=p[6],
                       X=[], D="", O="", K=[], S=[], M=[], R=[], B=[], Q=[], f=f)
            W.append(cur); continue
        k, v = line[:2], line[2:].strip()
        parts = [x.strip() for x in v.split(" | ")]
        if k in ("D:", "O:"): cur[k[0]] = v
        elif k == "M:": cur["M"].append(v)
        elif k in ("X:", "K:", "S:", "R:", "B:", "Q:"): cur[k[0]].append(parts)
        else: raise SystemExit("bad line: " + line)
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
existing = {re.sub(r"^\d{4}-\d\d-\d\d-|\.md$", "", os.path.basename(f)) for f in glob.glob(os.path.join(REPO, "_posts", "*.md"))}
slugs = {w["slug"] for w in W}
errs = []
for w in W:
    s = w["slug"]
    if len(w["S"]) != 8 or any(len(x) != 2 or "**" not in x[0] for x in w["S"]): errs.append((s, "S", len(w["S"])))
    if len(w["Q"]) != 3 or any(len(x) != 2 or "______" not in x[0] for x in w["Q"]): errs.append((s, "Q"))
    if not w["D"] or len(w["M"]) < 2 or len(w["B"]) != 2 or not w["K"]: errs.append((s, "DMBK"))
    if any(len(x) != 3 for x in w["K"]): errs.append((s, "K"))
    if any(len(x) != 2 for x in w["X"]): errs.append((s, "X"))
    if any(len(x) != 4 for x in w["R"]): errs.append((s, "R"))
    if any(len(x) != 2 for x in w["B"]): errs.append((s, "B"))
    if s in existing: errs.append((s, "exists"))
if len(slugs) != len(W): errs.append("dup slugs")
if errs: print(errs); sys.exit(1)
order = sorted(w["slug"] for w in W)
def q(s): return s.replace('"', '\\"')
for w in W:
    i = order.index(w["slug"]); dt = newest - timedelta(seconds=i)
    I = w["I"]; Ic = I[0].upper() + I[1:]
    title = f"{Ic} ne demek? Anlamı, kullanımı ve 8 örnek cümle"
    desc = f"{I} ne demek? {w['mean'][0].upper()+w['mean'][1:]}. Türkçe karşılığı, kullanımı, 8 örnek cümle ve mini test."
    b = ["---", "layout: post", f'title: "{q(title)}"', "category: Kalıp", "tur: Deyim",
         f"date: {dt.strftime('%Y-%m-%d %H:%M:%S')} +0300", f'description: "{q(desc)}"', "---",
         f"**{I}** (deyim): {w['mean']}", "",
         f"- **Okunuşu:** \"{w['pron']}\"",
         f"- **Kelimesi kelimesine:** {w['lit']}",
         f"- **Türkçedeki karşılığı:** {w['tr']}",
         f"- **Kullanım:** {w['use']}"]
    b += [f"- **{a}:** {v}" for a, v in w["X"]]
    b += ["", f"## {Ic} ne demek?", "", w["D"]]
    if w["O"]: b += ["", "## Nereden geliyor?", "", w["O"]]
    b += ["", "## Deyimi kalıp gibi kullanın", "", "| Kalıp | Örnek |", "|---|---|"]
    b += [f"| **{k}** | *{en}* ({tr}) |" for k, en, tr in w["K"]]
    b += ["", f"## Çiçeklendirin: {I} ile 8 cümle", "", "Deyim sabit kalır, cümlenin geri kalanı değişir:", ""]
    for n, (en, tr) in enumerate(w["S"], 1):
        b += [f"{n}. {en}<br>", f"   ({tr})"]
    b += ["", "## Sık yapılan hatalar", ""] + [f"- {m}" for m in w["M"]]
    if w["R"]:
        b += ["", "## Benzer deyimler", ""]
        for sl, phr, tr, ex in w["R"]:
            link = sl if sl != "-" and (sl in slugs or sl in existing) else None
            if sl != "-" and not link: print("WARN nolink", w["slug"], sl)
            name = f"[{phr}](/blog/{link}/)" if link else phr
            b.append(f"- **{name}**: {tr}. *{ex}*")
    b += ["", "## Günlük hayatta ve iş İngilizcesinde", ""] + [f"- *{en}* ({tr})" for en, tr in w["B"]]
    b += ["", "## Kendini dene", ""] + [f"{n}. " + qq.replace("______", r"\_\_\_\_\_\_") for n, (qq, a) in enumerate(w["Q"], 1)]
    ans = " · ".join(f"{n}. {a}" for n, (qq, a) in enumerate(w["Q"], 1))
    b += ["", f'<details class="answers"><summary>Cevapları göster</summary><p>{ans}</p></details>', ""]
    open(os.path.join(out, f"{dt.strftime('%Y-%m-%d')}-{w['slug']}.md"), "w", encoding="utf-8").write("\n".join(b))
print(len(W), "idioms written")
