/* يراجع كل غنة بين كلمتين مقابل توقيت حروف الشيخ: لا بد أن تكون عند الحد بين الكلمتين، وبلا وقف.
   ما لم يثبت (لأن الشيخ وقف) يُحذف قياسه ويبقى حكمه عند الحد بين الكلمتين. node check_ghunnah.js <مجلد العمل> */
const fs = require('fs'), p = __dirname + '/../data/pages.json', D = JSON.parse(fs.readFileSync(p)), al = JSON.parse(fs.readFileSync(process.argv[2] + '/em/align.json')).t; let ok = 0; const out = [], V = {};
for (let q = 28; q < 41; q++) Object.assign(V, JSON.parse(fs.readFileSync(__dirname + `/../data/voice-${q}.json`)));
for (const y of D.ayat) y.ev.forEach(e => {
  if (e.t !== 'ghunnah' || !e.x) return; const wf = V[y.a].wf, edge = () => { delete e.sh; e.f = e.x === 1 ? Math.max(wf[e.w], (wf[e.w + 1] ?? 1e9) - 1) : wf[e.w]; }; // بلا قياس: الحد بين الكلمتين
  if (!e.sh) return edge(); const S = al[y.a], [s, d] = e.sh, a = e.x === 1 ? e.w : e.w - 1, good = S.some((o, i) => {
    const n = S[i + 1]; if (o[0] !== a || !n || n[0] !== a + 1 || n[1] - o[2] > 1.6) return false;
    return e.x === 1 ? s > o[1] - 0.1 && Math.abs(s + d - n[1]) < 0.42 && !(n[1] - o[2] > 1.05 && d < 0.8) : s > o[2] - 1.3 && s < n[1] + 0.45 && s + d > n[1] - 0.15; });
  if (good) ok++; else { out.push(y.a + ' ' + y.text.slice(y.w[a][0], y.w[a + 1][1])); edge(); } });
fs.writeFileSync(p, JSON.stringify(D)); console.log('ثبتت', ok, 'بلا قياس', out.length, '\n' + out.join('\n'));
