---
layout: ielts
title: "IELTS Speaking Part 3 soruları ve örnek cevaplar"
description: "IELTS Speaking Part 3 için 12 konuda 24 tartışma sorusu, Türkçe çevirileri ve 4 tam örnek cevap. Fikir, neden, örnek yapısıyla uzun cevap verin."
permalink: /ielts/speaking/part-3/
kisa: Part 3
arama: IELTS Speaking Part 3
menu: Part 3
bolum: speaking
sira: 4
yol: [[Sınav İngilizJam, /mutfaktakiler/sinav-ingilizjam], [IELTS, /ielts/], [Speaking, /ielts/speaking/]]
baslik: "IELTS Speaking Part 3: tartışma soruları"
ozet: Sorular artık sizinle değil, toplumla ilgili. Doğru cevap yok; fikrinizi ne kadar iyi açıkladığınız önemli.
etiket: [4-5 dakika, 12 konu, 24 soru]
ornekler:
  - q: How have eating habits changed in your country?
    a: "I'd say the biggest change is speed. In my grandparents' time, dinner was cooked at home and everyone waited for each other. These days, people work longer hours, so they order food or eat separately. Having said that, weekend breakfasts are still a big family event in Turkey, so I don't think the tradition has disappeared completely."
  - q: Is it better to have one job for life or to change jobs often?
    a: "It depends on the person, but I tend to think that changing jobs a few times is healthy. You learn how different companies work, and you find out what you're really good at. On the other hand, if someone moves every six months, they never see the results of their work. So for me, the ideal would be somewhere in the middle."
  - q: Has technology made friendships stronger or weaker?
    a: "Both, in a way. It's much easier to stay in touch with someone who lives far away. My best friend moved to Canada, for instance, and we still talk every week. The problem is that we sometimes replace real meetings with quick messages. So technology can support a friendship, but I doubt that it can build one on its own."
  - q: What problems can tourism cause for local people?
    a: "The most obvious one is probably the cost of living. When apartments are rented to tourists, local families often can't afford to stay in the center. There's also the pressure on water and roads during the summer. If local governments limited the number of short-term rentals, I think some of these problems would be reduced."
---
{% assign konular = site.konusma | sort: "sira" %}
## Uzun ve düzenli cevap için dört adım

- **Fikir:** *I'd say …* / *I tend to think that …*
- **Neden:** *The main reason is that …*
- **Örnek:** *For instance, in my country …*
- **Diğer taraf:** *On the other hand …* / *Having said that, …*

Hedef 4-6 cümledir. Kendinizden değil, **genel olarak insanlardan** söz edin: *I like …* yerine *Many people prefer …* deyin.

## 4 örnek cevap

<div class="cardlist" markdown="0">
{% for o in page.ornekler %}<details{% if forloop.first %} open{% endif %}><summary lang="en">{{ o.q }}</summary><div class="ans" style="margin-bottom:14px"><p lang="en">{{ o.a }}</p></div></details>
{% endfor %}</div>

## Konulara göre 24 soru

<div class="cardlist" markdown="0">
{% for d in konular %}<details><summary>{{ d.konu }}</summary><ol>{% for q in d.ielts.part3 %}<li><span class="no">{{ forloop.index }}</span><div><p class="en" lang="en">{{ q.en }}</p><p class="tr">{{ q.tr }}</p></div></li>{% endfor %}</ol><p class="kl">Konu kartı ve ısınma soruları: <a href="{{ d.url }}">{{ d.konu }}</a></p></details>
{% endfor %}</div>

## Fikriniz yoksa ne yapmalı?

Susmak yerine soruyu küçültün. Bir ülke yerine şehrinizden, bütün insanlar yerine ailenizden örnek verin. Zaman kazandıran cümleler için [Kalıplar](/ielts/speaking/kaliplar/) sayfasına bakın.
