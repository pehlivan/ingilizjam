import os as _os
REPO=_os.path.dirname(_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))))
import re, glob, os, collections
rows = []
for l in open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'liste-200.txt')):
    m = re.match(r'\s*(\d+)\s+(\S+)\s+(\S+(?: \*)?)\s+(\S+(?: \*)?)\s+(\S+)\s*$', l)
    if m: rows.append([m.group(2).lower(), m.group(3).lower(), m.group(4).lower()])
fix = {'abide': ('abided / abode', 'abided / abode'), 'alight': ('alighted / alit', 'alighted / alit'), 'bind': ('bound', 'bound'),
 'clothe': ('clothed / clad', 'clothed / clad'), 'melt': ('melted', 'melted (molten: sıfat)'), 'shear': ('sheared', 'shorn / sheared'),
 'spin': ('spun', 'spun'), 'stick': ('stuck', 'stuck'), 'thrive': ('thrived / throve', 'thrived / thriven'), 'wend': ('wended', 'wended'),
 'zinc': ('zinced', 'zinced'), 'bid': ('bid', 'bid'), 'get': ('got', 'got (AmE: gotten)'), 'dive': ('dived / dove', 'dived'),
 'burn': ('burnt / burned', 'burnt / burned'), 'dream': ('dreamt / dreamed', 'dreamt / dreamed'), 'learn': ('learnt / learned', 'learnt / learned'),
 'lean': ('leant / leaned', 'leant / leaned'), 'leap': ('leapt / leaped', 'leapt / leaped'), 'smell': ('smelt / smelled', 'smelt / smelled'),
 'spell': ('spelt / spelled', 'spelt / spelled'), 'spill': ('spilt / spilled', 'spilt / spilled'), 'spoil': ('spoilt / spoiled', 'spoilt / spoiled'),
 'kneel': ('knelt / kneeled', 'knelt / kneeled'), 'knit': ('knitted / knit', 'knitted / knit'), 'fit': ('fitted / fit', 'fitted / fit'),
 'strip': ('stripped', 'stripped'), 'vex': ('vexed', 'vexed'), 'prove': ('proved', 'proven / proved'), 'mow': ('mowed', 'mown / mowed'),
 'sew': ('sewed', 'sewn / sewed'), 'sow': ('sowed', 'sown / sowed'), 'saw': ('sawed', 'sawn / sawed'), 'shave': ('shaved', 'shaved / shaven'),
 'swell': ('swelled', 'swollen / swelled'), 'sneak': ('sneaked / snuck', 'sneaked / snuck'), 'dwell': ('dwelt / dwelled', 'dwelt / dwelled'),
 'light': ('lit / lighted', 'lit / lighted'), 'speed': ('sped / speeded', 'sped / speeded'), 'spit': ('spat / spit', 'spat / spit'),
 'sweat': ('sweated / sweat', 'sweated / sweat'), 'wet': ('wet / wetted', 'wet / wetted'), 'wed': ('wed / wedded', 'wed / wedded'),
 'bust': ('bust / busted', 'bust / busted'), 'strive': ('strove / strived', 'striven / strived'), 'hang': ('hung', 'hung'),
 'stride': ('strode', 'stridden'), 'sunburn': ('sunburnt / sunburned', 'sunburnt / sunburned'), 'awake': ('awoke', 'awoken'),
 'be': ('was / were', 'been'), 'lie': ('lay', 'lain'), 'shine': ('shone', 'shone'), 'quit': ('quit', 'quit')}
mean = {}
for f in glob.glob(REPO+'/_posts/*.md'):
    s = re.sub(r'^\d{4}-\d\d-\d\d-|\.md$', '', os.path.basename(f))
    t = open(f, encoding='utf-8').read()
    m = re.search(r'^\*\*.+?\*\* \((?:modal )?fiil\): (.+)$', t, re.M)
    if m and 'tur: Fiil' in t: mean[s] = m.group(1)
out = []
for v, a, b in rows:
    if v in fix: a, b = fix[v]
    a, b = a.replace(' *', ''), b.replace(' *', '')
    tr = mean.get(v)
    if not tr: print('NO MEAN', v); tr = ''
    tr = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', tr).replace('*', '')
    tr = '; '.join(p.strip() for p in tr.split(';')[:2])
    f1 = lambda x: {w.split(' (')[0].strip() for w in x.split('/')}
    A, B, C = {v}, f1(a), f1(b)
    pat = 'aaa' if (A & B and B & C) else 'abb' if B & C else 'aba' if A & C else 'abc'
    out.append((v, a, b, tr, pat))
print(collections.Counter(p[4] for p in out))
q = lambda s: '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'
with open(REPO+'/_data/duzensiz_fiiller.yml', 'w', encoding='utf-8') as w:
    w.write("# Düzensiz fiiller tablosu (/duzensiz-fiiller/). k: kalıp (aaa: üçü aynı, abb: V2=V3, aba: V1=V3, abc: üçü farklı)\n")
    for v, a, b, tr, pat in out:
        w.write(f"- v: {v}\n  v2: {q(a)}\n  v3: {q(b)}\n  tr: {q(tr)}\n  k: {pat}\n")
