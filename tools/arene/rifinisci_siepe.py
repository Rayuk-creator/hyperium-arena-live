"""Rifinisce la siepe di neon intatta (prompt 9a): toglie il viticcio staccato a sinistra della base
e dà ai fiori, usciti bianco-grigi, i petali ciano con il centro bianco e un filo di luce sulle foglie vicine.
Uso: python3 tools/arene/rifinisci_siepe.py INGRESSO.png USCITA.png"""
import sys
from PIL import Image

PETALI = {(0xaf, 0xbc, 0xbc): (0x5f, 0xc8, 0xec), (0xb8, 0xc5, 0xc5): (0x6f, 0xd2, 0xf2), (0xc3, 0xce, 0xc5): (0x86, 0xde, 0xfa),
          (0xd6, 0xdb, 0xd8): (0xb4, 0xee, 0xff), (0xe8, 0xea, 0xe7): (0xe2, 0xfa, 0xff), (0xff, 0xff, 0xff): (0xff, 0xff, 0xff)}
LUCE, FORZA = (0x2f, 0xc4, 0xd0), 0.38

im = Image.open(sys.argv[1]).convert("RGBA")
w, h = im.size
p = im.load()
tolti = 0
for y in range(h):
    for x in range(w):
        if p[x, y][3] and (y >= 55 or (y >= 53 and x < 20)):  # viticcio e due ciuffi sotto la base
            p[x, y] = (0, 0, 0, 0)
            tolti += 1
fiori = {(x, y) for y in range(h) for x in range(w) if p[x, y][3] and p[x, y][:3] in PETALI}
for x, y in fiori:
    p[x, y] = (*PETALI[p[x, y][:3]], 255)
vicini = {(x + a, y + b) for x, y in fiori for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))} - fiori
for x, y in vicini:
    if 0 <= x < w and 0 <= y < h and p[x, y][3]:
        p[x, y] = (*(round(c + (l - c) * FORZA) for c, l in zip(p[x, y][:3], LUCE)), 255)
im.save(sys.argv[2])
print("pixel tolti:", tolti, "- pixel dei fiori:", len(fiori), "- riquadro:", im.getbbox())
