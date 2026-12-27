// يحدّث أسماء الأحكام في data/pages.json من tajweed.js دون إعادة قياس الصوت
const fs = require('fs'), p = __dirname + '/../data/pages.json', { tag } = require('../tajweed.js'), D = JSON.parse(fs.readFileSync(p)); let miss = 0;
// wq: على الكلمة علامة وقف، فالغالب أن يقف القارئ عندها
for (const y of D.ayat) for (const e of y.ev) { delete e.wq; const n = y.w[e.w + 1]; if (e.maybe && n && /[\u06D6-\u06D8\u06DA\u06DB]/.test(y.text.slice(y.w[e.w][0], n[0]))) e.wq = 1; }
for (const y of D.ayat) { const T = new Map(tag(y.text, '2:' + y.a).events.map(e => [e.type + e.a, e])); y.ev = y.ev.filter(e => { const t = T.get(e.t + e.a); if (!t) { miss++; return false; } if (t.rule) { e.rule = t.rule; if (t.x) e.x = t.x; else delete e.x; } return true; }); }
// زمن كل مرتبة من مراتب الغنة: وسيط ما قيس من تلاوة الشيخ أيمن
const { RANK } = require('../follow.js'), G = { 1: [], 2: [] }; for (const y of D.ayat) for (const e of y.ev) if (e.rule && e.sh) G[RANK[e.rule]].push(e.sh[1]);
for (const r in G) { G[r].sort((a, b) => a - b); D.ref['ghunnah' + r] = G[r][G[r].length >> 1]; } console.log('أكمل', G[1].length, D.ref.ghunnah1, '| كاملة', G[2].length, D.ref.ghunnah2, '| الأربع', D.ref.four);
delete D.nasal; fs.writeFileSync(p, JSON.stringify(D)); console.log('أحكام أزيلت:', miss, '| غنة:', D.ayat.flatMap(y => y.ev).filter(e => e.rule).length);
