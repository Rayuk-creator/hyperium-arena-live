"""Rifinisce le facce del maxischermo (60 × 80) dal foglio PixelLab.

Uso: python3 tools/arene/rifinisci_maxischermo.py FOGLIO.png PREFISSO_USCITA RIGA-COLONNA [...]

Il foglio del 22 dicembre 2026 ha celle 64 × 80. Per ogni cella:
1. si prende la metà destra (30 colonne, togliendo le 2 al centro) e si specchia: faccia simmetrica larga 60;
2. lo schermo (zona trasparente o blu scuro collegata al centro) diventa di un colore solo, SCHERMO, usato soltanto lì:
   nel motore quel colore è la maschera su cui animare logo e diretta;
3. intorno allo schermo, dentro la cornice, un filo ciano tenue di 1 pixel;
4. i pixel trasparenti rimasti nella cornice si riempiono con acciaio scuro.
"""
import sys
from collections import deque
import numpy as np
from PIL import Image

SCHERMO, FILO, RIEMPI = (16, 23, 42), (46, 84, 96), (32, 38, 46)
src, out, *celle = sys.argv[1:]
foglio = np.array(Image.open(src).convert('RGBA')).astype(int)

for nome in celle:
    r, c = (int(v) - 1 for v in nome.split('-'))
    q = foglio[r*80:(r+1)*80, c*64+34:(c+1)*64]
    q = np.concatenate([q[:, ::-1], q], axis=1)
    rgb, vuoto = q[..., :3].copy(), q[..., 3] == 0
    aperto = vuoto | (np.abs(rgb - SCHERMO).sum(2) < 12) | (np.abs(rgb - (47, 72, 88)).sum(2) < 20)
    dentro = np.zeros((80, 60), bool); dentro[30, 30] = True
    coda = deque([(30, 30)])
    while coda:
        y, x = coda.popleft()
        for v, u in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
            if 0 <= v < 80 and 0 <= u < 60 and aperto[v, u] and not dentro[v, u]:
                dentro[v, u] = True; coda.append((v, u))
    ys, xs = np.where(dentro)
    assert xs.min() > 0 and ys.min() > 0 and ys.max() < 79, f'{nome}: lo schermo esce dalla cornice'
    p = np.pad(dentro, 1)
    bordo = dentro & ~(p[2:, 1:-1] & p[:-2, 1:-1] & p[1:-1, 2:] & p[1:-1, :-2])
    rgb[vuoto] = RIEMPI
    fuori = (np.abs(rgb - SCHERMO).sum(2) == 0) & ~dentro
    rgb[fuori] = (14, 18, 24)
    rgb[dentro] = SCHERMO
    rgb[bordo] = FILO
    m = (rgb == SCHERMO).all(2); ys, xs = np.where(m)
    Image.fromarray(np.dstack([rgb, np.full((80, 60), 255)]).astype(np.uint8), 'RGBA').save(f'{out}-{nome}.png')
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    print(nome, 'schermo x', xs.min(), xs.max(), 'y', ys.min(), ys.max(), 'pixel', m.sum(), 'riempiti nella cornice', (vuoto & ~dentro).sum(),
          'gialli/viola/rossi', ((R > 120) & (G > 110) & (B < np.minimum(R, G)*.6)).sum(), ((B > 90) & (R > 90) & (G < np.minimum(R, B)*.7)).sum(), ((R > 110) & (G < R*.65)).sum(),
          'simmetrica', (rgb == rgb[:, ::-1]).all(), 'luminosità cornice', round(float((rgb[~m] @ [.299, .587, .114]).mean()), 1))
