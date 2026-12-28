// صفحات الطباعة لمهمة الفضاء
const { STARS, TEAMS } = require('./data.js'), P = require('./puzzles.js'), { sheets } = require('./light.js');
P.check();
const head = (t, n, title) => `<header><div class="tag"><b>${t.shape}</b>${t.name}</div><h1>${title}</h1><div class="num">ورقة ${n}</div></header>`;
const page = (t, body, cls = '') => `<section class="page ${cls}" style="--c:${t.color}">${body}</section>`;
const boxes = n => `<div class="boxes">${'<i></i>'.repeat(n)}</div>`;
const pass = (h, n, p) => `<div class="pass"><h2>${h}</h2>${boxes(n)}<p>${p}</p></div>`;

const p1 = (t, i) => page(t, head(t, 1, 'بطاقة الكشط') + `
  <p class="lead"><b>صاروخنا جاهز، بس ما ينطلق إلا بثلاثة أرقام سرية!</b> جاوبوا كل سؤال، واكشطوا الدائرة اللي عند الجواب الصح <b>بس</b>. تحت كل دائرة حرف. فكروا قبل ما تكشطون!</p>
  <div class="scr">${P.scratch(t, i).map(q => `<div class="sq"><h3>${q.q}</h3>${q.o.map(([a, l]) => `<div class="op"><i>${l}</i><span>${a}</span></div>`).join('')}</div>`).join('')}</div>
  ${pass('كلمة السر', 5, 'الحروف بترتيب الأسئلة. اكتبوا الكلمة في الشاشة.')}`, 'p1');
const p2 = t => page(t, head(t, 2, 'صيد النجوم') + `
  <p class="lead">فيه <b>10 نجوم معلقة على الجدران</b>، وعلى كل نجمة حيوان. اعرفوا الحيوان من وصفه، ودوّروا على نجمته، واكتبوا <b>الحرف اللي بلونكم ${t.shape} بس</b>.</p>
  <div class="hunt">${t.route.map((s, k) => `<div><b>${k + 1}</b><p>${STARS[s][2]}</p><i></i></div>`).join('')}</div>
  <p class="tip">لا تنقلون النجمة من مكانها، باقي الأفرقة يحتاجونها.</p>
  ${pass('اسم الكوكب', 5, 'اكتبوه في الشاشة.')}`, 'p2');
const p3 = (t, i) => { const L = sheets(t.secret, 900 + i * 7); return [['أ', L.a], ['ب', L.b]].map(([x, svg]) => page(t, head(t, '3' + x, 'رسالة الضوء') + `
  <p class="lead">4 كلمات ناقصة، ووحدة بس تكتمل! حطوا ورقة <b>3أ فوق 3ب</b>، والوجهين لكم، وساووا الحواف، وارفعوهم قدام <b>ضوء قوي</b>. الكلمة اللي تكتمل هي السر.</p>
  <div class="frame">${svg}</div>`, 'p3')).join(''); };
const DOT = 13, NX = 9, NY = 7;
const p4 = (t, i) => { const D = P.draw(t.friend), at = ([x, y]) => [x * DOT + 8, y * DOT + 8];
  const traps = [['♥', [0, 3]], ['▲', [8, 6]], ['✚', [4, 0]]];
  const mark = (c, p) => { const [x, y] = at(p); return `<circle cx="${x}" cy="${y}" r="4.6" fill="#fff" stroke="#111" stroke-width=".6"/><text x="${x}" y="${y + 2.4}" font-size="7">${c}</text>`; };
  return page(t, head(t, 4, 'برج المراقبة') + `
  <div class="cap"><h2>بطاقة الكابتن</h2><p>لا توريها أحد! اقرأ أمر واحد بصوت واضح، وانتظر لين يخلصون، وبعدين اقرأ اللي بعده. «يمين 2» يعني نقطتين لليمين.</p><ol>${P.commands(t, i).map(c => `<li${c[0] === '!' ? ' class="fun"' : ''}>${c.replace(/^! /, '')}</li>`).join('')}</ol></div>
  <div class="cutline"><span>✂ نقص من هنا</span></div>
  <p class="lead"><b>لباقي الفريق:</b> اجلسوا وظهركم للكابتن، واسمعوه زين. ارسموا خط من نقطة لنقطة، ويطلع لكم رقم من خانتين.</p>
  <svg class="dots" viewBox="0 0 ${(NX - 1) * DOT + 16} ${(NY - 1) * DOT + 16}">${Array.from({ length: NX * NY }, (_, k) => { const [x, y] = at([k % NX, Math.floor(k / NX)]); return `<circle cx="${x}" cy="${y}" r="1.1"/>`; }).join('')}${mark('★', D[0].start)}${mark('☾', D[1].start)}${traps.map(([c, p]) => mark(c, p)).join('')}</svg>
  <div class="end"><h2>رقمنا السري</h2>${boxes(2)}<p>آخر خطوة! اكتبوه في <b>«غرفة التحكم»</b> في الشاشة، عند اسم فريقكم.</p></div>`, 'p4'); };
const starCards = Array.from({ length: 5 }, (_, k) => `<section class="page starp">${P.stars.slice(k * 2, k * 2 + 2).map(s => `<div class="sc"><svg viewBox="0 0 200 190"><path d="M100 4l28 60 66 8-49 45 13 65-58-32-58 32 13-65L6 72l66-8z" fill="#ffe08a" stroke="#2b1238" stroke-width="3" stroke-linejoin="round"/></svg><div class="pic">${s.pic}</div><h2>${s.name}</h2><div class="ls">${s.letters.map((l, i) => `<b style="--c:${TEAMS[i].color}"><small>${TEAMS[i].shape}</small>${l}</b>`).join('')}</div></div>`).join('<div class="cutline"><span>✂ نقص من هنا</span></div>')}</section>`).join('');

const row = (h, f) => `<tr><td><b>${h}</b></td>${TEAMS.map(t => `<td>${f(t)}</td>`).join('')}</tr>`;
const guide = `<section class="page g"><h1>مهمة الفضاء: دليل المشرف</h1>
<p class="sub">3 أفرقة، 35 إلى 40 دقيقة تقريبًا. كل فريق يحل 4 مراحل ويطلع برقم سري، والأرقام الثلاثة تطلق الصاروخ. فيه الحلول، لا يشوفه الطلاب.</p>
<div class="cols2"><div><h2>قبل اللعبة بيوم</h2><ol>
<li>اطبع ملف الأوراق ملوّن، على وجه واحد، وبحجم 100%.</li>
<li><b>ورقة 1:</b> غطّ الدوائر بمادة الكشط (الطريقة في صفحة 2).</li>
<li><b>النجوم (آخر 5 صفحات):</b> قصها، يطلع لك 10 نجوم.</li>
<li><b>ورقة 4:</b> قصها نصين: بطاقة الكابتن، وورقة الرسم.</li>
<li>جرّب ورقة 3أ و3ب قدام ضوء، وتأكد إن الكلمة تبان.</li></ol></div>
<div><h2>قبل البداية</h2><ol>
<li>علّق النجوم العشر على الجدران، بعيد عن بعض، وبارتفاع يوصلونه.</li>
<li>جهّز ضوء قوي: كشاف جوال، أو زر «افتحوا الضوء» في الشاشة.</li>
<li>لكل فريق: عملة للكشط وقلم.</li>
<li>افتح الموقع، وتأكد من «متزامن مع كل الأجهزة»، واضغط «ابدأ لعبة جديدة» مرتين من الإعدادات.</li>
<li>وزّع على كل فريق أوراقه (5 ورقات)، واضغط «ابدأ الوقت».</li></ol></div></div>
<h2>وقت اللعب</h2><table><tr><th>المرحلة</th><th>إيش يسوون</th><th>إيش يكتبون في الشاشة</th></tr>
<tr><td><b>1. الكشط</b></td><td>يجاوبون 5 أسئلة، ويكشطون الجواب الصح. لو كشطوا غلط يطلع حرف ما يركب</td><td>الكلمة</td></tr>
<tr><td><b>2. صيد النجوم</b></td><td>يركضون للجدران، وياخذون من كل نجمة الحرف اللي بلونهم</td><td>اسم الكوكب</td></tr>
<tr><td><b>3. رسالة الضوء</b></td><td>يحطون 3أ فوق 3ب قدام الضوء، وتكتمل كلمة وحدة من أربع</td><td>الكلمة</td></tr>
<tr><td><b>4. برج المراقبة</b></td><td>الكابتن يقرأ الأوامر، والباقين ظهرهم له ويرسمون</td><td>الرقم، في «غرفة التحكم»</td></tr></table>
<h2>الحلول</h2><table><tr><th></th>${TEAMS.map(t => `<th style="color:${t.color}">${t.shape} ${t.name}</th>`).join('')}</tr>
${row('1. الكشط', t => t.scratch.map(q => q[1][0]).join('، ') + `<br><b>${t.word}</b>`)}${row('2. النجوم', t => t.route.map(i => STARS[i][0]).join('، ') + `<br><b>${t.planet}</b>`)}${row('3. الضوء', t => `<b>${t.secret}</b>`)}${row('4. الرقم', t => `<b class="d">${t.friend}</b>`)}</table>
<p><b>المبدأ: نسمع لبعض.</b> بعد اللعب اسألهم: إيش صار لما ما سمعتوا الكابتن زين؟ ومتى نحتاج نسمع قبل ما نتصرف؟</p></section>
<section class="page g"><h1>كيف تسوي مادة الكشط</h1>
<p>تحتاج تغطي <b>45 دائرة</b> (15 لكل فريق)، وقطر كل وحدة 25 مم.</p>
<h2>الطريقة الأسهل: ملصقات كشط جاهزة</h2><ul>
<li>ابحث عن <b>Scratch off stickers 1 inch</b> أو «ملصقات كشط» في أمازون السعودية أو نون. مقاس 1 بوصة (25 مم) يغطي الدائرة بالضبط.</li>
<li>الصق كل ملصق على دائرة، وخلاص. الأفضل تحط شريط لاصق شفاف على الحروف قبله، عشان الورق ما ينقطع مع الكشط.</li></ul>
<h2>تسويها بنفسك: ألوان وصابون</h2><p>تحتاج: ألوان أكريليك (سوداء أو فضية)، صابون مواعين سائل، شريط لاصق شفاف عريض، فرشاة.</p><ol>
<li>الصق الشريط الشفاف فوق الدوائر. <b>بدونه المادة ما تنكشط.</b></li>
<li>اخلط ملعقتين لون مع ملعقة صابون، بهدوء عشان ما يصير فيه رغوة.</li>
<li>ادهن طبقة على كل دائرة فوق الشريط، وخلها تنشف.</li>
<li>كرر طبقة ثانية وثالثة لين يختفي الحرف تمامًا.</li>
<li>خلها تنشف لليوم الثاني، وبعدها تنكشط بعملة.</li></ol>
<p><b>جرّب على ورقة ثانية أول.</b> إذا الكشط صعب زد الصابون شوي، وإذا يتقشر بسرعة قلله.</p>
<h2>ما لحقت على الكشط؟</h2><p>قص مربعات ورق صغيرة، والصقها فوق الدوائر من طرف واحد مثل الباب. يفتحون الجواب الصح بس.</p>
<h2>لو صار شي وقت اللعب</h2><ul>
<li><b>كلمة الكشط ما طلعت مفهومة:</b> جواب من الأجوبة غلط. يراجعون الأسئلة ويكشطون غيره.</li>
<li><b>كلمة الضوء ما تبان:</b> يساوون حواف الورقتين، ويقربونها من الضوء، والغرفة أظلم أحسن.</li>
<li><b>الرسم طلع غريب:</b> يبدأون من جديد على ظهر الورقة أو بلون ثاني، والكابتن يقرأ أبطأ.</li>
<li><b>فريق علّق:</b> زر «تلميح» في الشاشة، أو قدّمه مرحلة من الإعدادات.</li>
<li><b>غلطوا في رقم غرفة التحكم:</b> ينتظرون 15 ثانية، وتقدر تزيدها من الإعدادات.</li></ul></section>`;

const CSS = `*{box-sizing:border-box;margin:0}body{font:500 13pt/1.45 Baloo,"DejaVu Sans";color:#161616;-webkit-print-color-adjust:exact}@page{size:A4;margin:0}
.page{width:210mm;height:297mm;padding:11mm 12mm;break-after:page;overflow:hidden;display:flex;flex-direction:column;gap:4mm}h1,h2,h3{font-family:Lalezar;font-weight:400;line-height:1.15}
header{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:5mm;background:var(--c);color:#fff;margin:-11mm -12mm 0;padding:8mm 12mm 6mm}header h1{font-size:29pt}.tag{font-weight:700}.tag b{font-family:"DejaVu Sans";margin-inline-end:2mm}.num{justify-self:end;border:2px solid #fff;border-radius:99px;padding:0 4mm;font-weight:700}
.lead{font-size:13.5pt}.boxes{display:flex;gap:2mm;justify-content:center}.boxes i{width:13mm;height:13mm;border:2px solid #161616;border-radius:2.5mm;background:#fff}
.pass{margin-top:auto;border:3px solid var(--c);border-radius:6mm;padding:3mm 6mm;text-align:center;display:grid;gap:1.5mm;justify-items:center}.pass h2{font-size:18pt}
.scr{display:grid;flex:1;align-content:space-evenly}.sq{display:grid;grid-template-columns:1fr repeat(3,36mm);gap:2mm;align-items:center;border-bottom:1px solid #bbb;padding-bottom:1.5mm}.sq:last-child{border:0}.sq h3{font-size:16pt}.op{text-align:center;font-weight:700;font-size:12pt;line-height:1.25}.op i{width:25mm;height:25mm;border:1.6px dashed #555;border-radius:50%;display:grid;place-items:center;margin:0 auto 1mm;font:700 27pt/1 Baloo}
.hunt{display:grid;gap:6mm;flex:1;align-content:center}.hunt div{display:grid;grid-template-columns:14mm 1fr 20mm;gap:5mm;align-items:center}.hunt b{width:14mm;height:14mm;border-radius:50%;background:var(--c);color:#fff;font:400 20pt/14mm Lalezar;text-align:center}.hunt p{font-size:18pt;font-weight:700}.hunt i{height:18mm;border:3px solid var(--c);border-radius:3mm}.tip{text-align:center;font-weight:700}
.frame{flex:1;display:grid;place-items:center;border:3px solid #111;border-radius:2mm}.light{width:182mm;display:block}
.cap{display:grid;gap:2mm}.cap h2,.end h2{font-size:19pt;color:var(--c)}.cap ol{columns:3;column-gap:6mm;padding-inline-start:8mm;font-weight:700;font-size:13.5pt}.cap li{break-inside:avoid;padding:.6mm 0}.fun{color:var(--c)}
.cutline{border-top:2px dashed #161616;margin:3mm -12mm 0;text-align:center;height:3mm}.cutline span{position:relative;top:-3.6mm;background:#fff;padding:0 3mm;font-size:11pt}
.dots{width:112mm;margin:0 auto;direction:ltr}.dots text{text-anchor:middle;font-family:"DejaVu Sans"}.end{display:flex;align-items:center;gap:6mm;justify-content:center;margin-top:auto;border:3px solid var(--c);border-radius:6mm;padding:3mm 6mm}.end p{max-width:80mm}
.starp{gap:0;padding:5mm 12mm}.starp .cutline{margin-top:0}.sc{position:relative;flex:1;display:grid;justify-items:center;align-content:center;text-align:center}.sc>svg{position:absolute;width:150mm;top:-4mm}.pic{position:relative;font:62pt/1 "Noto Color Emoji";margin-top:20mm}.sc h2{position:relative;font-size:27pt}.ls{position:relative;display:flex;gap:6mm;margin-top:16mm}.ls b{background:#fff;border:3.5px solid var(--c);color:var(--c);border-radius:4mm;width:30mm;height:27mm;font:700 34pt/1 Baloo;display:grid;place-content:center;gap:1mm}.ls small{font:12pt/1 "DejaVu Sans"}
.g{font-size:10.8pt;gap:2.6mm;line-height:1.42;padding:10mm 13mm}.g h1{font-size:25pt}.g h2{font-size:15pt;color:#8c241d}.g ol,.g ul{padding-inline-start:6mm;display:grid;gap:1mm}.g table{border-collapse:collapse;width:100%}.g td,.g th{border:1px solid #888;padding:1.2mm 2.5mm;text-align:start;vertical-align:top}.g th{background:#eee}.cols2{display:grid;grid-template-columns:1fr 1fr;gap:8mm}.cols2>div{display:grid;gap:1.5mm;align-content:start}.d{font:400 17pt/1 Lalezar}`;
const doc = b => `<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>/*FONTS*/${CSS}</style><body>${b}</body></html>`;
module.exports = { students: doc(TEAMS.map((t, i) => p1(t, i) + p2(t) + p3(t, i) + p4(t, i)).join('') + starCards), guide: doc(guide) };
