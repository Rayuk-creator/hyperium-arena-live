"""Trapianta i danni del foglio PixelLab sui 4 distributori intatti (40 × 60), uno per ciascuno.

Uso: python3 tools/arene/trapianta_danni_distributore.py [CARTELLA_DISTRIBUTORE] [CARTELLA_USCITA]

Ogni intatto ha il suo danneggiato (distributore-1-2.png -> distributore-1-2-danneggiato.png): quando si danneggia,
schermo, vetrina e led restano dove sono. Foglio: 160 × 256, celle 40 × 64, corpo bianco trasparente,
vetrina x 2–30, y 2–45 e fessura x 4–29, y 52–58.
1. riferimento «pulito» = mediana pixel per pixel delle 16 celle;
2. danno = pixel che si stacca dalla mediana (somma delle differenze RGB > 60);
3. il danno si copia dentro la vetrina e la fessura dell'intatto (i contorni non si toccano): «scala» ridimensiona a
   pixel più vicino, «ritaglia» copia senza ridimensionare (vetrine basse: le crepe non perdono pixel);
4. sul corpo bianco si aggiungono fori di proiettile 3 × 3 in posti scelti a mano, lontani da schermo, led e linee.
"""
import sys
import numpy as np
from PIL import Image

D = sys.argv[1] if len(sys.argv) > 1 else 'assets/arene/studio-zenit/coperture/distributore'
OUT = sys.argv[2] if len(sys.argv) > 2 else D
CW, CH = 40, 64
VETRINA, FESSURA = (2, 30, 2, 45), (4, 29, 52, 58)  # nel foglio: x0, x1, y0, y1 inclusi
# intatto: cella del danno, vetrina e fessura di destinazione (contorno incluso), modo, fori (angolo in alto a sinistra)
CONFIG = {
    '1-2': ('1-1', (3, 29, 3, 41), (5, 28, 47, 53), 'scala', [(33, 5), (9, 43)]),
    '2-3': ('2-3', (3, 29, 3, 39), (6, 28, 47, 53), 'scala', [(11, 42), (17, 43), (33, 48)]),
    '3-3': ('3-4', (3, 29, 3, 35), (6, 29, 46, 53), 'ritaglia', [(34, 5), (34, 10), (10, 39)]),
    '4-4': ('4-3', (3, 29, 3, 35), (6, 29, 46, 52), 'ritaglia', [(17, 40), (33, 44), (34, 50)]),
}
SCURO, ANELLO, GRAFFIO = (28, 33, 40), (96, 104, 112), (170, 176, 182)
FORO = ["gag", "ass", "gsg"]  # a anello, s scuro, g graffio chiaro

im = np.array(Image.open(f'{D}/sorgenti/distributore-danneggiato-foglio-pixellab.png').convert('RGBA')).astype(int)
stack = np.stack([im[r*CH:(r+1)*CH, c*CW:(c+1)*CW] for r in range(4) for c in range(4)])
mediana = np.median(stack, axis=0)

for intatto, (cella, vetrina, fessura, modo, fori) in CONFIG.items():
    r, c = map(int, cella.split('-'))
    cell = stack[(r-1)*4 + c-1]
    danno = (np.abs(cell[:, :, :3] - mediana[:, :, :3]).sum(2) > 60) & (cell[:, :, 3] == 255)
    nuovo = np.array(Image.open(f'{D}/distributore-{intatto}.png').convert('RGBA')).astype(int)
    n = 0
    for (sx0, sx1, sy0, sy1), (dx0, dx1, dy0, dy1), m in ((VETRINA, vetrina, modo), (FESSURA, fessura, 'scala')):
        for y in range(dy0 + 1, dy1):
            for x in range(dx0 + 1, dx1):
                if m == 'scala':
                    sy = sy0 + round((y - dy0) * (sy1 - sy0) / (dy1 - dy0))
                    sx = sx0 + round((x - dx0) * (sx1 - sx0) / (dx1 - dx0))
                else:
                    sy, sx = sy0 + y - dy0, sx0 + 1 + x - dx0
                if danno[sy, sx]:
                    nuovo[y, x, :3] = cell[sy, sx, :3]
                    n += 1
    for fx, fy in fori:
        for j, riga in enumerate(FORO):
            for i, ch in enumerate(riga):
                if ch == 'g' and (i + j) % 2:
                    continue
                nuovo[fy + j, fx + i, :3] = {'a': ANELLO, 's': SCURO, 'g': GRAFFIO}[ch]
    Image.fromarray(nuovo.astype(np.uint8), 'RGBA').save(f'{OUT}/distributore-{intatto}-danneggiato.png')
    print(f'{intatto}: danno della cella {cella}, {n} pixel trapiantati, {len(fori)} fori')
