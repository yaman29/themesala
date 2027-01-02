// حالة اللعبة المشتركة. كل مستند له رقم إصدار v (وقت الحفظ)، والأحدث يفوز.
// التخزين مؤقت، والأجهزة نفسها تحتفظ بنسخة وترجع ترسل اللي ناقص الخادم.
import { getCache } from '@vercel/functions';

const KEYS = { '': 'game-v1', space: 'game-space-v1', one: 'game-one-v1', trip: 'game-trip-v1' }, DOC = /^(cfg|run|team[0-2]|lock[0-7]|word[0-9]|word1[0-5])$/;
const mems = {};
const newer = (a, b) => !b || a.v > b.v || (a.v === b.v && a.by > b.by);

function clean(docs, now) {
  const out = {};
  if (docs && typeof docs === 'object') for (const [k, x] of Object.entries(docs)) {
    if (!DOC.test(k) || !x || typeof x.d !== 'object' || !x.d || Array.isArray(x.d)) continue;
    if (!Number.isSafeInteger(x.v) || x.v < 1 || x.v > now + 60000 || typeof x.by !== 'string') continue;
    if (JSON.stringify(x.d).length > 3000) continue;
    out[k] = { d: x.d, v: x.v, by: x.by.slice(0, 16) };
  }
  return out;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const now = Date.now();
  let body; try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { return res.status(400).json({ error: 'bad json' }); }
  const g = new URL(req.url, 'http://x').searchParams.get('g') || '', KEY = Object.hasOwn(KEYS, g) ? KEYS[g] : null; // كل لعبة لها تخزينها
  if (!KEY) return res.status(400).json({ error: 'unknown game' });
  const cache = getCache(), mem = mems[KEY] || {};
  let stored = {}; try { stored = (await cache.get(KEY)) || {}; } catch (e) { console.error('cache get', e); }
  const all = { ...stored }; let changed = false;
  for (const src of [mem, clean(body && body.docs, now)]) for (const [k, x] of Object.entries(src)) if (newer(x, all[k])) { all[k] = x; changed = true; }
  mems[KEY] = all;
  if (changed) try { await cache.set(KEY, all, { ttl: 60 * 60 * 24 * 30 }); } catch (e) { console.error('cache set', e); }
  res.status(200).json({ now: Date.now(), docs: all });
}
