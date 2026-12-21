"""Trapianta i danni da un foglio PixelLab (celle 40 × 32) sulla faccia intatta 32 × 32, così il contorno resta identico.

Uso: python3 tools/arene/trapianta_danni.py FOGLIO.png INTATTA.png lato|coperchio PREFISSO_USCITA RIGA-COLONNA [...]
Per il lato allinea sulla maniglia; per il coperchio sul centro. Copia solo i pixel che si staccano dal pannello
(differenza > 24) e li mette solo dove l'intatta ha il colore del pannello (bordo, chiusure e maniglia restano).
Salva PREFISSO-RIGA-COLONNA.png e PREFISSO-foglio.png (anteprima ingrandita)."""
import sys
import numpy as np
from PIL import Image, ImageDraw
src, base_f, tipo, out = sys.argv[1:5]
celle = sys.argv[5:]
im = np.array(Image.open(src).convert('RGBA')).astype(int)
base = np.array(Image.open(base_f).convert('RGBA')).astype(int)
brgb = base[:,:,:3]
# colore del pannello dell'intatto = il più frequente
vals, cnt = np.unique(brgb.reshape(-1,3), axis=0, return_counts=True)
pannello = vals[cnt.argmax()]
dest_ok = (np.abs(brgb - pannello).sum(2) == 0)
if tipo == 'lato':
    maniglia = brgb[13:23, 10:21]
res = {}
for nome in celle:
    r, c = map(int, nome.split('-'))
    cell = im[(r-1)*32:r*32, (c-1)*40:c*40]
    a = cell[:,:,3]; rgb = cell[:,:,:3]
    ys, xs = np.nonzero(a > 0)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    if tipo == 'lato':
        best = None
        for dy in range(0, 32-10+1):
            for dx in range(0, 40-11+1):
                w = rgb[dy:dy+10, dx:dx+11]
                if (a[dy:dy+10, dx:dx+11] < 255).any(): continue
                d = np.abs(w - maniglia).sum()
                if best is None or d < best[0]: best = (d, dy, dx)
        oy, ox = best[1]-13, best[2]-10          # cella = base + offset
        zona = (slice(y0+11, y1-3), slice(x0+5, x1-4))   # sotto le chiusure, dentro il bordo
    else:
        oy = round((y0+y1)/2 - 15.5); ox = round((x0+x1)/2 - 15.5)
        zona = (slice(y0+4, y1-3), slice(x0+4, x1-3))
    interno = rgb[zona]; ai = a[zona]
    v, n = np.unique(interno[ai == 255].reshape(-1,3), axis=0, return_counts=True)
    base_out = v[n.argmax()]
    delta = pannello - base_out
    nuovo = base.copy()
    ys_, xs_ = zona
    for y in range(ys_.start, ys_.stop):
        for x in range(xs_.start, xs_.stop):
            if a[y,x] < 255: continue
            p = rgb[y,x]
            if np.abs(p - base_out).sum() <= 24: continue
            if tipo == 'lato' and np.abs(p - rgb[y,x]).sum()==0:
                pass
            by, bx = y-oy, x-ox
            if 0 <= by < 32 and 0 <= bx < 32 and dest_ok[by,bx]:
                nuovo[by,bx,:3] = np.clip(p + delta, 0, 255)
    res[nome] = nuovo.astype(np.uint8)
    print(nome, 'offset', oy, ox, 'pannello uscita', base_out, 'pixel danno', int((nuovo != base).any(2).sum()))
k = 6
cols = 6; rows = (len(res)+cols-1)//cols
sheet = Image.new('RGBA', (cols*(32*k+8), rows*(32*k+20)), (30,30,30,255))
d = ImageDraw.Draw(sheet)
for i,(nome,arr) in enumerate(res.items()):
    x = (i%cols)*(32*k+8); y = (i//cols)*(32*k+20)
    sheet.paste(Image.fromarray(arr).resize((32*k,32*k), Image.NEAREST), (x, y+18))
    d.text((x+2, y+2), nome, fill=(255,255,255,255))
    Image.fromarray(arr).save(f'{out}-{nome}.png')
sheet.save(out + '-foglio.png')
