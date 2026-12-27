# usage: python3 gen.py <batch dir> <posts dir> <out dir>
import sys,glob,re,os
src,posts,out=sys.argv[1:4]
BOL=[(9,"İsimler, zamirler ve tanımlıklar"),(23,"Fiiller ve zamanlar"),(27,"Yardımcı fiiller ve modallar"),(34,"Fiil yapıları"),(39,"Sıfatlar ve zarflar"),(46,"Cümle yapıları"),(52,"Edatlar ve bağlaçlar"),(55,"Yazım ve noktalama")]
def bolum(n): return next(b for m,b in BOL if n<=m)
existing={re.sub(r'^\d{4}-\d\d-\d\d-','',os.path.basename(f))[:-3] for f in glob.glob(posts+'/*.md')}
L=[]
for f in sorted(glob.glob(src+'/g*.txt')):
    cur=None
    for line in open(f,encoding='utf-8'):
        line=line.rstrip('\n')
        if line.startswith('@@ '):
            n,slug,kisa,title,desc=[x.strip() for x in line[3:].split('|')]
            cur=dict(n=int(n),slug=slug,kisa=kisa,title=title,desc=desc,body=[],q=[],l=[]);L.append(cur)
        elif cur is None: continue
        elif line.startswith('Q: '): cur['q'].append([x.strip() for x in line[3:].rsplit('|',1)])
        elif line.startswith('L: '): cur['l'].append([x.strip() for x in line[3:].split('|',1)])
        else: cur['body'].append(line)
slugs={x['slug'] for x in L}|existing
errs=[]
for x in L:
    if x['slug'] in existing and x['slug']!='in-on-at': errs.append(('exists',x['slug']))
    if len(x['q'])<5: errs.append(('q',x['slug'],len(x['q'])))
    if len(x['l'])<1: errs.append(('l',x['slug']))
    for s,_ in x['l']:
        if s not in slugs: errs.append(('link',x['slug'],s))
    for s in re.findall(r'\]\(/blog/([^/)]+)/\)','\n'.join(x['body'])):
        if s not in slugs: errs.append(('inline',x['slug'],s))
    if not any(b.startswith('> **Kısaca:**') for b in x['body']): errs.append(('kisaca',x['slug']))
if errs:
    for e in errs: print(e)
    sys.exit(1)
os.makedirs(out,exist_ok=True)
for x in L:
    body=x['body']
    while body and not body[-1].strip(): body.pop()
    h2=[b[3:] for b in body if b.startswith('## ')]
    i=next(k for k,b in enumerate(body) if b.startswith('> **Kısaca:**'))
    bd=['','## Bu derste','']+['- '+h for h in h2]+['- Kendini dene: %d soruluk alıştırma'%len(x['q'])]
    body=body[:i+1]+bd+body[i+1:]
    q=['','## Kendini dene','']+['%d. %s'%(k+1,a) for k,(a,b) in enumerate(x['q'])]
    q+=['','<details class="answers"><summary>Cevapları göster</summary><p>'+' · '.join('%d. %s'%(k+1,b) for k,(a,b) in enumerate(x['q']))+'</p></details>']
    l=['','## İlgili Kavanoz yazıları','']
    for s,t in x['l']:
        a,_,b=t.partition(':')
        l.append('- [%s](/blog/%s/)%s'%(a.strip(),s,(':'+b) if b else ''))
    mins=x['n']
    fm=['---','layout: post','title: "%s"'%x['title'].replace('"','\\"'),'category: Gramer','ders: %d'%x['n'],'kisa: "%s"'%x['kisa'],'bolum: "%s"'%bolum(x['n']),'date: 2026-12-12 %02d:%02d:00 +0300'%(2-(mins-1)//60, 59-(mins-1)%60),'description: "%s"'%x['desc'].replace('"','\\"'),'---']
    open(os.path.join(out,'2026-12-12-%s.md'%x['slug']),'w',encoding='utf-8').write('\n'.join(fm+body+q+l)+'\n')
print(len(L),'lessons', sorted(x['n'] for x in L))
