// يولّد صفحات الطباعة
const { KEYPAD, TEAMS, FRIENDS, FINAL, ITEMS } = require('./data.js');
const { grid, check } = require('./check.js');
const code = check();
const SYM = [...'★☀☂☎☾♥♠♣♦♪⚓✈✂✉✿❄▲■●✚☺⚡♛♞☕⚑⌛∞☘☁'];
const ABC = [...'ابتثجحخدذرزسشصضطظعغفقكلمنهويةى'];
function rng(seed) { return () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648); }
function shuffle(a, seed) { const r = rng(seed); a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const mapFor = i => { const s = shuffle(SYM, 77 + i * 991); return Object.fromEntries(ABC.map((c, k) => [c, s[k]])); };

const head = (t, n, title) => `<header><div class="tag"><b>${t.shape}</b>${t.name}</div><h1>${title}</h1><div class="num">ورقة ${n}</div></header>`;
const page = (t, body, cls = '') => `<section class="page ${cls}" style="--c:${t.color}">${body}</section>`;
const boxes = n => `<div class="boxes">${'<i></i>'.repeat(n)}</div>`;

function phone(t) {
  // رسم على شكل نوكيا 3310 بأزرار عربية
  const key = (d, i) => {
    const x = 92 + (i % 3) * 148, y = 566 + Math.floor(i / 3) * 104 + (i % 3 === 1 ? 14 : 0), L = [...(KEYPAD[d] || '')];
    return `<g transform="translate(${x} ${y})"><rect x="-68" y="-40" width="136" height="88" rx="38" fill="#000" opacity=".45"/><rect x="-68" y="-45" width="136" height="88" rx="38" fill="url(#k)" stroke="#111" stroke-width="2.5"/><path d="M-44-37H44" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <text y="${L.length ? -9 : 13}" class="d">${d}</text>${L.length ? `<text y="22" class="l" direction="rtl" style="font-size:${d === 4 ? 23 : d === 8 ? 26 : 30}px;word-spacing:${d === 4 || d === 8 ? -3 : 0}px">${L.join('\u00a0')}</text>` : ''}${d === 1 ? '<path d="M-16 24v7h32v-7" fill="none" stroke="#222" stroke-width="3"/>' : ''}</g>`;
  };
  return `<svg class="nokia" viewBox="0 0 480 1030"><defs>
  <linearGradient id="b" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".1" stop-color="#fff" stop-opacity=".28"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
  <linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".6" stop-color="#eceef0"/><stop offset="1" stop-color="#b4bac0"/></linearGradient>
  <linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f7"/><stop offset="1" stop-color="#9aa3aa"/></linearGradient>
  <linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6e39a"/><stop offset="1" stop-color="#adc05c"/></linearGradient></defs>
  <path id="o" d="M240 6C350 6 424 26 440 92 456 160 446 300 452 420 460 560 482 720 462 880 448 984 366 1024 240 1024S32 984 18 880C-2 720 20 560 28 420 34 300 24 160 40 92 56 26 130 6 240 6z" fill="${t.color}" stroke="#0d0d0d" stroke-width="7"/>
  <path d="M240 6C350 6 424 26 440 92 456 160 446 300 452 420 460 560 482 720 462 880 448 984 366 1024 240 1024S32 984 18 880C-2 720 20 560 28 420 34 300 24 160 40 92 56 26 130 6 240 6z" fill="url(#b)"/>
  <g fill="#0d0d0d">${[0, 1, 2, 3, 4].map(i => `<rect x="${188 + i * 22}" y="${i % 4 ? 30 : 34}" width="14" height="22" rx="7"/>`).join('')}</g>
  <path d="M240 74c88 0 146 8 154 34 12 44 6 190-2 250-6 46-70 62-152 62S94 404 88 358c-8-60-14-206-2-250 8-26 66-34 154-34z" fill="url(#m)" stroke="#111" stroke-width="4"/>
  <text x="240" y="122" class="n">NOKIA</text>
  <rect x="104" y="138" width="272" height="212" rx="16" fill="#1b1f22"/><rect x="114" y="148" width="252" height="192" rx="9" fill="url(#s)"/>
  <g fill="#1c2410">${[0, 1, 2, 3].map(i => `<rect x="124" y="${206 + i * 26}" width="${22 - i * 5}" height="18"/><rect x="${334 + i * 5}" y="${206 + i * 26}" width="${22 - i * 5}" height="18"/>`).join('')}
  <path d="M129 180h12v14h-12zM340 174h12v20h-12zM343 170h6v4h-6z"/></g>
  <g fill="none" stroke="#1c2410" stroke-width="5" stroke-linejoin="round"><path d="M204 166h72v44h-72zM204 166l36 26 36-26"/></g>
  <text x="240" y="252" class="s">رسالة جديدة</text><text x="240" y="284" class="s2">من: صاحب الكنز</text><text x="240" y="326" class="s">اقرأ</text>
  <path d="M176 440q64-22 128 0 14 26 0 40-64 20-128 0-14-14 0-40z" fill="url(#m)" stroke="#111" stroke-width="4"/><path d="M206 460h68" stroke="#2456a8" stroke-width="7" stroke-linecap="round"/>
  <rect x="70" y="432" width="84" height="46" rx="23" fill="url(#k)" stroke="#111" stroke-width="3"/><text x="112" y="466" class="c">C</text>
  <path d="M352 426q56 0 56 30t-56 30-34-30 34-30z" fill="url(#k)" stroke="#111" stroke-width="3"/><path d="M348 450l12-13 12 13zM348 462l12 13 12-13z" fill="#222"/>
  ${[1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map(key).join('')}
  <circle cx="240" cy="990" r="5" fill="#0d0d0d"/></svg>`;
}
const p1 = t => page(t, head(t, 1, 'رسالة من جوال قديم') + `
  <p class="lead">لقينا جوال قديم وفيه رسالة توصلنا للكنز! <b>كل رقمين سوا يعطونكم حرف:</b> الأول جواب السؤال وهو <b>الزر</b>، والثاني <b>كم ضغطة</b> عليه. عدّوا الحروف من اليمين.</p>
  <div class="two"><div class="qs"><div class="qh"><span></span><em>الزر</em><em>كم ضغطة</em><em>الحرف</em></div><div class="q ex"><p>مثال: الزر 2، ضغطة وحدة</p><i>2</i><i>1</i><i>ب</i></div>${t.questions.map(q => `<div class="q"><p>${q[0]}</p><i></i><i>${q[2]}</i><i></i></div>`).join('')}</div>${phone(t)}</div>
  <div class="pass"><h2>كلمة السر</h2>${boxes(5)}<p>اكتبوها في الشاشة، وهي تقول لكم وين تروحون.</p></div>`, 'p1');

const p2 = (t, i) => {
  const m = mapFor(i);
  return page(t, head(t, 2, 'الرموز السرية') + `
  <p class="lead">كل رمز وراه حرف. فكّوا الرسالة تطلع لكم <b>فزورة</b>، وجواب الفزورة هو كلمة السر.</p>
  <div class="table">${ABC.map(c => `<div><b>${m[c]}</b><span>${c}</span></div>`).join('')}</div>
  <h2 class="mid">الرسالة</h2>
  <div class="msg">${t.riddle.split(' ').map(w => `<div class="w">${[...w].map(c => `<div><b>${m[c]}</b><i></i></div>`).join('')}</div>`).join('')}</div>
  <div class="pass"><h2>إيش هو؟ جواب الفزورة</h2>${boxes([...t.answer].length)}<p>كل مربع له حرف. اكتبوا الجواب في الشاشة.</p></div>`, 'p2');
};

const p3 = t => {
  const g = grid(t), H = new Set(t.holes.map(String));
  return page(t, head(t, 3, 'البطاقة اللي تلف') + `
  <p class="lead">حطوا البطاقة على مربع الحروف والسهم فوق، واقرأوا الحروف اللي تبان <b>من اليمين لليسار ومن فوق لتحت</b>. بعدها لفّوا البطاقة ربع لفة ↻ واقرأوا مرة ثانية. لفّوها 4 مرات!</p>
  <div class="grid" dir="ltr">${g.flat().map(c => `<div>${c}</div>`).join('')}</div>
  <div class="turns">${[1, 2, 3, 4].map(n => `<div><span>اللفة ${n}</span>${boxes(4)}</div>`).join('')}</div>
  <div class="cutline"><span>✂ نقص من هنا</span></div>
  <div class="cardrow"><div class="side"><b>للأستاذ قبل اللعب</b><p>نقص البطاقة من حدودها، وبعدين نقص المربعات البيضاء المكتوب عليها «قص». كلها توصل للحافة، فيكفي المقص العادي.</p></div>
  <div class="card" dir="ltr">${[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => H.has(r + ',' + c) ? '<div class="hole">✂<small>قص</small></div>' : `<div class="full">${r === 0 && c === t.arrow ? '<svg viewBox="0 0 40 40"><path d="M20 4 36 22H26V36H14V22H4z"/></svg>' : ''}</div>`)).join('')}</div></div>`, 'p3');
};
// السهم في أول خانة غير مقصوصة من الصف العلوي
for (const t of TEAMS) t.arrow = [1, 2, 3, 0].find(c => !t.holes.some(h => h[0] === 0 && h[1] === c));

const HAIR = ['#3a2a1c', '#1d1a1a', '#5b3a1e', '#2b1d14', '#1d1a1a', '#4a2c18', '#2f2118', '#5b3a1e'];
const SHIRT = ['#f0b429', '#e58aa8', '#7cc0e0', '#b9a2dd', '#9ed08a', '#f2a46b', '#d9d9d9', '#8ed1c2'];
const CUT = {
  short: 'M39 54q-4-38 31-38t31 38q-6-14-16-17-12 6-28 2-12 3-18 15z',
  spiky: 'M39 54q-5-16 1-26l-5-8 13 1 2-12 11 8 9-11 9 11 11-8 2 12 13-1-5 8q6 10 1 26-5-13-12-17-10 5-19 1-9 4-19-1-7 4-12 17z',
  curly: 'M39 54q-10-6-5-15-5-11 6-15 1-12 13-10 6-9 17-4 11-5 17 4 12-2 13 10 11 4 6 15 5 9-5 15-3-8-9-12-6 5-11 0-5 5-11 0-6 5-11 0-5 5-11 0-6 4-9 12z',
  side: 'M39 54q-6-40 34-39 30 1 28 39-4-12-9-17-22 2-36-10-3 14-17 27z',
};
function person(s) {
  const k = s.n - 1, h = HAIR[k];
  return `<svg viewBox="0 0 140 150" stroke="#1b1b1b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
  ${s.bag ? '<rect x="17" y="84" width="106" height="62" rx="16" fill="#8a5a33"/><path d="M58 84v-9q12-8 24 0v9" fill="none"/>' : ''}
  <path d="M30 149q0-48 28-52h24q28 4 28 52z" fill="${SHIRT[k]}"/>
  <path d="M61 84h18v14q-9 8-18 0z" fill="#eebc94"/>
  <circle cx="38" cy="59" r="7" fill="#eebc94"/><circle cx="102" cy="59" r="7" fill="#eebc94"/>
  <path d="M40 48q0-24 30-24t30 24v14q0 28-30 28T40 62z" fill="#f4c9a4"/>
  <path d="${CUT[s.hair] || CUT.short}" fill="${h}"/>
  ${s.hat ? '<path d="M37 40q0-32 33-32t33 32z" fill="#d6453a"/><path d="M32 40q38-9 76 0 8 2 8 6-46-9-86 1-4-4 2-7z" fill="#a52b22"/><circle cx="70" cy="8" r="3.4" fill="#a52b22"/>' : ''}
  <circle cx="57" cy="58" r="3" fill="#1b1b1b"/><circle cx="83" cy="58" r="3" fill="#1b1b1b"/>
  ${s.glasses ? '<g fill="#fff" fill-opacity=".45" stroke-width="3.6"><circle cx="57" cy="58" r="11"/><circle cx="83" cy="58" r="11"/><path d="M68 57h4M46 56l-7-2M94 56l7-2" fill="none"/></g>' : ''}
  <path d="M60 76q10 7 20 0" fill="none"/>
  ${s.bag ? '<path d="M44 101q-6 20-4 47M96 101q6 20 4 47" fill="none" stroke="#5c3818" stroke-width="8"/>' : ''}
  <circle cx="70" cy="125" r="16" fill="#fff"/><text x="70" y="133" text-anchor="middle" stroke="none" fill="#111" font-family="Lalezar" font-size="25">${s.n}</text></svg>`;
}
const p4 = t => page(t, head(t, 4, t.case) + `
  <p class="lead">علّقتوا؟ عادي، <b>الشاطر يطلب المساعدة!</b> واحد من أصحابنا عنده الحل. وصفوه لنا بثلاث جمل، بس مكتوبة <b>بالمقلوب</b>. اقرأوها بالمراية، ودوّروا عليه. <b>الرقم اللي على قميصه هو رقمكم السري.</b></p>
  <div class="mirror">${t.clues.map(c => `<p>${c}</p>`).join('')}</div>
  <div class="sus">${FRIENDS.map(s => `<figure>${person(s)}<figcaption>${s.name}</figcaption></figure>`).join('')}</div>
  <div class="pass"><h2>رقم صاحبنا</h2>${boxes(1)}<p>اكتبوه في الشاشة، واحفظوه للنهاية!</p></div>`, 'p4');

// شبكة قص الرسالة: 3 صفوف × 5 قطع، ونفسها تنرسم في دليل الأستاذ
const W = 281, Hh = 194, C = 5, R = 3;
const mesh = (() => {
  const r = rng(4242), j = () => (r() - .5) * 15;
  return Array.from({ length: R + 1 }, (_, y) => Array.from({ length: C + 1 }, (_, x) => [W / C * x + (x % C ? j() : 0), Hh / R * y + (y % R ? j() : 0)]));
})();
const owner = (x, y) => TEAMS[(x + y) % 3];
function torn() {
  const v = mesh;
  let d = '';
  for (let y = 1; y < R; y++) d += 'M' + v[y].map(p => p.join(' ')).join('L');
  for (let x = 1; x < C; x++) d += 'M' + v.map(row => row[x].join(' ')).join('L');
  let marks = '';
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
    const t = owner(x, y);
    const cx = (v[y][x][0] + v[y][x + 1][0] + v[y + 1][x][0] + v[y + 1][x + 1][0]) / 4;
    marks += `<text x="${cx}" y="${[9, 94, 190][y]}" text-anchor="middle" font-size="7" fill="${t.color}" font-family="DejaVu Sans">${t.shape}</text>`;
  }
  return `<section class="page land"><div class="torn">
   <svg class="art" viewBox="0 0 281 194"><g fill="none" stroke="#dcc48c" stroke-width="5" stroke-linecap="round"><path d="M-5 170Q60 120 120 165T290 120"/><path d="M-5 40Q70 80 140 30T290 60"/></g></svg>
   <div class="txt"><h1>يا أبطال، وصلتوا للنهاية!</h1>
   <p>كل فريق طلّع <b>كلمة</b> من البطاقة، و<b>رقم</b> من قميص صاحبنا.</p>
   <p>رتبوا الكلمات الثلاث في جملة، أولها حرف <b>الكاف</b>.</p>
   <div class="slots">${['الأولى', 'الثانية', 'الثالثة'].map(x => `<div><span>الكلمة ${x}</span><i></i><span>ورقمها</span><i class="n"></i></div>`).join('')}</div>
   <p>اكتبوا الأرقام في الشاشة بنفس ترتيب الجملة، وينفتح الكنز!</p></div>
   <svg class="cuts" viewBox="0 0 281 194"><path d="${d}" fill="none" stroke="#333" stroke-width=".5" stroke-dasharray="3 2"/><rect x=".25" y=".25" width="280.5" height="193.5" fill="none" stroke="#333" stroke-width=".5"/>${marks}</svg></div></section>`;
}

const by = id => TEAMS.find(t => t.id === id);
const map = (() => {
  let g = '';
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
    const p = [mesh[y][x], mesh[y][x + 1], mesh[y + 1][x + 1], mesh[y + 1][x]], t = owner(x, y);
    const cx = p.reduce((a, q) => a + q[0], 0) / 4, cy = p.reduce((a, q) => a + q[1], 0) / 4;
    g += `<polygon points="${p.map(q => q.join()).join(' ')}" fill="${t.color}" fill-opacity=".18" stroke="#333" stroke-width=".8"/><text x="${cx}" y="${cy + 6}" font-size="20" fill="${t.color}" font-family="DejaVu Sans" text-anchor="middle">${t.shape}</text>`;
  }
  const rows = [1, 2].map(y => `<path d="M${mesh[y].map(q => q.join(' ')).join('L')}" fill="none" stroke="#111" stroke-width="3"/><circle cx="${W + 9}" cy="${mesh[y][C][1]}" r="7.5" fill="#111"/><text x="${W + 9}" y="${mesh[y][C][1] + 4}" font-size="11" fill="#fff" font-family="Baloo" font-weight="700" text-anchor="middle">${y}</text>`).join('');
  return `<svg class="map" viewBox="-2 -2 302 198">${g}${rows}</svg>`;
})();
const step = FINAL.order.map((id, i) => ({ w: FINAL.sentence[i], t: by(id) }));
const last = `<section class="page g"><h1>الرسالة الممزقة: القص والطريقة</h1><p class="sub">هي آخر صفحة في ملف أوراق الطلاب (صفحة 13). تطبعها مرة وحدة بس، لكل الأفرقة.</p>
<div class="how"><div><h2>كيف تقصها قبل اللعب</h2><ol>
<li>قص الإطار الخارجي.</li>
<li>قص الخطين العريضين في الرسمة (1 و2) من الطرف للطرف. يطلع لك 3 شرايط.</li>
<li>قص كل شريط على خطوطه الواقفة. يطلع من كل شريط 5 قطع، والمجموع <b>15 قطعة</b>.</li>
<li>وزّع القطع حسب الشكل المطبوع عليها، في 3 ظروف: <b>5 قطع لكل فريق</b>.</li>
<li>عط الظروف للأستاذ المسؤول عن «قصاصات الرسالة الممزقة» في الإعدادات.</li></ol></div>
<div>${map}<p class="leg">${TEAMS.map(t => `<b style="color:${t.color}">${t.shape} ${t.name}</b>`).join(' ')}</p></div></div>
<h2>كيف تمشي وقت اللعب</h2><ol>
<li>الفريق اللي يحل لغز «صاحبنا» يستلم ظرفه. كل طالب ياخذ قطعة. فريق الأربعة تبقى لهم قطعة، ياخذها واحد منهم.</li>
<li>قطع الفريق الواحد مو جنب بعض في الرسالة، <b>فما يقدر يقرأها لحاله</b>. اللي يخلص أول ينتظر الباقين أو يشجعهم.</li>
<li>لما تخلص الأفرقة الثلاثة، يجتمعون كلهم على طاولة وحدة، ويركبون القطع مثل البازل، ويثبتونها بشريط لاصق. يبدأون بالزوايا والعنوان الكبير.</li>
<li>الرسالة تطلب منهم يرتبون كلماتهم الثلاث في جملة، ويكتبون رقم كل فريق تحت كلمته:</li></ol>
<table class="ans3"><tr>${step.map((x, i) => `<td>الكلمة ${['الأولى', 'الثانية', 'الثالثة'][i]}<br><b class="d">${x.w}</b><br><span style="color:${x.t.color}">${x.t.shape} ${x.t.name}</span><br>رقمه <b class="d">${x.t.friend}</b></td>`).join('')}</tr></table>
<ol start="5"><li>يضغطون «الصندوق الأخير» في الداشبورد، ويكتبون الأرقام بنفس ترتيب الجملة: <b>${code[0]}</b> ثم <b>${code[1]}</b> ثم <b>${code[2]}</b>.</li>
<li>يقولون كلهم بصوت واحد: <b>«${FINAL.sentence.join(' ')}!»</b>، وتضغط «قلناها!» وينفتح الكنز.</li></ol>
<p><b>إذا علّقوا:</b> اسألهم أي كلمة تبدأ بحرف الكاف، ومين الفريق اللي معه هذي الكلمة.</p></section>`;
const guide = `<section class="page g"><h1>لعبة البحث عن الكنز: دليل الأستاذ</h1><p class="sub">13 طالب تقريبًا، 3 أفرقة (4 و4 و5)، 20 إلى 25 دقيقة. لا توزع هذا الملف على الطلاب.</p>
<h2>قبل اللعب</h2><ol>
<li>اطبع ملف أوراق الطلاب على ورق A4 عادي، <b>على وجه واحد</b> وبالحجم الكامل 100%. الأفضل نسختين من الأوراق 1 و2 و4 لكل فريق، عشان كلهم يشاركون.</li>
<li>من ورقة 3: افصل النصف السفلي، وقص البطاقة، وبعدين قص المربعات المكتوب عليها «قص».</li>
<li>آخر صفحة (الرسالة الممزقة): قصها إلى 15 قطعة ووزعها في 3 ظروف. الشرح بالرسمة في صفحة 2 من هذا الدليل.</li>
<li>جهّز مراية وحدة على الأقل. إذا ما فيه، افتح الكاميرا الأمامية في الجوال وحط الورقة قدامها، أو اقلب الورقة على ظهرها قدام ضوء قوي.</li>
<li>افتح الداشبورد، وادخل الإعدادات (الرمز <b>1234</b>)، واكتب أسماء الأساتذة ووزع عليهم الأوراق.</li>
<li>جهّز أقلام، وشريط لاصق للرسالة الممزقة، والكنز.</li></ol>
<h2>وقت اللعب</h2><table><tr><th>الخطوة</th><th>إيش يسوون</th><th>إيش يكتبون في الشاشة</th><th>إيش يستلمون بعدها</th><th>الوقت</th></tr>
<tr><td>البداية</td><td>وزع ورقة 1 على كل فريق، وشغّل الوقت</td><td>–</td><td>–</td><td>1 د</td></tr>
<tr><td>1. الجوال</td><td>كل رقمين (الزر وكم ضغطة) يعطون حرف</td><td>الكلمة</td><td>${ITEMS[0]}</td><td>3 د</td></tr>
<tr><td>2. الرموز</td><td>يفكون الرموز ويحلون الفزورة</td><td>جواب الفزورة</td><td>${ITEMS[1]}، ومعها البطاقة المقصوصة</td><td>4 د</td></tr>
<tr><td>3. البطاقة</td><td>يلفونها 4 مرات</td><td>الكلمة الأخيرة</td><td>${ITEMS[2]}</td><td>3 د</td></tr>
<tr><td>4. صاحبنا</td><td>يقرأون الوصف بالمراية ويلقون صاحبهم</td><td>رقم قميصه</td><td>${ITEMS[3]}</td><td>4 د</td></tr>
<tr><td>النهاية</td><td>كل الأفرقة تجمع الرسالة الممزقة (صفحة 2)</td><td>3 أرقام</td><td>${ITEMS[4]}</td><td>5 د</td></tr></table>
<p>الأوقات تقديرية. إذا علّق فريق، فيه زر تلميح لكل لغز في الشاشة، وتقدر تقدّم الفريق مرحلة من الإعدادات. بعد المحاولة الغلط في لغز «صاحبنا» ينتظر الفريق 15 ثانية، عشان يفكرون وما يخمنون.</p><h2>المبدأ</h2><p>طلب المساعدة مو عيب، والصديق الحقيقي يساعد غيره. بعد اللعب اسألهم: مين ساعدك اليوم؟ وكيف تقدر تساعد صاحبك؟</p></section>
${last}<section class="page g sol"><h1>الحلول</h1>
<table><tr><th></th>${TEAMS.map(t => `<th style="color:${t.color}">${t.shape} ${t.name}</th>`).join('')}</tr>
<tr><td>1. الجوال</td>${TEAMS.map(t => `<td>${t.questions.map(q => `<nobr>${KEYPAD[q[1]][q[2] - 1]}: الزر ${q[1]}، ${q[2]}</nobr>`).join('<br>')}<br><b>${t.word}</b></td>`).join('')}</tr>
<tr><td>2. الفزورة</td>${TEAMS.map(t => `<td>${t.riddle}<br><b>${t.answer}</b></td>`).join('')}</tr>
<tr><td>3. البطاقة</td>${TEAMS.map(t => `<td>${t.grille.slice(0, 3).join(' ')}<br><b>${t.grille[3]}</b></td>`).join('')}</tr>
<tr><td>4. وصف صاحبنا</td>${TEAMS.map(t => `<td>${t.clues.map(c => '• ' + c).join('<br>')}<br><b>${FRIENDS.find(s => s.n === t.friend).name}، رقم ${t.friend}</b></td>`).join('')}</tr>
<tr><td>التلميحات</td>${TEAMS.map(t => `<td>1: ${t.hints[0].split('والكلمة: ').pop()}<br>2: ${t.hints[1]}</td>`).join('')}</tr></table>
<div class="fin"><h2>الحل النهائي</h2><p class="big">${FINAL.sentence.join(' ')}</p><table><tr>${FINAL.order.map((id, i) => `<td><b>${FINAL.sentence[i]}</b><br>${by(id).name}<br><b class="d">${by(id).friend}</b></td>`).join('')}</tr></table>
<p>الرقم الأول ${code[0]}، والثاني ${code[1]}، والثالث ${code[2]}. بعدها يقولون الجملة كلهم بصوت واحد وينفتح الكنز.</p></div>
<h2>الأصدقاء</h2><table class="s"><tr><th>الرقم</th><th>الاسم</th><th>نظارة</th><th>قبعة</th><th>شنطة</th></tr>${FRIENDS.map(s => `<tr><td>${s.n}</td><td>${s.name}</td>${[s.glasses, s.hat, s.bag].map(x => `<td>${x ? '✓' : '–'}</td>`).join('')}</tr>`).join('')}</table></section>`;

const CSS = `*{box-sizing:border-box;margin:0}body{font:500 13pt/1.45 Baloo,"DejaVu Sans";color:#161616;-webkit-print-color-adjust:exact}
@page{size:A4;margin:0}@page land{size:A4 landscape;margin:0}
.page{width:210mm;height:297mm;padding:11mm 13mm;break-after:page;overflow:hidden;position:relative;display:flex;flex-direction:column;gap:5mm}
.land{page:land;width:297mm;height:210mm;padding:8mm;display:block}
h1,h2{font-family:Lalezar;font-weight:400;line-height:1.1}
header{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:6mm;background:var(--c);color:#fff;margin:-11mm -13mm 0;padding:8mm 13mm 6mm}
header h1{font-size:30pt;text-align:center}.tag{font-weight:700}.tag b{font-family:"DejaVu Sans";margin-inline-end:2mm}.num{border:2px solid #fff;border-radius:99px;padding:0 4mm;font-weight:700}
.lead{font-size:14.5pt}
.boxes{display:flex;gap:2mm;justify-content:center}.boxes i{width:14mm;height:14mm;border:2px solid #161616;border-radius:2.5mm;background:#fff}
.pass{margin-top:auto;border:3px solid var(--c);border-radius:6mm;padding:4mm 6mm;text-align:center;display:grid;gap:2.5mm;justify-items:center}.pass h2{font-size:19pt}
.two{display:grid;grid-template-columns:1fr 80mm;gap:5mm;flex:1;align-items:center}
.p1{gap:4mm;padding-bottom:9mm}.p1 .lead{font-size:13.5pt}.p1 .pass{padding:3mm 6mm;gap:1.5mm}
.qs{display:grid;gap:4.5mm}.qh,.q{display:grid;grid-template-columns:1fr repeat(3,12mm);gap:2mm;align-items:center}.qh em{font-style:normal;text-align:center;font-weight:700;font-size:11pt;line-height:1.15}
.q p{font-size:13pt;line-height:1.35}.q i{height:13mm;border:2px solid #161616;border-radius:2.5mm;font:400 19pt/12mm Lalezar;text-align:center}.q i:nth-of-type(2){background:#e4e4e4}.q i:last-child{border-width:3px;border-color:var(--c)}
.ex{background:#f3f3f3;border-radius:3mm;outline:2mm solid #f3f3f3}.ex p{font-weight:700;font-size:12pt}.ex i{height:10mm;line-height:9mm;font-size:16pt}
.nokia{width:80mm;height:auto;display:block;direction:ltr;text-anchor:middle}.nokia text{text-anchor:middle}.nokia .n{font:700 27px "DejaVu Sans",sans-serif;letter-spacing:3px;fill:#1b2f6b}.nokia .d{font:400 40px Lalezar;fill:#1b2f6b}.nokia .l{font:700 31px Baloo;fill:#111}.nokia .c{font:700 26px Baloo;fill:#222}.nokia .s{font:400 28px Lalezar;fill:#1c2410}.nokia .s2{font:700 19px Baloo;fill:#1c2410}
.table{display:grid;grid-template-columns:repeat(6,1fr);border:2px solid #161616;border-radius:4mm;overflow:hidden}.table div{display:flex;align-items:center;justify-content:space-evenly;height:16mm;border:.6px solid #888}.table b,.msg b{font:22pt/1 "DejaVu Sans"}.table span{font-size:22pt;font-weight:700;color:var(--c)}
.mid{font-size:20pt;text-align:center}.msg{display:flex;flex-wrap:wrap;gap:6mm 9mm;justify-content:center}.w{display:flex;gap:1.6mm}.w div{display:grid;justify-items:center;gap:2mm}.w i{width:13mm;height:13mm;border:2px solid #161616;border-radius:2mm}
.p3{gap:3mm}.p3 .lead{font-size:12.5pt}.grid,.card{display:grid;grid-template-columns:repeat(4,24mm);grid-auto-rows:24mm;width:96mm}
.grid{margin:0 auto;outline:3px solid var(--c)}.grid div{border:.5px solid #999;display:grid;place-items:center;font:700 34pt/1 Baloo}
.turns{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;text-align:center}.turns span{font-weight:700;font-size:12pt}.turns .boxes{gap:1mm}.turns i{width:9.5mm;height:10mm;border-radius:1.5mm}
.cutline{border-top:2px dashed #161616;margin:1mm -13mm 0;text-align:center;height:3mm}.cutline span{position:relative;top:-3.5mm;background:#fff;padding:0 3mm;font-size:11pt}
.cardrow{display:grid;grid-template-columns:1fr auto;gap:8mm;align-items:center}.side{font-size:12pt}.card{outline:2px dashed #161616}
.full{background:repeating-linear-gradient(45deg,var(--c) 0 1.2mm,color-mix(in srgb,var(--c) 55%,#fff) 1.2mm 2.4mm);display:grid;place-items:center}.full svg{width:17mm;fill:#fff;stroke:#161616;stroke-width:2}
.hole{border:2px dashed #161616;display:grid;place-content:center;text-align:center;font:18pt/1 "DejaVu Sans"}.hole small{font:700 12pt Baloo}
.p4{gap:4mm}.mirror{border:3px double #161616;border-radius:4mm;padding:5mm 5mm 3mm;transform:scaleX(-1)}.mirror p{font:700 23pt/1.55 Ruqaa;text-align:center;letter-spacing:0}
.sus{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3mm;flex:1;align-content:center}figure{border:2px solid #161616;border-radius:4mm;text-align:center;padding:1.5mm 1mm 0;background:#fff}figure svg{height:42mm;max-width:100%;display:block;margin:auto}figcaption{border-top:2px solid #161616;margin:0 -1mm;font-weight:700;font-size:14pt;line-height:1.5}
.torn{position:relative;width:281mm;height:194mm;background:#f7ecd0}.torn svg{position:absolute;inset:0;width:100%;height:100%}.txt{position:absolute;inset:0;padding:12mm;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center;font-size:22pt;line-height:1.35;font-weight:700}.txt h1{font-size:42pt}.txt b{font:400 27pt/1 Lalezar;color:#a52b22}
.slots{display:flex;gap:12mm}.slots div{display:grid;justify-items:center;gap:1mm;font-size:15pt}.slots i{width:62mm;height:17mm;background:#fff;border:2.5px solid #161616;border-radius:3mm}.slots .n{width:18mm}
.g{font-size:11.5pt;gap:3.5mm}.g h1{font-size:28pt}.g h2{font-size:17pt;color:#8c241d}.g ol{padding-inline-start:6mm;display:grid;gap:1.5mm}.g table{border-collapse:collapse;width:100%}.g td,.g th{border:1px solid #888;padding:1.3mm 2.5mm;text-align:start;vertical-align:top}.g th{background:#eee}
.sol{font-size:10.5pt;gap:3mm}.sol td{line-height:1.38}.how{display:grid;grid-template-columns:1fr 92mm;gap:6mm;align-items:center}.how>div{display:grid;gap:2.5mm}.map{width:100%;direction:ltr}.leg{display:flex;justify-content:space-between;font-size:10.5pt}.ans3 td{text-align:center!important;background:#f7ecd0}.fin{background:#f7ecd0;padding:4mm 6mm;border-radius:4mm;display:grid;gap:2mm}.big{font:400 25pt/1 Lalezar}.fin td{text-align:center;border-color:#bfa865}.d{font:400 22pt/1 Lalezar}.s td,.s th{padding:.3mm 2.5mm}`;

const doc = b => `<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>/*FONTS*/${CSS}</style><body>${b}</body></html>`;
module.exports = {
  students: doc(TEAMS.map((t, i) => p1(t) + p2(t, i) + p3(t) + p4(t)).join('') + torn()),
  guide: doc(guide), code,
};
