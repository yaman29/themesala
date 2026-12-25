// node local-test.js  ← أشكال الكتابة، والنسخة اللي تشتغل بدون إنترنت، ومقاسات الشاشات
const { chromium } = require('playwright'), A = require('assert'), path = require('path');
const URL = 'file://' + path.join(__dirname, '..', 'داشبورد-اللعبة.html'), shots = process.argv[2];
const OK = [
  [['مفتاح', 'المفتاح', ' مفتاح ', 'مـفـتـاح', 'مِفْتَاح', 'مف تاح', 'مفتاح.'], ['المشط', 'مشط', 'ال مشط', 'هو المشط'], ['فريق', 'الفريق', 'كلمة السر تكون فريق', 'كلمه السر تكون فريق', 'فریق'], ['6', '٦', '۶', ' 6 ', 'رقم 6', 'ستة', 'بدر', 'بدر 6']],
  [['صندوق', 'الصندوق'], ['الحفرة', 'حفره', 'الحفره', 'حفرة'], ['واحد', 'واحد '], ['3', '٣', 'ثلاثة', 'فهد']],
  [['خريطة', 'خريطه', 'الخريطة'], ['الإبرة', 'الابره', 'ابرة', 'إبره', 'أبرة', 'الأبره', 'اٍبرة'], ['كلنا', 'كلّنا'], ['4', '٤', 'أربعة', 'اربعه', 'ماجد']]];
const NO = [['مفتا', 'صندوق', '', '5'], ['حفرة', 'مشمش'], ['كلمة', 'السر'], ['3', '66', '16', 'فهد', '6 3']];
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1280, height: 760 } }), p = await c.newPage(), er = []; p.on('pageerror', e => er.push(e.message));
  // بيانات محفوظة من النسخة القديمة ما تخرّب شي
  await p.goto(URL); await p.evaluate(() => localStorage.setItem('escape-room-v1', JSON.stringify({ cfg: { mins: 20, wait: 5, pin: '1234', names: ['النسور', 'ب', 'ج'], teachers: ['سعد'], who: [0, 0, 0, 0, 0] }, game: { step: [3, 0, 0], hints: [0, 0, 0], won: false, used: 0, startedAt: 0 } })));
  const set = (i, k) => p.evaluate(([i, k]) => { const d = JSON.parse(localStorage.getItem('escape-room-v1')); d.cfg.wait = 0; d.game = { step: [0, 0, 0].map((_, j) => j === i ? k : 0), used: 0, startedAt: 0, id: 'x' }; localStorage.setItem('escape-room-v1', JSON.stringify(d)); }, [i, k]).then(() => p.reload());
  await p.reload(); A((await p.innerText('body')).includes('النسور')); A.equal(await p.textContent('#clock'), '20:00'); A((await p.innerText('#sync')).includes('هذا الجهاز بس'));
  let n = 0; const put = async (i, k, v) => { const s = k === 3 ? '#d' + i : '#ans'; await p.fill(s, v); await p.press(s, 'Enter'); };
  const open = async (i, k) => { await set(i, k); await p.click(k === 3 ? '#final' : `[data-team="${i}"]`); };
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) for (const v of OK[i][k]) { await open(i, k); await put(i, k, v); A((await p.innerText('#lcd')).includes(k === 3 ? 'صح! صاحبكم' : 'أحسنتم'), `${i} ${k} «${v}»`); n++; }
  for (let k = 0; k < 4; k++) for (const v of NO[k]) { await open(0, k); await put(0, k, v); A(!/أحسنتم|صح! صاحبكم/.test(await p.innerText('#lcd')), `انقبل غلط «${v}»`); n++; }
  // الشاشات على كل المقاسات
  await set(0, 0); const views = [['home', async () => {}], ['ok', async () => { await p.click('[data-team="0"]'); await put(0, 0, 'مفتاح'); }], ['last', async () => { await set(1, 4); await p.click('#final'); }],
    ['set', async () => { await p.click('#back'); await p.click('#set'); await p.fill('#pin', '1234'); await p.click('#try'); }], ['win', async () => { for (const t of [0, 2]) for (let s = 0; s < 4; s++) await p.click(`[data-step="${t},1"]`); await p.click('#back'); await p.click('#final'); }]];
  for (const [v, f] of views) { await f(); for (const w of [360, 700, 1280]) { await p.setViewportSize({ width: w, height: 760 }); A(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), v + w); if (shots) { await p.waitForTimeout(v === 'win' ? 1000 : 60); await p.screenshot({ path: `${shots}/v-${v}-${w}.png` }); } } }
  A.deepEqual(er, []); console.log('سليم، عدد الإجابات المجرّبة', n); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
