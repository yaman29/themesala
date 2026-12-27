# ميزان المدود

موقع للتدرب على ضبط نسبة المدود. سورة البقرة، صفحات 28 إلى 40 (الآيات 182 إلى 248).

- `index.html`, `app.js`: الواجهة. `tap.js`: التقاط الميكروفون. `detector.js`: كاشف الأصوات الممدودة. `follow.js`: متابعة القارئ وقياس النِسب.
- `data/pages.json`: النص، وتوقيت كل كلمة عند الشيخ أيمن سويد، ومدوده المقيسة. `data/voice-*.json`: بصمة المتابعة لكل صفحة.
- التشغيل محليًا: `npx serve` (الميكروفون يحتاج https أو localhost).

## الربط بـVercel

Add New → Project، اختر هذا المستودع، ثم Deploy. موقع ثابت بلا بناء، ولا يحتاج أي إعداد.

## إضافة صفحات

في مجلد عمل فيه `dl/uthmani.txt` (من tanzil.net) و`dl/p*.json` (من api.quran.com) و`bq/002NNN.wav` (من everyayah.com، ‏16 كيلوهرتز):

1. `tools/emit.py` ثم `tools/ctc.py`: توقيت كلمات الشيخ. نطاق الصفحات مكتوب داخل `ctc.py`.
2. `node tools/build.js <المجلد>`: يكتب `data/`.
3. `node tools/blend.js align …` لكل قارئ إضافي، ثم `mix`: يقوّي التعرف على القراء.

النِسب من الشيخ أيمن وحده: الطبيعي 0.47 ثانية، الغنة 0.98، المنفصل والعارض 1.40، اللازم 2.19. والمتصل 5/4 من المنفصل، ويمكن جعله 4.

المصادر: نص المصحف من مشروع تنزيل (Tanzil Quran Text, CC BY 3.0، https://tanzil.net). الصوت من https://everyayah.com. الخطوط Amiri Quran وReadex Pro (OFL).
