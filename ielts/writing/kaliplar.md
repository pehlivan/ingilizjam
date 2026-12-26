---
layout: ielts
title: "IELTS Writing kalıpları: 25 bağlaç ve geçiş ifadesi"
description: "IELTS Writing için 25 bağlaç ve kalıp: zıtlık, sebep, amaç, koşul, vurgu ve sonuç. Örnek cümleler, Türkçe çeviriler ve YDS anlatımları."
permalink: /ielts/writing/kaliplar/
kisa: Kalıplar
arama: IELTS Writing kalıpları
menu: Kalıplar
bolum: writing
sira: 5
yol: [[Sınav İngilizJam, /mutfaktakiler/sinav-ingilizjam], [IELTS, /ielts/], [Writing, /ielts/writing/]]
baslik: IELTS Writing için 25 kalıp
ozet: Aynı bağlaçlar YDS'de de karşınıza çıkar. Bir kez öğrenin, iki sınavda kullanın.
etiket: [5 işlev, 25 kalıp]
gruplar:
  - ad: Zıtlık kurmak
    kalip:
      - ["Although …, …", "Although cars are convenient, they pollute the air.", "Arabalar kullanışlı olsa da havayı kirletiyor.", /yds/although/]
      - ["Despite …, …", "Despite the high cost, many students go abroad.", "Yüksek maliyete rağmen birçok öğrenci yurt dışına gidiyor.", /yds/despite-in-spite-of/]
      - ["…, whereas …", "Buses are cheap, whereas taxis are expensive.", "Otobüsler ucuzdur, taksiler ise pahalı."]
      - ["However, …", "The plan is popular. However, it is expensive.", "Plan seviliyor. Ancak pahalı.", /blog/conjunctive-adverbs/]
      - ["On the other hand, …", "On the other hand, some people prefer silence.", "Diğer yandan bazı insanlar sessizliği tercih eder."]
  - ad: Sebep ve sonuç anlatmak
    kalip:
      - ["As a result, …", "Rents are rising. As a result, families are moving out.", "Kiralar artıyor. Bunun sonucunda aileler taşınıyor."]
      - ["so … that …", "The city is so crowded that parking is impossible.", "Şehir o kadar kalabalık ki park etmek imkânsız.", /yds/so-that-such-that/]
      - ["The more …, the more …", "The more people read, the more they learn.", "İnsanlar ne kadar çok okursa o kadar çok öğrenir.", /yds/the-more-the-more/]
      - ["be caused by", "Many accidents are caused by tired drivers.", "Birçok kazaya yorgun sürücüler neden oluyor.", /blog/passive-voice/]
      - ["This leads to …", "This leads to higher prices.", "Bu, daha yüksek fiyatlara yol açar.", /blog/lead/]
  - ad: Amaç ve koşul belirtmek
    kalip:
      - ["in order to …", "Cities need more parks in order to stay cool.", "Şehirlerin serin kalmak için daha çok parka ihtiyacı var.", /yds/so-that-in-order-to/]
      - ["…, so that …", "Schools should open early so that parents can work.", "Ebeveynler çalışabilsin diye okullar erken açılmalı.", /yds/so-that-in-order-to/]
      - ["Unless …, …", "Unless we act now, the problem will grow.", "Şimdi harekete geçmezsek sorun büyüyecek.", /yds/unless/]
      - ["provided that …", "Tourism is useful provided that it is well managed.", "Turizm, iyi yönetilmesi şartıyla yararlıdır.", /yds/provided-that-as-long-as/]
      - ["If …, … would …", "If tickets were cheaper, more people would use trains.", "Biletler daha ucuz olsa daha çok insan tren kullanırdı.", /blog/conditionals-second-third/]
  - ad: Fikir eklemek ve vurgulamak
    kalip:
      - ["not only … but also …", "Sport improves not only health but also confidence.", "Spor sadece sağlığı değil, özgüveni de geliştirir.", /yds/not-only-but-also/]
      - ["It is believed that …", "It is believed that early education matters most.", "En çok erken eğitimin önemli olduğuna inanılıyor.", /yds/it-is-believed-that/]
      - ["Furthermore, …", "Furthermore, online courses are flexible.", "Ayrıca çevrim içi kurslar esnektir.", /blog/conjunctive-adverbs/]
      - ["In particular, …", "In particular, older people need this service.", "Özellikle yaşlıların bu hizmete ihtiyacı var."]
      - ["For example, …", "For example, Izmir has built new cycle paths.", "Örneğin İzmir yeni bisiklet yolları yaptı."]
  - ad: Görüş ve sonuç yazmak
    kalip:
      - ["In my view, …", "In my view, both sides have a point.", "Bana göre iki taraf da haklı."]
      - ["I agree that …", "I agree that children need more free time.", "Çocukların daha çok boş zamana ihtiyacı olduğuna katılıyorum."]
      - ["It is true that …, but …", "It is true that exams are stressful, but they are fair.", "Sınavların stresli olduğu doğru ama adiller."]
      - ["In conclusion, …", "In conclusion, the benefits are greater than the risks.", "Sonuç olarak yararlar risklerden büyük."]
      - ["should therefore …", "Governments should therefore invest in teachers.", "Bu nedenle devletler öğretmenlere yatırım yapmalı.", /blog/should/]
---
{% for g in page.gruplar %}
## {{ g.ad }}

<ol markdown="0">{% for k in g.kalip %}<li><span class="no">{{ forloop.index }}</span><div><p class="en" lang="en">{{ k[0] }}</p><p lang="en" style="margin:2px 0 0">{{ k[1] }}</p><p class="tr">{{ k[2] }}{% if k[3] %} · <a href="{{ k[3] }}">{% if k[3] contains "/yds/" %}YDS anlatımı{% else %}Konu anlatımı{% endif %}</a>{% endif %}</p></div></li>{% endfor %}</ol>
{% endfor %}

## Kullanırken dikkat edin

- Her cümleye bağlaç koymayın. Paragraf başına iki üç tane yeterlidir.
- *Despite* sonrası isim ya da -ing, *although* sonrası tam cümle gelir.
- *However* yeni cümle başlatır ve ardından virgül alır.
- Bir kalıbı [Flower Method](/flower-method/) ile beş farklı sonla yazın, sonra [Task 2](/ielts/writing/task-2/) yazınızda kullanın.
