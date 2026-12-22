"""Rifinisce il riflettore: lo sposta di 1 pixel a sinistra e chiude il contorno
dell'aletta destra, che in PixelLab toccava il bordo della tela.
Uso: python3 tools/arene/rifinisci_riflettore.py INGRESSO.png USCITA.png"""
import sys
from PIL import Image

src = Image.open(sys.argv[1]).convert("RGBA")
w, h = src.size
if any(src.getpixel((0, y))[3] for y in range(h)):
    sys.exit("La colonna 0 non è vuota: spostando si perderebbero pixel")
out = Image.new("RGBA", (w, h))
out.paste(src.crop((1, 0, w, h)), (0, 0))
n = 0
for y in range(h):
    r, g, b, a = out.getpixel((w - 2, y))
    if a and max(r, g, b) > 12:  # pixel interno, senza contorno accanto
        out.putpixel((w - 1, y), (0, 0, 0, 255))
        n += 1
out.save(sys.argv[2])
print("pixel di contorno aggiunti:", n, "riquadro:", out.getbbox())
