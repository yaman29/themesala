// node sync-test.js  ← يلعب اللعبة كاملة على 3 أجهزة وهمية بقاعدة بيانات وهمية فيها تأخير وانقطاع
const { chromium } = require('playwright'), A = require('assert'), path = require('path');
const URL = 'file://' + path.join(__dirname, '..', 'داشبورد-اللعبة.html'), wait = ms => new Promise(r => setTimeout(r, ms));
const store = {}, pages = new Set(); let writes = 0;
const push = p => p.evaluate(d => window.__push && window.__push(d), store).catch(() => {});
async function device(b, { write = true, use = true, before } = {}) {
  const c = await b.newContext({ viewport: { width: 1000, height: 760 } }), p = await c.newPage(); p.errs = []; p.off = false;
  p.on('pageerror', e => p.errs.push(e.message));
  await p.exposeFunction('__set', async (k, v) => { await wait(40 + Math.random() * 120); if (p.off) return 'unavailable'; if (!write) return 'invalid_argument'; store[k] = v; writes++; for (const q of pages) if (!q.off) setTimeout(() => push(q), Math.random() * 150); return ''; });
  await p.exposeFunction('__get', async k => { await wait(40); return p.off ? { err: 'unavailable' } : { v: store[k] || null }; });
  await p.addInitScript(use => {
    let cb, lastD; const mk = (d, fromCache) => ({ metadata: { fromCache, hasPendingWrites: false }, docs: Object.entries(d).map(([k, v]) => ({ id: k.split('/')[1], exists: true, data: () => Object.freeze(structuredClone(v)) })) });
    window.__push = d => { lastD = d; cb && cb(mk(d, false)); };
    const db = { doc: k => ({ get: async () => { const r = await window.__get(k); if (r.err) throw { code: r.err }; return { exists: !!r.v, data: () => r.v }; }, set: async v => { const e = await window.__set(k, v); if (e) throw { code: e }; } }),
      collection: () => ({ onSnapshot: f => { cb = f; f(mk({ 'game/run': { id: 'قديم', used: 5, won: true } }, true)); setTimeout(() => window.__ready(), 100); return () => {}; } }) };
    window.claude = { use: async n => { await new Promise(r => setTimeout(r, 60)); return !use ? null : n === 'db' ? db : { can: async () => null }; } };
  }, use);
  await p.exposeFunction('__ready', () => push(p));
  if (before) await p.addInitScript(before);
  pages.add(p); await p.goto(URL); return p;
}
const has = (p, t) => p.waitForFunction(t => document.body.innerText.includes(t), t, { timeout: 8000 }).catch(() => { throw Error('ما ظهر: ' + t); });
const ans = async (p, v) => { await p.fill('#ans', v); await p.keyboard.press('Enter'); };
(async () => {
  const b = await chromium.launch();
  const [x, y, z] = await Promise.all([device(b), device(b), device(b)]);
  await Promise.all([x, y, z].map(p => has(p, 'متزامن مع كل الأجهزة'))); A.equal(writes, 0, 'فتح الصفحة ما يكتب شي');
  // إعدادات من جهاز توصل للكل
  await x.click('#set'); await x.fill('#pin', '1234'); await x.click('#try'); await x.fill('#n0', 'النسور <b>'); await x.fill('#wait', '1'); await x.click('#back');
  await has(y, 'النسور <b>'); await has(z, 'النسور');
  await x.click('#play'); await y.waitForFunction(() => document.querySelector('#play').textContent === 'إيقاف مؤقت');
  // نفس الفريق من جهازين، والثاني يكتب وما يضيع كلامه لما فريق ثاني يتقدم
  await x.click('[data-team="0"]'); await y.click('[data-team="0"]'); await y.fill('#ans', 'مفت');
  await z.click('[data-team="1"]'); await ans(z, ' الصن دوق '); await has(z, 'خذوا السؤال الثاني من الأستاذ'); await wait(400); A.equal(await y.inputValue('#ans'), 'مفت');
  await ans(x, 'مفتاح'); await has(x, 'أحسنتم'); await has(y, 'خذوا السؤال الثاني من الأستاذ');
  // جهازين يحلون نفس اللغز بنفس اللحظة: مرحلة وحدة بس
  const again = async (p, i) => { await p.click('#back'); await p.click(`[data-team="${i}"]`); };
  await again(x, 0); await again(y, 0);
  await x.fill('#ans', 'المشط'); await y.fill('#ans', 'مشط'); await Promise.all([x.keyboard.press('Enter'), y.keyboard.press('Enter')]); await wait(700); A.equal(store['game/team0'].step, 2);
  // جهاز انقطع النت عنه: يكمل ويحفظ لما يرجع، وما يرجّع الفريق ورا
  y.off = true; await again(y, 0); await ans(y, 'فريق'); await has(y, 'خذوا السؤال الرابع'); await has(y, 'النت ضعيف');
  await again(x, 0); await ans(x, 'فريق'); await has(x, 'خذوا السؤال الرابع'); await again(x, 0); await x.click('#final');
  // الصندوق الأخير: الغلط يوقف فريقه 15 ثانية على كل الأجهزة، والباقين أحرار
  const num = async (p, i, v) => { await p.fill('#d' + i, v); await p.press('#d' + i, 'Enter'); };
  await has(x, 'باقي لهم 2'); await num(x, 0, '٢'); await has(x, 'جرّبوا بعد 15'); const t0 = Date.now();
  y.off = false; push(y); await wait(3500); await has(y, 'متزامن مع كل'); A.equal(store['game/team0'].step, 3);
  await again(y, 0); await y.click('#final'); await y.waitForFunction(() => document.querySelector('#b0').disabled); await num(y, 0, '6'); await wait(200); A.equal(store['game/team0'].step, 3, 'ما ينقبل وقت الانتظار');
  for (const v of ['حفره', 'كلمه السر تكون واحد']) { await again(z, 1); await ans(z, v); await has(z, 'أحسنتم'); }
  await again(z, 1); await z.click('#final'); await num(z, 1, '٣'); await has(z, 'صح! صاحبكم فهد'); await has(x, 'صح! صاحبكم فهد');
  for (const v of ['خريطه', 'الابره', ' كلنا ']) { await again(z, 2); await ans(z, v); await has(z, 'أحسنتم'); }
  await y.waitForFunction(() => !document.querySelector('#b0').disabled, null, { timeout: 16000 }); A(Date.now() - t0 > 13500);
  await y.fill('#d0', 'س'); await again(z, 2); await z.click('#final'); await num(z, 2, 'رقم 4'); await has(y, 'صح! صاحبكم ماجد'); A.equal(await y.inputValue('#d0'), 'س');
  // تحديث الصفحة ما يضيّع شي
  await x.reload(); await has(x, '2 من 3 أفرقة خلصوا'); await num(y, 0, 'ستة');
  for (const p of [x, y, z]) { await has(p, 'كفو! وصلتوا للكنز'); A(!(await p.innerText('body')).includes('بصوت واحد')); }
  const T = await Promise.all([x, y, z].map(async p => (await p.innerText('.win')).match(/\d\d:\d\d/)[0])); A.equal(new Set(T).size, 1, 'نفس الوقت عند الكل');
  await x.click('#back'); const c1 = await x.textContent('#clock'); await wait(1300); A.equal(await x.textContent('#clock'), c1, 'الوقت يوقف عند الفوز');
  // لعبة جديدة من جهاز ترجّع الكل
  await z.click('#back'); await z.click('#set'); await z.fill('#pin', '1234'); await z.click('#try'); await z.click('#reset'); await z.click('#reset');
  for (const p of [x, y, z]) { await has(p, 'مقفل، ينفتح'); await has(p, 'النسور'); A.equal(await p.textContent('#clock'), '25:00'); }
  // جهاز ما له صلاحية، وجهاز بدون تسجيل دخول
  const ro = await device(b, { write: false }), no = await device(b, { use: false }); await has(no, 'غير متزامن'); await has(ro, 'متزامن'); await ro.click('#play'); await has(ro, 'غير متزامن');
  for (const p of pages) A.deepEqual(p.errs, []);
  console.log('المزامنة سليمة، عدد مرات الحفظ', writes); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
