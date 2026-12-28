// يبني الألغاز من data.js ويتأكد أن كل واحد يعطي الحل الصحيح
const assert = require('assert'), { STARS, TEAMS, FUN } = require('./data.js');
const rng = seed => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 1) الكشط: ترتيب الخيارات والحرف اللي تحت كل دائرة
const scratch = (t, ti) => { const at = [[1, 2, 0, 1, 2], [2, 0, 1, 2, 0], [0, 2, 1, 0, 2]][ti]; return t.scratch.map(([q, o, bad], i) => { const x = [[o[1], bad[0]], [o[2], bad[1]]]; x.splice(at[i], 0, [o[0], [...t.word][i], true]); return { q, o: x }; }); };
// 2) النجوم: على كل نجمة 3 حروف، لكل فريق حرف
const stars = (() => { const r = rng(5021), pool = [...'سلفحقكميهزج']; return STARS.map((s, i) => ({ name: s[0], pic: s[1], letters: TEAMS.map(t => { const k = t.route.indexOf(i); return k < 0 ? pool[Math.floor(r() * pool.length)] : [...t.planet][k]; }) })); })();
// 4) أوامر الرسم: كل رقم يبدأ من علامة، والخطوة خانتين
const PATH = { 2: ['TL', 'R2D2L2D2R2'], 3: ['TL', 'R2D2L2R2D2L2'], 4: ['TL', 'D2R2U2D4'], 5: ['TR', 'L2D2R2D2L2'], 6: ['TR', 'L2D4R2U2L2'], 7: ['TL', 'R2D4'], 9: ['MR', 'L2U2R2D4L2'] };
const AT = { TL: [0, 0], TR: [2, 0], MR: [2, 2] }, DIR = { R: [1, 0, 'يمين'], L: [-1, 0, 'يسار'], U: [0, -1, 'فوق'], D: [0, 1, 'تحت'] };
const SEG = { 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 9: 'abfgcd' };
function draw(n) {
  return [...String(n)].map((c, k) => { const [at, p] = PATH[c], o = [1 + k * 4, 1], start = [o[0] + AT[at][0], o[1] + AT[at][1]]; let [x, y] = start; const line = [[x, y]], cmd = [];
    for (const [, d, m] of p.matchAll(/([RLUD])(\d)/g)) { x += DIR[d][0] * m; y += DIR[d][1] * m; line.push([x, y]); cmd.push(`${DIR[d][2]} ${m}`); } return { c, o, start, line, cmd }; });
}
function read({ o, line }) { // يقرأ الرسم مثل شاشة الأرقام
  const S = { a: [0, 0, 2, 0], d: [0, 4, 2, 4], g: [0, 2, 2, 2], f: [0, 0, 0, 2], b: [2, 0, 2, 2], e: [0, 2, 0, 4], c: [2, 2, 2, 4] }, on = new Set();
  for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], lo = [0, 1].map(k => Math.min(a[k], b[k]) - o[k]), hi = [0, 1].map(k => Math.max(a[k], b[k]) - o[k]);
    for (const [k, s] of Object.entries(S)) if (s[0] >= lo[0] && s[1] >= lo[1] && s[2] <= hi[0] && s[3] <= hi[1]) on.add(k); }
  return Object.keys(SEG).find(d => [...SEG[d]].sort().join() === [...on].sort().join());
}
function commands(t, ti) {
  const [a, b] = draw(t.friend), f = mix(FUN, rng(70 + ti * 13));
  const L = ['حط القلم على النجمة ★', ...a.cmd, 'ارفع القلم', 'حط القلم على القمر ☾', ...b.cmd, 'خلاص! إيش الرقم؟'];
  L.splice(3, 0, '! ' + f[0]); L.splice(a.cmd.length + 2, 0, '! ' + f[1]); L.splice(L.length - 2, 0, '! ' + f[2]); return L;
}
function check() {
  TEAMS.forEach((t, ti) => {
    assert.equal(t.route.length, [...t.planet].length); assert.equal(new Set(t.route).size, t.route.length);
    const s = scratch(t, ti); assert.equal(s.length, [...t.word].length); assert.equal(s.map(q => q.o.find(x => x[2])[1]).join(''), t.word);
    for (const q of s) assert.equal(new Set(q.o.map(x => x[1])).size, 3);
    assert(new Set(s.map(q => q.o.findIndex(x => x[2]))).size > 1, 'الجواب دايم في نفس المكان');
    assert.equal(t.route.map(i => stars[i].letters[ti]).join(''), t.planet);
    assert.equal(draw(t.friend).map(read).join(''), String(t.friend));
    // تنفيذ الأوامر المكتوبة نفسها يعطي نفس الرسم
    const W = { يمين: [1, 0], يسار: [-1, 0], فوق: [0, -1], تحت: [0, 1] }, D = draw(t.friend); let k = -1, x, y; const got = [];
    for (const c of commands(t, ti)) { if (/[★☾]/.test(c)) { k++; [x, y] = D[k].start; got[k] = [[x, y]]; } const m = c.match(/^(يمين|يسار|فوق|تحت) (\d)$/); if (m) { x += W[m[1]][0] * m[2]; y += W[m[1]][1] * m[2]; got[k].push([x, y]); } }
    assert.deepEqual(got, D.map(d => d.line));
  });
  return TEAMS.map(t => `${t.name}: ${t.word}، ${t.planet}، ${t.secret}، ${t.friend}`).join('\n');
}
module.exports = { rng, scratch, stars, draw, commands, check };
if (require.main === module) { console.log('كل الألغاز صحيحة\n' + check()); console.log(commands(TEAMS[0], 0).join(' | ')); }
