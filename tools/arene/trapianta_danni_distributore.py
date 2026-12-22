"""Trapianta i danni da un foglio PixelLab del distributore danneggiato sulla faccia intatta approvata (40 × 60).

Uso: python3 tools/arene/trapianta_danni_distributore.py FOGLIO.png INTATTA.png PREFISSO_USCITA RIGA-COLONNA [...] [--fori]

Il foglio del 22 dicembre 2026 è 160 × 256 con celle 40 × 64: PixelLab ha lasciato trasparente tutto il corpo bianco
e ha disegnato vetrina e fessura più grandi (vetrina x 2–30, y 2–45; fessura x 4–29, y 52–58) che nell'intatto
(vetrina x 3–29, y 3–41; fessura x 5–28, y 47–53). Quindi:
1. il riferimento «pulito» di vetrina e fessura è la mediana pixel per pixel di tutte le 16 celle (i danni stanno in punti diversi);
2. danno = pixel che si stacca dalla mediana (somma delle differenze RGB > 60);
3. il danno si riporta nella vetrina e nella fessura dell'intatto ridimensionando a «pixel più vicino»
   (il contorno della vetrina e della fessura dell'intatto non si tocca).
Con --fori aggiunge sul corpo bianco 2–3 fori di proiettile disegnati qui (PixelLab non ha danneggiato il corpo).
"""
import sys
import numpy as np
from PIL import Image

args = [x for x in sys.argv[1:] if not x.startswith('--')]
fori = '--fori' in sys.argv
src, base_f, out = args[:3]
celle = args[3:]
CW, CH = 40, 64
im = np.array(Image.open(src).convert('RGBA')).astype(int)
base = np.array(Image.open(base_f).convert('RGBA')).astype(int)
rows, cols = im.shape[0] // CH, im.shape[1] // CW
stack = np.stack([im[r*CH:(r+1)*CH, c*CW:(c+1)*CW] for r in range(rows) for c in range(cols)])
mediana = np.median(stack, axis=0)

# (sorgente x0, x1, y0, y1) -> (destinazione x0, x1, y0, y1), estremi inclusi; si copia solo dentro il contorno
ZONE = [((2, 30, 2, 45), (3, 29, 3, 41)),     # vetrina
        ((4, 29, 52, 58), (5, 28, 47, 53))]   # fessura

# fori sul corpo bianco: posizioni (x, y) dell'angolo in alto a sinistra di un foro 3 × 3
POSTI = [(33, 5), (9, 43), (34, 40), (22, 43), (33, 48), (15, 43), (33, 10)]
SCURO, ANELLO, GRAFFIO = np.array([28, 33, 40]), np.array([96, 104, 112]), np.array([170, 176, 182])
FORO = ["gag", "ass", "gsg"]  # a anello, s scuro, g graffio chiaro

res = {}
for k, nome in enumerate(celle):
    r, c = map(int, nome.split('-'))
    cell = im[(r-1)*CH:r*CH, (c-1)*CW:c*CW]
    danno = (np.abs(cell[:, :, :3] - mediana[:, :, :3]).sum(2) > 60) & (cell[:, :, 3] == 255)
    nuovo = base.copy()
    n = 0
    for (sx0, sx1, sy0, sy1), (dx0, dx1, dy0, dy1) in ZONE:
        for y in range(dy0 + 1, dy1):
            for x in range(dx0 + 1, dx1):
                sy = sy0 + round((y - dy0) * (sy1 - sy0) / (dy1 - dy0))
                sx = sx0 + round((x - dx0) * (sx1 - sx0) / (dx1 - dx0))
                if danno[sy, sx]:
                    nuovo[y, x, :3] = cell[sy, sx, :3]; n += 1
    if fori:
        scelti = [POSTI[(k * 3 + i) % len(POSTI)] for i in range(2 + k % 2)]
        for (fx, fy) in scelti:
            for j, riga in enumerate(FORO):
                for i, ch in enumerate(riga):
                    col = {'a': ANELLO, 's': SCURO, 'g': GRAFFIO}[ch]
                    if ch == 'g' and (i + j) % 2:
                        continue
                    nuovo[fy + j, fx + i, :3] = col
    res[nome] = nuovo.astype(np.uint8)
    Image.fromarray(res[nome], 'RGBA').save(f'{out}-{nome}.png')
    print(nome, 'pixel di danno trapiantati', n)

k = 6
cols_o = min(4, len(res)); rows_o = (len(res) + cols_o - 1) // cols_o
fg = Image.new('RGBA', (cols_o*44*k, rows_o*64*k), (20, 22, 30, 255))
for i, (nome, arr) in enumerate(res.items()):
    fg.paste(Image.fromarray(arr, 'RGBA').resize((40*k, 60*k), Image.NEAREST), ((i % cols_o)*44*k, (i//cols_o)*64*k))
fg.save(f'{out}-foglio.png')
