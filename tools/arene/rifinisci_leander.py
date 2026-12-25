"""Ritocca gli sprite di Leander Sisk usciti da PixelLab.
Uso: python3 tools/arene/rifinisci_leander.py CARTELLA_PIXELLAB USCITA
CARTELLA_PIXELLAB e' Idle dello zip (con rotations/ e animations/), USCITA e' assets/sprites/cicala/Idle.
Copia tutto e corregge solo quello che serve; i frame da saltare o ripetere li sceglie SOLO in tools/motore/prepara_dati.py.
Descrizione in assets/sprites/cicala/STATO.md."""
import glob
import os
import shutil
import sys

import numpy as np
from PIL import Image

DA, A = sys.argv[1:3]
D = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
INIZIO = {"attesa": "calm_poised", "corsa": "light_fast_run", "attacco": "quick_lunge", "colpo": "takes_a_hit", "ko": "drops_the_sword", "vittoria": "slow_elegant", "guardia": "turns_sideways"}


def cartella(nome):
    return next(x for x in os.listdir(os.path.join(A, "animations")) if x.startswith(INIZIO[nome]))


def file(nome, d, i):
    return sorted(glob.glob(os.path.join(A, "animations", cartella(nome), d, "*.png")))[i]


def leggi(nome, d, i):
    return np.array(Image.open(file(nome, d, i)).convert("RGBA"))


def scrivi(nome, d, i, im):
    Image.fromarray(im).save(file(nome, d, i))


def gruppi(pieno):
    """Gruppi di pixel vicini, anche in diagonale, dal piu' grande."""
    visti, tutti = np.zeros_like(pieno), []
    for y, x in zip(*np.where(pieno)):
        if visti[y, x]:
            continue
        pila, g = [(y, x)], []
        visti[y, x] = True
        while pila:
            a, b = pila.pop()
            g.append((a, b))
            for i in range(max(0, a - 1), min(pieno.shape[0], a + 2)):
                for j in range(max(0, b - 1), min(pieno.shape[1], b + 2)):
                    if pieno[i, j] and not visti[i, j]:
                        visti[i, j] = True
                        pila.append((i, j))
        tutti.append(g)
    return sorted(tutti, key=len, reverse=True)


if os.path.isdir(A):
    shutil.rmtree(A)
shutil.copytree(DA, A)
rot = {d: np.array(Image.open(os.path.join(A, "rotations", d + ".png")).convert("RGBA")) for d in D}
tavola = np.unique(np.concatenate([im[im[..., 3] > 0][:, :3] for im in rot.values()]), axis=0).astype(int)

# 1. colori estranei (lama azzurra, elsa blu, puntini verdi e arancioni): il colore piu' vicino tra quelli del personaggio fermo.
#    Sulla lama e sull'elsa conta la luminosita', cosi' l'ombra resta
grigi = tavola[(np.ptp(tavola, axis=1) < 45) & (tavola[:, 0] <= tavola[:, 2] + 22)]
for nome in INIZIO:
    for d in D:
        for i, f in enumerate(sorted(glob.glob(os.path.join(A, "animations", cartella(nome), d, "*.png")))):
            im = np.array(Image.open(f).convert("RGBA"))
            c = im[..., :3].astype(int)
            lontano = np.zeros(im.shape[:2], bool)
            for y, x in zip(*np.where(im[..., 3] > 0)):
                dist = ((tavola - c[y, x]) ** 2).sum(1)
                r, g, b = c[y, x]
                strano = b > r + 45 or g > r + 30 or (r > b + 45 and y > 40 and nome != "ko")  # azzurro o blu, verde, arancione sotto il viso
                crema = r > 248 and b < r  # i lampi
                if dist.min() > 14 ** 2 and (strano or crema):
                    luce = c[y, x] @ np.array([0.3, 0.59, 0.11])
                    im[y, x, :3] = grigi[np.abs(grigi @ np.array([0.3, 0.59, 0.11]) - luce).argmin()]
                    lontano[y, x] = True
            if lontano.any():
                Image.fromarray(im).save(f)
            if lontano.sum() > 24:
                print(nome, d, i, "colori corretti:", int(lontano.sum()))

# 2. colpo subito a nord: lampi e raggi attorno alla testa nei frame 2-4, che non si usano (SOLO in prepara_dati.py)

# 3. pezzetti staccati nella posa di Contrappunto a sud; a nord-ovest la spada si piega o finisce sulla schiena: si usa la spada tesa dell'attacco
for i in range(1, 5):
    im = leggi("guardia", "south", i)
    for g in gruppi(im[..., 3] > 0)[1:]:
        for y, x in g:
            im[y, x] = 0
    scrivi("guardia", "south", i, im)
for i in (2, 3, 4):
    scrivi("guardia", "north-west", i, leggi("attacco", "north-west", 2))

# 4. corsa a nord-ovest: l'orecchio era diventato un blocchetto, si rimette quello del personaggio fermo
fermo = leggi("corsa", "north-west", 0)


def testa(im):
    """Riga piu' alta della testa (sopra le spalle non c'e' altro) e bordo destro dei capelli 7 righe sotto."""
    alto = np.where((im[:40, 40:70, 3] > 0).any(1))[0][0]
    x = 52
    while im[alto + 7, x, 3] and not (im[alto + 7, x, :3].astype(int).sum() < 60):
        x += 1
    return alto, x


def pelle(im):
    c = im.astype(int)
    return (im[..., 3] > 0) & (c[..., 0] > 200) & (c[..., 0] > c[..., 2] + 20)


a0, x0 = testa(fermo)
orecchio = [(y - a0, x - x0, fermo[y, x].copy()) for y in range(a0, a0 + 12) for x in range(x0, 80) if fermo[y, x, 3]]
for i in range(1, 7):
    im = leggi("corsa", "north-west", i)
    a, x = testa(im)
    m = pelle(im)
    m[:, :x] = False
    m[a + 12:] = False
    ys, xs = np.where(m)
    y0, y1 = ys.min() - 1, ys.max() + 1
    for y in range(y0, y1 + 2):  # toglie orecchio e contorno, a destra del bordo nero dei capelli
        q = x - 1
        while q < 90 and im[y, q, 3] and im[y, q, :3].astype(int).sum() >= 60 and not m[y, q]:
            q += 1
        if (im[y, q:, :3][im[y, q:, 3] > 0].astype(int).sum(1) >= 60).any() and not m[y].any():
            continue  # riga di soli capelli
        im[y, q + 1:] = 0
    for dy, dx, c in orecchio:
        if not im[a + dy, x + dx, 3] or im[a + dy, x + dx, :3].astype(int).sum() < 60:
            im[a + dy, x + dx] = c
    for g in gruppi(im[..., 3] > 0)[1:]:
        for y, x in g:
            im[y, x] = 0
    scrivi("corsa", "north-west", i, im)

# 5. corsa a sud, sud-est e nord: PixelLab muove spada e capelli ma non i piedi. Dal frame migliore si ricavano i passi:
#    fermo, un piede alzato, fermo, l'altro piede alzato (frame 1-4), con il busto che sale di 1 pixel


def passo(im, x0, x1, y0, su=4, busto=60):
    """Alza la gamba tra le colonne x0 e x1, dalla riga y0 in giu'; la suola resta piu' scura."""
    o = im.copy()
    g = im[y0:, x0:x1 + 1].copy()
    o[y0:, x0:x1 + 1] = 0
    dove = o[y0 - su:im.shape[0] - su, x0:x1 + 1]
    pieno = g[..., 3] > 0
    dove[pieno] = g[pieno]
    sotto = np.where(o[..., 3].any(1))[0][-1]
    for y in range(sotto - 14, sotto + 1):
        for x in range(x0, x1 + 1):
            if o[y, x, 3] and o[y, x, :3].astype(int).sum() > 90:
                o[y, x, :3] = o[y, x, :3] * 0.78
    o[:busto - 1] = o[1:busto].copy()
    return o


for d, sinistra, destra, y0 in (("south", (41, 54), (58, 73), 77), ("south-east", (43, 56), (57, 72), 78)):
    base = leggi("corsa", d, 4)
    for i, im in ((1, base), (2, passo(base, *sinistra, y0)), (3, base), (4, passo(base, *destra, y0))):
        scrivi("corsa", d, i, im)
base = leggi("corsa", "north", 4)
alzato = base.copy()
altro = base.copy()
altro[87:] = 0
altro[87:, 13:100] = base[87:, 13:100][:, ::-1]  # specchiati attorno alla colonna 56
piantati = base.copy()
piantati[87:, 57:] = 0
piantati[87:, 57:100] = altro[87:, 57:100]
for i, im in ((1, piantati), (2, alzato), (3, piantati), (4, altro)):
    if i in (2, 4):
        im = im.copy()
        im[:59] = im[1:60].copy()
    scrivi("corsa", "north", i, im)
