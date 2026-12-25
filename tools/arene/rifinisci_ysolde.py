"""Ritocca gli sprite di Ysolde Kray usciti da PixelLab.

Uso: python3 tools/arene/rifinisci_ysolde.py CARTELLA_PIXELLAB USCITA [scambia]
CARTELLA_PIXELLAB e' Idle dello zip (con rotations/ e animations/), USCITA e' assets/sprites/occhio-cremisi/Idle.
Con «scambia» est e ovest si scambiano (nel personaggio del 26 dicembre 2026, ore 00:34, le caselle erano invertite).
Le animazioni gia' presenti in USCITA e assenti nello zip restano dove sono. I frame da usare li sceglie SOLO in
tools/motore/prepara_dati.py. Descrizione in assets/sprites/occhio-cremisi/STATO.md.
"""
import glob
import os
import sys
import numpy as np
from PIL import Image
DA, A = sys.argv[1:3]
SCAMBIA = "scambia" in sys.argv[3:]
D = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
S = dict(zip(D, ["south", "south-west", "west", "north-west", "north", "north-east", "east", "south-east"])) if SCAMBIA else {d: d for d in D}
leggi = lambda p: np.array(Image.open(p).convert("RGBA"))
h = lambda c: tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
def metti(a, d):
    for (x, y), c in d.items():
        a[y, x] = h(c)
def ai_colori(a, tavola):
    """Ogni pixel prende il colore piu' vicino tra quelli del personaggio fermo nella stessa direzione."""
    m = a[..., 3] > 0; p = a[m][:, :3].astype(int)
    v = ((p[:, None] - tavola[None]) ** 2 * (2, 4, 3)).sum(-1).argmin(1)
    n = int((tavola[v] != p).any(1).sum()); b = np.zeros_like(a)
    b[m] = np.c_[tavola[v], np.full(len(p), 255)]
    return b, n
def pulisci(a):
    """Toglie i pixel chiari attaccati per un lato solo, fuori dal contorno nero."""
    m = np.pad(a[..., 3] > 0, 1)
    v = m[:-2, 1:-1].astype(int) + m[2:, 1:-1] + m[1:-1, :-2] + m[1:-1, 2:]
    a[(a[..., 3] > 0) & (v <= 1) & (a[..., :3].max(-1) > 40)] = 0
def piedi_fermi(a, primo, x0, x1, y0):
    """Sotto l'orlo del cappotto rimette stivali del primo frame, cosi' da ferma non fa passi."""
    r = a[..., :3].astype(int); orlo = (a[..., 3] > 0) & (r[..., 0] > 70) & (r[..., 0] > 1.7 * r[..., 1])
    for x in range(x0, x1):
        q = np.where(orlo[:y0 + 3, x])[0]
        if len(q) == 0: continue
        for y in range(q.max() + 2, a.shape[0]):
            a[y, x] = primo[y, x] if y > y0 else primo[y0 + 1, x]   # sopra: la gamba continua, tra le gambe resta vuoto
OCCHIO = {1: {(48, 32): "28356f", (49, 32): "81d5db"}, 2: {(48, 33): "28356f", (49, 33): "81d5db"}}
for cart in sorted(glob.glob(os.path.join(DA, "animations", "*"))):
    nome = os.path.basename(cart)
    for d in D:
        if not os.path.isdir(os.path.join(cart, S[d])): continue
        tavola = np.unique(leggi(os.path.join(A, "rotations", d + ".png")).reshape(-1, 4), axis=0)
        tavola = tavola[tavola[:, 3] > 0][:, :3].astype(int)
        fuori = os.path.join(A, "animations", nome, d); os.makedirs(fuori, exist_ok=True); tot = 0
        for i, f in enumerate(sorted(glob.glob(os.path.join(cart, S[d], "*.png")))):
            a = leggi(f)
            if i == 0: primo = a.copy()
            else: a, n = ai_colori(a, tavola); pulisci(a); tot += n
            if nome.startswith("calm_watchful"):
                if d == "west" and i in OCCHIO: metti(a, OCCHIO[i])
                if d == "north-east" and i in (1, 2): piedi_fermi(a, primo, 36, 70, 79)
            Image.fromarray(a).save(os.path.join(fuori, os.path.basename(f)))
        print(nome[:14], d, "pixel riportati ai colori:", tot)
