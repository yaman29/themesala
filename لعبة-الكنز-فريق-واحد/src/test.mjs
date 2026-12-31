// node test.mjs [رابط الموقع]  ← يجرب كل أعداد الطلاب، وتغيير العدد وسط اللعب، و3 أجهزة، وانقطاع النت
import http from 'http'; import fs from 'fs'; import assert from 'assert'; import { createRequire, registerHooks } from 'module';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), { CODES } = require('./data.js'), W = new URL('../../لعبة-البحث-عن-الكنز/src/web/', import.meta.url), shots = process.env.SHOTS;
let base = process.argv[2], live = !!base, down = false; const store = {};
if (!live) {
  globalThis.__cache = { get: async k => structuredClone(store[k]), set: async (k, v) => { store[k] = structuredClone(v); } };
  registerHooks({ resolve: (s, c, n) => s === '@vercel/functions' ? { url: 'data:text/javascript,export const getCache=()=>globalThis.__cache', shortCircuit: true } : n(s, c) });
  const h = (await import(new URL('api/state.js', W))).default;
  http.createServer((q, r) => { if (!q.url.startsWith('/api/state')) { r.setHeader('Content-Type', 'text/html'); return r.end(fs.readFileSync(new URL('one/index.html', W))); } if (down) return q.socket.destroy();
    let b = ''; q.on('data', x => b += x).on('end', () => { r.status = c => (r.statusCode = c, r); r.json = o => { r.setHeader('Content-Type', 'application/json'); r.end(JSON.stringify(o)); }; q.body = b; h(q, r); }); }).listen(4193); base = 'http://localhost:4193';
}
const b = await chromium.launch(), er = [], dev = async u => { const p = await (await b.newContext({ viewport: { width: 1000, height: 820 } })).newPage(); p.on('pageerror', e => er.push(e.message)); await p.goto(u); return p; };
const has = (p, t) => p.waitForFunction(t => document.body.innerText.includes(t), t, { timeout: 9000 }).catch(async () => { throw Error('ما ظهر: ' + t + ' | ' + (await p.innerText('body')).slice(0, 300)); });
const type = async (p, i, v) => { await p.fill('#a' + i, v); await p.press('#a' + i, 'Enter'); };
const settings = async p => { await p.click('[data-go=pin]'); await p.fill('#pin', '1234'); await p.press('#pin', 'Enter'); await p.waitForSelector('.kids'); };
const kids = async (p, n, reset) => { await settings(p); await p.click(`[data-kids="${n}"]`); if (reset) { await p.click('#reset'); await p.click('#reset'); } else await p.click('[data-go=game]'); };
const slots = p => p.locator('.slot').count();
async function round(p, n) { // جولة كاملة على جهاز واحد
  await kids(p, n, true); await type(p, 0, ' المفتاح '); await has(p, 'كملوا المرحلة الثانية'); await p.click('#next'); assert.equal(await slots(p), n);
  for (let i = 1; i <= n; i++) { assert(!(await p.innerText('body')).includes('المرحلة الثالثة')); await type(p, i, CODES[i - 1].word.replace('ة', 'ه')); if (i < n) await has(p, `باقي ${n - i} من ${n}`); }
  await has(p, 'كملوا المرحلة الثالثة'); await p.click('#next'); await type(p, 7, n % 2 ? '٣' : 'رقم 3'); await has(p, 'كفو! وصلتوا للكنز');
}
if (!live) { // النسخة بدون إنترنت
  const f = await dev('file://' + decodeURI(new URL('../داشبورد-فريق-واحد.html', import.meta.url).pathname)); await has(f, 'هذا الجهاز بس'); for (const n of [1, 2, 3, 4, 5, 6]) await round(f, n);
  // كل الأعداد تطلع كاملة بدون نزول ولا تداخل، وخيار إخفاء الشفرة يشتغل
  await f.setViewportSize({ width: 1280, height: 720 }); for (const n of [1, 2, 3, 4, 5, 6]) { await kids(f, n, true); await type(f, 0, 'مفتاح'); await f.click('#next'); assert.equal(await f.locator('.secret').count(), n);
    assert(await f.evaluate(() => document.documentElement.scrollHeight <= innerHeight && [...document.querySelectorAll('.slot, .cipher div')].every(e => e.scrollWidth <= e.clientWidth + 1)), 'مقاس ' + n); }
  await settings(f); await f.click('#show'); await f.click('[data-go=game]'); assert.equal(await f.locator('.cipher').count(), 0); assert.equal(await slots(f), 6); await settings(f); await f.click('#show'); await f.click('[data-go=game]'); assert.equal(await f.locator('.cipher').count(), 1);
  await round(f, 3);
  // الجوال بالأزرار، والمراية والشطب
  await kids(f, 1, true); const press = async (k, n) => { for (let i = 0; i < n; i++) await f.click(`[data-k="${k}"]`); await f.waitForTimeout(480); };
  await press(8, 5); await press(2, 1); await f.click('[data-row="1"]'); await press(8, 1); await press(2, 2); await press(3, 1); await press(6, 2); assert.equal(await f.inputValue('#a0'), 'مفتاح'); await f.click('#b0'); await f.click('#next'); await type(f, 1, 'خاتم'); await f.click('#next');
  assert.equal(await f.locator('.people button').count(), 8); await f.click('[data-x="1"]'); assert.equal(await f.locator('.people .x').count(), 1); for (const y of [30, 80, 130]) await f.locator('#mir').click({ position: { x: 200, y } }); assert(await f.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'المراية طويلة'); await type(f, 7, '3'); await has(f, 'كفو');
  await f.reload(); await has(f, 'كفو! وصلتوا للكنز'); await kids(f, 4, true); await has(f, 'جواب السؤال هو');
}
const [x, y, z] = await Promise.all([1, 2, 3].map(() => dev(base + '/one/'))); for (const p of [x, y, z]) await has(p, 'متزامن مع كل الأجهزة');
await kids(x, 4, true); await new Promise(r => setTimeout(r, 2500)); await x.click('#play'); await y.waitForFunction(() => document.querySelector('#play').textContent === 'إيقاف مؤقت'); if (shots) await x.screenshot({ path: shots + '/k1.png' });
await type(x, 0, 'صندوق'); await has(x, 'جرّبوا بعد'); await has(y, 'جرّبوا بعد'); await y.waitForFunction(() => !document.querySelector('#b0').disabled); await type(y, 0, 'مفتاح'); for (const p of [x, y, z]) { await has(p, 'كملوا المرحلة الثانية'); await p.click('#next'); }
// كل طالب يكتب من جهاز بنفس اللحظة، وواحد يكتب كلمته في خانة غيره، وواحد كلامه ما يضيع
await z.fill('#a3', 'حص'); await Promise.all([type(x, 1, 'خاتم'), type(y, 4, 'قارب')]); for (const p of [x, y, z]) await has(p, 'باقي 2 من 4'); assert.equal(await z.inputValue('#a3'), 'حص'); if (shots) await z.screenshot({ path: shots + '/k2.png' });
await type(z, 3, 'نخلة'); await has(z, 'مو صحيح'); assert(!await z.isDisabled('#b4'), 'الغلط يوقف خانته بس');
// الشفرة في الموقع: كل رمز في خانة الطالب موجود في الجدول، وحرفه يعطي الكلمة
for (const p of [x, z]) assert.deepEqual(await p.evaluate(() => { const t = Object.fromEntries([...document.querySelectorAll('.cipher div')].map(d => [d.querySelector('path').getAttribute('d'), d.querySelector('b').textContent])); return [Object.keys(t).length, [...document.querySelectorAll('.secret')].map(s => [...s.querySelectorAll('path')].map(q => t[q.getAttribute('d')]).join(''))]; }), [30, CODES.slice(0, 4).map(c => c.word)]);
// تغيير العدد وسط اللعب: زيادة ثم نقص
await kids(y, 6); for (const p of [x, y]) await has(p, 'باقي 4 من 6'); if (shots) { await settings(y); await y.screenshot({ path: shots + '/k3.png' }); await y.click('[data-go=game]'); }
await kids(y, 3); await has(z, 'باقي 1 من 3'); assert.equal(await slots(z), 3); await kids(y, 2); for (const p of [x, y, z]) await has(p, 'كملوا المرحلة الثالثة'); await kids(y, 4); await has(x, 'باقي 2 من 4'); if (!live) { down = true; await has(x, 'النت ضعيف'); }
await x.waitForFunction(() => !document.querySelector('#b3').disabled); await type(x, 3, 'حصان'); await has(x, 'باقي 1 من 4'); down = false; await has(y, 'باقي 1 من 4'); await y.reload(); await has(y, 'باقي 1 من 4'); await type(y, 4, 'البحار');
for (const p of [x, y, z]) { await has(p, 'كملوا المرحلة الثالثة'); await p.click('#next'); } if (shots) await x.screenshot({ path: shots + '/k4.png' });
await type(z, 7, '4'); await has(x, 'جرّبوا بعد 1'); await has(y, 'جرّبوا بعد 1'); assert(await y.isDisabled('#b7')); await x.waitForFunction(() => !document.querySelector('#b7').disabled, null, { timeout: 17000 }); await type(x, 7, '3'); for (const p of [x, y, z]) await has(p, 'كفو! وصلتوا للكنز'); if (shots) { await x.waitForTimeout(900); await x.screenshot({ path: shots + '/k5.png' }); }
await kids(z, 4, true); for (const p of [x, y, z]) { await has(p, 'جواب السؤال هو'); assert.equal(await p.textContent('#clock'), '20:00'); }
for (const w of [360, 700]) { await x.setViewportSize({ width: w, height: 760 }); assert(await x.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); }
if (!live) assert.deepEqual(Object.keys(store), ['game-one-v1']); assert.deepEqual(er, []); console.log('فريق واحد: كل شيء سليم'); process.exit(0);
