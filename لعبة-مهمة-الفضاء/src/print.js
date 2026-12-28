// صفحات الطباعة لمهمة الفضاء
const { STARS, TEAMS } = require('./data.js'), P = require('./puzzles.js');
P.check();
const head = (t, n, title) => `<header><div class="tag"><b>${t.shape}</b>${t.name}</div><h1>${title}</h1><div class="num">ورقة ${n}</div></header>`;
const page = (t, body, cls = '') => `<section class="page ${cls}" style="--c:${t.color}">${body}</section>`;
const boxes = n => `<div class="boxes">${'<i></i>'.repeat(n)}</div>`;
const pass = (h, n, p) => `<div class="pass"><h2>${h}</h2>${boxes(n)}<p>${p}</p></div>`;

// الورقة السحرية: الكلمة مقسومة على طرفين، وبينهم حروف تمويه تختفي لما ينطوي الشريط
const FX = [[68, 128], [84, 138], [60, 124]], MID = ['سلطح', 'منهبط', 'عسكطم'], H = 52;
const strip = (w, n, id) => { const [a, b] = FX[n], size = w.length > 5 ? 33 : 37, T = (x, s) => `<text x="${x}" y="34" font-size="${size}">${s}</text>`;
  const arrow = x => `<path d="M${x - 3} 0h6l-3 5zM${x - 3} ${H}h6l-3-5z"/><path d="M${x} 6V${H - 6}" stroke="#777" stroke-width=".4" stroke-dasharray="1.6 1.6"/><text x="${x}" y="${H - 6.2}" font-size="6" class="nn">${n + 1}</text>`;
  return `<svg class="strip" viewBox="0 0 210 ${H}"><defs><clipPath id="${id}l"><rect width="${a}" height="${H}"/></clipPath><clipPath id="${id}r"><rect x="${b}" width="${210 - b}" height="${H}"/></clipPath><clipPath id="${id}m"><rect x="${a}" width="${b - a}" height="${H}"/></clipPath></defs>
  <g clip-path="url(#${id}l)">${T(a, w)}</g><g clip-path="url(#${id}r)">${T(b, w)}</g><g clip-path="url(#${id}m)">${T((a + b) / 2, MID[n])}</g>${arrow(a)}${arrow(b)}</svg>`; };
const p1 = t => page(t, head(t, 1, 'الورقة السحرية') + `
  <p class="lead"><b>صاروخنا جاهز، بس ما ينطلق إلا بثلاثة أرقام سرية!</b> كلام هذي الشرايط ما له معنى، والسر في <b>الطي</b>. قصوا الشرايط الثلاثة، واطووا كل شريط لين <b>يلمس السهم السهم</b> وتختفي الحروف اللي بينهم. كل شريط تطلع منه كلمة، والكلمات بالترتيب <b>فزورة</b>.</p>
  <div class="how"><div><svg viewBox="0 0 56 24"><path d="M2 20H54"/><path d="M18 12v6M38 12v6" class="ar"/></svg><br>1. الشريط</div><div><svg viewBox="0 0 56 24"><path d="M4 20H22L31 5L36 20H52"/><path d="M22 12v6M37 12v6" class="ar"/></svg><br>2. قربوا السهمين</div><div><svg viewBox="0 0 56 24"><path d="M6 17H28M28 17H18V20H28M28 17H50"/><path d="M27 8v6M30 8v6" class="ar"/></svg><br>3. تلامسوا!</div></div>
  <div class="cutline"><span>✂</span></div>${t.fold.map((w, n) => strip(w, n, t.id + n) + '<div class="cutline"><span>✂</span></div>').join('')}
  <div class="end"><h2>جواب الفزورة</h2>${boxes([...t.word].length)}<p>كل مربع له حرف. اكتبوه في الشاشة.</p></div>`, 'p1');

const sm = c => 'سشصضطظ'.includes(c) ? `<span>${c}</span>` : c; // الحروف العريضة أصغر عشان ما تتلاصق
const p2 = t => page(t, head(t, 2, 'مسطرة الشفرة') + `
  <p class="lead">الرسالة مشفرة، وكل حرف مكانه حرف ثاني! ما تنفك إلا بـ<b>رقم المفتاح</b>، وهو جواب هذا السؤال:</p>
  <div class="key"><p>${t.key[0]}</p><span>المفتاح</span><i></i></div>
  <ol class="st"><li>حطوا المسطرة الصغيرة <b>تحت</b> الكبيرة، وخلوا <b>السهم ▲ تحت رقم المفتاح</b>. لا تحركونها بعدها.</li><li>دوّروا الحرف المشفر في <b>المسطرة الكبيرة</b>. الحرف الصح <b>تحته</b> في الصغيرة.</li></ol>
  <div class="msg">${P.code(t).map(w => `<div class="w">${w.map(c => `<div><b>${c}</b><i></i></div>`).join('')}</div>`).join('')}</div>
  <div class="end"><h2>إيش هو؟</h2>${boxes([...t.answer].length)}<p>الرسالة فزورة. اكتبوا جوابها في الشاشة.</p></div>
  <div class="cutline"><span>✂ نقص المسطرتين من هنا</span></div>
  <div class="rul"><em>المسطرة الكبيرة</em><div class="rr">${Array.from({ length: 34 }, (_, i) => `<div><small>${i > 0 && i < 7 ? i : ''}</small>${sm(P.ABC[i % 28])}</div>`).join('')}</div>
  <em>المسطرة الصغيرة</em><div class="rr sm">${P.ABC.map((c, i) => `<div><small>${i ? '' : '▲'}</small>${sm(c)}</div>`).join('')}</div></div>`, 'p2');

const p3 = t => page(t, head(t, 3, 'صيد النجوم') + `
  <p class="lead">فيه <b>10 نجوم معلقة على الجدران</b>، وعلى كل نجمة حيوان. اعرفوا الحيوان من وصفه، ودوّروا على نجمته، واكتبوا <b>الحرف اللي بلونكم ${t.shape} بس</b>.</p>
  <div class="hunt">${t.route.map((s, k) => `<div><b>${k + 1}</b><p>${STARS[s][2]}</p><i></i></div>`).join('')}</div>
  <p class="tip">لا تنقلون النجمة من مكانها، باقي الأفرقة يحتاجونها.</p>
  ${pass('اسم الكوكب', 5, 'اكتبوه في الشاشة.')}`, 'p2');
const p4 = t => page(t, head(t, 4, 'الخزنة') + `
  <p class="lead">رقمنا السري داخل الخزنة: <b>3 أرقام مختلفة من 1 إلى 9</b>. أحد قبلنا جرّب 5 مرات وما فتحت، بس الخزنة قالت له إيش الغلط في كل مرة. فكروا واستنتجوا الرقم!</p>
  <div class="lock">${P.lock(t).map(([g, s]) => `<div><span dir="ltr">${[...g].map(d => `<i>${d}</i>`).join('')}</span><p>${s}</p></div>`).join('')}</div>
  <div class="note"><h3>مساحة التفكير: اشطبوا الأرقام المستحيلة</h3><div dir="ltr">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<b>${d}</b>`).join('')}</div></div>
  <div class="end"><h2>رقم الخزنة</h2><div dir="ltr">${boxes(3)}</div><p>آخر خطوة! اكتبوه في <b>«غرفة التحكم»</b> في الشاشة، عند اسم فريقكم.</p></div>`, 'p4');
const starCards = Array.from({ length: 5 }, (_, k) => `<section class="page starp">${P.stars.slice(k * 2, k * 2 + 2).map(s => `<div class="sc"><svg viewBox="0 0 200 190"><path d="M100 4l28 60 66 8-49 45 13 65-58-32-58 32 13-65L6 72l66-8z" fill="#ffe08a" stroke="#2b1238" stroke-width="3" stroke-linejoin="round"/></svg><div class="pic">${s.pic}</div><h2>${s.name}</h2><div class="ls">${s.letters.map((l, i) => `<b style="--c:${TEAMS[i].color}"><small>${TEAMS[i].shape}</small>${l}</b>`).join('')}</div></div>`).join('<div class="cutline"><span>✂ نقص من هنا</span></div>')}</section>`).join('');

const row = (h, f) => `<tr><td><b>${h}</b></td>${TEAMS.map(t => `<td>${f(t)}</td>`).join('')}</tr>`;
const guide = `<section class="page g"><h1>مهمة الفضاء: دليل المشرف</h1>
<p class="sub">3 أفرقة، 20 إلى 25 دقيقة بالكثير، والمتوقع قريب من 13 مثل المرة الماضية. كل فريق يحل 4 مراحل ويطلع برقم سري، والأرقام الثلاثة تطلق الصاروخ. فيه الحلول، لا يشوفه الطلاب.</p>
<div class="cols2"><div><h2>قبل اللعبة</h2><ol>
<li>اطبع ملف الأوراق ملوّن، على وجه واحد، وبحجم 100%.</li>
<li><b>ورقة 1:</b> قص الشرايط الثلاثة، أو خل الطلاب يقصونها.</li>
<li><b>ورقة 2:</b> قص المسطرتين من تحت.</li>
<li><b>النجوم (آخر 5 صفحات):</b> قصها، يطلع لك 10 نجوم.</li>
<li>جرّب تطوي شريط واحد بنفسك، عشان توريهم لو علّقوا.</li></ol></div>
<div><h2>قبل البداية</h2><ol>
<li>علّق النجوم العشر على الجدران، بعيد عن بعض، وبارتفاع يوصلونه.</li>
<li>لكل فريق مقص وقلم رصاص.</li>
<li>افتح الموقع، وتأكد من «متزامن مع كل الأجهزة»، واضغط «ابدأ لعبة جديدة» مرتين من الإعدادات.</li>
<li>وزّع على كل فريق أوراقه الأربع، واضغط «ابدأ الوقت».</li></ol></div></div>
<h2>وقت اللعب</h2><table><tr><th>المرحلة</th><th>إيش يسوون</th><th>إيش يكتبون في الشاشة</th><th>الوقت</th></tr>
<tr><td><b>1. الورقة السحرية</b></td><td>يطوون كل شريط لين يلمس السهم السهم، وتطلع 3 كلمات تكوّن فزورة</td><td>جواب الفزورة</td><td>4 د</td></tr>
<tr><td><b>2. مسطرة الشفرة</b></td><td>يطلّعون رقم المفتاح، ويضبطون المسطرة عليه، ويفكون الرسالة</td><td>جواب الرسالة</td><td>5 د</td></tr>
<tr><td><b>3. صيد النجوم</b></td><td>يعرفون الحيوان من وصفه، ويركضون لنجمته، وياخذون الحرف اللي بلونهم</td><td>اسم الكوكب</td><td>4 د</td></tr>
<tr><td><b>4. الخزنة</b></td><td>يستنتجون الرقم من 5 محاولات غلط</td><td>الرقم، في «غرفة التحكم»</td><td>5 د</td></tr></table>
<h2>الحلول</h2><table><tr><th></th>${TEAMS.map(t => `<th style="color:${t.color}">${t.shape} ${t.name}</th>`).join('')}</tr>
${row('1. الورقة', t => t.fold.join(' ') + `<br><b>${t.word}</b>`)}${row('2. الشفرة', t => `المفتاح ${t.key[1]}: ${t.riddle}<br><b>${t.answer}</b>`)}${row('3. النجوم', t => t.route.map(i => STARS[i][0]).join('، ') + `<br><b>${t.planet}</b>`)}${row('4. الخزنة', t => `<b class="d">${t.friend}</b>`)}</table>
<p><b>المبدأ: نتعلم من الغلط.</b> المحاولات الغلط في الخزنة هي اللي دلتهم على الرقم. اسألهم بعد اللعب: متى غلطة علمتك شي؟</p>
<h2>لو صار شي</h2><ul>
<li><b>الشريط ما طلعت منه كلمة:</b> السهمين لازم يتلامسون بالضبط، واللي بينهم ينطوي ورا.</li>
<li><b>الرسالة ما لها معنى:</b> رقم المفتاح غلط، أو المسطرة تحركت من مكانها.</li>
<li><b>علّقوا في الخزنة:</b> يبدأون بالمحاولة «كلها غلط» ويشطبون أرقامها، وبعدها محاولة «رقمين صح».</li>
<li><b>فريق علّق:</b> زر «تلميح» في الشاشة، أو قدّمه مرحلة من الإعدادات.</li></ul></section>`;

const CSS = `*{box-sizing:border-box;margin:0}body{font:500 13pt/1.45 Baloo,"DejaVu Sans";color:#161616;-webkit-print-color-adjust:exact}@page{size:A4;margin:0}
.page{width:210mm;height:297mm;padding:11mm 12mm;break-after:page;overflow:hidden;display:flex;flex-direction:column;gap:4mm}h1,h2,h3{font-family:Lalezar;font-weight:400;line-height:1.15}
header{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:5mm;background:var(--c);color:#fff;margin:-11mm -12mm 0;padding:8mm 12mm 6mm}header h1{font-size:29pt}.tag{font-weight:700}.tag b{font-family:"DejaVu Sans";margin-inline-end:2mm}.num{justify-self:end;border:2px solid #fff;border-radius:99px;padding:0 4mm;font-weight:700}
.lead{font-size:13.5pt}.boxes{display:flex;gap:2mm;justify-content:center}.boxes i{width:13mm;height:13mm;border:2px solid #161616;border-radius:2.5mm;background:#fff}
.pass{margin-top:auto;border:3px solid var(--c);border-radius:6mm;padding:3mm 6mm;text-align:center;display:grid;gap:1.5mm;justify-items:center}.pass h2{font-size:18pt}
.end{display:flex;align-items:center;gap:6mm;justify-content:center;margin-top:auto;border:3px solid var(--c);border-radius:6mm;padding:3mm 6mm}.end h2{font-size:19pt;color:var(--c)}.end p{max-width:80mm}
.p1{gap:2.4mm}.p1 .lead{font-size:12.6pt}.p1 .cutline{margin-top:0;height:1.5mm}.strip{width:210mm;margin:0 -12mm;display:block}.strip text{text-anchor:middle;font-family:Baloo;font-weight:700}.strip .nn{fill:#8c241d;font-family:Lalezar;stroke:#fff;stroke-width:1.2;paint-order:stroke}.strip path{fill:#8c241d}
.how{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;font-weight:700;font-size:11.5pt}.how svg{height:14mm;direction:ltr}.how path{fill:none;stroke:#111;stroke-width:1.3;stroke-linejoin:round}.how .ar{stroke:#c92f27;stroke-width:2.4}
.key{display:grid;grid-template-columns:1fr auto 18mm;gap:4mm;align-items:center;border:3px solid var(--c);border-radius:5mm;padding:4mm 5mm}.key p{font-size:16pt;font-weight:700}.key span{font:400 16pt Lalezar;color:var(--c)}.key i{height:18mm;border:2.5px solid #161616;border-radius:3mm}.st{padding-inline-start:7mm;font-size:13.5pt;display:grid;gap:1.5mm}
.msg{display:flex;flex-wrap:wrap;gap:6mm 9mm;justify-content:center;flex:1;align-content:center}.w{display:flex;gap:1.5mm}.w div{display:grid;justify-items:center;gap:1.5mm}.w b{font-size:25pt;line-height:1.15;color:var(--c)}.w i{width:12mm;height:12.5mm;border:2px solid #161616;border-radius:2mm}
.p2 .end{margin-top:0}.rul{display:grid;gap:1.5mm}.rul em{font-style:normal;font-weight:700;font-size:10.5pt}.rr{display:flex;border:1.6px solid #111;width:fit-content;background:#fff}.rr div{width:5.4mm;height:13mm;border-inline-end:.6px solid #999;text-align:center;font:700 13pt/1 Baloo;display:grid;align-content:center;justify-items:center;gap:1mm}.rr small{font:700 9pt/1 Baloo;color:#c92f27;height:3mm}.rr span{font-size:9.5pt;line-height:13pt}.sm{background:#fff3cf}.sm small{font-family:"DejaVu Sans"}
.lock{display:grid;gap:4mm}.lock>div{display:grid;grid-template-columns:auto 1fr;gap:7mm;align-items:center;border:2px solid #bbb;border-radius:4mm;padding:3mm 5mm}.lock span{display:flex;gap:2mm}.lock i{font:400 25pt/15mm Lalezar;width:15mm;height:15mm;background:#2b1238;color:#fff;border-radius:3mm;text-align:center}.lock p{font-size:17pt;font-weight:700}
.note{flex:1;border:2px dashed #999;border-radius:4mm;padding:3mm 5mm}.note h3{font-size:15pt}.note div{display:flex;gap:6mm;justify-content:flex-end}.note b{font:400 24pt/1.2 Lalezar}
.hunt{display:grid;gap:6mm;flex:1;align-content:center}.hunt div{display:grid;grid-template-columns:14mm 1fr 20mm;gap:5mm;align-items:center}.hunt b{width:14mm;height:14mm;border-radius:50%;background:var(--c);color:#fff;font:400 20pt/14mm Lalezar;text-align:center}.hunt p{font-size:18pt;font-weight:700}.hunt i{height:18mm;border:3px solid var(--c);border-radius:3mm}.tip{text-align:center;font-weight:700}
.cutline{border-top:2px dashed #161616;margin:3mm -12mm 0;text-align:center;height:3mm}.cutline span{position:relative;top:-3.6mm;background:#fff;padding:0 3mm;font-size:11pt}
.starp{gap:0;padding:5mm 12mm}.starp .cutline{margin-top:0}.sc{position:relative;flex:1;display:grid;justify-items:center;align-content:center;text-align:center}.sc>svg{position:absolute;width:150mm;top:-4mm}.pic{position:relative;font:62pt/1 "Noto Color Emoji";margin-top:20mm}.sc h2{position:relative;font-size:27pt}.ls{position:relative;display:flex;gap:6mm;margin-top:16mm}.ls b{background:#fff;border:3.5px solid var(--c);color:var(--c);border-radius:4mm;width:30mm;height:27mm;font:700 34pt/1 Baloo;display:grid;place-content:center;gap:1mm}.ls small{font:12pt/1 "DejaVu Sans"}
.g{font-size:10.3pt;gap:2.1mm;line-height:1.38;padding:9mm 13mm}.g h1{font-size:25pt}.g h2{font-size:15pt;color:#8c241d}.g ol,.g ul{padding-inline-start:6mm;display:grid;gap:1mm}.g table{border-collapse:collapse;width:100%}.g td,.g th{border:1px solid #888;padding:1.2mm 2.5mm;text-align:start;vertical-align:top}.g th{background:#eee}.cols2{display:grid;grid-template-columns:1fr 1fr;gap:8mm}.cols2>div{display:grid;gap:1.5mm;align-content:start}.d{font:400 17pt/1 Lalezar}`;
const doc = b => `<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>/*FONTS*/${CSS}</style><body>${b}</body></html>`;
module.exports = { students: doc(TEAMS.map(t => p1(t) + p2(t) + p3(t) + p4(t)).join('') + starCards), guide: doc(guide) };
