"""Ritocca gli sprite di Tibor Hask usciti da PixelLab: toglie lampi e scintille da attacco e corsa.
Uso: python3 tools/arene/rifinisci_tibor.py CARTELLA_PIXELLAB USCITA
CARTELLA_PIXELLAB e' massive_old_champion dello zip (con animations/), USCITA e' assets/sprites/crisalide/Idle.
Copia tutte le animazioni e corregge solo i frame elencati qui sotto; quelli con il lampo sul corpo non si
toccano, li salta SOLO in tools/motore/prepara_dati.py. Descrizione in assets/sprites/crisalide/STATO.md."""
import glob
import os
import shutil
import sys

import numpy as np
from PIL import Image

NERO = (5, 5, 12, 255)


def macchie(m):
    """Gruppi di pixel vicini (anche in diagonale)."""
    visti, tutti = np.zeros_like(m), []
    for y, x in zip(*np.where(m)):
        if visti[y, x]:
            continue
        pila, g = [(y, x)], []
        visti[y, x] = True
        while pila:
            a, b = pila.pop()
            g.append((a, b))
            for i in range(max(0, a - 1), min(m.shape[0], a + 2)):
                for j in range(max(0, b - 1), min(m.shape[1], b + 2)):
                    if m[i, j] and not visti[i, j]:
                        visti[i, j] = True
                        pila.append((i, j))
        tutti.append(g)
    return sorted(tutti, key=len, reverse=True)


def solo_corpo(a):
    """Toglie quello che non tocca il corpo."""
    for g in macchie(a[..., 3] > 0)[1:]:
        for y, x in g:
            a[y, x] = 0


def bianchi(a, soglia=235):
    return (a[..., 3] > 0) & (a[..., :3].min(2) >= soglia)


def riempi(a, m):
    """Dentro il disegno: ogni pixel di m prende il colore del vicino pieno, dal bordo verso il centro."""
    m = m.copy()
    while m.any():
        fatti = []
        for y, x in zip(*np.where(m)):
            v = [tuple(a[y + i, x + j]) for i, j in ((0, -1), (0, 1), (-1, 0), (1, 0)) if not m[y + i, x + j] and a[y + i, x + j, 3]]
            if v:
                fatti.append((y, x, max(v, key=lambda c: (v.count(c), sum(map(int, c[:3]))))))
        if not fatti:
            break
        for y, x, c in fatti:
            a[y, x] = c
            m[y, x] = False


def scintille(a, contorno=False):
    """Bianco che tocca lo sfondo: via. Con contorno=True il bianco intorno alla lama torna nero."""
    b = bianchi(a)
    a[b] = NERO if contorno else 0
    if contorno:  # restano neri solo i pixel attaccati alla lama o al corpo, su un solo strato
        pieno = (a[..., 3] > 0) & ~b
        for y, x in zip(*np.where(b)):
            if not pieno[y - 1:y + 2, x - 1:x + 2].any():
                a[y, x] = 0
    solo_corpo(a)


def allinea(a, r, zona):
    """Spostamento verticale e orizzontale che sovrappone meglio la zona di r (posa ferma) ad a."""
    y0, y1, x0, x1 = zona
    p, migliore = r[y0:y1, x0:x1].astype(int), None
    for dy in range(-6, 7):
        for dx in range(-3, 4):
            q = a[y0 + dy:y1 + dy, x0 + dx:x1 + dx].astype(int)
            e = np.abs(p - q).sum(2).clip(0, 120).sum()
            if migliore is None or e < migliore[0]:
                migliore = (e, dy, dx)
    return migliore


def main(da, a_):
    fuori = os.path.join(a_, "animations")
    if os.path.isdir(fuori):
        shutil.rmtree(fuori)
    shutil.copytree(os.path.join(da, "animations"), fuori)
    nome = lambda inizio: next(x for x in os.listdir(fuori) if x.startswith(inizio))
    att, cor = nome("wide_horizontal"), nome("heavy_armored_run")

    def ritocca(cart, d, i, f):
        p = os.path.join(fuori, cart, d, f"frame_{i:03d}.png")
        a = np.array(Image.open(p).convert("RGBA"))
        f(a)
        a[a[..., 3] == 0] = 0
        Image.fromarray(a).save(p)

    for i in range(2, 7):
        ritocca(att, "east", i, lambda a: scintille(a, True))
    ritocca(att, "south-east", 4, scintille)
    for i in (3, 4, 5):
        ritocca(att, "south-west", i, scintille)
    for i in (3, 4):
        ritocca(att, "north-west", i, scintille)
    ritocca(att, "west", 7, scintille)
    ritocca(att, "west", 6, lambda a: riempi(a, bianchi(a, 225)))
    ritocca(att, "north", 5, solo_corpo)

    # corsa a nord-est: guscio, elmo e spalla sono rigidi, si riprendono dalla posa ferma; scintille ciano e punte nere via
    fermo = np.array(Image.open(os.path.join(fuori, cor, "north-east", "frame_000.png")).convert("RGBA"))
    zone = [(18, 82, 20, 59), (13, 53, 59, 82)]  # guscio; elmo e spalla (righe, colonne)

    def corsa(a):
        for z in zone:
            e, dy, dx = allinea(a, fermo, z)
            y0, y1, x0, x1 = z
            pezzo = fermo[y0:y1, x0:x1]
            sotto = a[y0 + dy:y1 + dy, x0 + dx:x1 + dx]
            if x0 < 30:  # gambe: sotto il guscio resta la corsa
                tieni = np.zeros(pezzo.shape[:2], bool)
                tieni[y1 - y0 - 8:] = (pezzo[y1 - y0 - 8:, :, 3] == 0) | (pezzo[y1 - y0 - 8:, :, 0].astype(int) > pezzo[y1 - y0 - 8:, :, 1])
                pezzo = np.where(tieni[..., None], sotto, pezzo)
                a[:y1 + dy, :x0 + dx] = 0
            else:
                a[:y1 + dy - 6, x1 + dx:] = 0
            a[y0 + dy:y1 + dy, x0 + dx:x1 + dx] = pezzo
            print("  corsa nord-est: spostamento", dy, dx, "differenza media", round(e / ((y1 - y0) * (x1 - x0)), 1))
        ciano = (a[..., 3] > 0) & (a[..., 1] > a[..., 0].astype(int) + 60) & (a[..., 2] > a[..., 0].astype(int) + 60)
        for y, x in zip(*np.where(ciano)):  # accanto allo sfondo sparisce, dentro il disegno prende il colore vicino
            if (a[y - 1:y + 2, x - 1:x + 2, 3] == 0).sum() > 2:
                a[y, x] = 0
                ciano[y, x] = False
        riempi(a, ciano)
        solo_corpo(a)

    for i in range(2, 7):  # il frame 1 ha una scintilla sulla mano: si salta (SOLO)
        ritocca(cor, "north-east", i, corsa)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
