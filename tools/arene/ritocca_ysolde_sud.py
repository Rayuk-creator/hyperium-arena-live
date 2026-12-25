"""Vista sud di Ysolde Kray: ritocco del disegno di PixelLab del 26 dicembre 2026.

Uso: python3 tools/arene/ritocca_ysolde_sud.py ENTRATA.png USCITA.png  (entrata: prova-pixellab-1/south.png)
- cosce scoperte -> pantaloni in grafite;
- lente cremisi in fondo al mirino del fucile;
- lente sull'occhio destro un po' piu' accesa.
"""
import sys
import numpy as np
from PIL import Image
a = np.array(Image.open(sys.argv[1]).convert("RGBA"))
h = lambda c: tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
PELLE = {"fac5a5": "657681", "f3997f": "4b5867", "e26f5c": "2c3245"}
n = 0
for y in range(47, 54):
    for x in range(28, 52):
        c = "%02x%02x%02x" % tuple(a[y, x, :3])
        if a[y, x, 3] and c in PELLE:
            a[y, x] = h(PELLE[c]); n += 1
ROSSI = {(58, 41): "d91f42", (58, 42): "d91f42", (59, 42): "af2c3a", (60, 42): "660e2b", (60, 41): "af2c3a",
         (57, 42): "a1b4bb", (57, 43): "657681", (58, 43): "af2c3a", (59, 43): "660e2b", (59, 44): "490727", (58, 44): "660e2b",
         (38, 15): "af2c3a", (37, 16): "af2c3a", (39, 16): "af2c3a", (38, 17): "af2c3a"}
for (x, y), c in ROSSI.items():
    assert a[y, x, 3] == 255, (x, y)
    a[y, x] = h(c)
Image.fromarray(a).save(sys.argv[2])
print("pixel di pelle coperti:", n, "- pixel di lente:", len(ROSSI))
