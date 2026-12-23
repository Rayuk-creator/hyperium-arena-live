"""Rifinisce il marchio di Frizzalume (prompt 10c): porta la bibita dal verde acceso di PixelLab al verde lime dello sponsor (#b8f55e),
il contorno dal nero al verde scuro (come gli altri marchi), rende la schiuma alta 2 pixel e aggiunge la terza bollicina, quella piccola.
Bicchiere, riflesso, ombra e le altre due bollicine sono di PixelLab.
Uso: python3 tools/arene/rifinisci_frizzalume.py INGRESSO.png USCITA.png"""
import sys
from PIL import Image

esa = lambda c: tuple(bytes.fromhex(c))
LIME, OMBRA, BORDO, CONTORNO = esa("b8f55e"), esa("62ad2c"), esa("2f7a1e"), esa("0c2a14")
SCHIUMA, SCHIUMA_OMBRA = esa("ffffff"), esa("c9e6cf")
im = Image.open(sys.argv[1]).convert("RGBA")
assert im.size == (32, 32)
p = im.load()
misto = lambda a, b, f: tuple(round(x + (y - x) * f) for x, y in zip(a, b))
for y in range(32):
    for x in range(32):
        r, g, b, a = p[x, y]
        if not a:
            continue
        s = 1 - min(r, g, b) / max(r, g, b)
        if max(r, g, b) < 0x30:  # contorno
            c = CONTORNO
        elif g > max(r, b) + 60 and g >= 0xD0 or g >= 0xE0 and s > 0.03:  # bibita in luce e riflesso: più è pallido, più va verso il bianco
            c = misto(SCHIUMA, LIME, min(1, s / 0.8) ** 1.5)
        elif s > 0.7:  # ombra della bibita e bordo delle bollicine
            c = misto(BORDO, OMBRA, max(0, min(1, (g - 0x7C) / (0x90 - 0x7C))))
        else:  # vetro
            continue
        p[x, y] = (*c, 255)
# schiuma, da un lato all'altro del bicchiere
for x in range(8, 24):
    for y in (10, 11):
        p[x, y] = (*(SCHIUMA if x < 19 else SCHIUMA_OMBRA), 255)
# bollicina piccola, in alto a sinistra
for y, riga in enumerate((".bb.", "b*lb", "bllb", ".bb.")):
    for x, c in enumerate(riga):
        if c != ".":
            p[6 + x, 3 + y] = (*{"b": BORDO, "l": LIME, "*": SCHIUMA}[c], 255)
im.save(sys.argv[2])
print(im.getbbox(), sum(1 for v in im.getchannel("A").tobytes() if 0 < v < 255), "pixel semitrasparenti")
