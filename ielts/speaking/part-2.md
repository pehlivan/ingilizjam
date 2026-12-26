---
layout: ielts
title: "IELTS Speaking Part 2 konu kartları ve örnek cevaplar"
description: "IELTS Speaking Part 2 için 12 konu kartı ve tam örnek cevaplar. 1 dakika hazırlık, 2 dakika konuşma için süreölçerle çalışın."
permalink: /ielts/speaking/part-2/
kisa: Part 2
arama: IELTS Speaking Part 2 konu kartları
menu: Part 2
bolum: speaking
sira: 3
yol: [[Sınav İngilizJam, /mutfaktakiler/sinav-ingilizjam], [IELTS, /ielts/], [Speaking, /ielts/speaking/]]
baslik: "IELTS Speaking Part 2: konu kartları ve örnek cevaplar"
ozet: Kartı alın, 1 dakika not tutun, 1-2 dakika kesintisiz konuşun. Aşağıda süreölçer ve 12 kart var.
etiket: [3-4 dakika, 12 kart, Süreölçerli]
---
{% assign konular = site.konusma | sort: "sira" %}
<div class="rnd" id="cue" hidden><p>Süreli çalışma</p><p class="rq" id="cq" lang="en"></p><ul id="cm" lang="en"></ul><p id="ce" lang="en"></p><p class="clock" id="cc" role="timer">1:00</p><p id="cs" aria-live="polite">Hazırlık: 1 dakika not alın.</p><p style="margin-top:14px"><button class="btn" type="button" id="cb">Başlat</button> <button class="btn ghost" type="button" id="cn">Başka kart</button></p></div>

## 1 dakikada nasıl hazırlanılır?

Cümle yazmayın, zaman yetmez. Karttaki her madde için **iki üç anahtar kelime** yazın. Bir de küçük bir hikâye ekleyin; ayrıntı, konuşmanızı uzatan şeydir.

- **Giriş:** *I'd like to talk about …* ile konuyu söyleyin.
- **Maddeler:** Karttaki sırayı izleyin, her maddeye 2-3 cümle ayırın.
- **Asıl puan burada:** Son maddeye, yani "explain why" kısmına en çok zamanı verin.
- **Süre kaldıysa:** O gün ne hissettiğinizi ya da sonradan ne değiştiğini anlatın.

Sınav görevlisi süre dolunca sizi durdurur. Bu kötü bir işaret değildir.

## 12 konu kartı

Önce kendiniz konuşun, sonra örnek cevaba bakın.

<div class="cardlist" id="cards" markdown="0">
{% for d in konular %}<details data-card><summary lang="en">{{ d.ielts.kart }}</summary><p lang="en" style="margin:6px 0 0">You should say:</p><ul lang="en">{% for m in d.ielts.maddeler %}<li>{{ m }}</li>{% endfor %}</ul><p class="son" lang="en">and explain {{ d.ielts.son }}.</p><details><summary>Örnek cevap</summary><div class="ans sample" lang="en">{% for c in d.ielts.cevap %}<p>{{ c }}</p>{% endfor %}</div></details><p class="kl">Bu konuda ısınma soruları: <a href="{{ d.url }}">{{ d.konu }}</a></p></details>
{% endfor %}</div>

## Cevabı olmayan 8 kart daha

Bunları örneğe bakmadan deneyin:

<ul lang="en" markdown="0">
<li>Describe a decision you are glad you made.</li>
<li>Describe a noisy or crowded place you had to spend time in.</li>
<li>Describe a skill an older person taught you.</li>
<li>Describe a day out that cost almost nothing.</li>
<li>Describe a problem you had with a phone or computer.</li>
<li>Describe a building in your city that you like.</li>
<li>Describe a goal you are still working towards.</li>
<li>Describe an occasion when you changed your opinion.</li>
</ul>

Kartınız bittikten sonra sınav, aynı konunun genel sorularıyla devam eder: [Part 3'e geçin](/ielts/speaking/part-3/).

<script>
(function(){
var g=function(i){return document.getElementById(i)},cs=[].slice.call(document.querySelectorAll('[data-card]')),t=null,end=0,faz=0,last=-1;
function show(s){g('cc').textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function reset(){clearInterval(t);t=null;faz=0;show(60);g('cs').textContent='Hazırlık: 1 dakika not alın.';g('cb').textContent='Başlat'}
function pick(){var i;do{i=Math.floor(Math.random()*cs.length)}while(i===last);last=i;var c=cs[i];g('cq').textContent=c.querySelector('summary').textContent;g('cm').innerHTML=c.querySelector('ul').innerHTML;g('ce').textContent=c.querySelector('.son').textContent;reset()}
function run(s){end=Date.now()+s*1000;clearInterval(t);show(s);t=setInterval(function(){var k=Math.max(0,Math.ceil((end-Date.now())/1000));show(k);if(k===0)next()},250)}
function next(){faz++;if(faz===1){g('cs').textContent='Hazırlık: 1 dakika not alın.';g('cb').textContent='Konuşmaya geç';run(60)}else if(faz===2){g('cs').textContent='Şimdi konuşun: en fazla 2 dakika.';g('cb').textContent='Bitir';run(120)}else{clearInterval(t);t=null;faz=0;g('cs').textContent='Süre bitti. Şimdi örnek cevabı aşağıda bulabilirsiniz.';g('cb').textContent='Yeniden başlat'}}
g('cb').addEventListener('click',next);g('cn').addEventListener('click',pick);pick();g('cue').hidden=false;
})();
</script>
