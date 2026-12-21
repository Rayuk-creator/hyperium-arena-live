"""Trapianta i danni da un foglio PixelLab del muretto (celle 64 × 40) sulla faccia intatta approvata, così il contorno resta identico.

Uso: python3 tools/arene/trapianta_danni_muretto.py FOGLIO.png INTATTA.png INTATTA_ORIGINALE.png PREFISSO_USCITA RIGA-COLONNA [...]

INTATTA.png          faccia intatta approvata (64 × 40, cornice e giunture già riempite)
INTATTA_ORIGINALE.png la stessa cella com'era uscita da PixelLab (con cornice e giunture trasparenti):
                      serve a sapere dove sono le piastre e ad allineare le celle danneggiate

Per ogni cella: allinea la sagoma delle piastre (pixel opachi) su quella dell'intatto (spostamento fino a ±3 pixel),
prende i pixel che si staccano dal colore della piastra (differenza > 24) e li copia solo dove l'intatto ha il
colore della piastra (rivetti, filo chiaro delle piastre, cornice e giunture restano quelli approvati).
Corregge la differenza di tono tra le due uscite. Salva PREFISSO-RIGA-COLONNA.png e PREFISSO-foglio.png (anteprima ×6).
"""
import sys
import numpy as np
from PIL import Image

src, base_f, orig_f, out = sys.argv[1:5]
celle = sys.argv[5:]
W, H = 64, 40
im = np.array(Image.open(src).convert('RGBA')).astype(int)
base = np.array(Image.open(base_f).convert('RGBA')).astype(int)
orig = np.array(Image.open(orig_f).convert('RGBA')).astype(int)
brgb = base[:, :, :3]
piastre_b = orig[:, :, 3] == 255
vals, cnt = np.unique(brgb[piastre_b].reshape(-1, 3), axis=0, return_counts=True)
pannello = vals[cnt.argmax()]
dest_ok = piastre_b & (np.abs(brgb - pannello).sum(2) <= 30)

res = {}
for nome in celle:
    r, c = map(int, nome.split('-'))
    cell = im[(r-1)*H:r*H, (c-1)*W:c*W]
    a = cell[:, :, 3]; rgb = cell[:, :, :3]
    opaco = a == 255
    best = None
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            sp = np.zeros_like(opaco)
            ys = slice(max(0, dy), H + min(0, dy)); yd = slice(max(0, -dy), H + min(0, -dy))
            xs = slice(max(0, dx), W + min(0, dx)); xd = slice(max(0, -dx), W + min(0, -dx))
            sp[yd, xd] = opaco[ys, xs]          # sp[y, x] = opaco[y+dy, x+dx]
            d = (sp != piastre_b).sum()
            if best is None or d < best[0]:
                best = (d, dy, dx)
    _, dy, dx = best
    v, n = np.unique(rgb[opaco].reshape(-1, 3), axis=0, return_counts=True)
    base_out = v[n.argmax()]
    delta = pannello - base_out
    nuovo = base.copy()
    for y in range(H):
        for x in range(W):
            sy, sx = y + dy, x + dx
            if not (0 <= sy < H and 0 <= sx < W) or not dest_ok[y, x] or a[sy, sx] < 255:
                continue
            p = rgb[sy, sx]
            if np.abs(p - base_out).sum() <= 24:
                continue
            nuovo[y, x, :3] = np.clip(p + delta, 0, 255)
    res[nome] = nuovo.astype(np.uint8)
    Image.fromarray(res[nome], 'RGBA').save(f'{out}-{nome}.png')
    print(nome, 'spostamento', dy, dx, 'scarto sagoma', best[0], 'pannello uscita', base_out,
          'pixel di danno', int((nuovo != base).any(2).sum()))

k = 6
cols = min(4, len(res)); rows = (len(res) + cols - 1) // cols
fg = Image.new('RGBA', (cols*(W+4)*k, rows*(H+4)*k), (20, 22, 30, 255))
for i, (nome, arr) in enumerate(res.items()):
    fg.paste(Image.fromarray(arr, 'RGBA').resize((W*k, H*k), Image.NEAREST), ((i % cols)*(W+4)*k, (i//cols)*(H+4)*k))
fg.save(f'{out}-foglio.png')
