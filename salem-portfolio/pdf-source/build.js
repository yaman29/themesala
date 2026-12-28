const fs=require('fs'),QR=require('qrcode');
const C={t:'#12B0A3',d:'#063A42',y:'#FFC629',o:'#FF8B2B',s:'#7FDCEB',m:'#E6F7F4',w:'#fff',n:'#9BEBD9',p:'#0B5560'};
let ff='';for(const [n,f,ws] of [['Alex','alexandria',[400,500,700,800]],['Plex','ibm-plex-sans-arabic',[400,500,700]]])for(const w of ws)for(const [s,r] of [['arabic','U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF'],['latin','U+0000-00FF,U+2000-206F']])ff+=`@font-face{font-family:${n};font-weight:${w};src:url(fonts/${f}-${s}-${w}-normal.woff2);unicode-range:${r}}`;
// logo: the letter seen, its teeth rising like bars
const logo=(c1,c2,w=92)=>`<svg class="logo" viewBox="0 0 116 96" width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="13"><path d="M108 38V46a12 12 0 0 1-24 0V30V46a12 12 0 0 1-24 0V22V60a25 25 0 0 1-50 0V50" stroke="${c1}"/><path d="M60 22V38" stroke="${c2}"/></svg>`;
const foot=(n,c='')=>`<footer class="${c}"><span>سالم المحزري، محاسب أول</span><span class="tel" dir="ltr">053 317 8399</span><b>${n}</b></footer>`;
const I=(b)=>`<svg viewBox="0 0 120 120" width="118" height="118">${b}</svg>`;
const ic={
 book:I(`<rect x="22" y="14" width="80" height="94" rx="10" fill="${C.d}"/><rect x="30" y="14" width="72" height="84" rx="8" fill="#fff"/><rect x="82" y="14" width="20" height="84" fill="${C.y}"/><path d="M40 36h32M40 52h32M40 68h22" stroke="${C.t}" stroke-width="7" stroke-linecap="round"/><path d="M50 98h18v18l-9-7-9 7z" fill="${C.o}"/>`),
 tax:I(`<path d="M24 10h60l18 18v82H24z" fill="#fff"/><path d="M84 10l18 18H84z" fill="${C.s}"/><circle cx="50" cy="48" r="10" fill="none" stroke="${C.o}" stroke-width="7"/><circle cx="76" cy="76" r="10" fill="none" stroke="${C.o}" stroke-width="7"/><path d="M80 42L46 82" stroke="${C.d}" stroke-width="7" stroke-linecap="round"/><path d="M40 98h46" stroke="${C.t}" stroke-width="6" stroke-linecap="round"/>`),
 match:I(`<rect x="8" y="22" width="62" height="42" rx="9" fill="${C.d}"/><rect x="8" y="33" width="62" height="10" fill="${C.y}"/><rect x="42" y="54" width="70" height="48" rx="9" fill="#fff"/><path d="M58 78l12 12 24-24" fill="none" stroke="${C.t}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`),
 fin:I(`<rect x="12" y="14" width="96" height="76" rx="10" fill="#fff"/><rect x="26" y="56" width="14" height="22" rx="3" fill="${C.s}"/><rect x="48" y="44" width="14" height="34" rx="3" fill="${C.t}"/><rect x="70" y="30" width="14" height="48" rx="3" fill="${C.o}"/><path d="M60 90v16M38 110h44" stroke="${C.d}" stroke-width="8" stroke-linecap="round"/><circle cx="94" cy="28" r="14" fill="${C.y}"/><path d="M88 28l5 5 8-9" fill="none" stroke="${C.d}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),
 pay:I(`<circle cx="44" cy="36" r="18" fill="${C.d}"/><path d="M12 92c0-20 14-32 32-32s32 12 32 32z" fill="${C.d}"/><ellipse cx="86" cy="98" rx="24" ry="10" fill="${C.o}"/><rect x="62" y="84" width="48" height="14" fill="${C.o}"/><ellipse cx="86" cy="84" rx="24" ry="10" fill="${C.y}"/><rect x="62" y="68" width="48" height="15" fill="${C.o}"/><ellipse cx="86" cy="68" rx="24" ry="10" fill="${C.y}"/>`),
 tree:I(`<rect x="38" y="8" width="44" height="28" rx="8" fill="${C.d}"/><path d="M60 36v18M24 74V54h72v20M60 54v20" fill="none" stroke="${C.d}" stroke-width="6"/><rect x="6" y="72" width="34" height="34" rx="8" fill="${C.y}"/><rect x="43" y="72" width="34" height="34" rx="8" fill="#fff"/><rect x="80" y="72" width="34" height="34" rx="8" fill="${C.o}"/>`),
 cap:I(`<path d="M60 18L4 46l56 28 56-28z" fill="${C.d}"/><path d="M28 60v24c0 10 64 10 64 0V60L60 76z" fill="${C.t}"/><path d="M106 50v30" stroke="${C.y}" stroke-width="6" stroke-linecap="round"/><circle cx="106" cy="88" r="9" fill="${C.y}"/>`)
};
// ---- isometric land
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const land=()=>{
 const U=66,ox=660,oy=-250,P=(x,y,z=0)=>[ox+(x-y)*U*.866,oy+(x+y)*U*.5-z];
 const poly=(pts,f,x='')=>`<path d="M${pts.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L')}Z" fill="${f}" ${x}/>`;
 const box=(x,y,w,d,h,a,b,c)=>poly([P(x,y+d,h),P(x+w,y+d,h),P(x+w,y+d),P(x,y+d)],b)+poly([P(x+w,y,h),P(x+w,y+d,h),P(x+w,y+d),P(x+w,y)],c)+poly([P(x,y,h),P(x+w,y,h),P(x+w,y+d,h),P(x,y+d,h)],a);
 const palm=(x,y)=>{const [a,b]=P(x,y);let s=`<ellipse cx="${a+14}" cy="${b+3}" rx="26" ry="9" fill="#063F4522"/><path d="M${a} ${b}q5-26 0-54" stroke="#9A6A3A" stroke-width="7" fill="none" stroke-linecap="round"/>`;for(const [dx,dy] of [[-30,4],[30,4],[-24,-16],[24,-16],[-8,-26],[10,-26]])s+=`<path d="M${a} ${b-54}q${dx*.5} ${dy-14} ${dx} ${dy}" stroke="${dy<0?'#0FB37A':'#0A8F68'}" stroke-width="8" fill="none" stroke-linecap="round"/>`;return s};
 const pin=(x,y)=>{const [a,b]=P(x,y);return `<ellipse cx="${a}" cy="${b}" rx="13" ry="6" fill="#063F4533"/><path d="M${a} ${b}c-9-20-25-29-25-47a25 25 0 0 1 50 0c0 18-16 27-25 47z" fill="${C.o}"/><circle cx="${a}" cy="${b-47}" r="10" fill="#fff"/>`};
 let g=poly([P(-6,-6),P(30,-6),P(30,30),P(-6,30)],'#CFE9E4'),top='';
 const items=[];
 for(let bx=-1;bx<6;bx++)for(let by=-1;by<6;by++){
  const X=bx*4.7,Y=by*3.6;
  g+=poly([P(X-.12,Y-.12),P(X+4.12,Y-.12),P(X+4.12,Y+2.92),P(X-.12,Y+2.92)],'#fff');
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   const x=X+i+.05,y=Y+j*1.4+.05,k=rnd();
   g+=poly([P(x,y),P(x+.9,y),P(x+.9,y+1.3),P(x,y+1.3)],['#FFD98A','#FFE3A6','#FFCF70','#F9D58D'][Math.floor(rnd()*4)]);
   if(k<.13)items.push([x+y,()=>box(x+.15,y+.2,.6,.85,34+rnd()*26,'#fff',C.s,'#4FBFD3')]);
   else if(k<.2)items.push([x+y+.5,()=>pin(x+.45,y+.65)]);
  }
  if((bx+by)%2)items.push([X+Y+5,()=>palm(X+4.35,Y+1.2)]); 
 }
 items.sort((a,b)=>a[0]-b[0]).forEach(i=>top+=i[1]());
 // dashed road centre lines
 for(let b=-1;b<6;b++){const [a,c]=P(b*4.7-.36,-6),[d,e]=P(b*4.7-.36,28);g+=`<path d="M${a} ${c}L${d} ${e}" stroke="#fff" stroke-width="3" stroke-dasharray="14 14"/>`}
 return `<svg class="land" viewBox="0 0 1320 1080" width="1320" height="1080">${g}${top}</svg>`;
};
const dots=(n,cols,f)=>`<div class="dots" style="grid-template-columns:repeat(${cols},1fr)">${f.repeat(n)}</div>`;
const shop=`<svg viewBox="0 0 40 40"><path d="M5 17h30v19H5z" fill="#fff"/><path d="M3 6h34l2 11H1z" fill="${C.o}"/><path d="M16 24h8v12h-8z" fill="${C.d}"/></svg>`;
const man=(c,e)=>`<svg viewBox="0 0 30 40"><circle cx="15" cy="10" r="8" fill="${c}"/><path d="M1 38c0-12 6-17 14-17s14 5 14 17z" fill="${c}"/></svg>`;
const cal=(rows,c)=>`<div class="cal" style="--c:${c}">${rows}</div>`;

const svc=[['book','مسك الدفاتر','القيود اليومية والحسابات الدائنة والمدينة ومتابعة التدفقات النقدية'],['tax','الإقرارات الضريبية','القيمة المضافة والاستقطاع عبر منصة هيئة الزكاة والضريبة والجمارك'],['match','التسويات','البنوك ونقاط البيع والعهد النقدية وفواتير المبيعات وتحصيلات العملاء'],['fin','القوائم المالية','قوائم شهرية وسنوية، وتجهيز متطلبات المراجعة والتنسيق مع المراجع'],['pay','الرواتب والتأمينات','مسيرات الرواتب والتأمينات الاجتماعية وتسوياتها الشهرية على نظام جسر'],['tree','تأسيس الحسابات','دليل الحسابات ومراكز التكلفة ومراجعة تسعير المخزون'],['cap','تدريب الفريق','تدريب المحاسبين على الأنظمة والإجراءات المحاسبية']];
// ascending bars, taken from the logo; used as the photo window
const bars=(id,list,img,ix,iy,iw,ih)=>`<svg class="bars" viewBox="0 0 1920 1080"><clipPath id="${id}">${list.map(([x,y,w])=>`<rect x="${x}" y="${y}" width="${w}" height="1400" rx="${w/2}"/>`).join('')}</clipPath><image href="img/${img}" x="${ix}" y="${iy}" width="${iw}" height="${ih}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/></svg>`;
const solid=(list)=>`<svg class="bars" viewBox="0 0 1920 1080">${list.map(([x,y,w,c])=>`<rect x="${x}" y="${y}" width="${w}" height="1400" rx="${w/2}" fill="${c}"/>`).join('')}</svg>`;
const ask=[['سنوات مالية متراكمة؟','أسجّل القيود وأعدّ التقارير حتى تكتمل كل سنة.','ثلاث سنوات<br>خلال شهر واحد'],['موعد الإقرار الضريبي قريب؟','أجهّز إقرارات القيمة المضافة والاستقطاع وأرفعها على المنصة.','امتثال<br>بنسبة 100%'],['البنك لا يطابق الدفاتر؟','أسوّي حسابات البنوك ونقاط البيع والعهد حتى يظهر سبب كل فرق.','دقة تتجاوز<br>95%'],['المراجع ينتظر القوائم؟','أعدّ القوائم المالية، وأجهّز المستندات، وأنسّق معه مباشرة.','قوائم شهرية<br>وسنوية']];
(async()=>{
const wa='https://wa.me/966533178399?text='+encodeURIComponent('السلام عليكم سالم، اطّلعت على ملف أعمالك وعندي عمل محاسبي.');
const qr=await QR.toString('https://wa.me/966533178399',{type:'svg',margin:0,color:{dark:C.d,light:'#0000'}});
const pages=[
`<section class="p1">${bars('c1',[[60,70,196],[284,250,196],[508,470,196],[732,700,196]],'tower.jpg',-390,-560,1340,2383)}${solid([[956,900,110,C.y]])}
 <div class="tx">${logo('#fff',C.y,116)}<h1>سالـم<br>المحزري</h1><h2>محاسب أول</h2><p>حساباتك مرتّبة، وإقراراتك في وقتها.<br>خبرة مع <span dir="ltr">+30</span> شركة.</p></div></section>`,

`<section class="pa"><div class="ph" style="background-image:url(img/night.jpg)"></div><i class="ov"></i><h2>متى تحتـاجني؟</h2><div class="ask">${ask.map(([q,a,p])=>`<div><h3>${q}</h3><p>${a}</p><b>${p}</b></div>`).join('')}</div>${foot(2,'lt')}</section>`,

`<section class="p2"><div class="ph" style="background-image:url(img/suit.jpg)"></div><div class="yr"><b>+4</b><span>سنوات خبرة</span></div>
 <div class="tx"><h2>نبــذة عنّي</h2><p class="lead">محاسب أول من الرياض، قدّمت خدمات محاسبية واستشارية لأكثر من 30 شركة في السعودية.</p><p>أدير العمليات المحاسبية من القيد اليومي إلى القوائم المالية، وأتابع الإقرارات الضريبية والتسويات البنكية، وأنسّق مع المراجع الخارجي. قدت فرق عمل محاسبية، ودرّبت محاسبين ومتدربين على الأنظمة والإجراءات.</p>
 <ul><li><b>عضو منتسب</b>الهيئة السعودية للمراجعين والمحاسبين</li><li><b>بكالوريوس المحاسبة</b>جامعة الأمير سطام بن عبدالعزيز</li></ul></div>${foot(3)}</section>`,

`<section class="p3"><h2>أرقـام أعتزّ بها</h2><div class="bento">
 <div class="a"><p><b>+30</b>شركة خدمتها في المملكة</p>${dots(30,10,shop)}</div>
 <div class="b"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="88" fill="none" stroke="#fff" stroke-width="30"/><path d="M72 112l27 27 50-54" fill="none" stroke="${C.y}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></svg><p><b>100%</b>امتثال في الإقرارات الضريبية</p></div>
 <div class="c"><p><b>+95%</b>دقة تسويات البنوك ونقاط البيع والعهد</p><div class="gauge"><i></i></div></div>
 <div class="d"><p><b>75%</b>انخفاض في أخطاء القيود بالتدريب</p><div class="drop"><i style="height:100%"></i><svg viewBox="0 0 100 60"><path d="M6 8c30 0 40 40 82 42M74 34l16 16-18 8" fill="none" stroke="${C.d}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg><i style="height:25%;background:${C.t}"></i></div></div>
 <div class="e"><p><b>+50</b>موظفًا عالجت رواتبهم وتأميناتهم</p>${dots(50,17,man(C.n))}</div>
 <div class="f"><p><b>+20</b>متدربًا أشرفت على تدريبهم</p>${dots(20,10,man(C.d))}</div></div>${foot(4)}</section>`,

`<section class="p4"><header><h2>خـدماتي</h2><p>أستلم الدورة المحاسبية كاملة، أو الجزء الذي تحتاجه منها.</p></header><div class="svc">${svc.map(([i,t,d],k)=>`<div class="s${k}">${ic[i]}<h3>${t}</h3><p>${d}</p></div>`).join('')}<div class="pic" style="background-image:url(img/charts.jpg)"></div></div>${foot(5)}</section>`,

`<section class="p5">${land()}<div class="tx"><b class="big">2,770</b><h2>قطعة أرض في مشروع ليوان العقاري</h2><p>شاركت في تنفيذ العمليات المحاسبية للمشروع، وتابعت العمليات المالية المرتبطة ببيع القطع، من التسجيل والمتابعة إلى التقارير المالية.</p><dl><div><dt>الموقع</dt><dd>منطقة القصيم</dd></div><div><dt>المدة</dt><dd>ديسمبر 2021<br>إلى يونيو 2022</dd></div></dl></div>${foot(6,'lt half')}</section>`,

`<section class="p6"><h2>سنوات مالية كاملة، في أسابيـع</h2><div class="fast">
 <article class="f1"><div class="yrs"><i>سنة</i><i>سنة</i><i>سنة</i></div><b>شهر واحد</b><h3>لثلاث سنوات مالية</h3><p>قدت فريقًا من 3 محاسبين لتسجيل الحسابات وإعداد تقاريرها.</p><span>مبادرة التقنية المالية السعودية<br>البنك المركزي السعودي</span></article>
 <article class="f2"><div class="yrs"><i>سنة</i></div><b>أسبوعان</b><h3>لسنة مالية كاملة</h3><p>العمل نفسه يستغرق شهرين في المعتاد.</p><div class="cmp"><i></i><i></i></div><span>شركة أودل للاستشارات<br>وخدمات الأعمال</span></article>
 <article class="f3"><div class="yrs"><i>سنة</i></div><b>5 أسابيع</b><h3>لسنة مالية كاملة</h3><p>أشرفت على الفريق الذي نفّذ الحسابات وسجّلها.</p><span>شركة حلول القادة<br>لتقنية المعلومات</span></article></div>${foot(7)}</section>`,

`<section class="p7"><div class="ph" style="background-image:url(img/riyadh.jpg)"></div><i class="ov"></i><div class="tx"><h2>خبـرة مع القطاعين<br>الحكومي والخاص</h2><div class="two"><div><h3>مشاريع حكومية</h3><ul><li>مشاريع البنية التحتية بالرياض</li><li>هيئة الأوقاف</li><li>وزارة الموارد البشرية والتنمية الاجتماعية</li></ul></div><div><h3>عقار ومراجعة</h3><ul><li>تقارير المبيعات العقارية اليومية وتنظيم العقود والصكوك</li><li>دعم مراجعة منشأة تجارية انتقل فيها رأي المراجع من عدم إبداء الرأي إلى رأي متحفظ</li></ul></div></div></div>
 <div class="sec">${['التجزئة','المقاهي','التصميم الداخلي','العقار','التقنية المالية','تقنية المعلومات','الاستشارات'].map(x=>`<b>${x}</b>`).join('')}</div></section>`,

`<section class="p8"><h2>مسيـرتي المهنية</h2><svg class="road" viewBox="0 0 1920 1080"><path d="M2000 400C1700 300 1620 640 1290 610S900 330 610 400 330 760-80 700" fill="none" stroke="${C.d}" stroke-width="104"/><path d="M2000 400C1700 300 1620 640 1290 610S900 330 610 400 330 760-80 700" fill="none" stroke="${C.n}" stroke-width="7" stroke-dasharray="38 30"/>
 ${[[1690,440,C.t],[1230,602,C.y],[640,393,C.t],[300,560,C.y]].map(([x,y,c])=>`<ellipse cx="${x}" cy="${y}" rx="26" ry="11" fill="#0008"/><path d="M${x} ${y}c-16-36-46-52-46-86a46 46 0 0 1 92 0c0 34-30 50-46 86z" fill="${c}" stroke="#fff" stroke-width="7"/><circle cx="${x}" cy="${y-86}" r="17" fill="#fff"/>`).join('')}</svg>
 <div class="st" style="right:96px;top:550px;width:300px"><b>2021</b><h3>بكالوريوس المحاسبة</h3><p>جامعة الأمير سطام بن عبدالعزيز</p></div>
 <div class="st" style="right:470px;top:712px;width:620px"><b>أكتوبر 2021 إلى يونيو 2025</b><h3>محاسب أول، شركة مدين للاستشارات المحاسبية</h3><p>أشرفت على العمليات المحاسبية لعملاء الشركة، من أدلة الحسابات والقيود إلى الإقرارات والقوائم المالية، وعلى فرق العمل وتدريبها.</p></div>
 <div class="st" style="right:1130px;top:480px;width:330px"><b>2025</b><h3>دورة إنجليزية مكثفة</h3><p>معهد CIA، الفلبين</p></div>
 <div class="st" style="right:1180px;top:752px;width:644px"><b>مارس 2026 إلى يونيو 2026</b><h3>محاسب أول، <span dir="ltr">D.Galleria</span></h3><p>أدرت المحاسبة والتدفقات النقدية لأنشطة التجزئة والمقاهي والتصميم الداخلي، وأعددت قوائم عامي 2024 و2025.</p></div>${foot(9)}</section>`,

`<section class="p9"><div class="l"><h2>أعمل على نظـامك</h2><h4>المحاسبة</h4><div class="sys">${['قيود','دفترة','دفاتر','مفتاح الأعمال','Odoo','Zoho Books','QuickBooks'].map(x=>`<b>${x}</b>`).join('')}</div><h4>المتاجر والرواتب والضريبة</h4><div class="sys y">${['سلة','زد','جسر','منصة الزكاة والضريبة والجمارك'].map(x=>`<b>${x}</b>`).join('')}</div><h4>التقارير والتحليل</h4><div class="sys s"><b dir="ltr">Excel</b><b><span dir="ltr">Power BI</span> أساسي</b></div></div>
 <div class="r"><h2>عضويات ودورات</h2><ul><li><b>عضوية منتسب</b>الهيئة السعودية للمراجعين والمحاسبين SOCPA</li><li><b>دورة اختبار فني المحاسبة</b>الهيئة السعودية للمراجعين والمحاسبين</li><li><b>تحليل البيانات والتقارير التفاعلية</b>باستخدام Power BI</li><li><b>اللغات</b>العربية لغة أم، والإنجليزية بمستوى متوسط</li></ul></div>${foot(10)}</section>`,

`<section class="p10"><div class="ph" style="background-image:url(img/kafd.jpg)"></div><i class="ov"></i><div class="tx">${logo('#fff',C.y,110)}<h2>سلّمني حساباتك،<br>وتفـرّغ لعملك</h2><p>أرسل لي نشاطك، والنظام الذي تستخدمه، والفترة المطلوبة، ونبدأ.</p><div class="go"><a class="qr" href="${wa}">${qr}</a><div><a class="btn" href="${wa}">راسلني على واتساب</a><a class="num" href="tel:+966533178399" dir="ltr">053 317 8399</a><a class="sm" href="mailto:s.almahzari@gmail.com" dir="ltr">s.almahzari@gmail.com</a><a class="sm" href="https://www.linkedin.com/in/salem-mahzari-a78702207" dir="ltr">linkedin.com/in/salem-mahzari-a78702207</a></div></div></div></section>`];
const css=`${ff}
@page{size:1920px 1080px;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:400 30px/1.7 Plex,sans-serif;color:${C.d};-webkit-print-color-adjust:exact}
section{position:relative;width:1920px;height:1080px;overflow:hidden;break-after:page;background:#fff}section:last-child{break-after:auto}
h1,h2,h3,.big,b{font-family:Alex;font-weight:800}h2{font-size:84px;line-height:1.3}h3{font-size:36px;line-height:1.4;font-weight:700}
ul{list-style:none}a{color:inherit;text-decoration:none}.ph{position:absolute;background-size:cover;background-position:center}.ov,.bars{position:absolute;inset:0}
section>h2{position:absolute;right:96px;top:50px}
footer{position:absolute;bottom:36px;right:96px;left:96px;display:flex;align-items:center;gap:36px;font-size:21px;font-weight:500}footer .tel{font:700 21px/1 Alex;color:${C.t}}footer b{font-size:24px;margin-right:auto}footer.lt{color:#fff}footer.lt .tel{color:${C.n}}footer.half{left:1330px}
.p1{background:${C.t};color:#fff}.p1 .tx{position:absolute;right:110px;top:92px}.p1 h1{font-size:176px;line-height:1.3;margin-top:14px}.p1 h2{font-size:62px;font-weight:700;color:${C.d};margin-top:22px}.p1 p{font-size:37px;font-weight:500;margin-top:14px;line-height:1.65}
.pa{background:${C.d};color:#fff}.pa .ph{left:0;top:0;width:1260px;height:1080px;background-position:60% 50%}.pa h2{color:${C.n}}.pa .ov{background:linear-gradient(270deg,#063A42 50%,#063A42b3 66%,#063A4214 92%)}
.ask{position:absolute;right:96px;top:196px;width:1240px;height:780px;display:grid;grid-template-rows:repeat(4,1fr);gap:18px}.ask>div{border-radius:44px;padding:22px 48px 26px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 40px;align-content:center;align-items:center;background:${C.p}}.ask>div:nth-child(1){background:${C.t}}
.ask h3{font-size:46px;font-weight:800;line-height:1.35}.ask p{grid-column:1;font-size:29px;font-weight:500;line-height:1.55;margin-top:4px}.ask b{grid-column:2;grid-row:1/3;font-size:31px;line-height:1.45;font-weight:800;color:${C.d};background:${C.y};border-radius:34px;padding:16px 26px 22px;width:290px;text-align:center}
.p2 .ph{left:0;top:0;width:900px;height:1080px;border-radius:0 0 260px 0;background-position:62% 50%}
.p2 .yr{position:absolute;left:640px;top:96px;width:330px;height:330px;border-radius:50%;background:${C.t};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 36px/1.4 Alex}.yr b{font-size:140px;line-height:1.05;direction:ltr}
.p2 .tx{position:absolute;right:96px;top:84px;width:740px}.p2 h2{font-size:92px;color:${C.t}}.p2 .lead{font:700 37px/1.6 Alex;margin:40px 0 18px}.p2 .tx>p{font-size:31px;line-height:1.75}
.p2 li{padding:18px 36px 20px;border-radius:32px;background:${C.m};font-size:27px;margin-top:18px}.p2 ul{margin-top:44px}.p2 li b{display:block;font-size:32px;font-weight:700}
.bento{position:absolute;inset:196px 96px 104px;display:grid;gap:22px;grid-template-columns:1.25fr 1fr 1fr 1fr;grid-template-rows:minmax(0,1.08fr) minmax(0,1fr)}
.bento>div{border-radius:44px;padding:22px 40px 30px;display:flex;flex-direction:column;justify-content:space-between;font-size:30px;font-weight:500;line-height:1.45}
.bento p b{display:block;font-size:98px;line-height:1.15;direction:ltr;text-align:right}
.bento .a{background:${C.d};color:#fff;grid-column:span 2}.bento .a b,.bento .e b{color:${C.n}}.bento .b{background:${C.t};color:#fff;align-items:center;text-align:center;padding:30px 20px}.bento .b p b{text-align:center;font-size:96px}.bento .b svg{width:138px}
.bento .c{background:${C.n}}.bento .d{background:${C.m};order:3}.bento .e{background:${C.p};color:#fff;grid-column:span 2;order:4}.bento .f{background:${C.y};order:5}
.dots{display:grid;gap:10px 12px}.dots svg{width:100%;display:block}.a .dots svg{height:46px}.e .dots{gap:8px 14px}.e .dots svg{height:38px}.f .dots svg{height:46px}
.gauge{height:44px;border-radius:22px;background:#fff;overflow:hidden}.gauge i{display:block;height:100%;width:95%;background:${C.d};border-radius:22px}
.drop{height:96px;display:flex;align-items:flex-end;gap:18px}.drop i{flex:1;background:${C.d};border-radius:12px 12px 0 0}.drop svg{width:90px;align-self:center;transform:scaleX(-1)}
.p4 header{position:absolute;right:96px;left:96px;top:50px;display:flex;justify-content:space-between;align-items:center}.p4 header p{font-size:32px;font-weight:500}
.svc{position:absolute;inset:196px 96px 104px;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:1fr 1fr;gap:22px}
.svc>div{border-radius:44px;padding:30px 36px 16px;background:#D9F4EE}.svc h3{font-weight:800;font-size:38px;margin:12px 0 4px}.svc p{font-size:26px;line-height:1.55;font-weight:500}.svc .pic{background-size:cover;background-position:20% 60%}
.svc .s0,.svc .s6{background:${C.t};color:#fff}.svc .s2{background:${C.p};color:#fff}.svc .s5{background:${C.y}}.svc .s2 rect[fill="${C.d}"]{fill:${C.t}}
.p5{background:${C.d}}.p5 .land{position:absolute;left:0;top:0}.p5:after{content:"";position:absolute;right:0;top:0;width:760px;height:1080px;background:${C.d};border-radius:0 0 0 260px}
.p5 .tx{position:absolute;z-index:2;right:96px;top:110px;width:590px;color:#fff}.p5 footer{z-index:2}
.p5 .big{display:block;font-size:210px;line-height:1.12;color:${C.n};letter-spacing:-4px}.p5 h2{font-size:54px;line-height:1.4;margin-top:10px}.p5 p{margin-top:20px;font-size:30px}
.p5 dl{display:flex;gap:56px;margin-top:34px}.p5 dt{color:${C.n};font-size:26px}.p5 dd{font:700 31px/1.5 Alex}
.fast{position:absolute;inset:206px 96px 104px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px}
.fast article{border-radius:56px;padding:46px 50px 40px;display:flex;flex-direction:column}.f1{background:${C.d};color:#fff}.f1>b{color:${C.n}}.f2{background:${C.t};color:#fff}.f3{background:${C.n}}
.fast article>b{font-size:92px;line-height:1.3;margin-top:24px}.fast h3{font-size:40px}.fast p{font-size:29px;font-weight:500;margin-top:12px;line-height:1.6}.fast span{margin-top:auto;font:700 28px/1.55 Alex;padding-top:18px;border-top:3px solid currentColor}
.yrs{display:flex;gap:14px}.yrs i{font:800 32px/1 Alex;font-style:normal;width:124px;height:128px;color:${C.d};border-radius:20px;display:grid;place-items:center;padding-top:30px;position:relative;background:linear-gradient(${C.y} 34px,#fff 34px)}.yrs i:before{content:"";position:absolute;top:-10px;left:28px;right:28px;height:24px;border:solid ${C.p};border-width:0 10px}.f1 .yrs i:before{border-color:${C.t}}
.cmp{margin-top:22px}.cmp i{display:block;height:24px;border-radius:12px;background:#fff6;margin-bottom:12px}.cmp i+i{width:24%;background:${C.y}}
.p7{color:#fff}.p7 .ph{inset:0;background-position:50% 100%}.p7 .ov{background:linear-gradient(270deg,#063A42f7 38%,#063A4299 68%,#063A421a)}
.p7 .tx{position:absolute;right:96px;top:70px;width:1130px}.p7 h2{font-size:80px;color:${C.n}}.two{display:grid;grid-template-columns:1fr 1.15fr;gap:60px;margin-top:34px}.p7 h3{font-size:42px;font-weight:800}.p7 li{font-size:30px;line-height:1.6;padding:12px 40px 12px 0;position:relative;font-weight:500}.p7 li:before{content:"";position:absolute;right:0;top:20px;width:12px;height:34px;background:${C.y};border-radius:6px}
.sec{position:absolute;bottom:64px;right:96px;left:96px;display:flex;justify-content:space-between}.sec b{font-size:30px;font-weight:700;padding:16px 32px 23px;border-radius:44px;background:${C.t}}.sec b:nth-child(even){background:#fff;color:${C.d}}
.p8{background:${C.m}}.road{position:absolute;inset:0}.st{position:absolute}.st b{color:#07877B;font-size:31px;font-weight:700}.st h3{font-weight:800;font-size:35px}.st p{font-size:27px;line-height:1.6}
.p9 .l{position:absolute;right:0;top:0;width:1060px;height:1080px;background:${C.t};color:#fff;padding:50px 96px;border-radius:0 0 0 260px}.p9 h2{font-size:76px}.p9 h4{font:700 30px/1.4 Alex;margin:26px 0 14px}
.sys{display:flex;flex-wrap:wrap;gap:14px}.sys b{background:#fff;color:${C.d};font-size:33px;font-weight:700;padding:14px 32px 21px;border-radius:48px}.sys.y b{background:${C.d};color:#fff}.sys.s b{background:${C.y}}
.p9 .r{position:absolute;left:96px;top:50px;width:700px}.p9 .r h2{font-size:64px;line-height:1.54}.p9 li{font-size:29px;line-height:1.55;padding:34px 0 32px;border-bottom:3px solid #CDEFE8}.p9 li:last-child{border:0}.p9 li b{display:block;font-size:37px;font-weight:700}.p9 .r ul{margin-top:8px}.p9 footer span:first-child{color:#fff}.p9 footer .tel{color:${C.d}}
.p10{background:${C.d};color:#fff}.p10 .ph{left:0;top:0;width:1200px;height:1080px;background-position:50% 60%}.p10 .ov{background:linear-gradient(270deg,${C.d} 42%,#063A42d0 58%,#063A4200 88%)}
.p10 .tx{position:absolute;right:110px;top:92px;width:1040px}.p10 h2{font-size:108px;line-height:1.42;margin-top:30px}.p10 .tx>p{font-size:36px;font-weight:500;margin-top:18px;line-height:1.6}
.go{display:flex;gap:50px;align-items:center;margin-top:46px}.qr{background:#fff;padding:28px;border-radius:40px;width:310px;height:310px;flex:none}.qr svg{width:100%;height:100%;display:block}.go>div{display:flex;flex-direction:column;align-items:flex-start}
.btn{background:${C.t};color:#fff;font:700 37px/1 Alex;padding:24px 48px 32px;border-radius:50px}.num{font:800 68px/1.5 Alex;margin-top:8px;color:${C.n}}.sm{font:500 27px/1.65 Alex}
`;
fs.writeFileSync('index.html',`<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>سالم المحزري، محاسب أول</title><style>${css}</style>${pages.join('\n')}</html>`);
const {chromium}=require('playwright');const b=await chromium.launch(),p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>document.fonts.ready);
// overlap/overflow check
console.log(await p.evaluate(()=>[...document.querySelectorAll('.bento>div,.svc>div,.fast article,.ask>div,.l,.r,section')].filter(e=>e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2).map(e=>e.className+' '+e.textContent.slice(0,20)+' '+e.scrollHeight+'/'+e.clientHeight)));
console.log(await p.evaluate(()=>[...document.querySelectorAll('section')].map((s,i)=>{const f=s.querySelector('footer');if(!f)return'';const y=f.getBoundingClientRect().top;return [...s.querySelectorAll('.bento>div,.svc>div,.fast article,.ask>div,.st,.sys b,li,p,dd')].filter(e=>e.getBoundingClientRect().bottom>y).map(e=>i+1+':'+e.textContent.slice(0,15)).join()}).filter(Boolean)));
await p.pdf({path:'salem.pdf',width:'1920px',height:'1080px',printBackground:true});await b.close()})();
