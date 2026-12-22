"""Ricostruisce il pannello della vetrata olografica (60 × 48) dal foglio PixelLab.

Uso: python3 tools/arene/ricostruisci_vetrata.py FOGLIO.png PREFISSO_USCITA RIGA-COLONNA [...]
     [--crepa FOGLIO_DISTRIBUTORE_DANNEGGIATO.png]

PixelLab (foglio 256 × 192, celle 64 × 48, pannello 58 × 42) non ha disegnato la cornice e la trama è spezzata.
Dal foglio si prendono i colori e la posizione delle celle illuminate; qui si disegnano:
- cornice di metallo di 3 pixel con staffe agli angoli, simmetrica;
- filo ciano di 1 pixel subito dentro la cornice (come nella cella 2-4);
- trama a nido d'ape regolare (passo 18 × 10 pixel, linee da 1 pixel);
- esagoni accesi dove la cella di PixelLab è più luminosa.

Con --crepa salva anche PREFISSO-incrinata.png (lampo di rottura): la prima cella scelta con la ragnatela della
cella 2-3 del distributore danneggiato (disegno di PixelLab), girata di 90 gradi e centrata, in ciano chiarissimo.
"""
import sys
import numpy as np
from PIL import Image

W, H, B = 60, 48, 3
FONDO, LINEA, FILO, CREPA = (2, 32, 38), (62, 140, 146), (92, 190, 198), (206, 244, 247)
ACCESI = [(20, 82, 90), (34, 122, 132)]                      # riempimento debole e forte
METALLO = {'s': (18, 22, 28), 'm': (44, 50, 58), 'c': (70, 78, 88), 'l': (112, 120, 130)}
PX, PY, H_LATO = 9, 10, 3                                    # passo tra colonne, altezza, mezzo lato orizzontale

args = sys.argv[1:]
crepa = args.pop(args.index('--crepa') + 1) if '--crepa' in args else None
src, out, *celle = [a for a in args if a != '--crepa']
foglio = np.array(Image.open(src).convert('RGBA')).astype(float)


def centri():
    for k in range(-4, 5):
        for j in range(-4, 5):
            yield k, j, 29 + k * PX, 26 + j * PY + (PY // 2 if k % 2 else 0)


def bordo(cx, cy):
    p = [(cx + i, cy + s * 5) for i in range(-H_LATO, H_LATO + 1) for s in (-1, 1)]
    for d, x in ((4, 4), (3, 4), (2, 5), (1, 5)):
        p += [(cx + a * x, cy + b * d) for a in (-1, 1) for b in (-1, 1)]
    return p + [(cx - 6, cy), (cx + 6, cy)]


def dentro(cx, cy):
    lim = {0: 5, 1: 4, 2: 4, 3: 3, 4: 3}
    return [(cx + i, cy + d) for d in range(-4, 5) for i in range(-lim[abs(d)], lim[abs(d)] + 1)]


def interno(x, y):
    return B < x < W - 1 - B and B < y < H - 1 - B


def salva(im, nome):
    Image.fromarray(np.dstack([im, np.full((H, W), 255)]).astype(np.uint8), 'RGBA').save(f'{out}-{nome}.png')


prima = None
for nome in celle:
    r, c = (int(v) - 1 for v in nome.split('-'))
    q = foglio[r*48+3:r*48+44, c*64+3:c*64+61]
    lum = (q[..., :3] @ [.299, .587, .114]) * (q[..., 3] > 0)
    im = np.zeros((H, W, 3), int); im[:] = FONDO
    val = []
    for k, j, cx, cy in centri():
        pt = [(x, y) for x, y in dentro(cx, cy) if interno(x, y)]
        if len(pt) < 40:
            continue                                         # si accendono solo esagoni interi
        v = np.median([lum[min(40, (y-B)*41//42), min(57, (x-B)*58//54)] for x, y in pt])
        val.append((v, cx, cy))
    accesi = {(cx, cy): (1 if v > 85 else 0) for v, cx, cy in val if v > 48}
    for (cx, cy), l in accesi.items():
        for x, y in dentro(cx, cy):
            im[y, x] = ACCESI[l]
    for _, _, cx, cy in centri():
        for x, y in bordo(cx, cy):
            if interno(x, y):
                im[y, x] = LINEA
    im[B, B:W-B] = im[H-1-B, B:W-B] = FILO
    im[B:H-B, B] = im[B:H-B, W-1-B] = FILO
    for i, t in enumerate('scm'):
        im[i, i:W-i] = im[H-1-i, i:W-i] = METALLO[t]
        im[i:H-i, i] = im[i:H-i, W-1-i] = METALLO[t]
    for y0, sy in ((0, 1), (H-1, -1)):                       # staffe agli angoli
        for x0, sx in ((0, 1), (W-1, -1)):
            for d in range(1, 8):
                im[y0 + sy, x0 + sx*d] = im[y0 + sy*d, x0 + sx] = METALLO['l']
                im[y0 + sy*2, x0 + sx*max(d, 2)] = im[y0 + sy*max(d, 2), x0 + sx*2] = METALLO['c']
            im[y0 + sy*2, x0 + sx*2] = METALLO['s']
    salva(im, nome)
    prima = im if prima is None else prima
    print(nome, 'esagoni accesi', len(accesi), 'luminosità', round(float((im @ [.299, .587, .114]).mean()), 1), sorted(round(v) for v, *_ in val)[-6:])

if crepa:
    d = np.array(Image.open(crepa).convert('RGBA')).astype(int)
    st = np.stack([d[r*64:(r+1)*64, c*40:(c+1)*40, :3] for r in range(4) for c in range(4)])
    cella = st[6]                                            # cella 2-3
    segno = ((cella - np.median(st, axis=0)).sum(2) > 150)[3:45, 3:30]
    segno = np.rot90(segno)                                  # 27 × 42
    y0, x0 = (H - segno.shape[0]) // 2, (W - segno.shape[1]) // 2
    im = prima.copy()
    im[y0:y0+segno.shape[0], x0:x0+segno.shape[1]][segno] = CREPA
    salva(im, 'incrinata')
    print('incrinata', int(segno.sum()), 'pixel di crepa')
