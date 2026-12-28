// لغز الضوء: 4 كلمات ناقصة في كل ورقة، كل كلمة نصها مربعات مقطوعة.
// الكلمة السرية: كل ورقة فيها النص اللي ينقص الثانية، فتكتمل قدام الضوء. باقي الكلمات: نفس النص في الورقتين، فتبقى ناقصة.
// ورقة وحدة ما تكفي، لأن الكلمات الأربع فيها ناقصة بنفس الشكل.
const { rng } = require('./puzzles.js'), W = 186, ROW = 53, T = 11, WORDS = ['قمر', 'شمس', 'نجم', 'أرض']; // مم
function sheets(secret, seed) {
  const r = rng(seed), list = [...WORDS]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  const C = Math.ceil(W / T), R = Math.ceil(ROW / T);
  const own = list.map(() => Array.from({ length: R }, (_, j) => Array.from({ length: C }, (_, i) => (i + j) % 2 ^ (r() < .12))));
  const svg = k => `<svg class="light" viewBox="0 0 ${W} ${ROW * 4}">${list.map((w, n) => {
    const side = w === secret ? k : 0, id = `c${seed}-${k}-${n}`;
    return `<g transform="translate(0 ${n * ROW})"><clipPath id="${id}">${own[n].flatMap((row, j) => row.map((v, i) => v === side ? `<rect x="${i * T - .2}" y="${j * T - .2}" width="${T + .4}" height="${T + .4}"/>` : '')).join('')}</clipPath>
    <g clip-path="url(#${id})"><text x="${W / 2}" y="36" font-size="42" font-family="Baloo" font-weight="700" text-anchor="middle" direction="rtl" stroke="#000" stroke-width="1.6" stroke-linejoin="round">${w}</text></g>${n ? `<path d="M0 0H${W}" stroke="#bbb" stroke-width=".4" stroke-dasharray="2 2"/>` : ''}</g>`; }).join('')}</svg>`;
  return { a: svg(0), b: svg(1), list };
}
module.exports = { sheets, WORDS };
