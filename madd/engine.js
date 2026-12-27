/* محرك التحليل في مسار مستقل (Web Worker): بطء رسم الشاشة لا يؤخر متابعة القارئ.
   init ← البيانات. begin ← بداية قراءة. pcm ← دفعة صوت، ويرد state. end أو file ← الحكم، ويرد done. */
'use strict';
importScripts('detector.js', 'follow.js');
const { Detector, Resampler } = MaddDetector, WARPS = [0.9, 1, 1.13, 1.27], SURE = 1.25, MAX_SEC = 360;
let base = null, ref = null, r = null;
const track = (warp, list, k) => ({ warp, det: new Detector({ warp }), fo: new Follow.Follower(list, ref, k) });
const many = (warps, list, k) => { const t = warps.map(w => track(w, list, k)); t[0].det.twins = t.slice(1).map(x => x.det); return t; };
const low = (v, f) => v.reduce((a, b) => (f(b) < f(a) ? b : a));

function begin(m) {
  ref = Follow.scale(base.ref, m.mut);
  // أول مرة لا نعرف طبقة صوت القارئ، فنتابعه بأربع طبقات معًا ونعتمد الأقرب. بعدها تكفي طبقته المحفوظة
  const tracks = many(m.warp ? [m.warp] : WARPS, m.list, m.k);
  r = { m, rs: new Resampler(m.rate), tracks, best: tracks[tracks.length > 1 ? 1 : 0], chunks: [], n: 0, top: 0, t0: 0 };
}
function pcm(raw, quiet) {
  const x = r.rs.push(raw); r.chunks.push(x); r.n += x.length; for (const v of x) if (v > r.top) r.top = v; r.t0 ||= performance.now();
  r.tracks[0].det.push(x); for (const t of r.tracks) t.fo.update(t.det);
  if (r.tracks.length > 1) {
    const steps = r.best.fo.time.length, lag = (performance.now() - r.t0) / 1000 - r.n / 16000;
    if (steps > 25 || lag > 0.4) { const b = low(r.tracks, t => t.fo.total); if (b.fo.total < r.best.fo.total * 0.97) r.best = b; }
    if (steps > 200 || lag > 0.4) { r.best.det.buf = r.tracks[0].det.buf; r.best.det.twins = []; r.tracks = [r.best]; }
  }
  if (quiet) return; const { fo, det } = r.best, u = fo.now(det);
  postMessage({ type: 'state', word: u.on ? { a: u.word.a, w: u.word.w } : null, cur: u.cur, next: u.next, gh: u.gh, rule: u.rule, dur: u.dur, k: fo.k, now: det.time, db: det.f.at(-1)?.db ?? -80, top: r.top, full: r.n > MAX_SEC * 16000 });
}
const done = ts => { ts[0].det.finish(); return ts.map(t => { t.fo.update(t.det); return Object.assign(t.fo.measure(t.det) || { fit: 9, items: [], heard: 0 }, { warp: t.warp, det: t.det }); }); };
function judge(all, tracks, m) {
  const four = () => { const ts = many(WARPS, m.list, m.k); ts[0].det.push(all); return done(ts); };
  let q = tracks ? low(done(tracks), x => x.fit) : low(four(), x => x.fit);
  if (tracks && tracks.length === 1 && q.fit > SURE) q = low([q, ...four()], x => x.fit); // ربما قارئ آخر على نفس الجهاز
  /* هل قرأ الآية المحددة فعلًا؟ لا يصلح حد ثابت، فالصدى والضجيج يبعدان البصمة وإن صحت القراءة.
     لذلك نقارنها ببقية آيات الصفحة: يكفي أن تكون المحددة أقربها. */
  let other = null; if (q.fit > SURE) for (const y of m.others) { const f = new Follow.Follower([y], ref, null); f.update(q.det); const x = f.measure(q.det); if (x && (!other || x.fit < other.fit)) other = { fit: x.fit, heard: x.heard, a: y.a }; }
  delete q.det; postMessage({ type: 'done', all, m: q, other }, [all.buffer]);
}
onmessage = ({ data: d }) => {
  try {
    if (d.type === 'init') { base = d; Follow.learn(d.lda, d.pre); }
    else if (d.type === 'begin') begin(d);
    else if (d.type === 'pcm') { if (r) pcm(d.x); }
    else if (d.type === 'end') { const all = new Float32Array(r.n); let o = 0; for (const x of r.chunks) { all.set(x, o); o += x.length; } const s = r; r = null; judge(all, s.tracks, s.m); }
    else if (d.type === 'file') { ref = Follow.scale(base.ref, d.mut); judge(new Resampler(d.rate).push(d.x.subarray(0, d.rate * MAX_SEC)), null, d); }
  } catch (e) { postMessage({ type: 'error', text: String(e && e.message || e) }); }
};
