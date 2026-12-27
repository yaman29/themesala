/* يستخرج مواضع المدود والغنن من نص المصحف (رسم تنزيل العثماني، رواية حفص).
   يُستخدم عند بناء البيانات فقط (tools/build.js). */
(function (root) {
  'use strict';
  const MADDAH = '\u0653', DAGGER = '\u0670', SHADDA = '\u0651', SUKUN = '\u0652', TATWEEL = '\u0640';
  const FATHA = '\u064E', DAMMA = '\u064F', KASRA = '\u0650', FATHATAN = '\u064B', SILENT = '\u06DF', HAMZA_ABOVE = '\u0654', HAMZA_BELOW = '\u0655';
  const SWAW = '\u06E5', SYEH = '\u06E6', WASL = 'ٱ', IQLAB = '\u06E2', IQLAB_LOW = '\u06ED';
  const TANWEEN = '\u064B\u064C\u064D';
  const isLetter = c => (c >= 'ء' && c <= 'ي' && c !== TATWEEL) || c === WASL || c === SWAW || c === SYEH || c === DAGGER || c === '\u06E7' || c === '\u06E8';
  const HAMZAS = 'ءأإؤئ';
  const WAQF = /[\u06D6-\u06DC]/;
  const MUQ = new Set(['الم', 'المص', 'الر', 'المر', 'كهيعص', 'طه', 'طسم', 'طس', 'يس', 'ص', 'حم', 'عسق', 'ق', 'ن']);
  const MUQ_AYAH = { '2:1': 1, '3:1': 1, '7:1': 1, '10:1': 1, '11:1': 1, '12:1': 1, '13:1': 1, '14:1': 1, '15:1': 1, '19:1': 1, '20:1': 1, '26:1': 1, '27:1': 1, '28:1': 1, '29:1': 1, '30:1': 1, '31:1': 1, '32:1': 1, '36:1': 1, '38:1': 1, '40:1': 1, '41:1': 1, '42:1': 1, '42:2': 1, '43:1': 1, '44:1': 1, '45:1': 1, '46:1': 1, '50:1': 1, '68:1': 1 };

  // يفكك الكلمة إلى حروف، وكل حرف معه علاماته ومكانه في النص
  function letters(word, base) {
    const out = [];
    for (let i = 0; i < word.length; i++) {
      const c = word[i];
      if (isLetter(c)) out.push({ c, m: '', a: base + i, b: base + i + 1 });
      else if (c === HAMZA_ABOVE || c === HAMZA_BELOW) {
        const p = out[out.length - 1];
        // همزة على مطة أو بعد حرف مشكول: حرف مستقل. وإلا فهي على كرسيها
        if (word[i - 1] === TATWEEL || (p && p.m) || !p) out.push({ c: 'ء', m: '', a: base + i, b: base + i + 1 });
        else { p.c = 'ء'; p.b = base + i + 1; }
      } else if (out.length) { const p = out[out.length - 1]; if (c !== TATWEEL) { p.m += c; p.b = base + i + 1; } }
    }
    return out;
  }
  // حكم النون الساكنة والتنوين بحسب ما بعدها. x في الحدث: 1 يحتاج الكلمة التالية، -1 السابقة
  const nun = (l, apart) => (l.c === 'ب' ? 'iqlab' : 'يو'.includes(l.c) && apart ? 'idgham_naqis' : 'ikhfa');
  const has = (l, m) => !!l && l.m.includes(m);
  const vowelled = l => /[\u064B-\u0650]/.test(l.m);
  const isHamza = l => !!l && HAMZAS.includes(l.c);

  // هل الحرف i حرف مد؟ يعيد حرف المد أو فراغًا
  function longVowel(L, i) {
    const l = L[i], p = L[i - 1];
    if (!l || has(l, SILENT)) return '';
    if (l.c === DAGGER) return 'ا';
    if (l.c === SWAW) return 'و';
    if (l.c === SYEH) return 'ي';
    if (vowelled(l) || has(l, SHADDA) || has(l, SUKUN) || !p) return '';
    if (L[i + 1] && L[i + 1].c === DAGGER) return '';           // ى أو و كرسي للألف الخنجرية
    if (l.c === 'ا' && has(p, FATHA)) return 'ا';
    if (l.c === 'ى' && has(p, FATHA)) return 'ا';
    if (l.c === 'و' && has(p, DAMMA)) return 'و';
    if ((l.c === 'ي' || l.c === 'ى') && has(p, KASRA)) return 'ي';
    return '';
  }

  /* يعيد قائمة أحداث بالترتيب:
     { type, a, b, w, t } حيث a..b مدى الحرف في النص، w رقم الكلمة، t الزمن التقديري بالحركات */
  function tag(text, key, nextFirst) {
    const words = []; const re = /\S+/g; let m;
    while ((m = re.exec(text))) { const L = letters(m[0], m.index); if (L.length) words.push({ L, a: m.index, b: m.index + m[0].length, s: m[0] }); }
    const ev = []; let t = 0;
    const len = { tabii: 2, muttasil: 4, munfasil: 4, lazim: 6, arid: 4, leen: 4, ghunnah: 2 };
    const add = (type, l, w, extra) => { ev.push(Object.assign({ type, a: l.a, b: l.b, w, t }, extra)); t += len[type]; };

    words.forEach((W, w) => {
      const L = W.L, next = words[w + 1], last = !next;
      const mayStop = !last;                       // قد يقف القارئ على أي كلمة لنَفَسه
      const bare = L.map(l => l.c).join('').replace(/أ/g, 'ا');
      if (w === 0 && MUQ_AYAH[key] && MUQ.has(bare)) {
        L.forEach(l => { t += 1; if (has(l, MADDAH)) add('lazim', l, w, l.c === 'ع' ? { ayn: 1 } : {}); else t += 2; });
        return;
      }
      // آخر حرف منطوق في الكلمة عند الوقف
      let end = L.length - 1;
      while (end > 0 && has(L[end], SILENT)) end--;
      for (let i = 0; i < L.length; i++) {
        const l = L[i], v = longVowel(L, i), n = L[i + 1];
        if (l.c === WASL || has(l, SILENT)) { if (w === 0 && i === 0) t += 1; continue; }
        const mad = has(l, MADDAH);
        if (mad) {
          let j = i + 1; while (L[j] && has(L[j], SILENT)) j++;
          const q = L[j];
          if (q && isHamza(q)) {
            // «يا» النداء و«ها» التنبيه: منفصل وإن اتصلا رسمًا
            const pre = L.slice(0, i).map(x => x.c).join('');
            const sep = l.c === DAGGER && /^[وفأ]?[يه]$/.test(pre) ;
            add(sep ? 'munfasil' : 'muttasil', l, w, last && j === end ? { stop: 1 } : {});
          } else if (q) add('lazim', l, w);
          else if (next || nextFirst) { if (last) add('tabii', l, w); else add('munfasil', l, w); }
          else add('tabii', l, w);
          continue;
        }
        if (v) {
          const beforeLast = (last || mayStop) && i === end - 1 && !has(L[end], FATHATAN) && !longVowel(L, end);
          const nextWasl = next && i >= end && next.L[0].c === WASL;
          if (beforeLast && last) add('arid', l, w, { stop: 1 });
          else if (beforeLast) add('tabii', l, w, { maybe: 'arid' });     // عارض إن وقف القارئ، طبيعي إن وصل
          else if (!nextWasl) add('tabii', l, w);
          continue;
        }
        // اللين عند الوقف
        if ((last || mayStop) && i === end - 1 && 'ويى'.includes(l.c) && has(l, SUKUN) && has(L[i - 1], FATHA)) {
          if (last) add('leen', l, w, { stop: 1 }); else { ev.push({ type: 'leen', a: l.a, b: l.b, w, t, maybe: 'leen', only: 1 }); t += 1; }
          continue;
        }
        // مد العوض: تنوين النصب عند الوقف
        if (last && has(l, FATHATAN) && l.c !== 'ة') { t += 1 + (has(l, SHADDA) ? 1 : 0); add('tabii', L[i + 1] || l, w, { stop: 1, iwad: 1 }); continue; }
        // الغنة
        const nl = n || (next && next.L.find(x => x.c !== WASL)), crossWasl = !n && next && next.L[0].c === WASL;
        if (w === 0 && i === 0 && has(l, SHADDA)) { t += 1; continue; } // شدة أول الآية من إدغام آخر ما قبلها، ولا تُنطق عند البدء
        if ((l.c === 'ن' || l.c === 'م') && has(l, SHADDA)) {
          // الشدة أول الكلمة ناتجة عن إدغام ما قبلها، فالغنة تزول لو وقف القارئ على الكلمة السابقة
          const pv = i === 0 && w ? words[w - 1].L.at(-1) : null;
          add('ghunnah', l, w, { rule: pv ? (pv.c === 'م' ? 'idgham_shafawi' : 'idgham') : l.c === 'ن' ? 'noon' : 'meem', x: pv ? -1 : 0 }); if (vowelled(l)) t += 1; continue;
        }
        if (l.c === 'ن' && !vowelled(l) && !has(l, SUKUN) && nl && !crossWasl && !'لر'.includes(nl.c)) {
          if (!(('نم').includes(nl.c) && has(nl, SHADDA))) add('ghunnah', l, w, { rule: nun(nl, !n), x: n ? 0 : 1 });  // «مِن نِّعمة»: الغنة محسوبة على الحرف المشدد
          continue;
        }
        if (l.c === 'م' && !vowelled(l) && !has(l, SUKUN) && nl && !crossWasl && nl.c === 'ب') { add('ghunnah', l, w, { rule: 'ikhfa_shafawi', x: n ? 0 : 1 }); continue; }
        const tan = [...TANWEEN].some(x => has(l, x));
        if (tan && next && !crossWasl) {
          t += 2; const f = next.L[0];
          if ('يو'.includes(f.c) || 'صذثكجشقسدطزفتضظ'.includes(f.c) || f.c === 'ب') add('ghunnah', l, w, { rule: nun(f, true), x: 1 });
          continue;
        }
        t += (has(l, SHADDA) ? 1 : 0) + 1;
      }
    });
    return { words, events: ev, total: t };
  }

  root.Tajweed = { tag };
  if (typeof module !== 'undefined') module.exports = root.Tajweed;
})(typeof self !== 'undefined' ? self : globalThis);
