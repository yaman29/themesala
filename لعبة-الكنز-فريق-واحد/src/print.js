// أوراق وفحص لعبة الكنز لفريق واحد. الجوال والرموز ورسومات الأصدقاء من لعبة الكنز الأصلية
const assert = require('assert'), K = require('path').join(__dirname, '../../لعبة-البحث-عن-الكنز/src');
const { PHONE, CODES, FRIEND, GAME } = require('./data.js'), { KEYPAD, FRIENDS } = require(K + '/data.js'), { page, boxes, person, phone, p1, mapFor, ABC, CSS } = require(K + '/print.js').parts;
assert.equal(PHONE.questions.map(q => KEYPAD[q[1]][q[2] - 1]).join(''), PHONE.word);
assert.equal(new Set(CODES.map(c => c.word)).size, CODES.length); for (const c of CODES) { assert.equal([...c.word].length, 4); for (const l of c.word) assert(ABC.includes(l)); }
// جدول واحد لكل الأوراق، وهو نفسه اللي في الموقع
const PATHS = require('./symbols.json'), M = mapFor(11); assert.equal(new Set(Object.values(M)).size, 30);
const CIPHER = Object.fromEntries(ABC.map(l => { assert(PATHS[M[l]], M[l]); return [l, PATHS[M[l]]]; })), sym = l => `<svg class="sy" viewBox="0 0 100 100"><path d="${CIPHER[l]}"/></svg>`;
assert.deepEqual(FRIENDS.filter(f => Object.entries(FRIEND.want).every(([k, v]) => f[k] === v)).map(f => [f.n, f.name]), [[FRIEND.n, FRIEND.name]]);

const RED = { color: '#c92f27', shape: '★', name: 'فريق الكنز' };
const head = (n, title) => `<header><div class="tag"><b>★</b>فريق الكنز</div><h1>${title}</h1><div class="num">${n}</div></header>`;
const code = (c, i) => page(c, head('شفرة ' + (i + 1), 'الشفرة السرية') + `
  <p class="lead big2">هذي ورقتك أنت! كل رمز له حرف. دوّر الرمز في الجدول، واكتب حرفه في المربع.</p>
  <div class="table t2">${ABC.map(l => `<div>${sym(l)}<span>${l}</span></div>`).join('')}</div>
  <h2 class="mid">كلمتك السرية</h2>
  <div class="msg m2"><div class="w">${[...c.word].map(l => `<div>${sym(l)}<i></i></div>`).join('')}</div></div>
  <div class="pass"><p>اكتب كلمتك في الشاشة، عند <b>شفرة ${i + 1}</b>. ولو خلصت بدري ساعد أصحابك!</p></div>`, 'p2');
const mirror = page({ color: '#11713f' }, head('ورقة المراية', 'مين صاحبنا اللي عنده الكنز؟') + `
  <p class="lead big2"><b>وأخيرًا لقينا مين حيساعدنا!</b> وصفوا لنا صاحبنا بثلاث جمل، بس مكتوبة <b>بالمقلوب</b>. اقرأوها بالمراية، ودوروا عليه.</p>
  <div class="mirror easy">${FRIEND.clues.map(c => `<p>${c}</p>`).join('')}</div>
  <div class="sus">${FRIENDS.map(s => `<figure>${person(s)}<figcaption>${s.name}</figcaption></figure>`).join('')}</div>
  <div class="pass"><h2>رقم صاحبنا</h2>${boxes(1)}<p>الرقم اللي على قميصه. اكتبوه في الشاشة وتوصلون للكنز!</p></div>`, 'p4');
const guide = `<section class="page g"><h1>لعبة الكنز لفريق واحد: دليل الأستاذ</h1><p class="sub">صف سابع، فريق واحد، جولة وحدة من 3 مراحل. فيه الحلول، لا توزعه على الطلاب.</p>
<h2>قبل اللعب</h2><ol><li>اطبع الأوراق ملوّنة، على وجه واحد. من أوراق الشفرة اطبع بعدد الطلاب بس: لو هم 4، تكفيك شفرة 1 و2 و3 و4.</li>
<li><b>لو اللعب أونلاين:</b> ما تحتاج أي ورق، المراحل الثلاث كلها تنلعب من الموقع.</li><li>جهّز مراية وأقلام رصاص.</li><li>افتح الموقع، ومن الإعدادات (الرمز <b>1234</b>) اضغط على <b>عدد الطلاب</b>، وبعدها «ابدأ لعبة جديدة» مرتين.</li></ol>
<h2>عدد الطلاب</h2><p>العدد يحدد كم كلمة لازم تنكتب في مرحلة الشفرة، من 1 إلى ${CODES.length}. تقدر تغيّره حتى وسط اللعب، والكلمات اللي انكتبت ما تروح. وزّع أوراق الشفرة بالترتيب من شفرة 1.</p>
<h2>وقت اللعب</h2><table><tr><th>المرحلة</th><th>إيش يسوون</th><th>إيش يكتبون في الشاشة</th></tr>
<tr><td><b>1. الجوال</b></td><td>كلهم مع بعض: جواب السؤال هو الزر، ومعه كم ضغطة، ويطلع حرف</td><td>كلمة وحدة</td></tr>
<tr><td><b>2. الشفرة</b></td><td>كل طالب ياخذ ورقة ويفك كلمته</td><td>كلمة كل طالب، عند رقم ورقته</td></tr>
<tr><td><b>3. المراية</b></td><td>كلهم مع بعض: يقرأون الجمل بالمراية ويلقون صاحبهم</td><td>رقم واحد، وتطلع «كفو! وصلتوا للكنز»</td></tr></table>
<h2>الحلول</h2><table><tr><td><b>الجوال</b></td><td>${PHONE.questions.map(q => `<nobr>${KEYPAD[q[1]][q[2] - 1]}: الزر ${q[1]}، ${q[2]}</nobr>`).join(' &nbsp; ')}<br><b>${PHONE.word}</b></td></tr>
<tr><td><b>الشفرات</b></td><td>${CODES.map((c, i) => `<b style="color:${c.color}">${i + 1}: ${c.word}</b>`).join(' &nbsp;&nbsp; ')}</td></tr><tr><td><b>المراية</b></td><td>${FRIEND.clues.join('، ')}<br><b>${FRIEND.name}، رقم ${FRIEND.n}</b></td></tr></table>
<h2>لو صار شي</h2><ul class="ul"><li><b>طالب علّق:</b> زر «تلميح»، أو من الإعدادات اضغط على «شفرة» حقته وتنحسب محلولة.</li><li><b>طالب كتب كلمته في خانة غيره:</b> عادي، الموقع يحطها في مكانها الصح.</li><li><b>المسافات والهمزات</b> ما تفرق، و«نخله» مثل «نخلة».</li><li><b>الرقم الأخير غلط:</b> ينتظرون 15 ثانية ويجربون مرة ثانية.</li><li><b>ما فيه مراية:</b> الكاميرا الأمامية في الجوال تنفع.</li></ul></section>`;
const EXTRA = `.big2{font-size:17pt}.t2 div{height:17.5mm}.sy{width:9.5mm;height:9.5mm}.m2 .sy{width:16mm;height:16mm}.t2 span{font-size:25pt}.m2 .w{gap:5mm}.m2 .w i{width:24mm;height:24mm;border-width:3px}.p2 .pass p{font-size:15pt}.mirror.easy p{font:700 27pt/1.6 Baloo}.ul{padding-inline-start:6mm;display:grid;gap:1.5mm}`;
const doc = b => `<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>/*FONTS*/${CSS}${EXTRA}</style><body>${b}</body></html>`;
module.exports = { students: doc(p1({ ...RED, ...PHONE }) + CODES.map(code).join('') + mirror), guide: doc(guide), CIPHER,
  // رسومات المراحل للموقع
  site: { PHONE_SVG: phone(RED), KEYS: Object.fromEntries(Object.entries(KEYPAD).map(([k, v]) => [k, [...v]])), PEOPLE: FRIENDS.map(f => ({ n: f.n, name: f.name, svg: person(f) })) } };
