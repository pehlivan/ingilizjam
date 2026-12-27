// Sayfanın masaüstü ve mobil ekran görüntüsünü alır.
// Kullanım (repo kökünden, önce kontrol.py ile derleyin):
//   (cd /tmp/ingilizjam-site && python3 -m http.server 8765 >/dev/null 2>&1 &)
//   node araclar/kontrol/onizleme.js /blog/go/ /duzensiz-fiiller/
//   pkill -f "http.server 8765"
// Görüntüler /tmp/onizleme-*.png olarak kaydedilir. Google Fonts ve YouTube istekleri engellenir.
const {chromium, devices} = require('playwright');
(async () => {
  const yollar = process.argv.slice(2).length ? process.argv.slice(2) : ['/'];
  const b = await chromium.launch(), hatalar = [];
  for (const [ad, opt] of [['masaustu', {viewport: {width: 1280, height: 900}}], ['mobil', devices['iPhone 13']]]) {
    const p = await b.newPage(opt);
    p.on('pageerror', e => hatalar.push(e.message));
    await p.route(/fonts|youtube/, r => r.abort());
    for (const y of yollar) {
      await p.goto('http://localhost:8765' + y);
      const dosya = `/tmp/onizleme-${ad}-${y.replace(/\W+/g, '_') || 'ana'}.png`;
      await p.screenshot({path: dosya});
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      console.log(dosya, ad === 'mobil' && sw > 400 ? 'YATAY TAŞMA: ' + sw : '');
    }
  }
  console.log('JS hataları:', hatalar.length ? hatalar : 'yok');
  await b.close();
})();
