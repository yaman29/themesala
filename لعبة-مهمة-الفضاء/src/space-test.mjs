// node space-test.mjs [رابط الموقع]  ← يلعب مهمة الفضاء على 3 أجهزة، ويتأكد إنها ما تختلط مع لعبة الكنز
import http from 'http'; import fs from 'fs'; import assert from 'assert'; import { createRequire, registerHooks } from 'module';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), W = new URL('../../لعبة-البحث-عن-الكنز/src/web/', import.meta.url), shots = process.env.SHOTS;
let base = process.argv[2], srv; const store = {};
if (!base) {
  globalThis.__cache = { get: async k => structuredClone(store[k]), set: async (k, v) => { store[k] = structuredClone(v); } };
  registerHooks({ resolve: (s, c, n) => s === '@vercel/functions' ? { url: 'data:text/javascript,export const getCache=()=>globalThis.__cache', shortCircuit: true } : n(s, c) });
  const h = (await import(new URL('api/state.js', W))).default;
  srv = http.createServer((q, r) => { if (!q.url.startsWith('/api/state')) { r.setHeader('Content-Type', 'text/html'); return r.end(fs.readFileSync(new URL(q.url.startsWith('/space') ? 'space/index.html' : 'index.html', W))); }
    let b = ''; q.on('data', x => b += x).on('end', () => { r.status = c => (r.statusCode = c, r); r.json = o => { r.setHeader('Content-Type', 'application/json'); r.end(JSON.stringify(o)); }; q.body = b; h(q, r); }); }).listen(4177); base = 'http://localhost:4177';
}
const b = await chromium.launch(), er = [], dev = async u => { const p = await (await b.newContext({ viewport: { width: 1100, height: 760 } })).newPage(); p.on('pageerror', e => er.push(e.message)); await p.goto(base + u); return p; };
const has = (p, t) => p.waitForFunction(t => document.body.innerText.includes(t), t, { timeout: 9000 }).catch(() => { throw Error('ما ظهر: ' + t); });
const [x, y, z, kanz] = await Promise.all([dev('/space/'), dev('/space/'), dev('/space/'), srv ? dev('/') : null]); for (const p of [x, y, z]) await has(p, 'متزامن مع كل الأجهزة');
const reset = async p => { if (await p.$('#back')) await p.click('#back'); await p.click('#set'); await p.fill('#pin', '1234'); await p.click('#try'); await p.click('#reset'); await p.click('#reset'); };
await reset(x); await new Promise(r => setTimeout(r, 2500)); await x.click('#play'); if (shots) await x.screenshot({ path: shots + '/s1.png' });
const A = [['الصاروخ', 'عطارد', 'القمر'], ['كواكب', 'المشترى', 'الشمس'], ['المجرات', 'نبتون', 'نجم']];
await Promise.all([x, y, z].map(async (p, i) => { await p.click(`[data-team="${i}"]`); for (let k = 0; k < 3; k++) { if (k === 2) { await p.click('#lamp'); assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.lamp')).backgroundColor), 'rgb(255, 255, 255)'); await p.click('#dark'); } await p.fill('#ans', A[i][k]); await p.keyboard.press('Enter'); await has(p, 'كملوا المرحلة'); if (shots && !i && !k) await p.screenshot({ path: shots + '/s2.png' }); await p.click('#next'); } await p.click('#final'); }));
for (const p of [x, y, z]) await p.waitForFunction(() => document.querySelectorAll('.slot .ans').length === 3, null, { timeout: 9000 });
const num = async (p, i, v) => { await p.fill('#d' + i, v); await p.press('#d' + i, 'Enter'); };
await num(z, 2, '39'); await has(x, 'جرّبوا بعد 1'); await num(x, 0, '٥٢'); await num(y, 1, '64'); await has(z, 'صح! المحرك جاهز'); if (shots) await z.screenshot({ path: shots + '/s3.png' });
await z.waitForFunction(() => !document.querySelector('#b2').disabled, null, { timeout: 17000 }); await num(z, 2, '93'); for (const p of [x, y, z]) await has(p, 'كفو! انطلق الصاروخ'); if (shots) { await x.waitForTimeout(900); await x.screenshot({ path: shots + '/s4.png' }); }
if (kanz) { assert((await kanz.innerText('body')).includes('مقفل، ينفتح')); assert.equal(await kanz.locator('.dots .on').count(), 0); assert.deepEqual(Object.keys(store), ['game-space-v1']); }
await reset(y); await has(x, 'مقفلة، تنفتح'); assert.equal(await x.textContent('#clock'), '25:00');
for (const w of [360, 700]) { await x.setViewportSize({ width: w, height: 760 }); assert(await x.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); if (shots) await x.screenshot({ path: `${shots}/s-${w}.png` }); }
assert.deepEqual(er, []); console.log('مهمة الفضاء سليمة'); await b.close(); process.exit(0);
