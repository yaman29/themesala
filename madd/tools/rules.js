// يحدّث أسماء الأحكام في data/pages.json من tajweed.js دون إعادة قياس الصوت
const fs = require('fs'), p = __dirname + '/../data/pages.json', { tag } = require('../tajweed.js'), D = JSON.parse(fs.readFileSync(p)); let miss = 0;
for (const y of D.ayat) { const T = new Map(tag(y.text, '2:' + y.a).events.map(e => [e.type + e.a, e])); y.ev = y.ev.filter(e => { const t = T.get(e.t + e.a); if (!t) { miss++; return false; } if (t.rule) { e.rule = t.rule; if (t.x) e.x = t.x; else delete e.x; } return true; }); }
delete D.nasal; fs.writeFileSync(p, JSON.stringify(D)); console.log('أحكام أزيلت:', miss, '| غنة:', D.ayat.flatMap(y => y.ev).filter(e => e.rule).length);
