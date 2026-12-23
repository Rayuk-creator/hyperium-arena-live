"""Rifinisce il marchio di Noctelia (prompt 10b): porta il vetro dal verde menta di PixelLab al verde acqua dello sponsor
(#93e9c4 diventa #5ee0c8), così la luna bianca si stacca di più. Forma, luna, attacco e contorno non cambiano.
Uso: python3 tools/arene/rifinisci_noctelia.py INGRESSO.png USCITA.png"""
import sys
from PIL import Image

DA, A = bytes.fromhex("93e9c4"), bytes.fromhex("5ee0c8")
PIENO = 1 - min(DA) / max(DA)  # saturazione del vetro: i pixel più chiari (riflessi, bordo della luna) cambiano in proporzione
im = Image.open(sys.argv[1]).convert("RGBA")
assert im.size == (32, 32)
p = im.load()
n = 0
for y in range(32):
    for x in range(32):
        r, g, b, a = p[x, y]
        if not a or max(r, g, b) < 0x70 or g <= r + 12:  # trasparenti, contorno, luna e attacco grigio
            continue
        f = min(1, (1 - min(r, g, b) / max(r, g, b)) / PIENO)
        p[x, y] = (*(min(255, round(c * (1 + f * (v / d - 1)))) for c, d, v in zip((r, g, b), DA, A)), a)
        n += 1
im.save(sys.argv[2])
print(n, "pixel di vetro ricolorati")
