# يحول رموز الشفرة لرسومات SVG ثابتة، عشان تطلع نفسها على كل جهاز (بدون إيموجي). تشغيله مرة وحدة: python3 symbols.py
import json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
SYM = '★☀☂☎☾♥♠♣♦♪⚓✈✂✉✿❄▲■●✚☺⚡♛♞☕⚑⌛∞☘☁'
f = TTFont('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'); gs = f.getGlyphSet(); cm = f.getBestCmap(); out = {}
OWN = {'⌛': 'M20 4H80V14H74C74 34 60 43 56 50C60 57 74 66 74 86H80V96H20V86H26C26 66 40 57 44 50C40 43 26 34 26 14H20Z'}  # مو موجودة في الخط
for c in SYM:
    if ord(c) not in cm: out[c] = OWN[c]; continue
    g = gs[cm[ord(c)]]; b = BoundsPen(gs); g.draw(b); x0, y0, x1, y1 = b.bounds; k = 92 / max(x1 - x0, y1 - y0)
    p = SVGPathPen(gs, ntos=lambda v: str(round(v, 1)).removesuffix('.0')); g.draw(TransformPen(p, (k, 0, 0, -k, 50 - k * (x0 + x1) / 2, 50 + k * (y0 + y1) / 2))); out[c] = p.getCommands()
json.dump(out, open('symbols.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(len(out))
