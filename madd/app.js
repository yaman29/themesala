(async () => {
  'use strict';
  const $ = id => document.getElementById(id), { Detector, Resampler } = MaddDetector;
  const NAMES = { muttasil: 'متصل', munfasil: 'منفصل', arid: 'عارض للسكون', leen: 'لين عارض', lazim: 'لازم', tabii: 'طبيعي', ghunnah: 'غنة' };
  const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), one = x => (Math.round(x * 10) / 10).toFixed(1);
  const TOL = 0.16, NEAR = 0.26, MAX_SEC = 360, MISFIT = 0.77, WARPS = [0.9, 1, 1.13, 1.27], SCALE = 7.5;
  const load = () => { try { return JSON.parse(localStorage.getItem('mizan')) || {}; } catch { return {}; } };
  const saved = Object.assign({ k: null, hist: [], page: 28, zoom: false, mut: 5, warp: 0 }, load());
  const save = () => { try { localStorage.setItem('mizan', JSON.stringify(saved)); } catch { /* التصفح الخاص */ } };

  let D;
  try { D = await (await fetch('data/pages.json')).json(); }
  catch { $('text').textContent = 'تعذر تحميل الصفحات. تأكد من الاتصال ثم أعد فتح الموقع.'; return; }
  const by = Object.fromEntries(D.ayat.map(x => [x.a, x])), pages = [...new Set(D.ayat.map(x => x.page))];
  let ref = Follow.scale(D.ref, saved.mut);
  let page = pages.includes(saved.page) ? saved.page : pages[0], sel = 0, count = 1, result = null, showAll = false;

  /* ---------- المصحف ---------- */
  const SVG = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M9 0v10L1 5z"/></svg>';
  function wordNode(y, i) {
    const [a, b, , , ] = y.w[i], end = i + 1 < y.w.length ? y.w[i + 1][0] : y.text.length, s = document.createElement('span');
    s.className = 'w'; s.dataset.a = y.a; s.dataset.i = i; s.tabIndex = 0; s.setAttribute('role', 'button');
    let at = a;
    for (const e of y.ev) {
      if (e.w !== i) continue;
      const cls = e.t === 'muttasil' ? 'm5' : e.t === 'lazim' ? 'm6' : e.t === 'munfasil' || (e.stop && e.t !== 'tabii') ? 'm4' : '';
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
  async function hearWord(a, i) {
    halt(); session('playback'); audio(); const job = playing = {}, n = nodeOf(a, i), y = by[a], w = y.w[i];
    if (!(a >= sel && a < sel + count)) select(a);
    n.classList.add('load'); job.clean = () => n.classList.remove('load', 'on');
    const big = y.ev.filter(e => e.w === i && e.sh && e.sh[2] !== 'tabii' && e.sh[2] !== 'ghunnah');
    $('msg').textContent = big.length ? big.map(e => `مد ${NAMES[e.sh[2]]}: مدّه الشيخ ${one(e.sh[1])} ثانية`).join('، ') : n.textContent;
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
  /* الشريط: خانات بعدد حركات المد القادم، تمتلئ على سرعة القارئ، وآخرها موضع الوقوف */
  let shown = '';
  function paint(e, dur, k) {
    const n = e ? Follow.COUNT[e.t] : 0, id = e ? `${e.a}:${e.from}` : '';
    if (id !== shown) { shown = id; $('beads').innerHTML = e ? Array.from({ length: n }, (_, i) => `<span><small>${i + 1}</small></span>`).join('') : ''; $('beads').className = 'beads n' + n; }
    if (!e) return;
    const h = n * dur / (ref[e.t] * k); [...$('beads').children].forEach((b, i) => b.style.setProperty('--f', Math.max(0, Math.min(1, h - i))));
    $('beads').classList.toggle('full', h >= n * (1 - TOL / 2)); $('beads').classList.toggle('over', h > n * (1 + TOL));
    return h / n;
  }
  function follow(r) { // تُستدعى مع كل دفعة صوت
    const { fo, det } = r.best, u = fo.now(det), now = det.time; let e = null, dur = 0;
    const real = u.cur && u.cur.t !== 'tabii' ? u.cur : u.cur && u.cur.maybe && u.dur > ref.tabii * fo.k * 1.6 ? Object.assign({}, u.cur, { t: u.cur.maybe }) : null;
    if (real && u.dur > 0.12) { e = real; dur = u.dur; r.held = { e, dur, at: now }; } else if (r.held && now - r.held.at < 0.55) { e = r.held.e; dur = r.held.dur; } else e = u.next;
    const y = e && by[e.a], q = paint(e, dur, fo.k);
    $('now').textContent = e ? y.text.slice(y.w[e.w][0], y.w[e.w][1]) : ''; $('kind').textContent = e ? (e.t === 'ghunnah' ? 'غنة' : `مد ${NAMES[e.t]}، ${Follow.COUNT[e.t]} حركات`) : 'ما بقي مد طويل';
    $('cue').textContent = !e ? '' : !dur ? 'القادم' : q > 1 + TOL ? 'زدت' : q >= 1 - TOL / 2 ? 'قف هنا' : 'مدّ';
    const w = fo.started ? nodeOf(u.word.a, u.word.w) : null; if (w !== r.on) { r.on?.classList.remove('on'); w?.classList.add('on'); if (w) { const b = w.getBoundingClientRect(); if (b.top < 60 || b.bottom > innerHeight - $('dock').offsetHeight - 20) w.scrollIntoView({ block: 'center', behavior: 'smooth' }); } r.on = w; }
  }
  async function start() {
    halt(); session('play-and-record'); const c = audio(); let stream; $('read').disabled = true;
    try {
      const list = range(); await Promise.all([...new Set(list.map(y => y.page))].map(voice));
      // معالجات المكالمات تقصّ المدود لأنها تظنها ضجيجًا ثابتًا، فنطفئها
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
      await c.resume(); begin(c, stream, list);
    } catch (e) {
      stream?.getTracks().forEach(t => t.stop()); session('playback');
      $('msg').textContent = e?.name === 'NotFoundError' ? 'ما لقيت ميكروفون في الجهاز.' : e?.name === 'NotAllowedError' || !navigator.mediaDevices ? 'اسمح باستخدام الميكروفون ثم اضغط «اقرأ» مرة ثانية. وإن كنت داخل تطبيق Claude، افتح الصفحة من متصفح Chrome أو Safari.' : 'تعذر البدء. تأكد من الاتصال وجرّب مرة ثانية.';
    } finally { $('read').disabled = false; }
  }
  const track = (warp, list) => ({ warp, det: new Detector({ warp }), fo: new Follow.Follower(list, ref, saved.k) });
  function begin(c, stream, list) {
    const src = c.createMediaStreamSource(stream), node = c.createScriptProcessor(1024, 1, 1), rs = new Resampler(c.sampleRate);
    // أول مرة لا نعرف طبقة صوت القارئ، فنتابعه بأربع طبقات معًا ونعتمد الأقرب. بعدها تكفي طبقته المحفوظة
    const tracks = (saved.warp ? [saved.warp] : WARPS).map(warp => track(warp, list));
    const r = rec = { stream, src, node, tracks, best: tracks[tracks.length > 1 ? 1 : 0], list, chunks: [], n: 0 };
    node.onaudioprocess = ev => {
      const x = rs.push(ev.inputBuffer.getChannelData(0)); r.chunks.push(x); r.n += x.length; for (const t of r.tracks) { t.det.push(x); t.fo.update(t.det); }
      if (r.best.fo.time.length > 25) r.best = r.tracks.reduce((a, b) => (b.fo.total < a.fo.total ? b : a)); follow(r);
      $('lv').firstElementChild.style.width = Math.max(0, Math.min(100, (r.best.det.f.at(-1)?.db ?? -80) * 2 + 130)) + '%';
      if (r.n > MAX_SEC * 16000) stop();
    };
    src.connect(node); node.connect(c.destination);
    navigator.wakeLock?.request('screen').then(l => { rec === r ? r.lock = l : l.release(); }).catch(() => {});
    shown = '-'; $('idle').hidden = true; $('live').hidden = false; document.body.classList.add('rec-on'); follow(r);
  }
  function stop() {
    const r = rec; if (!r) return; rec = null;
    r.node.onaudioprocess = null; r.src.disconnect(); r.node.disconnect(); r.stream.getTracks().forEach(t => t.stop()); r.lock?.release(); session('playback'); r.on?.classList.remove('on'); document.body.classList.remove('rec-on');
    $('live').hidden = true; $('idle').hidden = false;
    const all = new Float32Array(r.n); let o = 0; for (const x of r.chunks) { all.set(x, o); o += x.length; }
    const done = t => { t.det.finish(); t.fo.update(t.det); return Object.assign(t.fo.measure(t.det) || { fit: 9, items: [] }, { warp: t.warp }); };
    let m = r.tracks.map(done).sort((a, b) => a.fit - b.fit)[0];
    if (r.tracks.length === 1 && m.fit > 0.66) for (const w of WARPS) { // ربما قارئ آخر على نفس الجهاز
      const t = track(w, r.list); t.det.push(all); const q = done(t); if (q.fit < m.fit - 0.02) m = q;
    }
    judge(all, m, r.list);
  }
  function judge(samples, m, list) {
    const long = m.items.filter(x => x.count > 2);
    if (m.items.length < 3 || m.fit > MISFIT) { $('msg').textContent = 'ما قدرت أطابق القراءة مع الآية. قرّب الميكروفون وابدأ من أول الآية المحددة.'; return; }
    let peak = 0; for (const v of samples) peak = Math.max(peak, Math.abs(v)); // نرفع الصوت الخافت عند إعادة السماع
    const buf = audio().createBuffer(1, samples.length, 16000), g = Math.min(8, 0.8 / (peak || 1)); buf.getChannelData(0).set(samples.map(v => v * g));
    result = { ...m, buf, list }; saved.warp = m.warp; saved.k = saved.k ? Math.sqrt(saved.k * m.k) : m.k;
    if (long.length > 1) { saved.hist.push(Math.round(mean(long.map(x => Math.abs(x.h / x.count - 1))) * 100)); saved.hist = saved.hist.slice(-10); }
    save(); report(); $('msg').textContent = 'اضغط أي مد في النتيجة لتسمعه منك ثم من الشيخ';
    $('panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- النتيجة ---------- */
  const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
  $('ticks').innerHTML = [2, 4, 6].map(x => `<span style="inset-inline-start:${x / SCALE * 100}%">${x}</span>`).join('');
  function advice(long) { // أوضح خلل واحد، حتى يعمل القارئ على شيء واحد
    const g = {}; long.forEach(x => (g[x.type] ??= []).push(x.h / x.count));
    const off = Object.entries(g).map(([t, v]) => [t, mean(v) - 1]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
    if (off && Math.abs(off[1]) > TOL) return `أكثر شيء تعدّله: المد ${NAMES[off[0]]} ${off[1] > 0 ? 'أطول' : 'أقصر'} من بقية مدودك بنحو ${one(Math.abs(off[1]) * Follow.COUNT[off[0]])} حركة.`;
    const w = long.filter(x => Math.abs(x.h / x.count - 1) > NEAR).length;
    return w ? `متوسط كل نوع مضبوط، لكن ${w === 1 ? 'مدًّا واحدًا خرج' : w === 2 ? 'مدّين خرجا' : w + ' مدود خرجت'} عن البقية. اسمعها وقارنها.` : long.length < 3 ? 'مضبوط. اقرأ آيتين أو أكثر معًا عشان يكون الحكم على النسبة أدق.' : 'النسبة بين مدودك مضبوطة. ثبّتها على آيات أطول.';
  }
  function report() {
    const mine = !!result, list = mine ? result.list : range();
    const all = mine ? result.items : list.flatMap(y => y.ev.filter(e => e.sh).map(e => ({ ayah: y.a, w: e.w, type: e.sh[2], count: Follow.COUNT[e.sh[2]], a: e.a, b: e.b, sh: e.sh, h: Follow.COUNT[e.sh[2]] * e.sh[1] / ref[e.sh[2]] })));
    const long = all.filter(x => x.count > 2), gh = all.filter(x => x.type === 'ghunnah').map(x => x.h / 2), four = long.filter(x => x.count === 4 && x.type !== 'leen').map(x => x.h), short = all.filter(x => x.type === 'tabii').map(x => x.h);
    const name = list.length > 1 ? `الآيات ${list[0].a} إلى ${list.at(-1).a}` : `الآية ${list[0].a}`;
    if (!mine) { $('head').textContent = `مدود الشيخ أيمن في ${name}`; $('say').textContent = long.length ? 'هذه مدوده الفعلية. اضغط «اقرأ» واقرأ بسرعتك أنت، والمقياس هو النسبة بين المدود.' : 'ما في هذه الآية مد طويل. زد آية من الأسفل.'; }
    else {
      const ok = long.filter(x => Math.abs(x.h / x.count - 1) <= TOL).length;
      $('head').textContent = long.length ? `${ok} من ${long.length} من مدودك الطويلة على النسبة` : 'ما ظهر مد طويل في قراءتك'; $('say').textContent = long.length ? advice(long) : 'جرّب آية فيها حروف ملوّنة.';
    }
    const cell = (l, v) => `<div>${l}<b>${v}</b></div>`;
    $('tempo').innerHTML = (four.length > 1 ? cell(mine ? 'مدود الأربع عندك' : 'مدود الأربع عنده', `${one(Math.min(...four))} إلى ${one(Math.max(...four))}`) : '') + (short.length && mine ? cell('متوسط الطبيعي', one(mean(short))) : '')
      + (gh.length > 2 && mine ? cell('الغنة', Math.abs(mean(gh) - 1) <= 0.12 ? 'على النسبة' : `${mean(gh) > 1 ? 'أطول' : 'أقصر'} ${Math.round(Math.abs(mean(gh) - 1) * 100)}%`) : '')
      + (mine ? cell('سرعتك', Math.abs(result.k - 1) < 0.05 ? 'مثل الشيخ' : `${result.k < 1 ? 'أسرع' : 'أبطأ'} ${Math.round(Math.abs(result.k < 1 ? 1 / result.k - 1 : result.k - 1) * 100)}%`) : '');
    const show = showAll ? all : long; $('rows').textContent = '';
    show.forEach(x => {
      const y = by[x.ayah], r = x.h / x.count - 1, b = Object.assign(document.createElement('button'), { className: 'row' }), c = x.type === 'muttasil' ? '--five' : x.count === 6 ? '--six' : x.count === 4 ? '--four' : '--two', pc = v => Math.min(100, v / SCALE * 100);
      const tag = Math.abs(r) <= TOL ? ['good', 'مضبوط'] : Math.abs(r) <= NEAR ? ['', r > 0 ? 'أطول قليلًا' : 'أقصر قليلًا'] : ['bad', r > 0 ? 'طويل' : 'قصير'];
      b.innerHTML = `<span class="t"><q></q>${NAMES[x.type]}</span><span class="bar">${mine ? `<span class="goal" style="inset-inline-start:${pc(x.count * (1 - TOL))}%;width:${pc(x.count * 2 * TOL)}%"></span>` : ''}<span class="len" style="width:${pc(x.h)}%;--c:var(${c})"></span></span><span class="v"><b>${one(x.h)}</b>${mine ? `<span class="${tag[0]}">${tag[1]}</span>` : 'حركة'}</span>`;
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
