/* يتابع القارئ لحظة بلحظة: يحاذي بصمة صوته مع بصمة تلاوة الشيخ لنفس الآيات (فيتربي)،
   فيعرف الكلمة التي يقرؤها الآن، ويتحمل اختلاف السرعة والوقف وإعادة الكلمات.
   ثم يقيس كل مد على ميزان الشيخ بعد القسمة على سرعة القارئ. */
(function (root) {
  'use strict';
  const C = 10, STEP = 4, CTX = 4, DIM = 18;       // خطوة = 4 إطارات = 40 مللي ثانية، والبصمة من 4 خطوات
  const G = (typeof process !== 'undefined' && process.env.T ? process.env.T : '5,11,0.9,1.8,4,4,14').split(',').map(Number);
  const JUMP = G[0], LEAP = G[1], SCALE = G[2], SKIP = [0.12, 0, 0.12, 0.35], GARBAGE = G[3], HOLD = G[4], WAIT = G[5], SPLIT = G[6];
  let LDA = null;                                   // إسقاط متعلَّم من عدة قراء (tools/lda.py)
  let PRE = [];                                     // بصمة الاستعاذة والبسملة
  const learn = (m, pre) => { LDA = m; PRE = pre || []; };
  const COUNT = { tabii: 2, ghunnah: 2, muttasil: 5, munfasil: 4, arid: 4, leen: 4, lazim: 6 };

  /* الميزان: زمن كل نوع بالثواني على سرعة الشيخ. كل الأنواع بنسبها المقيسة من تلاوته
     (ومنها الغنة والطبيعي)، والمنفصل والعارض بمقدار واحد، والمتصل بحسب الوجه المختار من وحدتهما. */
  function scale(sheikh, muttasil) {
    COUNT.muttasil = muttasil;
    return { tabii: sheikh.tabii, ghunnah: sheikh.ghunnah, ghunnah1: sheikh.ghunnah1, ghunnah2: sheikh.ghunnah2, leen: sheikh.leen, lazim: sheikh.lazim, munfasil: sheikh.four, arid: sheikh.four, muttasil: sheikh.four / 4 * muttasil };
  }
  /* مراتب الغنة على تقسيم الشيخ أيمن سويد: 1 أكمل ما تكون (المشدد والإدغام الكامل)،
     2 كاملة (الإخفاء والإقلاب والإدغام الناقص). وزمن كل مرتبة من تلاوته. الناقصة والأنقص لا تُمد فلا تُعرض. */
  const RANK = { noon: 1, meem: 1, idgham: 1, idgham_shafawi: 1, idgham_naqis: 2, ikhfa: 2, iqlab: 2, ikhfa_shafawi: 2 };
  const span = (ref, type, rule) => (type === 'ghunnah' && ref['ghunnah' + RANK[rule]]) || ref[type];
  function wmedian(v) { v = v.slice().sort((a, b) => a[0] - b[0]); let h = v.reduce((s, x) => s + x[1], 0) / 2; for (const [x, w] of v) if ((h -= w) <= 0) return x; return 1; }

  // متوسط 4 إطارات من الكاشف: 10 معاملات طيفية + الجهر
  function pack(f, i) { const o = new Float32Array(C + 1); for (let j = i; j < i + STEP; j++) { for (let q = 0; q < C; q++) o[q] += f[j].c[q] / STEP; o[C] += f[j].v / STEP; } return o; }
  // يوحّد المقاييس بمتوسط القارئ وانحرافه، ثم يسقط الخطوة وما قبلها. H: آخر الخطوات، أحدثها أولًا
  const norm = (x, mu, sd) => { const o = new Float32Array(C + 1); for (let q = 0; q < C; q++) o[q] = (x[q] - mu[q]) / sd[q]; o[C] = x[C]; return o; };
  function project(H, out, at) { for (let r = 0; r < DIM; r++) { let v = 0; const w = LDA[r]; for (let c = 0, k = 0; c < CTX; c++) { const h = H[Math.min(c, H.length - 1)]; for (let q = 0; q <= C; q++) v += w[k++] * h[q]; } out[at + r] = v; } }

  class Follower {
    /* ayat من data، ref الميزان، k آخر سرعة معروفة للقارئ */
    constructor(ayat, ref, k, voice) {
      this.ayat = ayat; this.ref = ref; this.k0 = k || 1; this.k = this.k0; this.trust = k ? 6 : 2;
      this.E = []; this.words = []; const F = []; let base = 0;
      const read = b64 => {
        const raw = root.atob ? Uint8Array.from(root.atob(b64), c => c.charCodeAt(0)) : Buffer.from(b64, 'base64'), n = raw.length / (C + 1);
        for (let i = 0; i < n; i++) { const x = new Float32Array(C + 1); for (let q = 0; q < C; q++) x[q] = ((raw[i * (C + 1) + q] << 24) >> 24) * 0.75; x[C] = raw[i * (C + 1) + C] / 200; F.push(x); }
        return n;
      };
      // قبل الآية: استعاذة ثم بسملة، كل منهما «كلمة» واحدة رقم آيتها صفر
      PRE.forEach((t, i) => { const n = read(t); this.words.push({ a: 0, w: i, s: base, e: base + n }); base += n; }); this.first = this.words.length; const zero = base;
      ayat.forEach((y, yi) => {
        const n = read(y.tpl);
        y.wf.forEach((s, w) => this.words.push({ yi, a: y.a, w, s: base + s, e: base + (y.wf[w + 1] ?? n) }));
        y.ev.forEach(e => this.E.push(Object.assign({}, e, { a: y.a, from: base + e.f, to: base + e.f + (e.sh ? e.sh[1] : 0.2) / 0.04, big: !['tabii', 'ghunnah'].includes(e.t) })));
        base += n;
      });
      this.n = base; this.edges = this.words.map(w => w.s); this.wordAt = new Int32Array(base); this.words.forEach((w, i) => this.wordAt.fill(i, w.s, w.e));
      const [mu, sd] = stats(F.slice(zero)); this.T = new Float32Array(base * DIM); const Z = F.map(x => norm(x, mu, sd)); Z.forEach((_, i) => project([Z[i], Z[Math.max(0, i - 1)], Z[Math.max(0, i - 2)], Z[Math.max(0, i - 3)]], this.T, i * DIM));
      // نبدأ ببصمة القارئ المحفوظة من قراءة سابقة، أو بمتوسط الشيخ، ثم نتعلم صوته أثناء القراءة
      const [m0, s0] = voice || [mu, sd]; this.cnt = voice ? 120 : 40; this.sum = m0.map(x => x * this.cnt); this.sq = m0.map((x, q) => (x * x + s0[q] * s0[q]) * this.cnt);
      this.holds = this.E.filter(e => e.sh && e.sh[1] > 0.6).map(e => [Math.min(base - 1, e.from + 2), Math.min(base - 1, Math.round(e.to))]); // المدود والغنن: للقارئ أن يخرج منها متى شاء
      this.D = new Float32Array(base).fill(1e9); this.G = 0; this.bt = []; this.src = []; this.time = []; this.trail = []; this.nf = 0; this.quiet = 99; this.H = []; this.pos = 0; this.view = -1; this.wait = 0; this.seen0 = []; this.past = null; this.sure = 0; this.map = []; this.seen = 0;
    }
    level(det) { const hi = det.peak ?? -30, lo = det.floor ?? -60; return hi - (det.low ?? -60) < 12 ? 0 : Math.min(hi - 20, Math.max(lo + (hi - lo) * 0.35, hi - 32)); }
    // تُستدعى بعد كل دفعة صوت
    update(det) {
      const f = det.f;
      for (; this.nf + STEP <= f.length; this.nf += STEP) {
        let loud = 0; const th = this.level(det); for (let j = 0; j < STEP; j++) loud += f[this.nf + j].db > th ? 1 : 0;
        if (loud < 2) { this.quiet++; continue; }
        const x = pack(f, this.nf); (this.X ??= []).push(x);
        if (this.fixed) { this.step(x, this.fixed[0], this.fixed[1], this.quiet >= 5, this.nf); this.quiet = 0; continue; }
        this.cnt++; const mu = [], sd = [];
        for (let q = 0; q < C; q++) { this.sum[q] += x[q]; this.sq[q] += x[q] * x[q]; mu[q] = this.sum[q] / this.cnt; sd[q] = Math.sqrt(Math.max(4, this.sq[q] / this.cnt - mu[q] * mu[q])); }
        this.step(x, mu, sd, this.quiet >= 5, this.nf); this.quiet = 0;
      }
      for (; this.seen < det.segments.length; this.seen++) { const s = det.segments[this.seen]; const mid = Math.round((s.start + s.end) * 50); let j = this.time.length - 1; while (j > 0 && this.time[j] > mid) j--; if (j >= 0) this.assign(s, this.trail[j]); }
    }
    step(x, mu, sd, paused, nf) {
      const n = this.n, u = this.u ??= new Float32Array(DIM), D = this.D, N = this.D2 ??= new Float32Array(n), T = this.T, b = new Uint8Array(n);
      const nx = norm(x, mu, sd); this.H = paused ? [nx] : [nx, ...this.H.slice(0, CTX - 1)]; project(this.H, u, 0);
      // أفضل نهاية كلمة قبل السكتة، ومنها يُسمح بالرجوع أو التقدم
      let bs = -1, bv = 1e9; for (let i = 0; i < n; i++) { const w = this.words[this.wordAt[i]], v = D[i] + 0.25 * Math.min(12, w.e - 1 - i); if (v < bv) { bv = v; bs = i; } }
      let best = 1e9, at = 0;
      for (let i = 0; i < n; i++) {
        let c = D[i] + SKIP[0], k = 0; if (i && D[i - 1] < c) { c = D[i - 1]; k = 1; } if (i > 1 && D[i - 2] + SKIP[2] < c) { c = D[i - 2] + SKIP[2]; k = 2; } if (i > 2 && D[i - 3] + SKIP[3] < c) { c = D[i - 3] + SKIP[3]; k = 3; }
        N[i] = c; b[i] = k;
      }
      for (const [p, q] of this.holds) for (let i = Math.max(p, q - 90); i < q - 2; i++) if (D[i] + 0.3 < N[q]) { N[q] = D[i] + 0.3; b[q] = 100 + q - i; }
      const cur = this.wordAt[bs], F1 = this.first;
      this.words.forEach(({ s }, w) => { // بدايات الكلمات
        // الدخول من الصمت: لأول الآية أو الاستعاذة أو البسملة مجانًا، ولوسط الآية بتكلفة عالية
        const g = this.G + (w <= F1 ? 0 : 28 + 0.1 * (w - F1)); if (g < N[s] && (w <= F1 || paused)) { N[s] = g; b[s] = 5; }
        if (!this.bt.length || (w < F1 && cur >= F1)) return;
        // من كلمة إلى أخرى: التالية، أو رجوع (أسهل بعد سكتة)، أو من الاستعاذة إلى الآية مباشرة
        const next = w === cur + 1 || (cur < F1 && w === F1), j = bv + (next ? (paused ? 0 : 1) : w <= cur ? (paused ? JUMP : LEAP) + 0.1 * (cur - w) : 18 + 2 * (w - cur));   // القارئ لا يتجاوز كلمات إلا نادرًا
        if (j < N[s]) { N[s] = j; b[s] = 4; }
      });
      for (let i = 0; i < n; i++) {
        if (N[i] > 1e8) continue; let d = 0; const o = i * DIM; for (let q = 0; q < DIM; q++) { const y = u[q] - T[o + q]; d += y * y; }
        N[i] += Math.min(3, SCALE * Math.sqrt(d / DIM)); if (N[i] < best) { best = N[i]; at = i; }
      }
      this.G += GARBAGE; for (let i = 0; i < n; i++) N[i] -= best; this.G -= best; this.total = (this.total || 0) + best;
      this.D = N; this.D2 = D; this.bt.push(b); this.src.push(bs); this.time.push(nf); this.trail.push(at); this.pos = at; this.started = this.G > 0;
      // لا نعلن بداية الآية حتى تثبت 7 خطوات متتالية وتبتعد عنها الاستعاذة والبسملة
      const z0 = this.words[this.first].s; let pb = 1e9; for (let i = 0; i < z0; i++) if (N[i] < pb) pb = N[i];
      if (at < z0) this.sure = 0; else if (this.sure < 7) this.sure = this.G > 0 && pb > 2 ? this.sure + 1 : 0;
      // موضع العرض: يمشي مع أقرب موضع للكلمة الحالية وما يليها، ولا يقفز بعيدًا إلا إذا ثبت التغيّر عدة خطوات
      if (this.view < 0 || this.sure === 0) { this.view = at; this.seen0.push(at); return; }
      const w = this.wordAt[this.view], a = this.words[w].s, z = this.words[Math.min(this.words.length - 1, w + 1)].e; let lv = 1e9, li = this.view;
      for (let i = a; i < z; i++) if (N[i] < lv) { lv = N[i]; li = i; }
      if (lv <= HOLD) { this.view = li; this.wait = 0; } else if (++this.wait >= WAIT) { this.view = at; this.wait = 0; }
      this.seen0.push(this.view);
    }
    // المسار النهائي: لكل خطوة موضعها في تلاوة الشيخ (-1 قبل بداية الآية)
    path(full) { // full: تلاوة كاملة معروفة (لبناء البصمة)، فتنتهي حتمًا عند آخر الآية
      // القارئ ينهي تلاوته عند آخر كلمة، لا وسطها: نرجّح النهاية التي توافق ذلك
      let i = this.pos, bv = 1e9; for (let q = 0; q < this.n; q++) { const w = this.words[this.wordAt[q]], v = this.D[q] + (full ? 3 * (this.n - 1 - q) : Math.min(40, 0.5 * (w.e - 1 - q)) + (this.words[this.wordAt[q] + 1]?.a === w.a ? 4 : 0)); if (v < bv) { bv = v; i = q; } }
      const out = new Int32Array(this.bt.length);
      for (let t = this.bt.length - 1; t >= 0; t--) { out[t] = i; if (i < 0) continue; const k = this.bt[t][i]; i = k === 5 ? -1 : k === 4 ? this.src[t] : k >= 100 ? i - (k - 100) : i - k; }
      return out;
    }
    // المد الأقرب لموضع معين. long: الصوت أطول من الطبيعي
    pick(i, dur, slack = 9, live) {
      if (i < this.words[this.first].s) return null; let r = null, best = slack; const long = dur > this.ref.tabii * this.k * 1.7, W = this.words[this.wordAt[i]];
      for (const e of this.E) {
        if (e.from - i > 40) break;
        let c = i < e.from ? e.from - i : i > e.to ? i - e.to : 0; if (!(W.a === e.a && W.w === e.w)) c += live ? 1 : 3;
        if (long && e.t === 'tabii') c += !e.maybe ? 9 : live && this.words[this.wordAt[e.from]].e - e.to > 8 ? 9 : 4;
        if (long && e.t === 'ghunnah') c += 12 * Math.max(0, dur / (this.ref.ghunnah * this.k) - 1.05); if (e.only) c += live ? 6 : 2;
        if (c < best) { best = c; r = e; }
      }
      return r;
    }
    // يحدّث سرعة القارئ من كل مد عرفناه
    assign(s, i) {
      const e = this.pick(i, s.dur, 3); if (s.dur > 0.2) { const q = this.pick(i, s.dur, 12, true); if (q && q.t !== 'ghunnah' && i >= q.from - 1) this.past = { e: q, end: s.end }; }
      if (!e || e.only || s.dur < 0.6 * this.ref[e.t] * this.k0) return;
      this.map.push([s.dur / this.ref[e.t], e.big ? 3 : 0.4, e]); if (e.maybe && s.dur > 1.5 * this.ref.tabii * this.k) { this.map.pop(); return; }
      this.k = Math.min(3, Math.max(0.3, wmedian(this.map.slice(-40).concat([[this.k0, this.trust]]))));
    }
    /* الترتيب يفرّق بين «معدوداتْ» وقفًا (مد) و«معدوداتٍ فَمن» وصلًا (غنة): إن انتهى مد الكلمة
       ثم جاء بعده صوت ممدود ثانٍ فهو غنة ما بعد المد، لا المد نفسه. */
    after(e, start) { const p = this.past; return p && p.e === e && start - p.end > 0.08 && start - p.end < 1.2 ? this.link(e) : null; }
    // الغنة التي عند نهاية كلمة المد e أو بداية ما بعدها، إن وُجدت
    link(e) { return this.E.find(g => g.t === 'ghunnah' && g.a === e.a && ((g.x === 1 && g.w === e.w) || (g.x === -1 && g.w === e.w + 1))) || null; }
    /* للشاشة: الكلمة، والمد الجاري (cur) والقادم (next)، والغنة الجارية (gh).
       لا يظهر حكم إلا بعد الوصول إلى حرفه نفسه، لا من أول الكلمة. */
    now(det) {
      let seg = det.seg; const i = Math.max(0, this.view);
      /* مد التصق بصوت الكلمة التالية («تختانونَ أَنفسكم»): إن انتقل المتتبع لكلمة أخرى ومعه تغيّر في الصوت
         فالصوت من تلك اللحظة صوت جديد */
      if (seg) {
        const j = this.time.length - 1, w = this.wordAt[i], c = this.cut && this.cut.a === seg.a ? this.cut : (this.cut = { a: seg.a, from: seg.a, w: -1 });
        let q = j; while (q > 0 && this.time[q - 1] >= c.from + 4 && this.wordAt[this.seen0[q - 1]] === w) q--;
        if (c.w < 0) c.w = this.wordAt[this.seen0[Math.min(j, q)] ?? i];
        if (w !== c.w && j - q >= 5 && this.time[q] - c.from > 20) {
          let nov = 0; for (let x = this.time[q] - 25; x < this.time[q] + 8; x++) if (x > c.from + 8 && det.f[x] && det.f[x].nov > nov) nov = det.f[x].nov;
          if (nov >= SPLIT) { c.from = this.time[q]; c.w = w; }
        }
        seg = { a: c.from, id: seg.a + ':' + c.from };
      }
      const dur = seg ? det.time - seg.a * 0.01 + 0.03 : 0; let cur = null, gh = null, from0 = 0;
      if (seg && this.started) {
        let j = this.time.length - 1; while (j > 0 && this.time[j] > seg.a) j--; from0 = Math.min(j + 3, this.seen0.length - 1); const from = this.seen0[j] ?? i;     // أين كان القارئ حين بدأ هذا الصوت
        const e = this.pick(i, dur, 16, true);
        if (e && e.t === 'ghunnah') { if (!e.sh) { if (e.x && dur > 0.25 && Math.abs(i - e.from) <= 3 && Math.abs(from - e.from) <= 3) gh = e; } else if (i >= e.from && from >= e.from - 3 && from <= e.from + 8) gh = e; }
        else if (e && !e.only && (e.big || e.maybe) && i >= e.from - 2) { const g = e.maybe && this.after(e, seg.a * 0.01); if (g) gh = g; else cur = e; }
      }
      const W = this.words[this.wordAt[i]], on = this.started && W.a > 0 && this.sure >= 7;
      // الحكم الذي في الكلمة الحالية: المد من أول كلمته، والغنة لا تظهر إلا عند حرفها
      const rule = on ? this.E.find(e => e.a === W.a && e.w === W.w && !e.only && (e.t === 'ghunnah' ? i >= e.from - 1 && i <= Math.max(e.to, e.from + 2) + 1 : e.big && i <= e.to + 2)) || null : null;
      if (!cur && !gh && rule && rule.t === 'ghunnah') {
        const p0 = this.seen0[from0] ?? i, W0 = this.words[this.wordAt[p0]]; // صوت بدأ في مد كلمة سابقة وما زال مستمرًا ليس غنة هذه الكلمة
        const m = seg && dur > 0.5 && (W0.w !== W.w || W0.a !== W.a) ? this.E.find(e => (e.maybe || e.big) && e.t !== 'ghunnah' && e.a === W0.a && e.w === W0.w && p0 >= e.from - 6 && p0 <= e.to + 2) : null;
        if (m) cur = m; else gh = rule;
      }
      // موضع وقف عادةً («معدوداتٍ ۚ فمن»): لا تُحسب غنة الوصل إلا بعد أن ينتهي مد الكلمة، وإلا فالصوت هو المد العارض
      if (gh && !gh.sh && gh.x === 1) { const m = this.E.find(e => e.a === gh.a && e.w === gh.w && e.maybe && e.from < gh.from); if (m && !(seg && this.after(m, seg.a * 0.01))) { if (!cur && seg) cur = m; gh = null; } else if (dur < 0.4) gh = null; }
      if (seg && this.started) {
        // الوقف وسط الآية: صوت أطول من الطبيعي في كلمة فيها حرف مد أو لين هو مدها العارض
        const near = x => this.E.find(e => e.maybe && e.a === x.a && e.w === x.w && dur > (e.only ? 0.75 * this.ref.leen : (e.wq ? 1.7 : 2.5) * this.ref.tabii) * this.k);
        // الصوت ينتمي للكلمة التي بدأ فيها، وإن طال حتى سبقه المتتبع إلى ما بعدها
        const p0 = this.seen0[from0] ?? i, W0 = this.words[this.wordAt[p0]];
        if (dur > 0.45 && !(cur && cur.a === W0.a && cur.w === W0.w) && !(gh && gh.w === W0.w)) { const e = this.E.find(e => e.big && !e.only && e.a === W0.a && e.w === W0.w && p0 <= e.to && p0 >= e.from - 6); if (e) { cur = e; gh = null; } }
        if (!cur && !gh && dur > 0.4) cur = near(this.words[this.wordAt[this.seen0[from0] ?? i]]) || null;
        // الصوت الواحد لا يكون في كلمتين: ما ثبت أنه مد كلمة يبقى لها حتى ينقطع
        const L = this.lock; if (L && L.a === seg.id) { cur = L.e; gh = null; } else if (cur && (cur.big ? dur > 0.35 : dur > (cur.wq ? 1.7 : 2.5) * this.ref.tabii * this.k)) this.lock = { a: seg.id, e: cur };
      }
      const next = this.E.find(e => e.big && !e.only && e.from > i + 2 && e !== cur && e !== rule) || null;
      const own = seg && this.lock && this.lock.a === seg.id ? this.lock.e : null;
      return { word: own && on ? this.words.find(w => w.a === own.a && w.w === own.w) : W, on, cur, gh, rule, next, dur };
    }
    /* الحكم النهائي: يعيد { k, items, fit } أو null */
    measure(det) {
      if (!this.fixed && this.X && this.X.length > 20) { // إعادة المحاذاة بعد أن عرفنا صوت القارئ كاملًا
        const again = new Follower(this.ayat, this.ref, this.k); again.k0 = this.k0; again.trust = this.trust; again.fixed = stats(this.X); again.update(det); return again.measure(det);
      }
      const p = this.path(), t = this.time; if (!p.length) return null;
      const idx = new Map(); t.forEach((x, i) => { for (let j = 0; j < STEP; j++) idx.set(x + j, i); });
      const f = det.f, th = this.level(det), got = [], parts = [];
      for (const s of det.segments) { // تقسيم الصوت الملتصق بين كلمتين عند موضع التغيّر
        let a = s.start, w = -1; const lo = Math.round(s.start * 100), hiF = Math.round(s.end * 100);
        for (let x = lo; x < hiF; x += STEP) {
          const i = idx.get(x); if (i === undefined || p[i] < 0) continue; const c = this.wordAt[p[i]]; if (w < 0) { w = c; continue; } if (c === w) continue;
          w = c; let n = 0, at = x; for (let y = Math.max(lo + 12, x - 25); y < Math.min(hiF - 12, x + 12); y++) if (f[y] && f[y].nov > n) { n = f[y].nov; at = y; }
          if (n >= SPLIT && at / 100 - a > 0.15 && s.end - at / 100 > 0.15) { parts.push(Object.assign({}, s, { start: a, end: at / 100, dur: at / 100 - a })); a = at / 100; }
        }
        parts.push(Object.assign({}, s, { start: a, dur: s.end - a }));
      }
      for (const s of parts) {
        const a = Math.round(s.start * 100) + 2, b = Math.round(s.end * 100) - 4, hits = []; for (let x = a; x < Math.max(b, a + 1); x += 2) { const i = idx.get(x); if (i !== undefined && p[i] >= 0) hits.push(p[i]); }
        if (!hits.length) continue; hits.sort((x, y) => x - y);
        let gap = 0, bg = 0; for (let x = b, e = b + 134; x < e; x++) { if (x >= f.length || f[x].db <= th) bg = Math.max(bg, ++gap); else gap = 0; }
        got.push({ s, i: hits[hits.length >> 1], pause: bg >= 32, rep: idx.get(a) });
      }
      let k = this.k, items = [];
      for (let it = 0; it < 4; it++) {
        this.k = k; this.past = null; const best = new Map();
        for (const g of got) {
          let e = this.pick(g.i, g.s.dur, 12); if (!e) continue;
          const link = e.maybe && this.after(e, g.s.start); if (link) e = link; else this.past = { e, end: g.s.end };
          const stop = g.pause && this.words[this.wordAt[g.i]].w === e.w, type = e.maybe && g.s.dur > (stop ? Math.sqrt(this.ref.tabii * this.ref[e.maybe]) : 0.8 * this.ref[e.maybe]) * k ? e.maybe : e.t; // الصدى قد يخفي السكتة، فيكفي الطول
          if (e.only && type !== e.maybe) continue; if (e.only && !stop) continue;
          // لو تقطع المد الواحد إلى صوتين نأخذ الأطول، ولو أعاده القارئ نأخذ الإعادتين
          const key = this.E.indexOf(e) + ':' + this.turn(g.rep, p), o = best.get(key); if (!o || o.g.s.dur < g.s.dur) best.set(key, { g, e, type });
        }
        items = [...best.values()]; if (!items.length) return null;
        // الميزان هو المدود الطويلة نفسها متى كثرت، والطبيعي والغنة وسرعته السابقة تسند القراءة القصيرة
        const big = Math.min(3, Math.max(1, items.filter(x => COUNT[x.type] > 2).length));
        const nk = wmedian(items.map(({ g, type }) => [g.s.dur / this.ref[type], COUNT[type] > 2 ? big : 0.3]).concat(this.trust > 2 ? [[this.k0, 2]] : [])); if (Math.abs(nk / k - 1) < 0.005) break; k = Math.min(3, Math.max(0.3, nk));
      }
      const heard = new Set(p.filter(i => i >= 0).map(i => this.wordAt[i]));
      return { k, heard: [...heard].filter(w => w >= this.first).length / (this.words.length - this.first), fit: this.total / p.length, items: items.filter(({ g, type }) => COUNT[type] <= 2 || g.s.dur > 0.6 * this.ref.tabii * k).sort((a, b) => a.g.s.start - b.g.s.start).map(({ g, e, type }) => ({ id: this.E.indexOf(e), rule: e.rule, ayah: e.a, w: e.w, type, count: COUNT[type], sh: e.sh, start: g.s.start, end: g.s.end, dur: g.s.dur, h: COUNT[type] * g.s.dur / (span(this.ref, type, e.rule) * k) })) };
    }
    // رقم المقطع بين كل رجوع وآخر، للتمييز بين المد وإعادته
    turn(i, p) { let n = 0; for (let t = 1; t <= i; t++) if (p[t] < p[t - 1] - 3) n++; return n; }
  }
  function stats(F) {
    const mu = new Array(C).fill(0), sd = new Array(C).fill(0); F.forEach(x => { for (let q = 0; q < C; q++) mu[q] += x[q] / F.length; }); F.forEach(x => { for (let q = 0; q < C; q++) sd[q] += (x[q] - mu[q]) ** 2 / F.length; });
    return [mu, sd.map(x => Math.sqrt(Math.max(4, x)))];
  }
  root.Follow = { Follower, learn, scale, span, RANK, pack, stats, COUNT, STEP };
  if (typeof module !== 'undefined') module.exports = root.Follow;
})(typeof self !== 'undefined' ? self : globalThis);
