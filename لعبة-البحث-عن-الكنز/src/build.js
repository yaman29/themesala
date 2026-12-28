// node build.js  ← يولّد ملفات PDF والداشبورد
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const out = path.join(__dirname, '..'), { GAME } = require('./data.js');
const b64 = f => fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64');
const AR = 'U+0600-06FF,U+0750-077F,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC', LA = 'U+0000-00FF,U+2000-206F';
const face = (n, f, w, r) => `@font-face{font-family:${n};font-weight:${w};src:url(data:font/woff2;base64,${b64(f)}) format("woff2");unicode-range:${r}}`;
const base = [['Lalezar', 'lalezar-arabic-400-normal.woff2', 400, AR], ['Lalezar', 'lalezar-latin-400-normal.woff2', 400, LA],
  ...[500, 700].flatMap(w => [['Baloo', `baloo-bhaijaan-2-arabic-${w}-normal.woff2`, w, AR], ['Baloo', `baloo-bhaijaan-2-latin-${w}-normal.woff2`, w, LA]])].map(a => face(...a)).join('\n');
(async () => {
  const P = require('./print.js'), fonts = base + face('Ruqaa', 'aref-ruqaa-arabic-700-normal.woff2', 700, AR);
  const br = await chromium.launch(), pg = await br.newPage();
  for (const [k, f] of [['students', 'أوراق-الطلاب.pdf'], ['guide', 'دليل-الأستاذ-والحلول.pdf'], ['flow', 'خطة-تشغيل-اللعبة-للمشرف.pdf']]) {
    await pg.setContent(P[k].replace('/*FONTS*/', () => fonts)); await pg.evaluate(() => document.fonts.ready);
    const bad = await pg.evaluate(() => [...document.querySelectorAll('.page')].map((p, i) => p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1 ? i + 1 : 0).filter(Boolean));
    if (bad.length) console.log('المحتوى زايد عن الصفحة:', k, bad);
    await pg.pdf({ path: path.join(out, f), preferCSSPageSize: true, printBackground: true });
  }
  await br.close();
  if (fs.existsSync(path.join(__dirname, 'dashboard.html'))) {
    const html = fs.readFileSync(path.join(__dirname, 'dashboard.html'), 'utf8').replace('/*FONTS*/', () => base)
      .replace('{{title}}', () => GAME.title).replace('{{search}}', () => GAME.search).replace('/*THEME*/', '')
      .replace('/*DATA*/', () => fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8').replace(/\nif \(typeof module[^\n]*/, ''));
    fs.writeFileSync(path.join(out, 'داشبورد-اللعبة.html'), html);
    // نسخة الموقع المستقل (Vercel)
    const pub = path.join(__dirname, 'web');
    fs.writeFileSync(path.join(pub, 'index.html'), html.replace('<script>', () => "<script>window.KANZ_API = '/api/state';</script>\n<script>").replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"'));
  }
})();
