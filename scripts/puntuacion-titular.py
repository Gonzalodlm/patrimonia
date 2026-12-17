# Arma public/fuentes/puntuacion-titular.woff2: la coma, el punto, los dos puntos y el punto y coma
# de Plus Jakarta Sans en negrita, con menos aire a los costados.
# Uso: python3 scripts/puntuacion-titular.py "PlusJakartaSans[wght].ttf" public/fuentes/puntuacion-titular.woff2
# (necesita fonttools y brotli; el .ttf sale de github.com/google/fonts, carpeta ofl/plusjakartasans).
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen

src, out = sys.argv[1], sys.argv[2]
f = TTFont(src)
f = instantiateVariableFont(f, {"wght": 700})
cmap = f.getBestCmap()
gs = f.getGlyphSet()
# margen izquierdo y derecho que queda, en unidades de 1000 por em
margen = {0x2C: (45, 50), 0x2E: (50, 55), 0x3A: (60, 60), 0x3B: (60, 60)}
glyf, hmtx = f["glyf"], f["hmtx"]
for cp, (ml, mr) in margen.items():
    name = cmap[cp]
    adv, lsb = hmtx[name]
    g = glyf[name]; g.recalcBounds(glyf)
    ancho = g.xMax - g.xMin
    d = g.xMin - ml
    pen = TTGlyphPen(gs)
    gs[name].draw(TransformPen(pen, (1, 0, 0, 1, -d, 0)))
    glyf[name] = pen.glyph(); glyf[name].recalcBounds(glyf)
    hmtx[name] = (ml + ancho + mr, glyf[name].xMin)
    print(chr(cp), "adv", adv, "->", hmtx[name][0], "lsb", lsb, "->", glyf[name].xMin, "rsb", adv - lsb - ancho, "->", mr)
opts = subset.Options(); opts.flavor = "woff2"; opts.layout_features = []; opts.name_IDs = ["*"]
sub = subset.Subsetter(opts); sub.populate(unicodes=list(margen)); sub.subset(f)
for rec in f["name"].names:
    if rec.nameID in (1, 4, 16):
        rec.string = "Patrimonia Puntuacion"
    if rec.nameID == 6:
        rec.string = "PatrimoniaPuntuacion-Bold"
f.flavor = "woff2"; f.save(out)
