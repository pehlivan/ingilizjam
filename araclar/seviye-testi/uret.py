import json,glob,re,sys
import os as _os
REPO=_os.path.dirname(_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))))
posts=REPO+'/_posts/'
def label(slug):
    f=glob.glob(posts+'[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]-'+slug+'.md')
    assert len(f)==1,slug
    t=re.search(r'^title: "(.*)"',open(f[0]).read(),re.M).group(1)
    return t.split(' ne demek')[0].split(':')[0]
Q=[]
for l in open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'sorular.txt'),encoding='utf-8'):
    p=l.rstrip('\n').split('|')
    q=[int(p[0]),p[1],p[2:6]]
    if p[6]: q+= [p[6],label(p[6])]
    Q.append(q)
REC={0:'be have do want can thank-you-for',1:'i-used-to im-looking-forward-to afraid-of piece-of-cake find-out',
2:'if-i-were-you get-used-to put-off break-the-ice responsible-for',3:'i-should-have carry-out come-up-with the-elephant-in-the-room cut-corners',
4:'bite-the-bullet iron-out hammer-out scale-up take-with-a-pinch-of-salt'}
R=[[[s,label(s)] for s in REC[k].split()] for k in range(5)]
js='/* İngilizJam seviye testi soru havuzu: [seviye, soru, [doğru, yanlış, yanlış, yanlış], Kavanoz yazısı, etiket] */\nwindow.IJ_QUIZ='+json.dumps({'q':Q,'rec':R},ensure_ascii=False,separators=(',',':')).replace('],[','],\n[')+';\n'
open(REPO+'/assets/js/quiz-data.js','w',encoding='utf-8').write(js)
print(len(Q))
