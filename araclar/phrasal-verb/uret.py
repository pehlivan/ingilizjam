import sys, glob, os, re
from datetime import datetime, timedelta
src, out, newest = sys.argv[1], sys.argv[2], datetime.fromisoformat(sys.argv[3])
words, cur = [], None
for f in sorted(glob.glob(os.path.join(src, "p*.txt"))):
    for line in open(f, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip(): continue
        if line.startswith("@"):
            p = line[1:].split("|")
            assert len(p) in (7, 8), line
            cur = dict(slug=p[0], pv=p[1], mean=p[2], pron=p[3], forms=p[4], sep=p[5], stress=p[6],
                       noun=p[7] if len(p) > 7 else "", D="", A=[], N=[], S=[], M=[], R=[], B=[], Q=[])
            words.append(cur); continue
        k, v = line[:2], line[2:].strip()
        parts = [x.strip() for x in v.split(" | ")]
        if k == "D:": cur["D"] = v
        elif k in ("N:", "M:"): cur[k[0]].append(v)
        elif k in ("A:", "S:", "R:", "B:", "Q:"): cur[k[0]].append(parts)
        else: raise SystemExit("bad line: " + line)
existing = {re.sub(r"^\d{4}-\d\d-\d\d-|\.md$", "", os.path.basename(f)) for f in glob.glob(os.path.join(out, "*.md"))}
slugs = {w["slug"] for w in words}
errs = []
for w in words:
    if len(w["S"]) != 8 or any(len(s) != 2 for s in w["S"]): errs.append((w["slug"], "S", len(w["S"])))
    if len(w["Q"]) != 3 or any(len(q) != 2 for q in w["Q"]): errs.append((w["slug"], "Q"))
    if not w["D"] or not w["M"] or not w["B"] or not w["N"] or not w["A"]: errs.append((w["slug"], "DMBNA"))
    if any(len(a) != 3 for a in w["A"]): errs.append((w["slug"], "A"))
    if any(len(r) != 4 for r in w["R"]): errs.append((w["slug"], "R"))
    if any(len(b) != 2 for b in w["B"]): errs.append((w["slug"], "B"))
    if w["slug"] in existing: errs.append((w["slug"], "exists"))
if len(slugs) != len(words): errs.append("dup slugs")
if errs: print(errs); sys.exit(1)
order = sorted([w["slug"] for w in words] + ["set-up"])
def q(s): return s.replace('"', '\\"')
for w in words:
    i = order.index(w["slug"]); dt = newest - timedelta(seconds=i)
    P = w["pv"]; Pc = P[0].upper() + P[1:]
    multi = len(w["A"]) > 1
    title = f"{Pc} ne demek? {'Anlamları' if multi else 'Anlamı'}, kullanımı ve 8 örnek cümle"
    desc = f"{P} ne demek, nasıl kullanılır? {P}: {w['mean']}. {'Anlamları' if multi else 'Anlamı'}, cümledeki yeri, 8 örnek cümle, iş İngilizcesi ve mini test."
    b = ["---", "layout: post", f'title: "{q(title)}"', "category: Kalıp", "tur: Phrasal verb",
         f"date: {dt.strftime('%Y-%m-%d %H:%M:%S')} +0300", f'description: "{q(desc)}"', "---",
         f"**{P}** (phrasal verb): {w['mean']}", "",
         f"- **Okunuşu:** \"{w['pron']}\" (vurgu **{w['stress']}**'ta)" if False else f"- **Okunuşu:** \"{w['pron']}\" (vurgu: **{w['stress']}**)",
         f"- **Çekimi:** {w['forms']}",
         f"- **Ayrılabilir mi?** {w['sep']}"]
    if w["noun"]: b.append(f"- **İsim hali:** {w['noun']}")
    b += ["", f"## {Pc} ne demek?", "", w["D"]]
    if multi:
        b += ["", "## Anlamları", "", "| Anlam | Örnek |", "|---|---|"]
        b += [f"| {m} | *{en}* ({tr}) |" for m, en, tr in w["A"]]
    else:
        m, en, tr = w["A"][0]
        b += ["", f"*{en}* ({tr})"]
    b += ["", "## Nesne nereye gelir?", ""] + [f"- {n}" for n in w["N"]]
    b += ["", f"## Çiçeklendirin: {P} ile 8 cümle", "", "Phrasal verb sabit kalır, cümlenin geri kalanı değişir:", ""]
    for n, (en, tr) in enumerate(w["S"], 1):
        b += [f"{n}. {en}<br>", f"   ({tr})"]
    b += ["", "## Sık yapılan hatalar", ""] + [f"- {m}" for m in w["M"]]
    if w["R"]:
        b += ["", "## Benzer phrasal verb'ler", ""]
        for sl, phr, tr, ex in w["R"]:
            link = sl if sl != "-" and (sl in slugs or sl in existing) else None
            if sl != "-" and not link: print("WARN nolink", w["slug"], sl)
            name = f"[{phr}](/blog/{link}/)" if link else phr
            b.append(f"- **{name}**: {tr}. *{ex}*")
    b += ["", f"## İş İngilizcesinde {P}", ""] + [f"- *{en}* ({tr})" for en, tr in w["B"]]
    b += ["", "## Kendini dene", ""] + [f"{n}. " + qq.replace("______", r"\_\_\_\_\_\_") for n, (qq, a) in enumerate(w["Q"], 1)]
    ans = " · ".join(f"{n}. {a}" for n, (qq, a) in enumerate(w["Q"], 1))
    b += ["", f'<details class="answers"><summary>Cevapları göster</summary><p>{ans}</p></details>', ""]
    open(os.path.join(out, f"{dt.strftime('%Y-%m-%d')}-{w['slug']}.md"), "w", encoding="utf-8").write("\n".join(b))
i = order.index("set-up"); print("SETUP", (newest - timedelta(seconds=i)).strftime("%Y-%m-%d %H:%M:%S +0300"))
print(len(words), "phrasal verbs written")
