/* كاشف الأصوات الممدودة: يستقبل صوتًا بتردد 16 كيلوهرتز، ويخرج كل صوت ثابت ممدود
   (حرف مد أو غنة) ببدايته ونهايته بالثواني. يعمل على الصوت المباشر وعلى التسجيل
   بنفس الطريقة، فيكون العدّاد الحي والتقرير متطابقين. */
(function (root) {
  'use strict';
  const SR = 16000, HOP = 160, N = 512, BANDS = 24, CEPS = 10;

  const hann = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  const rev = new Uint16Array(N);
  for (let i = 0; i < N; i++) { let r = 0; for (let b = 1, x = i; b < N; b <<= 1, x >>= 1) r = (r << 1) | (x & 1); rev[i] = r; }
  const cosT = new Float32Array(N / 2), sinT = new Float32Array(N / 2);
  for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos((2 * Math.PI * i) / N); sinT[i] = Math.sin((2 * Math.PI * i) / N); }
  function fft(re, im) {
    for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let size = 2; size <= N; size <<= 1) {
      const half = size >> 1, step = N / size;
      for (let i = 0; i < N; i += size) for (let j = 0, k = 0; j < half; j++, k += step) {
        const a = i + j, b = a + half, xr = re[b] * cosT[k] + im[b] * sinT[k], xi = im[b] * cosT[k] - re[b] * sinT[k];
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }

  const mel = f => 2595 * Math.log10(1 + f / 700), imel = m => 700 * (10 ** (m / 2595) - 1);
  const edges = Array.from({ length: BANDS + 2 }, (_, i) => imel(mel(90) + ((mel(4800) - mel(90)) * i) / (BANDS + 1)) * N / SR);
  // warp يمدد محور الترددات أو يضغطه، لأن مجرى الصوت يختلف طوله بين الناس (رجل، امرأة، طفل)
  const banks = {}, bankFor = warp => banks[warp] ??= Array.from({ length: BANDS }, (_, b) => {
    const [l, c, r] = [edges[b], edges[b + 1], edges[b + 2]].map(e => Math.min(N / 2 - 2, e * warp)), out = [];
    for (let k = Math.floor(l); k <= Math.ceil(r); k++) { const w = k <= c ? (k - l) / (c - l) : (r - k) / (r - c); if (w > 0) out.push([k, w]); }
    if (!out.length) out.push([Math.round(c), 1]);
    return out;
  });
  const dct = Array.from({ length: CEPS }, (_, q) => Float32Array.from({ length: BANDS }, (_, b) => Math.cos((Math.PI * (q + 1) * (b + 0.5)) / BANDS) * Math.sqrt(2 / BANDS)));

  // ما لا يتأثر بطبقة الصوت: الطيف والشدة والجهر. يُحسب مرة واحدة لكل الكواشف المتوازية
  function spectrum(buf, at, state) {
    const re = state.re, im = state.im;
    let e = 0;
    for (let i = 0; i < N; i++) { const x = buf[at + i]; e += x * x; re[i] = (x - 0.95 * (i ? buf[at + i - 1] : x)) * hann[i]; im[i] = 0; }
    const db = 10 * Math.log10(e / N + 1e-10);
    fft(re, im);
    const pw = state.pw; for (let k = 0; k < N / 2; k++) pw[k] = re[k] * re[k] + im[k] * im[k];
    // الجهر: أعلى ترابط ذاتي في مدى طبقة صوت الإنسان
    let best = 0;
    for (let lag = 30; lag <= 220; lag += 1) {
      let xy = 0, xx = 0, yy = 0;
      for (let i = 0; i + lag < N; i += 2) { const x = buf[at + i], y = buf[at + i + lag]; xy += x * y; xx += x * x; yy += y * y; }
      const r = xy / Math.sqrt(xx * yy + 1e-12); if (r > best) best = r;
    }
    return { pw, db, v: best };
  }
  function features({ pw, db, v }, state) {
    const lb = state.lb;
    for (let b = 0; b < BANDS; b++) { let s = 0; for (const [k, w] of state.bank[b]) s += w * pw[k]; lb[b] = 10 * Math.log10(s + 1e-7); }
    // أرضية نسبية حتى لا يحرّك الضجيجُ الخافت بصمةَ الصوت
    let top = -200; for (let b = 0; b < BANDS; b++) if (lb[b] > top) top = lb[b];
    for (let b = 0; b < BANDS; b++) if (lb[b] < top - 45) lb[b] = top - 45;
    const c = new Float32Array(CEPS);
    for (let q = 0; q < CEPS; q++) { let s = 0; for (let b = 0; b < BANDS; b++) s += lb[b] * dct[q][b]; c[q] = s; }
    return { db, c, v };
  }

  const dist = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } return Math.sqrt(s); };

  class Detector {
    constructor(opt = {}) {
      this.o = Object.assign({ gate: 12, voiced: 0.5, novelty: 17, drift: 30, dip: 7, minSec: 0.12, floor: null, warp: 1 }, opt);
      this.buf = new Float32Array(0); this.f = []; this.n = 0; this.floor = this.o.floor; this.hist = [];
      this.seg = null; this.segments = [];
      this.st = { bank: bankFor(this.o.warp), re: new Float32Array(N), im: new Float32Array(N), lb: new Float32Array(BANDS), pw: new Float32Array(N / 2) }; this.twins = [];
    }
    get time() { return this.n * HOP / SR; }
    push(samples) {
      const all = new Float32Array(this.buf.length + samples.length); all.set(this.buf); all.set(samples, this.buf.length);
      let at = 0;
      while (at + N <= all.length) { const p = spectrum(all, at, this.st); this.frame(p); for (const t of this.twins) t.frame(p); at += HOP; }
      this.buf = all.slice(at);
    }
    frame(p) { this.f.push(features(p, this.st)); this.step(); }
    mean(a, b) { const m = new Float32Array(CEPS); for (let i = a; i < b; i++) for (let q = 0; q < CEPS; q++) m[q] += this.f[i].c[q] / (b - a); return m; }
    step() {
      this.n++;
      const f = this.f, L = 4, i = f.length - 1 - L; // نتأخر 40 مللي ثانية لنرى ما بعد الإطار
      if (this.n % 10 === 0) {
        // الهدوء والذروة من آخر 8 ثوان. low أهدأ ما سُمع كله: من يقرأ بلا وقفات لا يترك هدوءًا قريبًا نقيس عليه
        const s = f.slice(-800).map(x => x.db).sort((a, b) => a - b); this.floor = Math.max(-90, s[Math.floor(s.length * 0.1)]);
        this.peak = Math.max(s[Math.floor(s.length * 0.95)], (this.peak ?? -90) - 0.1); this.low = Math.min(this.low ?? 0, Math.max(-90, s[Math.floor(s.length * 0.03)]));
      }
      if (i < L) return;
      const x = f[i], nov = dist(this.mean(i - L, i), this.mean(i, i + L + 1)); x.nov = nov;
      const o = this.o;
      const pk = this.peak ?? -30, gate = Math.max(-74, Math.min(Math.max((this.floor ?? -60) + o.gate, pk - 26), pk - 20));
      const loud = x.db > gate && pk - (this.low ?? -60) > 12;
      let ok = loud && x.v > o.voiced && nov < o.novelty;
      const s = this.seg;
      if (s && ok) {
        s.lvl += 0.12 * (x.db - s.lvl);
        if (x.db < s.lvl - o.dip) ok = false;
        const n = Math.min(s.k, 40); s.k++;
        for (let q = 0; q < CEPS; q++) s.c[q] += (x.c[q] - s.c[q]) / (n + 1);
        if (dist(s.c, this.mean(i - 1, i + 2)) > o.drift) ok = false;
      }
      if (ok) {
        if (!s) this.seg = { a: i, b: i, k: 1, lvl: x.db, c: Float32Array.from(x.c) }; else { s.b = i; s.bad = 0; }
      } else if (s && ++s.bad >= 2 || s && s.bad === undefined) this.close();
    }
    close() {
      const s = this.seg; this.seg = null; if (!s) return;
      // نافذة المقارنة تأكل نحو 40 مللي ثانية من كل طرف، فنعيدها
      const start = Math.max(0, s.a * HOP / SR - 0.03), end = (s.b + 1) * HOP / SR + 0.04;
      if (end - start >= this.o.minSec) this.segments.push({ start, end, dur: end - start, c: s.c, db: s.lvl });
    }
    finish() { this.push(new Float32Array(N + HOP * 5)); this.close(); for (const t of this.twins) t.close(); return this.segments; }
  }
  // يحوّل صوت الميكروفون (44.1 أو 48 كيلوهرتز) إلى 16 كيلوهرتز على دفعات
  class Resampler {
    constructor(from) {
      this.r = from / SR; this.pos = 0; this.half = Math.ceil(16 * Math.max(1, this.r)); this.tail = new Float32Array(this.half * 2);
      this.fc = Math.min(1, 1 / this.r) * 0.94;
    }
    push(x) {
      const H = this.half, b = new Float32Array(this.tail.length + x.length); b.set(this.tail); b.set(x, this.tail.length);
      const out = []; let c = this.pos + H;
      for (; c + H < b.length; c += this.r) {
        const i0 = Math.floor(c); let s = 0, n = 0;
        for (let i = i0 - H + 1; i <= i0 + H; i++) { const d = i - c, a = Math.PI * d * this.fc, w = (d ? Math.sin(a) / a : 1) * (0.5 + 0.5 * Math.cos(Math.PI * d / (H + 1))); s += w * b[i]; n += w; }
        out.push(s / n);
      }
      const keep = Math.max(0, Math.floor(c) - H); this.tail = b.slice(keep); this.pos = c - H - keep;
      return Float32Array.from(out);
    }
  }
  root.MaddDetector = { Detector, Resampler, SR, HOP };
  if (typeof module !== 'undefined') module.exports = root.MaddDetector;
})(typeof self !== 'undefined' ? self : globalThis);
