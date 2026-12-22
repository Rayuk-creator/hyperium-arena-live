"""Rifinisce la faccia dell'insegna gigante dal foglio PixelLab e ci scrive ZENIT in verticale.

Uso: python3 tools/arene/rifinisci_insegna.py FOGLIO.png PREFISSO_USCITA RIGA-COLONNA [...]

Il foglio del 22 dicembre 2026 ha celle 40 × 96. Per ogni cella:
1. si ritaglia la faccia (la parte piena) e si toglie la colonna centrale se la larghezza è dispari, così le lettere sono centrate;
2. si cercano i 5 riquadri spenti e si controlla che siano 5;
3. in ogni riquadro si scrive una lettera 8 × 11, di un colore solo, LETTERA, usato soltanto lì:
   nel motore quel colore è la maschera per accensione, sfarfallio e bagliore.
Si ferma se restano pixel trasparenti.
"""
import sys
import numpy as np
from PIL import Image

LETTERA, SCURO = (62, 224, 208), 40
LETTERE = {  # 8 × 11, strette: le facce si vedono sempre inclinate di almeno 30° e quelle larghe (18) sembravano «NWZHT»
'Z': ['########', '########', '......##', '.....##.', '....##..', '...##...', '..##....', '.##.....', '##......', '########', '########'],
'E': ['########', '########', '##......', '##......', '######..', '######..', '##......', '##......', '##......', '########', '########'],
'N': ['##....##', '###...##', '###...##', '####..##', '##.#..##', '##.##.##', '##..#.##', '##..####', '##...###', '##...###', '##....##'],
'I': ['..####..', '..####..', '...##...', '...##...', '...##...', '...##...', '...##...', '...##...', '...##...', '..####..', '..####..'],
'T': ['########', '########', '...##...', '...##...', '...##...', '...##...', '...##...', '...##...', '...##...', '...##...', '...##...'],
}
src, out, *celle = sys.argv[1:]
foglio = np.array(Image.open(src).convert('RGBA')).astype(int)

for nome in celle:
    r, c = (int(v) - 1 for v in nome.split('-'))
    q = foglio[r*96:(r+1)*96, c*40:(c+1)*40]
    ys, xs = np.where(q[..., 3] > 0)
    q = q[ys.min():ys.max()+1, xs.min():xs.max()+1]
    if q.shape[1] % 2: q = np.delete(q, q.shape[1]//2, axis=1)
    h, w = q.shape[:2]
    assert (q[..., 3] == 255).all(), f'{nome}: {(q[..., 3] < 255).sum()} pixel trasparenti nella cornice'
    f = q[..., :3].copy()
    buio = (f @ [.299, .587, .114] < SCURO)[:, w//2-8:w//2+8].all(1)
    riquadri, y = [], 0
    while y < h:
        if buio[y]:
            y0 = y
            while y < h and buio[y]: y += 1
            if y - y0 >= 11: riquadri.append((y0, y - 1))
        y += 1
    assert len(riquadri) == 5, f'{nome}: riquadri trovati {len(riquadri)}'
    x0 = w//2 - 4
    for (a, b), ch in zip(riquadri, 'ZENIT'):
        m = np.array([[p == '#' for p in riga] for riga in LETTERE[ch]])
        assert m.shape == (11, 8), ch
        # centrata nella parte blu, senza contare il filo nero sopra e sotto
        interno = [y for y in range(a, b + 1) if f[y, w//2, 2] > 30]
        y0 = interno[0] + (len(interno) - 11)//2
        f[y0:y0+11, x0:x0+8][m] = LETTERA
        print('  ', ch, 'riquadro', (a, b), 'blu', (interno[0], interno[-1]), 'lettera', (y0, y0 + 10))
    Image.fromarray(np.dstack([f, np.full((h, w), 255)]).astype(np.uint8), 'RGBA').save(f'{out}-{nome}.png')
    R, G, B = f[..., 0], f[..., 1], f[..., 2]
    print(nome, f'{w} × {h}', 'gialli/viola/rossi', ((R > 120) & (G > 110) & (B < np.minimum(R, G)*.6)).sum(), ((B > 90) & (R > 90) & (G < np.minimum(R, B)*.7)).sum(), ((R > 60) & (G < R*.75)).sum(),
          'pixel lettere', (f == LETTERA).all(2).sum(), 'già nel foglio', (q[..., :3] == LETTERA).all(2).sum())
