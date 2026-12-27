import sys, glob, json, os, re, datetime
src_dir, out_dir = sys.argv[1], sys.argv[2]
words = []
for f in sorted(glob.glob(src_dir + "/w*.txt")):
    cur = None
    for raw in open(f, encoding="utf-8"):
        line = raw.rstrip("\n")
        if not line.strip(): continue
        if line.startswith("@"):
            p = [x.strip() for x in line[1:].split("|")]
            cur = dict(slug=p[0], word=p[1], mean=p[2], ipa=p[3], ok=p[4], forms=p[5],
                       fam=[x.strip() for x in p[6].split(";")] if len(p) > 6 and p[6] else [],
                       D="", C=[], M=[], B=[], Q=[])
            words.append(cur); continue
        k, v = line[:2], line[2:].strip()
        parts = [x.strip() for x in v.split(" | ")]
        if k == "D:": cur["D"] = v
        elif k == "C:": cur["C"].append(parts)
        elif k == "M:": cur["M"].append(v)
        elif k == "B:": cur["B"].append(parts)
        elif k == "Q:": cur["Q"].append(parts)
        else: raise SystemExit(f"bad line in {f}: {line}")
errs = []
for w in words:
    if len(w["C"]) != 8 or any(len(c) != 4 for c in w["C"]): errs.append((w["slug"], "C", len(w["C"])))
    if len(w["Q"]) != 3 or any(len(q) != 2 for q in w["Q"]): errs.append((w["slug"], "Q"))
    if len(w["B"]) < 2 or any(len(b) != 2 for b in w["B"]): errs.append((w["slug"], "B"))
    if not w["D"]: errs.append((w["slug"], "D"))
if errs: raise SystemExit(f"errors: {errs}")
words.sort(key=lambda w: w["word"].lower())
base = datetime.datetime.fromisoformat(sys.argv[3])  # newest timestamp, Istanbul time
def strip(s): return re.sub(r"\*\*|\*", "", s)
for i, w in enumerate(words):
    t = base - datetime.timedelta(seconds=i)
    W = w["word"]
    c1, c2 = strip(w["C"][0][0]), strip(w["C"][1][0])
    title = f"{W} ne demek? Anlamı, kelime ortakları ve örnek cümleler"
    desc = f"{W} ne demek, nasıl kullanılır? {W} anlamı ({w['mean']}), okunuşu, en sık kullanılan 8 kelime ortağı ({c1}, {c2}…) ve iş İngilizcesinden örnekler."
    b = [f"**{W}** (fiil): {w['mean']}", "",
         f"- **Okunuşu:** /{w['ipa']}/, \"{w['ok']}\"",
         f"- **Çekimi:** {w['forms']}"]
    if w["fam"]:
        fam = " · ".join(f"{x.split(':')[0].strip()} ({x.split(':',1)[1].strip()})" for x in w["fam"])
        b.append(f"- **Kelime ailesi:** {fam}")
    b += ["", f"## {W} ne demek?", "", w["D"], "",
          f"## Çiçeklendirin: {W} ile 8 kelime ortağı", "",
          "Fiil sabit kalır, ona eşlik eden kelime değişir:", ""]
    for n, (c, tr, en, entr) in enumerate(w["C"], 1):
        b += [f"{n}. {c}: {tr}<br>", f"   *{en}* ({entr})"]
    if w["M"]:
        b += ["", "## Sık yapılan hatalar", ""] + [f"- {m}" for m in w["M"]]
    b += ["", f"## İş İngilizcesinde {W}", ""] + [f"- *{en}* ({tr})" for en, tr in w["B"]]
    b += ["", "## Kendini dene", ""] + [f"{n}. " + q.replace("______", r"\_\_\_\_\_\_") for n, (q, a) in enumerate(w["Q"], 1)]
    ans = " · ".join(f"{n}. {a}" for n, (q, a) in enumerate(w["Q"], 1))
    b += ["", f'<details class="answers"><summary>Cevapları göster</summary><p>{ans}</p></details>', ""]
    fm = (f"---\nlayout: post\ntitle: {json.dumps(title, ensure_ascii=False)}\ncategory: Kelime\n"
          f"date: {t.strftime('%Y-%m-%d %H:%M:%S')} +0300\ndescription: {json.dumps(desc, ensure_ascii=False)}\n---\n")
    p = f"{out_dir}/{t.strftime('%Y-%m-%d')}-{w['slug']}.md"
    assert not glob.glob(f"{out_dir}/*-{w['slug']}.md"), w["slug"]
    open(p, "w", encoding="utf-8").write(fm + "\n".join(b))
print(len(words), "words written")
