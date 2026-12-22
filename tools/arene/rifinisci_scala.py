"""Rifinisce le facce della scala (32 × 64) dal foglio PixelLab.

Uso: python3 tools/arene/rifinisci_scala.py FOGLIO.png PREFISSO_USCITA RIGA-COLONNA [...]

Il foglio del 22 dicembre 2026 ha celle 40 × 64, scala larga 24 (x 8-31), staffe comprese 30. Per ogni cella:
1. si prendono le 32 colonne centrali (x 4-35): niente ridimensionamento, nessuna colonna tolta;
2. montanti: ogni riga ripresa dalla cella; pioli: quelli di PixelLab (7) rimessi a passo regolare, 8 pioli alti 3, uno ogni 8 pixel
   (l'ottavo ripete il secondo), così ogni livello da 32 ha 4 pioli;
3. le staffe, se ci sono, si allineano al primo e all'ultimo piolo;
4. le macchie di ruggine diventano grigie (niente arancione nell'arena);
5. dietro, un pannello scuro pieno con bordo di 1 pixel e un'ombra di contatto di 1 pixel sotto i pioli.
"""
import sys
import numpy as np
from PIL import Image

PANNELLO, BORDO, OMBRA = (30, 34, 42), (16, 19, 26), (18, 21, 29)
src, out, *celle = sys.argv[1:]
foglio = np.array(Image.open(src).convert('RGBA')).astype(int)

for nome in celle:
    r, c = (int(v) - 1 for v in nome.split('-'))
    q = foglio[r*64:(r+1)*64, c*40+4:c*40+36]
    rgb = q[..., :3].copy()
    lum = rgb @ [.299, .587, .114]
    pieno = (q[..., 3] > 0) & (lum > 45)            # il contorno scuro di PixelLab si perde nel pannello
    caldo = rgb[..., 0] - rgb[..., 2] > 2
    rgb[caldo] = np.round(lum[caldo])[:, None]
    # righe dei pioli nella colonna centrale
    righe = [y for y in range(64) if pieno[y, 16]]
    inizi = [y for y in righe if y - 1 not in righe]
    assert len(inizi) == 7, f'{nome}: pioli trovati {len(inizi)}'
    scelti = inizi + [inizi[1]]
    f = np.empty((64, 32, 3), int); f[:] = PANNELLO
    f[0], f[-1], f[:, 0], f[:, -1] = BORDO, BORDO, BORDO, BORDO
    for x in [*range(4, 8), *range(24, 28)]:        # montanti
        assert pieno[:, x].all(), f'{nome}: montante bucato in x {x}'
        f[:, x] = rgb[:, x]
    for k, y0 in enumerate(scelti):                 # pioli
        y = 3 + 8*k
        f[y:y+3, 8:24] = rgb[y0:y0+3, 8:24]
        assert pieno[y0:y0+3, 8:24].all(), f'{nome}: piolo {k+1} bucato'
        f[y+3, 8:24] = OMBRA
    for y0, y in ((0, 0), (54, 56)):                # staffe
        for dy in range(8):
            for x in [*range(1, 4), *range(28, 31)]:
                if pieno[y0+dy, x]: f[y+dy, x] = rgb[y0+dy, x]
    Image.fromarray(np.dstack([f, np.full((64, 32), 255)]).astype(np.uint8), 'RGBA').save(f'{out}-{nome}.png')
    R, G, B = f[..., 0], f[..., 1], f[..., 2]
    print(nome, 'pioli originali a y', inizi, 'ruggine tolta', (caldo & pieno).sum(),
          'gialli/viola/rossi', ((R > 120) & (G > 110) & (B < np.minimum(R, G)*.6)).sum(), ((B > 90) & (R > 90) & (G < np.minimum(R, B)*.7)).sum(), ((R > 60) & (G < R*.75)).sum(),
          'luminosità', round(float((f @ [.299, .587, .114]).mean()), 1))
