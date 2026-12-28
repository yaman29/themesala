// يبني الألغاز من data.js ويتأكد أن كل واحد يعطي الحل الصحيح
const assert = require('assert'), { STARS, TEAMS, LOCKS } = require('./data.js');
const rng = seed => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

// 2) مسطرة الشفرة: الحرف المشفر يبعد عن الصح بعدد المفتاح
const ABC = [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];
const code = t => t.riddle.split(' ').map(w => [...w].map(c => { const i = ABC.indexOf(c); assert(i >= 0, c); return ABC[(i + t.key[1]) % 28]; }));
// 3) النجوم: على كل نجمة 3 حروف، لكل فريق حرف
const stars = (() => { const r = rng(5021), pool = [...'سلفحقكميهزج']; return STARS.map((s, i) => ({ name: s[0], pic: s[1], letters: TEAMS.map(t => { const k = t.route.indexOf(i); return k < 0 ? pool[Math.floor(r() * pool.length)] : [...t.planet][k]; }) })); })();
// 4) الخزنة: وصف كل محاولة، والتأكد أن الحل واحد
const score = (g, s) => [[...g].filter(d => s.includes(d)).length, [...g].filter((d, i) => s[i] === d).length].join('');
const SAY = { '00': 'كلها غلط', 11: 'رقم واحد صح، وفي مكانه', 10: 'رقم واحد صح، بس مكانه غلط', 20: 'رقمين صح، بس مكانهم غلط' };
const lock = t => LOCKS[t.id].map(g => [g, SAY[score(g, String(t.friend))]]);
const ALL = []; for (let n = 111; n < 1000; n++) { const x = String(n); if (!x.includes('0') && new Set(x).size === 3) ALL.push(x); }
function check() {
  TEAMS.forEach((t, ti) => {
    const big = i => ABC[i % 28]; // فك الشفرة بالمسطرة نفسها: الحرف الصغير i تحته الكبير i + المفتاح
    assert.equal(code(t).map(w => w.map(c => ABC.find((_, i) => big(i + t.key[1]) === c)).join('')).join(' '), t.riddle); assert(t.key[1] >= 1 && t.key[1] <= 6);
    assert.equal(t.route.length, [...t.planet].length); assert.equal(new Set(t.route).size, t.route.length);
    assert.equal(t.route.map(i => stars[i].letters[ti]).join(''), t.planet);
    assert(lock(t).every(x => x[1]), t.id); assert.deepEqual(ALL.filter(x => LOCKS[t.id].every(g => score(g, x) === score(g, String(t.friend)))), [String(t.friend)]);
  });
  return TEAMS.map(t => `${t.name}: ${t.fold.join(' ')} = ${t.word}، ${t.answer}، ${t.planet}، ${t.friend}`).join('\n');
}
module.exports = { ABC, code, stars, lock, check };
if (require.main === module) console.log('كل الألغاز صحيحة\n' + check());
