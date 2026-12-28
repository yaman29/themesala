// node web-test.mjs [رابط]  ← يجرب نسخة الموقع المستقل على 3 متصفحات. بدون رابط يشغّل الخادم محليًا
import http from 'http'; import fs from 'fs'; import assert from 'assert'; import { createRequire } from 'module'; import { registerHooks } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright'), wait = ms => new Promise(r => setTimeout(r, ms));
let URL_ = process.argv[2], cache = null, down = false, srv;
if (!URL_) {
  globalThis.__cache = { get: async k => (await wait(15), structuredClone(cache && cache[k])), set: async (k, v) => { await wait(15); cache = { ...cache, [k]: structuredClone(v) }; } };
  registerHooks({ resolve: (s, c, n) => s === '@vercel/functions' ? { url: 'data:text/javascript,export const getCache=()=>globalThis.__cache', shortCircuit: true } : n(s, c) });
  // نسختين من الخادم بذاكرة منفصلة، مثل Vercel
  const H = [(await import('./web/api/state.js?1')).default, (await import('./web/api/state.js?2')).default]; let i = 0;
  srv = http.createServer((q, r) => { if (q.url !== '/api/state') { r.setHeader('Content-Type', 'text/html'); return r.end(fs.readFileSync(new URL('./web/index.html', import.meta.url))); }
    if (down) return q.socket.destroy(); let b = ''; q.on('data', x => b += x).on('end', () => { r.status = c => (r.statusCode = c, r); r.json = o => { r.setHeader('Content-Type', 'application/json'); r.end(JSON.stringify(o)); }; q.body = b; H[i++ % 2](q, r); }); }).listen(4173);
  URL_ = 'http://localhost:4173/'; await wait(100);
}
const b = await chromium.launch(), er = [], dev = async off => { const c = await b.newContext({ viewport: { width: 1000, height: 760 } }), p = await c.newPage(); p.on('pageerror', e => er.push(e.message)); if (off) await p.addInitScript(o => { const D = Date.now; Date.now = () => D() + o; }, off); await p.goto(URL_); return p; };
const has = (p, t) => p.waitForFunction(t => document.body.innerText.includes(t), t, { timeout: 9000 }).catch(() => { throw Error('ما ظهر: ' + t); });
const ans = async (p, i, v) => { if (await p.$('#back')) await p.click('#back'); await p.click(`[data-team="${i}"]`); await p.fill('#ans', v); await p.keyboard.press('Enter'); await has(p, 'أحسنتم'); };
const num = async (p, i, v) => { await p.fill('#d' + i, v); await p.press('#d' + i, 'Enter'); };
const reset = async p => { if (await p.$('#back')) await p.click('#back'); await p.click('#set'); await p.fill('#pin', '1234'); await p.click('#try'); await p.click('#reset'); await p.click('#reset'); };
// ساعة جهاز متأخرة دقيقتين وجهاز متقدمة 3 دقايق
const [x, y, z] = await Promise.all([dev(), dev(-120000), dev(180000)]); for (const p of [x, y, z]) await has(p, 'متزامن مع كل الأجهزة');
await reset(x); await wait(2500); await x.click('#play'); await Promise.all([y, z].map(p => p.waitForFunction(() => document.querySelector('#play').textContent === 'إيقاف مؤقت')));
const sec = async p => { const [m, s] = (await p.textContent('#clock')).split(':'); return m * 60 + +s; }; const c = await Promise.all([x, y, z].map(sec)); assert(Math.max(...c) - Math.min(...c) <= 2, 'فرق الوقت ' + c);
// 3 أفرقة تلعب بنفس اللحظة من 3 أجهزة
const W = [['مفتاح', 'مشط', 'فريق'], ['صندوق', 'الحفره', 'واحد'], ['خريطه', 'ابره', 'كلنا']];
for (let k = 0; k < 3; k++) { await Promise.all([x, y, z].map((p, i) => ans(p, i, W[i][k]))); if (k === 1 && srv) { down = true; await has(x, 'النت ضعيف'); cache = null; setTimeout(() => down = false, 1200); } }
for (const p of [x, y, z]) { await p.click('#back'); await p.click('#final'); } for (const p of [x, y, z]) await p.waitForFunction(() => document.querySelectorAll('.slot .ans').length === 3, null, { timeout: 9000 });
await num(x, 0, '9'); await has(y, 'جرّبوا بعد 1'); const w = +(await y.innerText('#m0')).match(/\d+/)[0]; assert(w >= 10 && w <= 15, 'الانتظار ' + w);
await num(y, 1, '3'); await num(z, 2, '4'); await has(x, 'صح! صاحبكم ماجد'); await x.reload(); await has(x, '2 من 3 أفرقة خلصوا'); await x.click('#final'); await x.waitForFunction(() => !document.querySelector('#b0').disabled, null, { timeout: 17000 }); await num(x, 0, '6');
for (const p of [x, y, z]) await has(p, 'كفو! وصلتوا للكنز'); await reset(z); for (const p of [x, y, z]) await has(p, 'مقفل، ينفتح');
const n = await dev(); await has(n, 'مقفل، ينفتح'); assert.deepEqual(er, []); console.log('الموقع المستقل سليم'); await b.close(); srv && srv.close(); process.exit(0);
