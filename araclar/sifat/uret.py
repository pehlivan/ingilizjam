import sys, glob, os, re
from datetime import datetime, timedelta
src, out, newest = sys.argv[1], sys.argv[2], datetime.fromisoformat(sys.argv[3])
words, cur = [], None
for f in sorted(glob.glob(os.path.join(src, "a*.txt"))):
    for line in open(f, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip(): continue
        if line.startswith("@"):
            p = line[1:].split("|")
            assert len(p) in (6, 7), line
            cur = dict(slug=p[0], adj=p[1], preps=p[2], mean=p[3], ipa=p[4], pron=p[5],
                       fam=[x.strip() for x in p[6].split(";")] if len(p) > 6 and p[6] else [],
                       K="", D="", P=[], S=[], M=[], R=[], B=[], Q=[])
            words.append(cur); continue
        k, v = line[:2], line[2:].strip()
        parts = [x.strip() for x in v.split(" | ")]
        if k == "K:": cur["K"] = v
        elif k == "D:": cur["D"] = v
        elif k == "M:": cur["M"].append(v)
        elif k in ("P:", "S:", "R:", "B:", "Q:"): cur[k[0]].append(parts)
        else: raise SystemExit("bad line: " + line)
existing = {re.sub(r"^\d{4}-\d\d-\d\d-|\.md$", "", os.path.basename(f)) for f in glob.glob(os.path.join(out, "*.md"))}
slugs = {w["slug"] for w in words}
errs = []
for w in words:
    if len(w["S"]) != 8 or any(len(s) != 2 for s in w["S"]): errs.append((w["slug"], "S", len(w["S"])))
    if len(w["Q"]) != 3 or any(len(q) != 2 for q in w["Q"]): errs.append((w["slug"], "Q"))
    if not w["K"] or not w["D"] or not w["M"] or not w["B"]: errs.append((w["slug"], "KDMB"))
    if any(len(p) != 4 for p in w["P"]) or len(w["P"]) == 1: errs.append((w["slug"], "P"))
    if any(len(r) != 4 for r in w["R"]): errs.append((w["slug"], "R"))
    if any(len(b) != 2 for b in w["B"]): errs.append((w["slug"], "B"))
    if w["slug"] in existing: errs.append((w["slug"], "exists"))
    for f in w["fam"]:
        if ":" not in f: errs.append((w["slug"], "fam", f))
if len(slugs) != len(words): errs.append("dup slugs")
if errs: print(errs); sys.exit(1)
order = sorted([w["slug"] for w in words] + ["angry-with-about"])
def q(s): return s.replace('"', '\\"')
for w in words:
    i = order.index(w["slug"]); dt = newest - timedelta(seconds=i)
    A = w["adj"]; ph = f"{A} {w['preps']}"; Ph = ph[0].upper() + ph[1:]
    multi = " / " in w["preps"]
    title = f"{Ph} ne demek? Hangi edat, anlamı ve 8 örnek cümle" if multi else f"{Ph} ne demek? Anlamı, kullanımı ve 8 örnek cümle"
    desc = f"{ph} ne demek, nasıl kullanılır? {A}: {w['mean']}. Doğru edat, 8 örnek cümle, sık yapılan hatalar ve mini test."
    b = ["---", "layout: post", f'title: "{q(title)}"', "category: Kelime", "tur: Sıfat",
         f"date: {dt.strftime('%Y-%m-%d %H:%M:%S')} +0300",
         f'description: "{q(desc)}"', "---",
         f"**{A}** (sıfat): {w['mean']}", "",
         f"- **Okunuşu:** /{w['ipa']}/, \"{w['pron']}\""]
    if multi and w["P"]:
        b.append("- **Edatları:** " + " · ".join(f"{A} **{p[0]}**" for p in w["P"]))
    b.append(f"- **Kalıp:** {w['K']}")
    if w["fam"]:
        b.append("- **Kelime ailesi:** " + " · ".join(f"{x.split(':',1)[0].strip()} ({x.split(':',1)[1].strip()})" for x in w["fam"]))
    b += ["", f"## {Ph} ne demek?", "", w["D"]]
    if w["P"]:
        b += ["", "## Hangi edat?", "", "| Edat | Ne zaman? | Örnek |", "|---|---|---|"]
        b += [f"| **{p[0]}** | {p[1]} | *{p[2]}* ({p[3]}) |" for p in w["P"]]
    b += ["", f"## Çiçeklendirin: {ph} ile 8 cümle", "", "Kalıp sabit kalır, cümlenin geri kalanı değişir:", ""]
    for n, (en, tr) in enumerate(w["S"], 1):
        b += [f"{n}. {en}<br>", f"   ({tr})"]
    b += ["", "## Sık yapılan hatalar", ""] + [f"- {m}" for m in w["M"]]
    if w["R"]:
        b += ["", "## Benzer kalıplar", ""]
        for sl, phr, tr, ex in w["R"]:
            link = sl if sl != "-" and (sl in slugs or sl in existing or sl == "angry-with-about") else None
            if sl != "-" and not link: print("WARN nolink", w["slug"], sl)
            name = f"[{phr}](/blog/{link}/)" if link else phr
            b.append(f"- **{name}**: {tr}. *{ex}*")
    b += ["", f"## İş İngilizcesinde {A}", ""] + [f"- *{en}* ({tr})" for en, tr in w["B"]]
    b += ["", "## Kendini dene", ""] + [f"{n}. " + qq.replace("______", r"\_\_\_\_\_\_") for n, (qq, a) in enumerate(w["Q"], 1)]
    ans = " · ".join(f"{n}. {a}" for n, (qq, a) in enumerate(w["Q"], 1))
    b += ["", f'<details class="answers"><summary>Cevapları göster</summary><p>{ans}</p></details>', ""]
    open(os.path.join(out, f"{dt.strftime('%Y-%m-%d')}-{w['slug']}.md"), "w", encoding="utf-8").write("\n".join(b))
i = order.index("angry-with-about"); print("ANGRY", (newest - timedelta(seconds=i)).strftime("%Y-%m-%d %H:%M:%S +0300"))
print(len(words), "adjectives written")
