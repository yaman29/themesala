/* يبني data/pages.json: نص الصفحات وتوقيت كل كلمة ومدود الشيخ أيمن سويد.
   node build.js <مجلد العمل>  وفيه: dl/uthmani.txt (تنزيل) و bq/*.wav و em/align.json (من ctc.py) */
const fs = require('fs'), path = require('path');
const { Detector } = require('../detector.js'), { tag } = require('../tajweed.js'), { pack, STEP } = require('../follow.js');
const dir = process.argv[2], H = 0.01;
const wav = f => { const b = fs.readFileSync(f); let p = 12; while (b.toString('latin1', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4);
  return Float32Array.from({ length: (b.length - p - 8) >> 1 }, (_, i) => b.readInt16LE(p + 8 + i * 2) / 32768); };
const text = {}; for (const l of fs.readFileSync(dir + '/dl/uthmani.txt', 'utf8').split('\n')) { const m = /^2\|(\d+)\|(.*)/.exec(l); if (m) text[m[1]] = m[2].trim(); }
const { t: T, w: Q } = JSON.parse(fs.readFileSync(dir + '/em/align.json'));
const r2 = x => Math.round(x * 100) / 100, ayat = [], samples = {};
const GUESS = { tabii: 0.48, ghunnah: 0.9, muttasil: 1.35, munfasil: 1.3, arid: 1.45, leen: 1.05, lazim: 2.2 };

for (const a of Object.keys(T).map(Number).sort((x, y) => x - y)) {
  const det = new Detector(), x = wav(`${dir}/bq/002${a}.wav`); det.push(x); det.finish();
  const f = det.f, lv = f.map(q => q.db).sort((p, q) => p - q), hi = lv[Math.floor(lv.length * 0.95)], lo = lv[Math.floor(lv.length * 0.05)];
  const th = Math.max(lo + (hi - lo) * 0.35, hi - 32), quiet = i => !f[i] || f[i].db <= th;
  const { words, events } = tag(text[a], '2:' + a), S = T[a];
  if (words.length !== Q[a].length) throw new Error(`عدد الكلمات مختلف في ${a}`);
  // حدود الكلمات: النموذج يعطي موضع الحروف، فنبحث عن الحد الحقيقي في الصوت
  const O = S.map(([w, s, e]) => ({ w, s: Math.round(s / H), e: Math.round(e / H) }));
  O.forEach((o, i) => {
    const prev = O[i - 1], pe = prev ? prev.e : Math.max(0, o.s - 60); let gapA = -1, gapB = -1, run = 0;
    for (let k = pe; k <= o.s + 4; k++) { if (quiet(k)) { run++; if (run > gapB - gapA) { gapB = k + 1; gapA = k + 1 - run; } } else run = 0; }
    if (!prev || gapB - gapA >= 20) {
      o.st = Math.max(0, (gapB > 0 ? Math.min(gapB, o.s) : o.s) - 5); if (prev) { prev.en = Math.min(gapA + 12, o.st); prev.stop = 1; }
    } else {
      const from = Math.max(pe, o.s - 22), to = Math.max(from + 1, o.s + 2); let best = -1e9;
      for (let k = from; k <= to; k++) { const v = (f[k].nov || 0) - 0.35 * Math.abs(k - (o.s - 5)); if (v > best) { best = v; o.st = k; } }
      prev.en = o.st;
    }
  });
  const Z = O.at(-1); let z = Z.e, q = 0; for (let k = z; k < f.length && q < 15; k++) { if (quiet(k)) q++; else { q = 0; z = k; } }
  Z.en = Math.min(f.length, z + 15); Z.stop = 1;

  // إن أعاد الشيخ كلمة بعد الوقف نعتمد أول نطق متصل بما بعده، وإلا فأول نطق
  const use = words.map((_, w) => { const all = O.filter(o => o.w === w); if (!all.length) throw new Error(`كلمة ${w} مفقودة في ${a}`); return all.find(o => !o.stop) || all[0]; });
  const used = new Set(), ev = [], evw = {}; events.forEach(e => (evw[e.w] ??= []).push(e));
  for (const w in evw) {
    const o = use[w], s = o.st * H, e = o.en * H, L0 = words[w].a, L1 = words[w].b;
    const list = evw[w].filter(v => !v.only || o.stop).map(v => {
      const type = o.stop && v.maybe ? v.maybe : o.stop && v.type === 'munfasil' && v.b >= L1 - 3 ? 'tabii' : v.type;   // الوقف على المنفصل يرده طبيعيًا
      return { v, type, big: !['tabii', 'ghunnah'].includes(type), guess: s + (e - s) * Math.min(1, (v.a - L0 + 0.5) / (L1 - L0)) };
    });
    const segs = det.segments.filter(x => x.start > s - 0.12 && x.start < e - 0.05 && !used.has(x));
    // توزيع مرتب لأصوات الكلمة على مدودها
    const memo = {}, go = (i, j) => memo[i + ',' + j] ??= (() => {
      if (i === list.length) return { c: segs.slice(j).reduce((t, x) => t + 2 * Math.max(0, x.dur - 0.5), 0), p: [] };
      const l = list[i], a = go(i + 1, j); let best = { c: a.c + (l.big ? 3 : 0.6), p: [null, ...a.p] };
      for (let k = j; k < segs.length; k++) {
        const r = go(i + 1, k + 1), x = segs[k], c = r.c + Math.abs(Math.log(x.dur / GUESS[l.type])) * 1.2 + 0.5 * Math.abs(x.start + x.dur / 2 - l.guess) + segs.slice(j, k).reduce((t, y) => t + 2 * Math.max(0, y.dur - 0.5), 0);
        if (c < best.c) best = { c, p: [x, ...r.p] };
      }
      return best;
    })();
    const pick = new Map(go(0, 0).p.map((x, i) => [list[i].v, [x, list[i]]]));
    for (const v of evw[w]) {
      const [g, l] = pick.get(v) || [null, null], guess = l ? l.guess : s + (e - s) * 0.7; if (g) used.add(g);
      const y = { t: v.type, a: v.a, b: v.b, w: +w, at: Math.round((g ? g.start : guess) / H) };
      for (const k of ['maybe', 'only', 'stop', 'rule', 'x']) if (v[k]) y[k] = v[k];
      if (g) { y.sh = [r2(g.start), r2(g.dur), l.type]; (samples[l.type] ??= []).push([g.dur, a, words[w].s]); } else if (l) (samples['miss_' + l.type] ??= []).push([0, a, words[w].s]);
      ev.push(y);
    }
  }
  // بصمة تلاوة الشيخ متصلة بلا سكتات ولا إعادات، خطوة كل 40 مللي ثانية
  const tpl = [], wf = [], pos = {};
  use.forEach((o, w) => { wf.push(tpl.length / 11); for (let k = o.st; k + STEP <= Math.min(f.length, o.en); k += STEP) { let n = 0; for (let j = 0; j < STEP; j++) n += quiet(k + j) ? 0 : 1; if (n < 2) continue; pos[k] = tpl.length / 11;
    const x = pack(f, k); for (let q = 0; q < 10; q++) tpl.push(Math.max(-127, Math.min(127, Math.round(x[q] / 0.75))) & 255); tpl.push(Math.max(0, Math.min(255, Math.round(x[10] * 200)))); } });
  ev.forEach(y => { const o = use[y.w], g = y.at; let b = wf[y.w]; for (let k = o.st; k <= g; k += STEP) if (pos[k] !== undefined) b = pos[k]; y.f = b; delete y.at; });
  ayat.push({ tpl: Buffer.from(tpl).toString('base64'), wf, a, page: Q[a][0][2], text: text[a], dur: r2(x.length / 16000), 
    w: words.map((W, i) => [W.a, W.b, r2(use[i].st * H), r2(use[i].en * H), Q[a][i][1]]),
    seq: O.map(o => [o.w, r2(o.st * H)]), ev });
}
const med = v => v.map(x => x[0]).sort((a, b) => a - b), Qt = (v, p) => med(v)[Math.floor((v.length - 1) * p)];
for (const k in samples) console.log(k, samples[k].length, k.startsWith('miss') ? samples[k].slice(0, 12).map(x => x[1] + x[2]).join(' ') : ['p5', 'p10', 'p25', 'p50', 'p75', 'p90', 'p95'].map(p => p + ' ' + Qt(samples[k], +p.slice(1) / 100).toFixed(2)).join('  '));
for (const k of ['muttasil', 'munfasil', 'arid', 'leen', 'lazim']) if (samples[k]) { const s = [...samples[k]].sort((x, y) => x[0] - y[0]); console.log(k, 'أقصر', s.slice(0, 6).map(x => x[0].toFixed(2) + ' ' + x[1] + x[2]).join(' | '), 'أطول', s.slice(-5).map(x => x[0].toFixed(2) + ' ' + x[1] + x[2]).join(' | ')); }
// المنفصل والعارض مقدار واحد (4)، والباقي وسيط ما قيس من الشيخ
const m = k => r2(Qt(samples[k], 0.5)), ref = { tabii: m('tabii'), ghunnah: m('ghunnah'), four: r2(Qt([...samples.munfasil, ...samples.arid], 0.5)), muttasil: m('muttasil'), munfasil: m('munfasil'), arid: m('arid'), leen: m('leen'), lazim: m('lazim') };
console.log(ref);
const out = path.join(__dirname, '../data/'), tpls = {};
for (const y of ayat) { (tpls[y.page] ??= {})[y.a] = { tpl: y.tpl, wf: y.wf }; delete y.tpl; delete y.wf; }
fs.writeFileSync(out + 'pages.json', JSON.stringify({ surah: 2, name: 'البقرة', ref, ayat }));
for (const p in tpls) fs.writeFileSync(out + `voice-${p}.json`, JSON.stringify(tpls[p]));
