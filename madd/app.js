(async () => {
  'use strict';
  const $ = id => document.getElementById(id);
  const NAMES = { muttasil: 'متصل', munfasil: 'منفصل', arid: 'عارض للسكون', leen: 'لين عارض', lazim: 'لازم', tabii: 'طبيعي', ghunnah: 'غنة' };
  const RULES = { noon: ['نون مشددة', ''], meem: ['ميم مشددة', ''], ikhfa: ['إخفاء', 'عند الوصل فقط'], idgham: ['إدغام كامل', 'عند الوصل فقط'], idgham_naqis: ['إدغام ناقص', 'عند الوصل فقط'], iqlab: ['إقلاب', 'عند الوصل فقط'], ikhfa_shafawi: ['إخفاء شفوي', 'عند الوصل فقط'], idgham_shafawi: ['إدغام شفوي', 'عند الوصل فقط'] };
  const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), one = x => (Math.round(x * 10) / 10).toFixed(1);
  const TOL = 0.16, NEAR = 0.26, GAP = 0.06, SCALE = 7.5;
  const load = () => { try { return JSON.parse(localStorage.getItem('mizan')) || {}; } catch { return {}; } };
  const saved = Object.assign({ k: null, hist: [], page: 28, zoom: false, mut: 5, warp: 0 }, load());
  const save = () => { try { localStorage.setItem('mizan', JSON.stringify(saved)); } catch { /* التصفح الخاص */ } };

  let D;
  try { D = await (await fetch('data/pages.json')).json(); }
  catch { $('text').textContent = 'تعذر تحميل الصفحات. تأكد من الاتصال ثم أعد فتح الموقع.'; return; }
  const by = Object.fromEntries(D.ayat.map(x => [x.a, x])), pages = [...new Set(D.ayat.map(x => x.page))];
  let ref = Follow.scale(D.ref, saved.mut);
  // محرك التحليل في مسار مستقل
  const engine = new Worker('engine.js'); engine.postMessage({ type: 'init', ref: D.ref, lda: D.lda, pre: D.pre });
  const setup = list => ({ list, others: D.ayat.filter(y => y.page === list[0].page && !list.includes(y) && y.tpl), k: saved.k, warp: saved.warp, mut: saved.mut });
  let page = pages.includes(saved.page) ? saved.page : pages[0], sel = 0, count = 1, result = null, showAll = false;

  /* ---------- المصحف ---------- */
  const SVG = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M9 0v10L1 5z"/></svg>';
  function wordNode(y, i) {
    const [a, b, , , ] = y.w[i], end = i + 1 < y.w.length ? y.w[i + 1][0] : y.text.length, s = document.createElement('span');
    s.className = 'w'; s.dataset.a = y.a; s.dataset.i = i; s.tabIndex = 0; s.setAttribute('role', 'button');
    let at = a;
    for (const e of y.ev) {
      if (e.w !== i) continue;
      const cls = e.t === 'muttasil' ? 'm5' : e.t === 'lazim' ? 'm6' : e.t === 'munfasil' || (e.stop && e.t !== 'tabii') ? 'm4' : e.t === 'ghunnah' ? 'm2' : '';
      if (!cls) continue;
      let p = e.a; while (p > at && /[\u064B-\u065F\u0670\u06D6-\u06ED]/.test(y.text[p])) p--;   // لا نفصل العلامة عن حرفها
      s.append(y.text.slice(at, p)); const m = document.createElement('i'); m.className = cls; m.textContent = y.text.slice(p, e.b); s.append(m); at = e.b;
    }
    s.append(y.text.slice(at, b) + y.text.slice(b, end).replace(/\s+/g, ''));
    return s;
  }
  function drawPage() {
    $('page').value = page; $('prev').disabled = page === pages[0]; $('next').disabled = page === pages.at(-1);
    const T = $('text'), lines = {}; T.textContent = '';
    for (const y of D.ayat) if (y.page === page) y.w.forEach((w, i) => {
      const l = lines[w[4]] ??= Object.assign(document.createElement('div'), { className: 'ln' });
      if (!i) { const g = Object.assign(document.createElement('button'), { className: 'go', innerHTML: SVG }); g.dataset.a = y.a; g.setAttribute('aria-label', `اسمع الآية ${y.a}`); l.append(g, ' '); }
      l.append(wordNode(y, i), ' ');
      if (i === y.w.length - 1) { const n = Object.assign(document.createElement('span'), { className: 'no', textContent: '۝' + ar(y.a) }); n.dataset.a = y.a; l.append(n, ' '); }
    });
    Object.keys(lines).sort((a, b) => a - b).forEach(k => T.append(lines[k]));
    fit(); mark();
  }
  function fit() { // أكبر خط يجعل أعرض سطر يملأ الصفحة، كما في المصحف
    const T = $('text'); T.classList.toggle('flow', saved.zoom); $('zoom').textContent = saved.zoom ? 'أسطر المصحف' : 'نص أكبر'; $('zoom').setAttribute('aria-pressed', saved.zoom);
    if (saved.zoom) { T.style.setProperty('--fs', 'clamp(27px,3.2vw,34px)'); return; }
    T.style.setProperty('--fs', '20px'); const box = T.clientWidth, L = [...T.children];
    const wide = L.map(l => { l.style.width = 'max-content'; const w = l.getBoundingClientRect().width; l.style.width = ''; return w; }), m = Math.max(...wide);
    T.style.setProperty('--fs', Math.min(33, Math.floor(20 * box / m * 0.985 * 10) / 10) + 'px');
    L.forEach((l, i) => l.classList.toggle('short', wide[i] < m * 0.6));
  }
  const range = () => D.ayat.filter(y => y.a >= sel && y.a < sel + count);
  function mark() {
    document.querySelectorAll('.w').forEach(w => w.classList.toggle('sel', +w.dataset.a >= sel && +w.dataset.a < sel + count));
    $('span').textContent = count === 1 ? `الآية ${sel}` : `${sel} إلى ${sel + count - 1}`;
    $('less').disabled = count < 2; $('plus').disabled = !by[sel + count] || count >= 5;
  }
  function select(a, n = 1) { const same = a === sel && n === count; sel = a; count = n; mark(); if (!same || !result) { result = null; report(); } }
  function setPage(p) { page = p; voice(p).catch(() => {}); saved.page = p; save(); halt(); sel = D.ayat.find(y => y.page === p).a; count = 1; result = null; drawPage(); report(); }

  const voices = {}; // بصمة المتابعة لكل صفحة، تُحمّل عند فتحها
  const voice = p => voices[p] ??= fetch(`data/voice-${p}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(v => { for (const a in v) Object.assign(by[a], v[a]); }).catch(e => { delete voices[p]; throw e; });

  /* ---------- الصوت ---------- */
  let ctx, playing = null; const cache = new Map();
  function audio() {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  }
  const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { /* غير مدعوم */ } }; // حتى يُسمع الصوت مع وضع الصامت في الآيفون
  const AUDIO = document.documentElement.dataset.audio || 'https://everyayah.com/data/Ayman_Sowaid_64kbps/'; // data-audio لنسخة تحمل ملفات الصوت معها
  const url = a => `${AUDIO}002${String(a).padStart(3, '0')}.mp3`;
  function sheikh(a) {
    if (!cache.has(a)) {
      const p = fetch(url(a)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => audio().decodeAudioData(b));
      p.catch(() => cache.delete(a)); cache.set(a, p); if (cache.size > 12) cache.delete(cache.keys().next().value);
    }
    return cache.get(a);
  }
  function halt() { if (playing) { const p = playing; playing = null; p.dead = true; try { p.src?.stop(); } catch { /* انتهى */ } cancelAnimationFrame(p.raf); p.clean?.(); p.done?.(); } $('hear').textContent = 'استمع'; }
  // يشغّل جزءًا من تسجيل. tick يأخذ الموضع بالثواني
  function clip(buf, t0, t1, job, tick) {
    return new Promise(done => {
      const c = audio(), src = c.createBufferSource(), g = c.createGain(), at = c.currentTime + 0.03, len = Math.max(0.08, Math.min(t1, buf.duration) - t0);
      src.buffer = buf; src.connect(g).connect(c.destination);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + 0.012); g.gain.setValueAtTime(1, at + len - 0.02); g.gain.linearRampToValueAtTime(0, at + len);
      src.start(at, t0, len); job.src = src; job.done = done; src.onended = done;
      const loop = () => { if (job.dead) return; tick?.(t0 + c.currentTime - at); job.raf = requestAnimationFrame(loop); }; if (tick) loop();
    }).then(() => cancelAnimationFrame(job.raf));
  }
  const nodeOf = (a, i) => document.querySelector(`.w[data-a="${a}"][data-i="${i}"]`);
  const fail = () => { $('msg').textContent = 'تعذر تحميل صوت الشيخ. تأكد من الاتصال وجرّب مرة ثانية.'; };
  // «سَفَرٍ فَعِدَّةٌ»: الحكم بين كلمتين يُكتب بهما معًا
  function ruleText(y, e) { const [n, c] = RULES[e.rule], a = Math.max(0, e.x === -1 ? e.w - 1 : e.w), b = Math.min(y.w.length - 1, e.x === 1 ? e.w + 1 : e.w); return `${y.text.slice(y.w[a][0], y.w[b][1])}: ${n}، ${['', 'غنة أكمل ما تكون', 'غنة كاملة'][Follow.RANK[e.rule]]}${c && a !== b ? '، ' + c : ''}`; }
  async function hearWord(a, i) {
    halt(); session('playback'); audio(); const job = playing = {}, n = nodeOf(a, i), y = by[a], w = y.w[i];
    if (!(a >= sel && a < sel + count)) select(a);
    n.classList.add('load'); job.clean = () => n.classList.remove('load', 'on');
    const big = y.ev.filter(e => e.w === i && e.sh && e.sh[2] !== 'tabii' && e.sh[2] !== 'ghunnah');
    const gh = y.ev.find(e => e.w === i && e.t === 'ghunnah');
    $('msg').textContent = gh && !big.length ? ruleText(y, gh) : big.length ? big.map(e => `مد ${NAMES[e.sh[2]]}: مدّه الشيخ ${one(e.sh[1])} ثانية`).join('، ') : n.textContent;
    try { const buf = await sheikh(a); if (job.dead) return; n.classList.replace('load', 'on'); await clip(buf, w[2], w[3], job); } catch { if (!job.dead) fail(); }
    if (!job.dead) { playing = null; job.clean(); }
  }
  async function hearAyat(list) {
    halt(); session('playback'); audio(); const job = playing = {}; let cur = null; $('hear').textContent = 'إيقاف';
    job.clean = () => { cur?.classList.remove('on'); document.querySelectorAll('.go.on').forEach(g => g.classList.remove('on')); };
    try {
      for (const y of list) {
        const buf = await sheikh(y.a); if (job.dead) return; if (by[y.a + 1]) sheikh(y.a + 1).catch(() => {});
        job.clean(); document.querySelector(`.go[data-a="${y.a}"]`)?.classList.add('on');
        await clip(buf, 0, buf.duration, job, t => {
          let k = -1; for (const s of y.seq) if (s[1] <= t) k = s[0]; else break;
          const n = k < 0 ? null : nodeOf(y.a, k); if (n !== cur) { cur?.classList.remove('on'); n?.classList.add('on'); cur = n; }
        });
        if (job.dead) return;
      }
    } catch { if (!job.dead) fail(); }
    if (!job.dead) { playing = null; job.clean(); $('hear').textContent = 'استمع'; }
  }

  /* ---------- القراءة والعدّاد الحي ---------- */
  let rec = null;
  /* الشريط السفلي يتبع الكلمة المظللة نفسها: الكلمة، وحكمها هي، وخانات حركاته. ما بعدها في سطر صغير */
  let shown = '';
  function paint(e, dur, k) {
    const n = e ? Follow.COUNT[e.t] : 0, id = e ? `${e.a}:${e.from}:${e.t}` : '';
    if (id !== shown) { shown = id; $('beads').innerHTML = Array.from({ length: n || 1 }, (_, i) => `<span><small>${n ? i + 1 : ''}</small></span>`).join(''); $('beads').className = 'beads ' + (n ? e.t === 'ghunnah' ? 'n2' : 'n' + n : 'none'); }
    if (!e) return 0;
    const h = n * dur / (Follow.span(ref, e.t, e.rule) * k); [...$('beads').children].forEach((b, i) => b.style.setProperty('--f', Math.max(0, Math.min(1, h - i))));
    $('beads').classList.toggle('full', h >= n * (1 - TOL / 2)); $('beads').classList.toggle('over', e.t !== 'ghunnah' && h > n * (1 + TOL));
    return h / n;
  }
  const put = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
  const wordOf = (a, w) => by[a].text.slice(by[a].w[w][0], by[a].w[w][1]);
  function follow(r) { // تُستدعى مع كل تحديث للشاشة
    const u = r.u, k = u.k, now = u.now; let here = u.word || { a: r.list[0].a, w: 0 };
    // الحكم: ما يُمد الآن، وإلا فالذي في الكلمة الحالية. وبعد انتهاء المد تبقى نتيجته ما دام القارئ في كلمته
    const madd = u.cur && u.dur > 0.12 ? (u.cur.big && !u.cur.only ? u.cur : u.cur.maybe && u.dur > ref.tabii * k * (u.cur.wq ? 1.7 : u.cur.only ? 1.6 : 2.5) ? Object.assign({}, u.cur, { t: u.cur.maybe }) : null) : null;
    const live = madd || (u.gh && u.word ? u.gh : null); if (live) here = { a: live.a, w: live.w }; const same = r.held && r.held.e.a === here.a && r.held.e.w === here.w; let e = null, dur = 0;
    if (live) { const hd = r.held && r.held.e.from === live.from && r.held.e.t === live.t ? r.held.dur : 0; e = live; dur = Math.max(hd, u.dur); r.held = { e, dur, at: now }; }
    else if (same && now - r.held.at < 1.2) { e = r.held.e; dur = r.held.dur; }
    else if (u.word && u.rule && u.rule.t !== 'ghunnah') e = u.rule;
    const q = paint(e, dur, k), g = e && e.t === 'ghunnah';
    put('now', wordOf(here.a, here.w)); put('kind', !u.word ? '' : !e ? '' : g ? `${RULES[e.rule][0]}، غنة` : `${NAMES[e.t]} ${Follow.COUNT[e.t]}`);
    put('cue', now > 3 && u.top < 0.004 ? 'ما يوصلني صوت' : !u.word ? 'ابدأ' : !e || !dur ? '' : g ? (q >= 0.9 ? 'تمّت' : 'غُنّ') : q > 1 + TOL ? 'زدت' : q >= 1 - TOL / 2 ? 'قف هنا' : 'مدّ');
    put('gh', u.next ? `المد القادم: ${wordOf(u.next.a, u.next.w)}، ${NAMES[u.next.t]} ${Follow.COUNT[u.next.t]}` : '');
    const w = u.word ? nodeOf(u.word.a, u.word.w) : null; if (w !== r.on) { r.on?.classList.remove('on'); w?.classList.add('on'); if (w) { const b = w.getBoundingClientRect(); if (b.top < 60 || b.bottom > innerHeight - $('dock').offsetHeight - 20) w.scrollIntoView({ block: 'center', behavior: 'smooth' }); } r.on = w; }
  }
  async function start() {
    halt(); session('play-and-record'); const c = audio(); let stream; $('read').disabled = true;
    try {
      const list = range(); await Promise.all([...new Set(list.map(y => y.page))].map(voice));
      // معالجات المكالمات تقصّ المدود لأنها تظنها ضجيجًا ثابتًا، فنطفئها
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
      await c.resume(); begin(c, stream, list, await catcher(c));
    } catch (e) {
      stream?.getTracks().forEach(t => t.stop()); session('playback');
      const no = !navigator.mediaDevices || e?.name === 'NotAllowedError' || e?.name === 'SecurityError';
      $('msg').textContent = e?.name === 'NotFoundError' ? 'ما لقيت ميكروفون في الجهاز.' : e?.name === 'NotReadableError' ? 'الميكروفون مشغول في برنامج ثاني. أغلقه وجرّب.'
        : no ? 'المتصفح منع الميكروفون. اضغط أيقونة القفل جنب الرابط، اسمح بالميكروفون، ثم حدّث الصفحة.' : `تعذر البدء (${e?.name || 'خطأ'}). جرّب مرة ثانية، أو حلّل تسجيلًا جاهزًا.`;
    } finally { $('read').disabled = false; }
  }
  // عقدة الالتقاط: AudioWorklet، أو الطريقة القديمة إن لم يدعمها المتصفح
  async function catcher(c) {
    try { await (c.tapReady ??= c.audioWorklet.addModule('tap.js')); const n = new AudioWorkletNode(c, 'tap'); return { n, on: f => { n.port.onmessage = f && (e => f(e.data)); } }; }
    catch { const n = c.createScriptProcessor(4096, 1, 1); return { n, on: f => { n.onaudioprocess = f && (e => f(e.inputBuffer.getChannelData(0).slice())); } }; }
  }
  function begin(c, stream, list, mic) {
    const src = c.createMediaStreamSource(stream), r = rec = { stream, src, mic, list, u: null, fresh: false };
    engine.postMessage({ type: 'begin', rate: c.sampleRate, ...setup(list) });
    mic.on(x => engine.postMessage({ type: 'pcm', x }, [x.buffer])); src.connect(mic.n); mic.n.connect(c.destination);
    const loop = () => {
      if (rec !== r) return;
      if (r.fresh) { r.fresh = false; follow(r); $('lv').firstElementChild.style.width = Math.max(0, Math.min(100, r.u.db * 2 + 130)) + '%'; if (r.u.full) return stop(); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    (document.featurePolicy?.allowsFeature?.('screen-wake-lock') === false ? null : navigator.wakeLock?.request('screen'))?.then(l => { rec === r ? r.lock = l : l.release(); }).catch(() => {});
    shown = '-'; for (const id of ['now', 'kind', 'cue', 'gh']) $(id).textContent = ''; $('beads').innerHTML = '<span></span>'; $('beads').className = 'beads none'; put('now', wordOf(list[0].a, 0)); put('cue', 'ابدأ');
    $('idle').hidden = true; $('live').hidden = false; document.body.classList.add('rec-on');
  }
  let waiting = null; // الآيات التي ننتظر حكمها من المحرك
  engine.onmessage = ({ data: d }) => {
    if (d.type === 'state') { if (rec) { rec.u = d; rec.fresh = true; } }
    else if (d.type === 'done') { const list = waiting; waiting = null; if (list) judge(d.all, d.m, d.other, list); }
    else { waiting = null; if (rec) stop(); $('msg').textContent = `صار خطأ في التحليل (${d.text}). حدّث الصفحة وجرّب.`; }
  };
  engine.onerror = () => { $('msg').textContent = 'تعذر تشغيل محرك التحليل. حدّث الصفحة وجرّب.'; };
  function stop() {
    const r = rec; if (!r) return; rec = null;
    r.mic.on(null); r.src.disconnect(); r.mic.n.disconnect(); r.stream.getTracks().forEach(t => t.stop()); r.lock?.release(); session('playback'); r.on?.classList.remove('on'); document.body.classList.remove('rec-on');
    $('live').hidden = true; $('idle').hidden = false; $('msg').textContent = 'أحلل قراءتك…'; waiting = r.list; engine.postMessage({ type: 'end' });
  }
  function judge(samples, m, o, list) {
    let long = []; const say = t => { $('msg').textContent = t; };
    let peak = 0; for (const v of samples) peak = Math.max(peak, Math.abs(v));
    if (samples.length < 16000 * 1.5) return say('التسجيل قصير جدًا. اضغط «اقرأ»، اتلُ الآية، ثم اضغط «انتهيت».');
    if (peak < 0.004) return say('ما وصلني صوت من الميكروفون. تأكد إنه مو مكتوم أو مستخدم في برنامج ثاني.');
    if (o && o.fit < m.fit - GAP && o.heard > 0.7) { select(o.a); return say(`اللي سمعته أقرب للآية ${o.a}، وحددتها لك. اضغط «اقرأ» مرة ثانية.`); }
    if (!m.items.length || m.fit > 1.78 || (o && o.fit < m.fit + GAP / 2)) return say(`ما قدرت أميّز الآية ${list[0].a} في التسجيل. قرّب الجهاز من فمك، في مكان بلا صدى، وابدأ من أولها. (${m.fit.toFixed(2)})`);
    // نرفع الصوت الخافت عند إعادة السماع
    const buf = audio().createBuffer(1, samples.length, 16000), g = Math.min(8, 0.8 / peak); buf.getChannelData(0).set(samples.map(v => v * g));
    // لو أعاد القارئ كلمة نعتمد آخر مرة قالها
    const last = new Map(); m.items.forEach(x => last.set(x.id, Object.assign(x, { again: last.has(x.id) }))); m.items = [...last.values()].sort((a, b) => a.start - b.start);
    long = m.items.filter(x => x.count > 2); result = { ...m, buf, list }; saved.warp = m.warp; saved.k = saved.k ? Math.sqrt(saved.k * m.k) : m.k;
    if (long.length > 1) { saved.hist.push(Math.round(mean(long.map(x => Math.abs(x.h / x.count - 1))) * 100)); saved.hist = saved.hist.slice(-10); }
    save(); report(); $('msg').textContent = 'اضغط أي مد في النتيجة لتسمعه منك ثم من الشيخ';
    $('panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // تسجيل جاهز من مسجل الجوال، لمن لا يعمل عنده الميكروفون هنا
  async function fromFile(file) {
    if (!file) return; halt(); $('msg').textContent = 'أحلل التسجيل…';
    try {
      const list = range(); await Promise.all([...new Set(list.map(y => y.page))].map(voice));
      const b = await audio().decodeAudioData(await file.arrayBuffer()), mono = new Float32Array(b.length);
      for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) mono[i] += d[i] / b.numberOfChannels; }
      waiting = list; engine.postMessage({ type: 'file', x: mono, rate: b.sampleRate, ...setup(list) }, [mono.buffer]);
    } catch (e) { $('msg').textContent = `ما قدرت أفتح هذا الملف. جرّب m4a أو mp3 أو wav. (${e.name})`; }
  }

  /* ---------- النتيجة ---------- */
  const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
  $('ticks').innerHTML = [2, 4, 6].map(x => `<span style="inset-inline-start:${x / SCALE * 100}%">${x}</span>`).join('');
  function advice(long) { // أوضح خلل واحد، حتى يعمل القارئ على شيء واحد
    const g = {}; long.forEach(x => (g[x.type] ??= []).push(x.h / x.count));
    const off = Object.entries(g).map(([t, v]) => [t, mean(v) - 1]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
    if (off && Math.abs(off[1]) > TOL) return `أكثر شيء تعدّله: المد ${NAMES[off[0]].split(' ').map(w => (w.startsWith('لل') ? w : 'ال' + w)).join(' ')} ${off[1] > 0 ? 'أطول' : 'أقصر'} من بقية مدودك بنحو ${one(Math.abs(off[1]) * Follow.COUNT[off[0]])} حركة.`;
    const w = long.filter(x => Math.abs(x.h / x.count - 1) > NEAR).length;
    return w ? `متوسط كل نوع مضبوط، لكن ${w === 1 ? 'مدًّا واحدًا خرج' : w === 2 ? 'مدّين خرجا' : w + ' مدود خرجت'} عن البقية. اسمعها وقارنها.` : long.length < 3 ? 'مضبوط. اقرأ آيتين أو أكثر معًا عشان يكون الحكم على النسبة أدق.' : 'النسبة بين مدودك مضبوطة. ثبّتها على آيات أطول.';
  }
  function report() {
    const mine = !!result, list = mine ? result.list : range();
    const all = mine ? result.items : list.flatMap(y => y.ev.filter(e => e.sh).map(e => ({ rule: e.rule, ayah: y.a, w: e.w, type: e.sh[2], count: Follow.COUNT[e.sh[2]], a: e.a, b: e.b, sh: e.sh, h: Follow.COUNT[e.sh[2]] * e.sh[1] / Follow.span(ref, e.sh[2], e.rule) })));
    const long = all.filter(x => x.count > 2), gh = all.filter(x => x.type === 'ghunnah').map(x => x.h / 2), four = long.filter(x => x.count === 4 && x.type !== 'leen').map(x => x.h), short = all.filter(x => x.type === 'tabii').map(x => x.h);
    const name = list.length > 1 ? `الآيات ${list[0].a} إلى ${list.at(-1).a}` : `الآية ${list[0].a}`;
    if (!mine) { $('head').textContent = `مدود الشيخ أيمن في ${name}`; $('say').textContent = long.length ? 'هذه مدوده الفعلية. اضغط «اقرأ» واقرأ بسرعتك أنت، والمقياس هو النسبة بين المدود.' : 'ما في هذه الآية مد طويل. زد آية من الأسفل.'; }
    else {
      const ok = long.filter(x => Math.abs(x.h / x.count - 1) <= TOL).length;
      $('head').textContent = long.length ? `${ok} من ${long.length} من مدودك الطويلة على النسبة` : 'ما ميّزت مدًّا طويلًا في قراءتك'; $('say').textContent = long.length ? advice(long) : 'قرّب الجهاز من فمك في مكان بلا صدى، واختر آية فيها حروف ملوّنة.';
    }
    const cell = (l, v) => `<div>${l}<b>${v}</b></div>`;
    $('tempo').innerHTML = (four.length > 1 ? cell(mine ? 'مدود الأربع عندك' : 'مدود الأربع عنده', `${one(Math.min(...four))} إلى ${one(Math.max(...four))}`) : '') + (short.length && mine ? cell('متوسط الطبيعي', one(mean(short))) : '')
      + (gh.length > 2 && mine ? cell('الغنة', Math.abs(mean(gh) - 1) <= 0.12 ? 'على النسبة' : `${mean(gh) > 1 ? 'أطول' : 'أقصر'} ${Math.round(Math.abs(mean(gh) - 1) * 100)}%`) : '')
      + (mine ? cell('سرعتك', Math.abs(result.k - 1) < 0.05 ? 'مثل الشيخ' : `${result.k < 1 ? 'أسرع' : 'أبطأ'} ${Math.round(Math.abs(result.k < 1 ? 1 / result.k - 1 : result.k - 1) * 100)}%`) : '');
    const show = showAll ? all : long; $('rows').textContent = '';
    show.forEach(x => {
      const y = by[x.ayah], r = x.h / x.count - 1, b = Object.assign(document.createElement('button'), { className: 'row' }), c = x.type === 'muttasil' ? '--five' : x.count === 6 ? '--six' : x.count === 4 ? '--four' : '--two', pc = v => Math.min(100, v / SCALE * 100);
      const tag = Math.abs(r) <= TOL ? ['good', 'مضبوط'] : Math.abs(r) <= NEAR ? ['', r > 0 ? 'أطول قليلًا' : 'أقصر قليلًا'] : ['bad', r > 0 ? 'طويل' : 'قصير'];
      b.innerHTML = `<span class="t"><q></q>${x.rule ? RULES[x.rule][0] : NAMES[x.type]}${x.again ? '، آخر إعادة' : ''}</span><span class="bar">${mine ? `<span class="goal" style="inset-inline-start:${pc(x.count * (1 - TOL))}%;width:${pc(x.count * 2 * TOL)}%"></span>` : ''}<span class="len" style="width:${pc(x.h)}%;--c:var(${c})"></span></span><span class="v"><b>${one(x.h)}</b>${mine ? `<span class="${tag[0]}">${tag[1]}</span>` : 'حركة'}</span>`;
      b.querySelector('q').textContent = y.text.slice(y.w[x.w][0], y.w[x.w][1]);
      b.onclick = () => compare(x, b); $('rows').append(b);
    });
    const rest = all.length - long.length; $('more').hidden = !rest; $('more').textContent = showAll ? 'المدود الطويلة فقط' : `أظهر الطبيعي والغنة (${rest})`;
    $('note').textContent = mine ? 'الأرقام محسوبة على سرعتك أنت: لو قرأت أسرع أو أبطأ والنسبة ثابتة، تبقى 4 تساوي 4. التعرف على المدود آلي، فلو شككت في واحد اسمعه.' : 'اضغط أي مد لتسمعه. حتى الشيخ تتفاوت مدوده قليلًا، فالمطلوب التقارب لا التطابق.';
    const H = saved.hist, mx = Math.max(10, ...H); $('trend').hidden = H.length < 2; $('trend').querySelector('ol').innerHTML = H.map(h => `<li style="--h:${Math.round(h / mx * 84)}px">${h}%</li>`).join('');
  }
  async function compare(x, row) { // تسجيلك ثم نفس الكلمة من الشيخ
    halt(); session('playback'); const job = playing = {}, n = nodeOf(x.ayah, x.w), w = by[x.ayah].w[x.w];
    row.classList.add('on'); n?.classList.add('on'); job.clean = () => { row.classList.remove('on'); n?.classList.remove('on'); };
    try {
      const next = sheikh(x.ayah); next.catch(() => {});
      if (result) { await clip(result.buf, Math.max(0, x.start - 0.35), x.end + 0.3, job); if (job.dead) return; await new Promise(r => setTimeout(r, 250)); if (job.dead) return; }
      const buf = await next; if (job.dead) return; await clip(buf, w[2], w[3], job);
    } catch { if (!job.dead) fail(); }
    if (!job.dead) { playing = null; job.clean(); }
  }

  /* ---------- الأحداث ---------- */
  $('page').innerHTML = pages.map(p => `<option value="${p}">صفحة ${p}</option>`).join('');
  $('page').onchange = e => setPage(+e.target.value);
  $('prev').onclick = () => page > pages[0] && setPage(page - 1); $('next').onclick = () => page < pages.at(-1) && setPage(page + 1);
  const tap = t => { if (rec) return; const g = t.closest('.go,.no'), w = t.closest('.w'); if (g) { const a = +g.dataset.a, was = g.classList.contains('on'); select(a); was ? halt() : hearAyat([by[a]]); } else if (w) hearWord(+w.dataset.a, +w.dataset.i); };
  $('text').onclick = e => tap(e.target);
  $('text').onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('w')) { e.preventDefault(); tap(e.target); } };
  $('hear').onclick = () => (playing ? halt() : hearAyat(range()));
  $('file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; fromFile(f); };
  $('read').onclick = start; $('stop').onclick = stop;
  $('less').onclick = () => { halt(); result = null; count--; mark(); report(); }; $('plus').onclick = () => { halt(); result = null; count++; mark(); report(); };
  $('more').onclick = () => { showAll = !showAll; report(); };
  $('mut').value = saved.mut; $('mut').onchange = e => { saved.mut = +e.target.value; save(); ref = Follow.scale(D.ref, saved.mut); result = null; report(); };
  $('zoom').onclick = () => { saved.zoom = !saved.zoom; save(); fit(); };
  let rw = 0; new ResizeObserver(() => { const w = $('mushaf').clientWidth; if (w !== rw) { rw = w; fit(); } }).observe($('mushaf'));
  document.addEventListener('visibilitychange', () => { if (document.hidden && rec) stop(); });

  await document.fonts.load('20px "Amiri Quran"', 'بسم').catch(() => {});
  sel = D.ayat.find(y => y.page === page).a; drawPage(); report(); voice(page).catch(() => {});
})();
