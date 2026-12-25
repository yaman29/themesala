// يتأكد أن كل لغز يعطي الحل الصحيح فعلًا
const assert = require('assert');
const { TEAMS, SUSPECTS, FINAL } = require('./data.js');
const rot = ([r, c]) => [c, 3 - r];
function grid(t) {
  const g = Array.from({ length: 4 }, () => Array(4).fill(null));
  let h = t.holes;
  for (const w of t.grille) {
    // القراءة من فوق لتحت ومن اليمين لليسار (العمود 3 هو اليمين)
    const s = [...h].sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    assert.equal([...w].length, 4);
    s.forEach(([r, c], i) => { assert.equal(g[r][c], null); g[r][c] = [...w][i]; });
    h = h.map(rot);
  }
  assert(g.flat().every(Boolean));
  return g;
}
function check() {
  for (const t of TEAMS) {
    assert.equal(t.questions.map(q => t.keys[q[1]]).join(''), t.word);
    assert.equal(new Set(Object.values(t.keys)).size, 10);
    grid(t);
    // البطاقة ما تنقطع لقطعتين، وكل فتحة توصل للحافة عشان تنقص بالمقص
    const H = new Set(t.holes.map(String)), n = ([r, c]) => [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].filter(x => x.every(v => v >= 0 && v < 4));
    const all = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!H.has(r + ',' + c)) all.push([r, c]);
    const seen = new Set([String(all[0])]), q = [all[0]];
    while (q.length) for (const x of n(q.pop())) if (!H.has(String(x)) && !seen.has(String(x))) { seen.add(String(x)); q.push(x); }
    assert.equal(seen.size, 12, t.id);
    const edge = ([r, c]) => r % 3 === 0 || c % 3 === 0;
    for (const h of t.holes) assert(edge(h) || n(h).some(x => H.has(String(x)) && edge(x)), t.id);
    assert(SUSPECTS.some(s => s.n === t.suspect));
  }
  const want = { red: [0, 0, 1], blue: [0, 1, 1], green: [1, 1, 1] }; // نظارة، قبعة، شنطة
  for (const t of TEAMS) {
    const m = SUSPECTS.filter(s => String([s.glasses, s.hat, s.bag]) === String(want[t.id]));
    assert.deepEqual(m.map(s => s.n), [t.suspect]);
  }
  const by = id => TEAMS.find(t => t.id === id);
  assert.deepEqual(FINAL.order.map(id => by(id).grille[3]), FINAL.sentence);
  return FINAL.order.map(id => by(id).suspect).join('');
}
module.exports = { grid, check };
if (require.main === module) console.log('كل الألغاز صحيحة. الرقم النهائي:', check());
