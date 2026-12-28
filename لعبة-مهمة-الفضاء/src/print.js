// صفحات الطباعة لمهمة الفضاء
const { STARS, TEAMS } = require('./data.js'), P = require('./puzzles.js'), { sheets } = require('./light.js');
P.check();
const head = (t, n, title) => `<header><div class="tag"><b>${t.shape}</b>${t.name}</div><h1>${title}</h1><div class="num">ورقة ${n}</div></header>`;
const page = (t, body, cls = '') => `<section class="page ${cls}" style="--c:${t.color}">${body}</section>`;
const boxes = n => `<div class="boxes">${'<i></i>'.repeat(n)}</div>`;
const pass = (h, n, p) => `<div class="pass"><h2>${h}</h2>${boxes(n)}<p>${p}</p></div>`;

const p1 = t => page(t, head(t, 1, 'التمثيل الصامت') + `
  <p class="lead"><b>صاروخنا جاهز، بس ما ينطلق إلا بثلاثة أرقام سرية!</b> كل واحد يسحب بطاقة ويمثّل اللي فيها <b>بدون ولا صوت</b>، والباقين يخمنون. اكتبوا الكلمة، و<b>أول حرف</b> منها يروح للدائرة.</p>
  <div class="act">${t.acts.map(([w, , k], n) => `<div><b>${n + 1}</b><em>${k}</em><span>${'<i></i>'.repeat([...w].length)}</span><u></u></div>`).join('')}</div>
  <div class="end"><h2>كلمة السر</h2>${boxes(5)}<p>أول حروف الكلمات بالترتيب. اكتبوها في الشاشة.</p></div>
  <div class="cutline"><span>✂ نقص من هنا، وتنقص البطاقات الخمس</span></div>
  <div class="cards">${t.acts.map(([w, e], n) => `<div><b>${n + 1}</b><i>${e}</i><h3>${w}</h3><small>مثّل بدون صوت!</small></div>`).join('')}</div>`, 'p1');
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
<p class="sub">3 أفرقة، 20 إلى 25 دقيقة بالكثير، والسريعين يخلصونها في 13 تقريبًا. كل فريق يحل 4 مراحل ويطلع برقم سري، والأرقام الثلاثة تطلق الصاروخ. فيه الحلول، لا يشوفه الطلاب.</p>
<div class="cols2"><div><h2>قبل اللعبة بيوم</h2><ol>
<li>اطبع ملف الأوراق ملوّن، على وجه واحد، وبحجم 100%.</li>
<li><b>ورقة 1:</b> قص البطاقات الخمس من تحت، واطوِ كل وحدة عشان ما تبان.</li>
<li><b>النجوم (آخر 5 صفحات):</b> قصها، يطلع لك 10 نجوم.</li>
<li><b>ورقة 4:</b> قصها نصين: بطاقة الكابتن، وورقة الرسم.</li>
<li>جرّب ورقة 3أ و3ب قدام ضوء، وتأكد إن الكلمة تبان.</li></ol></div>
<div><h2>قبل البداية</h2><ol>
<li>علّق النجوم العشر على الجدران، بعيد عن بعض، وبارتفاع يوصلونه.</li>
<li>جهّز ضوء قوي: كشاف جوال، أو زر «افتحوا الضوء» في الشاشة.</li>
<li>لكل فريق قلم أو قلمين.</li>
<li>افتح الموقع، وتأكد من «متزامن مع كل الأجهزة»، واضغط «ابدأ لعبة جديدة» مرتين من الإعدادات.</li>
<li>وزّع على كل فريق أوراقه (5 ورقات)، واضغط «ابدأ الوقت».</li></ol></div></div>
<h2>وقت اللعب</h2><table><tr><th>المرحلة</th><th>إيش يسوون</th><th>إيش يكتبون في الشاشة</th><th>الوقت</th></tr>
<tr><td><b>1. التمثيل</b></td><td>كل واحد يسحب بطاقة ويمثّلها بدون صوت، والباقين يخمنون. أول حرف من كل كلمة</td><td>الكلمة</td><td>5 د</td></tr>
<tr><td><b>2. صيد النجوم</b></td><td>يركضون للجدران، وياخذون من كل نجمة الحرف اللي بلونهم</td><td>اسم الكوكب</td><td>4 د</td></tr>
<tr><td><b>3. رسالة الضوء</b></td><td>يحطون 3أ فوق 3ب قدام الضوء، وتكتمل كلمة وحدة من أربع</td><td>الكلمة</td><td>3 د</td></tr>
<tr><td><b>4. برج المراقبة</b></td><td>الكابتن يقرأ الأوامر، والباقين ظهرهم له ويرسمون</td><td>الرقم، في «غرفة التحكم»</td><td>5 د</td></tr></table>
<p>إذا فريق تأخر عن هذي الأوقات بدقيقتين، خله يضغط «تلميح».</p>
<h2>الحلول</h2><table><tr><th></th>${TEAMS.map(t => `<th style="color:${t.color}">${t.shape} ${t.name}</th>`).join('')}</tr>
${row('1. التمثيل', t => t.acts.map(a => a[0]).join('، ') + `<br><b>${t.word}</b>`)}${row('2. النجوم', t => t.route.map(i => STARS[i][0]).join('، ') + `<br><b>${t.planet}</b>`)}${row('3. الضوء', t => `<b>${t.secret}</b>`)}${row('4. الرقم', t => `<b class="d">${t.friend}</b>`)}</table>
<p><b>المبدأ: نسمع لبعض.</b> بعد اللعب اسألهم: إيش صار لما ما سمعتوا الكابتن زين؟ ومتى نحتاج نسمع قبل ما نتصرف؟</p><h2>لو صار شي</h2><ul>
<li><b>ما عرفوا التمثيل:</b> بعد دقيقة، واحد ثاني يمثّل نفس البطاقة. وعدد المربعات هو عدد حروف الكلمة.</li>
<li><b>كلمة الضوء ما تبان:</b> يساوون حواف الورقتين، ويقربونها من الضوء، والغرفة أظلم أحسن.</li>
<li><b>الرسم طلع غريب:</b> يعيدون بلون ثاني، والكابتن يقرأ أبطأ.</li>
<li><b>فريق علّق:</b> زر «تلميح» في الشاشة، أو قدّمه مرحلة من الإعدادات.</li></ul></section>`;

const CSS = `*{box-sizing:border-box;margin:0}body{font:500 13pt/1.45 Baloo,"DejaVu Sans";color:#161616;-webkit-print-color-adjust:exact}@page{size:A4;margin:0}
.page{width:210mm;height:297mm;padding:11mm 12mm;break-after:page;overflow:hidden;display:flex;flex-direction:column;gap:4mm}h1,h2,h3{font-family:Lalezar;font-weight:400;line-height:1.15}
header{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:5mm;background:var(--c);color:#fff;margin:-11mm -12mm 0;padding:8mm 12mm 6mm}header h1{font-size:29pt}.tag{font-weight:700}.tag b{font-family:"DejaVu Sans";margin-inline-end:2mm}.num{justify-self:end;border:2px solid #fff;border-radius:99px;padding:0 4mm;font-weight:700}
.lead{font-size:13.5pt}.boxes{display:flex;gap:2mm;justify-content:center}.boxes i{width:13mm;height:13mm;border:2px solid #161616;border-radius:2.5mm;background:#fff}
.pass{margin-top:auto;border:3px solid var(--c);border-radius:6mm;padding:3mm 6mm;text-align:center;display:grid;gap:1.5mm;justify-items:center}.pass h2{font-size:18pt}
.act{display:grid;gap:3mm}.act div{display:grid;grid-template-columns:12mm 22mm 1fr 15mm;gap:4mm;align-items:center}.act div>b{width:12mm;height:12mm;border-radius:50%;background:var(--c);color:#fff;font:400 18pt/12mm Lalezar;text-align:center}.act em{font-style:normal;font-weight:700;font-size:14pt}.act span{display:flex;gap:1.6mm}.act span i{width:12mm;height:13mm;border:2px solid #161616;border-radius:2mm}.act u{width:15mm;height:15mm;border:3px solid var(--c);border-radius:50%}
.p1 .end{margin-top:0}.cards{display:grid;grid-template-columns:repeat(5,1fr);flex:1;margin:0 -5mm}.cards div{border:1.4px dashed #555;display:grid;justify-items:center;align-content:center;gap:2.5mm;position:relative}.cards b{position:absolute;top:2mm;inset-inline-start:3mm;font:400 15pt/1 Lalezar;color:var(--c)}.cards i{font:40pt/1 "Noto Color Emoji";font-style:normal}.cards h3{font-size:20pt}.cards small{font-size:9.5pt}
.hunt{display:grid;gap:6mm;flex:1;align-content:center}.hunt div{display:grid;grid-template-columns:14mm 1fr 20mm;gap:5mm;align-items:center}.hunt b{width:14mm;height:14mm;border-radius:50%;background:var(--c);color:#fff;font:400 20pt/14mm Lalezar;text-align:center}.hunt p{font-size:18pt;font-weight:700}.hunt i{height:18mm;border:3px solid var(--c);border-radius:3mm}.tip{text-align:center;font-weight:700}
.frame{flex:1;display:grid;place-items:center;border:3px solid #111;border-radius:2mm}.light{width:182mm;display:block}
.cap{display:grid;gap:2mm}.cap h2,.end h2{font-size:19pt;color:var(--c)}.cap ol{columns:3;column-gap:6mm;padding-inline-start:8mm;font-weight:700;font-size:13.5pt}.cap li{break-inside:avoid;padding:.6mm 0}.fun{color:var(--c)}
.cutline{border-top:2px dashed #161616;margin:3mm -12mm 0;text-align:center;height:3mm}.cutline span{position:relative;top:-3.6mm;background:#fff;padding:0 3mm;font-size:11pt}
.dots{width:112mm;margin:0 auto;direction:ltr}.dots text{text-anchor:middle;font-family:"DejaVu Sans"}.end{display:flex;align-items:center;gap:6mm;justify-content:center;margin-top:auto;border:3px solid var(--c);border-radius:6mm;padding:3mm 6mm}.end p{max-width:80mm}
.starp{gap:0;padding:5mm 12mm}.starp .cutline{margin-top:0}.sc{position:relative;flex:1;display:grid;justify-items:center;align-content:center;text-align:center}.sc>svg{position:absolute;width:150mm;top:-4mm}.pic{position:relative;font:62pt/1 "Noto Color Emoji";margin-top:20mm}.sc h2{position:relative;font-size:27pt}.ls{position:relative;display:flex;gap:6mm;margin-top:16mm}.ls b{background:#fff;border:3.5px solid var(--c);color:var(--c);border-radius:4mm;width:30mm;height:27mm;font:700 34pt/1 Baloo;display:grid;place-content:center;gap:1mm}.ls small{font:12pt/1 "DejaVu Sans"}
.g{font-size:10.3pt;gap:2.1mm;line-height:1.38;padding:9mm 13mm}.g h1{font-size:25pt}.g h2{font-size:15pt;color:#8c241d}.g ol,.g ul{padding-inline-start:6mm;display:grid;gap:1mm}.g table{border-collapse:collapse;width:100%}.g td,.g th{border:1px solid #888;padding:1.2mm 2.5mm;text-align:start;vertical-align:top}.g th{background:#eee}.cols2{display:grid;grid-template-columns:1fr 1fr;gap:8mm}.cols2>div{display:grid;gap:1.5mm;align-content:start}.d{font:400 17pt/1 Lalezar}`;
const doc = b => `<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>/*FONTS*/${CSS}</style><body>${b}</body></html>`;
module.exports = { students: doc(TEAMS.map((t, i) => p1(t, i) + p2(t) + p3(t, i) + p4(t, i)).join('') + starCards), guide: doc(guide) };
