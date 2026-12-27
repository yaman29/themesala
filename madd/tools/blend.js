/* يقوّي بصمة المحاذاة بأصوات قراء آخرين حتى تتعرف على أي قارئ. التوقيت والنِسب تبقى للشيخ أيمن وحده.
   node blend.js align <قارئ> <مجلد wav> <مجلد الخرج>     محاذاة قارئ واحد
   node blend.js mix <مجلد الخرج>                          دمج الكل في data/voice-*.json */
const fs = require('fs'), path = require('path'), DATA = path.join(__dirname, '../data/');
const { Detector } = require('../detector.js'), F = require('../follow.js');
const D = JSON.parse(fs.readFileSync(DATA + 'pages.json')), ref = F.scale(D.ref, 5); F.learn(D.lda, D.pre); const V = {}, pages = [...new Set(D.ayat.map(y => y.page))];
for (const p of pages) Object.assign(V, JSON.parse(fs.readFileSync(DATA + `voice-${p}.json`)));
const wav = f => { const b = fs.readFileSync(f); let p = 12; while (b.toString('latin1', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4); return Float32Array.from({ length: (b.length - p - 8) >> 1 }, (_, i) => b.readInt16LE(p + 8 + i * 2) / 32768); };
const [, , mode, A, B, O] = process.argv;
if (mode === 'align') {
  const out = {}; let ok = 0;
  for (const y of D.ayat) {
    const f = `${B}/${A}-002${y.a}.wav`; if (!fs.existsSync(f)) continue;
    const d = new Detector(); d.push(wav(f)); d.finish();
    const r = new F.Follower([{ ...y, ...V[y.a] }], ref); r.update(d); const s = F.stats(r.X), g = new F.Follower([{ ...y, ...V[y.a] }], ref); g.fixed = s; g.update(d);
    const z = g.words[g.first].s, p = g.path(true).map(i => i - z), heard = new Set(p.filter(i => i >= 0).map(i => g.wordAt[i + z])).size / (g.words.length - g.first); if (heard < 0.97) continue; ok++;
    const n = g.n - z, sum = Array.from({ length: n }, () => null); p.forEach((i, t) => { if (i < 0) return; const x = g.X[t], o = sum[i] ??= new Array(12).fill(0); for (let q = 0; q < 10; q++) o[q] += (x[q] - s[0][q]) / s[1][q]; o[10] += x[10]; o[11]++; });
    out[y.a] = sum.map(o => o && o.slice(0, 11).map(x => Math.round(x / o[11] * 100) / 100));
  }
  fs.writeFileSync(`${O}/${A}.json`, JSON.stringify(out)); console.log(A, ok);
} else {
  const R = fs.readdirSync(A).filter(f => f.endsWith('.json') && f !== 'base.json').map(f => JSON.parse(fs.readFileSync(A + '/' + f)));
  if (!fs.existsSync(A + '/base.json')) fs.writeFileSync(A + '/base.json', JSON.stringify(V)); const base = JSON.parse(fs.readFileSync(A + '/base.json'));
  for (const p of pages) {
    const o = {}; for (const y of D.ayat.filter(y => y.page === p)) {
      const raw = Buffer.from(base[y.a].tpl, 'base64'), n = raw.length / 11, X = Array.from({ length: n }, (_, i) => Array.from({ length: 11 }, (_, q) => q < 10 ? raw.readInt8(i * 11 + q) * 0.75 : raw[i * 11 + q] / 200)), [mu, sd] = F.stats(X), t = Buffer.alloc(n * 11);
      X.forEach((x, i) => { const v = [x.map((c, q) => q < 10 ? (c - mu[q]) / sd[q] : c), ...R.map(r => r[y.a]?.[i]).filter(Boolean)];
        for (let q = 0; q < 11; q++) { const m = v.reduce((s, z) => s + z[q], 0) / v.length; if (q < 10) t.writeInt8(Math.max(-127, Math.min(127, Math.round(m * 20 / 0.75))), i * 11 + q); else t[i * 11 + q] = Math.max(0, Math.min(255, Math.round(m * 200))); } });
      o[y.a] = { tpl: t.toString('base64'), wf: base[y.a].wf };
    }
    fs.writeFileSync(DATA + `voice-${p}.json`, JSON.stringify(o));
  }
}
