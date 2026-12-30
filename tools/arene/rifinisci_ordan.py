"""Ritocca gli sprite di Ordan-13 usciti da PixelLab.
Uso: python3 tools/arene/rifinisci_ordan.py CARTELLA_DELLO_ZIP/massive_towering_bio assets/sprites/colosso-innestato/Idle
Copia tutto (la cartella d'uscita viene rifatta) e corregge solo quello che serve; i frame da saltare o ripetere li sceglie SOLO
in tools/motore/prepara_dati.py. Descrizione in assets/sprites/colosso-innestato/STATO.md."""
import glob
import os
import shutil
import sys

import numpy as np
from PIL import Image

DA, A = sys.argv[1:3]
INIZIO = {"corsa": "heavy_powerful", "attacco": "pulls_his_right"}
VICINI = [(a, b) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]


def file(nome, d, i):
    c = next(x for x in os.listdir(os.path.join(A, "animations")) if x.startswith(INIZIO[nome]))
    return sorted(glob.glob(os.path.join(A, "animations", c, d, "*.png")))[i]


def leggi(nome, d, i):
    return np.array(Image.open(file(nome, d, i)).convert("RGBA"))


def scrivi(nome, d, i, im):
    Image.fromarray(im).save(file(nome, d, i))


def stacca(im):
    """Toglie i pezzetti staccati dal corpo: tiene solo il gruppo piu' grande."""
    m, visti, tutti = im[..., 3] > 0, np.zeros(im.shape[:2], bool), []
    for y, x in zip(*np.where(m)):
        if visti[y, x]:
            continue
        pila, g = [(y, x)], []
        visti[y, x] = True
        while pila:
            a, b = pila.pop()
            g.append((a, b))
            for i, j in VICINI:
                i, j = a + i, b + j
                if 0 <= i < m.shape[0] and 0 <= j < m.shape[1] and m[i, j] and not visti[i, j]:
                    visti[i, j] = True
                    pila.append((i, j))
        tutti.append(g)
    for g in sorted(tutti, key=len, reverse=True)[1:]:
        for a, b in g:
            im[a, b] = 0
    return im


def riempi(im, m):
    """I pixel in m prendono il colore piu' frequente tra i vicini gia' a posto, dal bordo verso l'interno. Chi confina quasi solo con il vuoto sparisce."""
    m = m.copy()
    while m.any():
        nuovi = {}
        for y, x in zip(*np.where(m)):
            v = [tuple(im[y + a, x + b]) for a, b in VICINI if not m[y + a, x + b]]
            pieni = [c for c in v if c[3]]
            if v:
                nuovi[y, x] = (0, 0, 0, 0) if len(pieni) < len(v) - len(pieni) else max(sorted(set(pieni)), key=pieni.count)
        for (y, x), c in nuovi.items():
            im[y, x] = c
            m[y, x] = False
    return im


def bianco(im, soglia):
    return (im[..., :3].min(-1) >= soglia) & (im[..., 3] > 0)


shutil.rmtree(A, ignore_errors=True)
shutil.copytree(DA, A)

# corsa a nord: chiazze bianche sulle cosce e sui polpacci; prendono il grigio chiaro dei muscoli
for i in range(1, 7):
    im = leggi("corsa", "north", i)
    m = bianco(im, 200)
    m[:57] = False  # sopra i fianchi i chiari sono giusti: spine, colonna, muscoli
    im[m] = (176, 192, 194, 255)
    scrivi("corsa", "north", i, im)
# corsa a sud-ovest: una riga di pixel rossi sul ventre
im = leggi("corsa", "south-west", 6)
c = im.astype(int)
scrivi("corsa", "south-west", 6, riempi(im, (c[..., 0] > c[..., 1] + 60) & (im[..., 3] > 0)))
# pugno: via i lampi dai frame che si usano. A sud il lampo passa sopra il braccio teso
im = leggi("attacco", "south", 7)
im[:, :28] = 0  # la coda del lampo, oltre il pugno
im = stacca(im)
m = bianco(im, 205)
m[:48] = m[62:] = False
m[:, 74:] = False
scrivi("attacco", "south", 7, stacca(riempi(im, m)))
for d, i in (("south", 8), ("east", 6), ("south-west", 5), ("north-west", 6), ("north-east", 6), ("south-east", 6), ("south-east", 3)):
    scrivi("attacco", d, i, stacca(leggi("attacco", d, i)))
