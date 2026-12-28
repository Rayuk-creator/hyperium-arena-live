# Ritocca gli sprite di Dulcie Marr usciti da PixelLab: toglie la macchia a forma di occhio dalla schiena (nord, nord-est, nord-ovest) e quattro pixel malva a sud-ovest.
# Uso: python3 tools/arene/rifinisci_dulcie.py CARTELLA_DELLO_ZIP/Idle USCITA/Idle      (per ora solo le 8 direzioni ferme)
import os, sys
from PIL import Image
DA, A = sys.argv[1:3]; ROSA, OMBRA = (252, 137, 180, 255), (203, 63, 127, 255)
OCCHIO = {'north': (38, 23, 42, 28), 'north-east': (31, 24, 35, 28), 'north-west': (43, 24, 47, 28)} # riquadro della macchia: x0, y0, x1, y1 (estremi esclusi)
os.makedirs(A + '/rotations', exist_ok=True)
for f in sorted(os.listdir(DA + '/rotations')):
    s = Image.open(f'{DA}/rotations/{f}').convert('RGBA'); p = s.load(); v = f[:-4]; n = 0
    if v in OCCHIO:
        x0, y0, x1, y1 = OCCHIO[v]
        for x in range(x0, x1):
            for y in range(y0, y1):
                r, g, b, a = p[x, y]
                if a and not (r > g + 60 and r > 180): p[x, y] = ROSA; n += 1 # tutto quello che non è già rosa
    for x in range(s.width):
        for y in range(s.height):
            if p[x, y] == (157, 75, 139, 255): p[x, y] = OMBRA; n += 1
    s.save(f'{A}/rotations/{f}'); print(v, n)
