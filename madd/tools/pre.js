/* بصمة الاستعاذة والبسملة حتى لا تُحسب من الآية. لكل منهما عدة قراء تُدمج أصواتهم.
   node pre.js <استعاذة1.wav,استعاذة2.wav,...> <بسملة1.wav,...> */
const fs = require('fs'), p = __dirname + '/../data/pages.json', D = JSON.parse(fs.readFileSync(p)), { Detector } = require('../detector.js'), F = require('../follow.js');
const wav = f => { const b = fs.readFileSync(f); let q = 12; while (b.toString('latin1', q, q + 4) !== 'data') q += 8 + b.readUInt32LE(q + 4); return Float32Array.from({ length: (b.length - q - 8) >> 1 }, (_, i) => b.readInt16LE(q + 8 + i * 2) / 32768); };
const steps = f => {
  const d = new Detector(); d.push(wav(f)); d.finish(); const lv = d.f.map(x => x.db).sort((a, b) => a - b), hi = lv[lv.length * 0.95 | 0], lo = lv[lv.length * 0.05 | 0], th = Math.max(lo + (hi - lo) * 0.35, hi - 32), X = [];
  for (let k = 0; k + F.STEP <= d.f.length; k += F.STEP) { let n = 0; for (let j = 0; j < F.STEP; j++) n += d.f[k + j].db > th; if (n >= 2) X.push(F.pack(d.f, k)); }
  const [mu, sd] = F.stats(X); return { d, X, Z: X.map(x => Array.from(x, (v, q) => q < 10 ? (v - mu[q]) / sd[q] : v)) };
};
const code = Z => { const t = Buffer.alloc(Z.length * 11); Z.forEach((z, i) => { for (let q = 0; q < 10; q++) t.writeInt8(Math.max(-127, Math.min(127, Math.round(z[q] * 20 / 0.75))), i * 11 + q); t[i * 11 + 10] = Math.max(0, Math.min(255, Math.round(z[10] * 200))); }); return t.toString('base64'); };
F.learn(D.lda); const ref = F.scale(D.ref, 5);
D.pre = process.argv.slice(2, 4).map(list => {
  const [first, ...rest] = list.split(','), A = steps(first).Z; let sum = A.map(z => [[...z]]);
  for (const f of rest) {
    const r = steps(f), y = { a: 1, tpl: code(A), wf: [0], ev: [] }, g = new F.Follower([y], ref); g.fixed = F.stats(r.X); g.update(r.d);
    const p = g.path(), acc = {}; p.forEach((i, t) => { if (i >= 0 && t < r.Z.length) (acc[i] ??= []).push(r.Z[t]); }); console.log(f.split('/').pop(), 'غطى', Object.keys(acc).length, 'من', A.length);
    if (Object.keys(acc).length < A.length * 0.4) continue; for (const i in acc) sum[i].push(acc[i].reduce((s, z) => s.map((v, q) => v + z[q]), new Array(11).fill(0)).map(v => v / acc[i].length));
  }
  return code(sum.map(v => v.reduce((s, z) => s.map((x, q) => x + z[q]), new Array(11).fill(0)).map(x => x / v.length)));
});
fs.writeFileSync(p, JSON.stringify(D)); console.log('pre', D.pre.map(x => x.length));
