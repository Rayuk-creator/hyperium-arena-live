"""Rifinisce il marchio di Zefirax (prompt 10a): specchia la metà sinistra, così è simmetrico, toglie gli angolari di metallo
(sembrava una cassaforte) e aggiunge il nastro da pacco. Pale e perno restano quelli di PixelLab, i colori anche.
Uso: python3 tools/arene/rifinisci_zefirax.py INGRESSO.png USCITA.png"""
import sys
from PIL import Image

SCURO, MEDIO, AZZURRO, CHIARO, BIANCO = ((*bytes.fromhex(c), 255) for c in ("2265a3", "5ba5da", "73c4f5", "bcebff", "ffffff"))
im = Image.open(sys.argv[1]).convert("RGBA")
assert im.size == (32, 32)
p = im.load()


def campo(x0, y0, x1, y1, colore):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            p[x, y] = colore


for y in range(32):
    for x in range(16):
        p[31 - x, y] = p[x, y]
# pacco: luce sopra e a sinistra, ombra sotto e a destra
campo(7, 12, 24, 28, AZZURRO)
campo(7, 12, 24, 12, CHIARO)
campo(7, 13, 7, 27, CHIARO)
campo(7, 27, 24, 27, MEDIO)
campo(24, 13, 24, 28, SCURO)
campo(7, 28, 24, 28, SCURO)
# nastro
campo(13, 12, 18, 19, SCURO)
campo(14, 12, 17, 18, CHIARO)
campo(14, 12, 17, 13, BIANCO)
im.save(sys.argv[2])
