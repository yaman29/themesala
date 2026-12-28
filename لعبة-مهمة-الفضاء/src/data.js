// كل محتوى «مهمة الفضاء» هنا
const STARS = [ // نجوم الجدران: الاسم، الصورة، الوصف اللي في ورقة الفريق
  ['الأسد', '🦁', 'ملك الغابة'], ['الجمل', '🐪', 'سفينة الصحراء'], ['السلحفاة', '🐢', 'بيتها على ظهرها'], ['النحلة', '🐝', 'صغيرة، وتعطينا العسل'], ['الفيل', '🐘', 'يشيل الأشياء بأنفه'],
  ['البطريق', '🐧', 'طير ما يطير، ويحب البرد'], ['البومة', '🦉', 'تسهر الليل وتنام النهار'], ['الكنغر', '🦘', 'الأم تشيل ولدها في جيبها'], ['الأخطبوط', '🐙', 'عنده ثلاثة قلوب'], ['العنكبوت', '🕷️', 'بيته من خيوط'],
];
const TEAMS = [
  {
    id: 'red', name: 'الفريق الأحمر', tint: 'الأحمر', color: '#c92f27', shape: '●', word: 'صاروخ',
    acts: [ // اللي يمثلونه، صورته، نوعه. أول حرف من كل وحدة يكوّن كلمة السر
      ['صقر', '🦅', 'حيوان'], ['أفعى', '🐍', 'حيوان'], ['رسام', '🎨', 'مهنة'], ['وردة', '🌹', 'شي'], ['خباز', '🥖', 'مهنة'],
    ],
    planet: 'عطارد', route: [0, 5, 8, 2, 7], secret: 'قمر', friend: 52,
    hints: ['خذوا أول حرف بس من كل كلمة، بالترتيب. الكلمة: شي يطير للفضاء.', 'شوفوا الجدران! كل حيوان له نجمة، وخذوا الحرف اللي بلونكم بس.', 'حطوا 3أ فوق 3ب، الإطار على الإطار بالضبط، وارفعوهم قدام ضوء قوي.', 'الكابتن يقرأ أمر واحد، وينتظر لين يخلص الرسام. تقدرون تعيدون من الأول.'],
  },
  {
    id: 'blue', name: 'الفريق الأزرق', tint: 'الأزرق', color: '#1c58b8', shape: '▲', word: 'كواكب',
    acts: [ // اللي يمثلونه، صورته، نوعه. أول حرف من كل وحدة يكوّن كلمة السر
      ['كلب', '🐕', 'حيوان'], ['وطواط', '🦇', 'حيوان'], ['أرنب', '🐇', 'حيوان'], ['كاميرا', '📷', 'شي'], ['بطة', '🦆', 'حيوان'],
    ],
    planet: 'مشتري', route: [6, 1, 9, 4, 3], secret: 'شمس', friend: 64,
    hints: ['خذوا أول حرف بس من كل كلمة، بالترتيب. الكلمة: الأرض وحدة منها.', 'شوفوا الجدران! كل حيوان له نجمة، وخذوا الحرف اللي بلونكم بس.', 'حطوا 3أ فوق 3ب، الإطار على الإطار بالضبط، وارفعوهم قدام ضوء قوي.', 'الكابتن يقرأ أمر واحد، وينتظر لين يخلص الرسام. تقدرون تعيدون من الأول.'],
  },
  {
    id: 'green', name: 'الفريق الأخضر', tint: 'الأخضر', color: '#11713f', shape: '■', word: 'مجرات',
    acts: [ // اللي يمثلونه، صورته، نوعه. أول حرف من كل وحدة يكوّن كلمة السر
      ['ملاكم', '🥊', 'رياضي'], ['جوال', '📱', 'شي'], ['روبوت', '🤖', 'شي'], ['إطفائي', '🚒', 'مهنة'], ['تمساح', '🐊', 'حيوان'],
    ],
    planet: 'نبتون', route: [8, 2, 1, 6, 0], secret: 'نجم', friend: 93,
    hints: ['خذوا أول حرف بس من كل كلمة، بالترتيب. الكلمة: فيها ملايين النجوم، ودرب التبانة وحدة منها.', 'شوفوا الجدران! كل حيوان له نجمة، وخذوا الحرف اللي بلونكم بس.', 'حطوا 3أ فوق 3ب، الإطار على الإطار بالضبط، وارفعوهم قدام ضوء قوي.', 'الكابتن يقرأ أمر واحد، وينتظر لين يخلص الرسام. تقدرون تعيدون من الأول.'],
  },
];
const FUN = ['صفقوا مرتين', 'قولوا كلكم: حوّل!', 'قوموا ودوروا لفة واجلسوا', 'سوّوا صوت صاروخ'];
// نصوص وشكل الموقع. القالب في لعبة البحث عن الكنز: src/dashboard.html
const ITEMS = ['ورقة 2: صيد النجوم', 'ورقة 3: رسالة الضوء', 'ورقة 4: برج المراقبة'];
const GAME = {
  title: 'مهمة الفضاء', key: 'space-mission-v1', docs: 'space-docs', mins: 25,
  search: 'شاشة لعبة مهمة الفضاء بالعربي لثلاثة أفرقة. يحل كل فريق أربع مراحل ويكتب أجوبته، وفي النهاية يكتب رقمه في غرفة التحكم فينطلق الصاروخ. فيها مؤقت وتلميحات ومزامنة بين الأجهزة. Space escape room classroom game dashboard with timer.',
  titles: ['التمثيل الصامت', 'صيد النجوم', 'رسالة الضوء', 'برج المراقبة'],
  ask: ['خمنوا اللي يمثلونه، وخذوا أول حرف من كل وحدة، واكتبوا الكلمة', 'اجمعوا الحروف من نجوم الجدران، واكتبوا اسم الكوكب', 'حطوا 3أ و3ب فوق بعض قدام الضوء، واكتبوا الكلمة اللي اكتملت', 'هذي آخر خطوة! اسمعوا أوامر الكابتن وارسموا الرقم، واكتبوه في غرفة التحكم'],
  box: 'غرفة التحكم', boxWon: 'انطلق! كفو عليكم', boxOpen: 'كل فريق يكتب رقمه السري هنا.', boxShut: 'مقفلة، تنفتح لما توصلون للمرحلة الرابعة',
  boxLead: 'كل فريق يكتب رقمه السري. لما تصح الأرقام الثلاثة ينطلق الصاروخ!', last: 'غرفة التحكم', win: 'كفو! انطلق الصاروخ',
  boxOk: () => 'صح! المحرك جاهز', allDone: () => 'محرككم جاهز. شجعوا باقي الأفرقة لين ينطلق الصاروخ!',
  second: t => [t.planet], third: t => [t.secret], numWords: () => [], answers: t => [t.word, t.planet, t.secret, t.friend], light: 2,
  deco: '<svg class="fire" viewBox="0 0 120 60" aria-hidden="true"><path d="M20 0h80q6 26-14 34-4-8-10-8 2 18-16 32-18-14-16-32-6 0-10 8Q14 26 20 0z" fill="#ffb81c"/><path d="M42 0h36q4 20-18 36Q38 20 42 0z" fill="#fff3b0"/></svg>',
  hero: `<svg viewBox="0 0 200 210" stroke="#2b1238" stroke-width="6" stroke-linejoin="round"><g class="lid"><path d="M76 150q-4 34 24 52 28-18 24-52z" fill="#ffb81c"/><path d="M70 104 40 136v28l34-16zM130 104l30 32v28l-34-16z" fill="#c92f27"/><path d="M100 10q38 36 38 88 0 32-12 54H74q-12-22-12-54 0-52 38-88z" fill="#fff"/><path d="M100 10q22 21 32 48H68q10-27 32-48z" fill="#c92f27"/><circle cx="100" cy="92" r="17" fill="#7cc0e0"/><path d="M80 130h40"/></g></svg>`,
};
const THEME = `
:root{--bg:#ff9f6b;--ink:#2b1238;--lcd:#fff0d0;--gold:#ffc83d}
body{background:radial-gradient(circle,#ffe0b8 2px,transparent 2.4px) 0 0/74px 62px,radial-gradient(circle,#ffcf9c 3px,transparent 3.4px) 30px 24px/132px 118px,var(--bg)}
.phone{box-shadow:0 14px 0 #c9693c}.lcd{box-shadow:inset 0 5px 0 #ecd3a4}
.phones .phone{border-radius:50% 50% 34px 34px/36% 36% 34px 34px;padding:26px 20px 0;overflow:visible}.phones .ear{width:46px;height:46px;border-radius:50%;background:#7cc0e0;border:5px solid var(--ink)}
.fire{width:62%;margin:0 auto -46px;display:block;stroke:var(--ink);stroke-width:4;stroke-linejoin:round}.phones{padding-bottom:46px}
.big .ear{width:34px;height:34px;border-radius:50%;background:#7cc0e0;border:4px solid var(--ink)}
.last svg{width:44px}.sync::before{background:#a8643c}.win svg{width:min(230px,44vw)}
.opened .lid{transform:translateY(-34px);animation:hover 1.6s ease-in-out infinite}@keyframes hover{50%{transform:translateY(-52px)}}
@media(max-width:640px){.phones{padding-bottom:0}.phones .phone{border-radius:34px;padding:12px 14px 16px;box-shadow:0 8px 0 #c9693c!important}.phones .ear{width:22px;height:22px;border-width:3px}.fire{display:none}}`;

if (typeof module !== 'undefined') module.exports = { STARS, TEAMS, FUN, ITEMS, GAME, THEME };
