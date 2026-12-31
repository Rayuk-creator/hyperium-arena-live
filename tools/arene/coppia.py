"""Ambrus e Odile: ritocca le figure ferme di PixelLab e le unisce sullo stesso esagono, nelle 8 direzioni.

Uso: python3 tools/arene/coppia.py ritocca CARTELLA_ODILE      (la cartella dello zip che contiene Idle/): scrive in assets/sprites/valzer-corazzato/odile/
     python3 tools/arene/coppia.py anteprima USCITA.png        le 8 direzioni unite, e in basso la coppia tra Leander e Okoro su esagoni vicini

Lei sta sempre dalla parte in cui guardano e un po' piu' vicina alla telecamera: cosi' non finisce mai nascosta dietro il guscio.
Le direzioni verso ovest usano gli scarti di quelle verso est, a specchio.
"""
import os
import sys

import numpy as np
from PIL import Image

SPRITE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "sprites"))
QUI = os.path.join(SPRITE, "valzer-corazzato")
DIR = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
W, TERRA = 112, 14  # cella di tools/motore/prepara_dati.py, spazio sotto i piedi
# scarto (x, y) di Ambrus e di Odile dal centro dell'esagono
POSTO = {"south": ((-11, -2), (20, 3)), "south-east": ((-11, -2), (19, 4)), "east": ((-11, -2), (19, 4)),
         "north-east": ((-11, -2), (19, 3)), "north": ((-11, -2), (21, 3))}
SCURI = {(42, 46, 64): (154, 145, 118), (34, 38, 53): (126, 118, 102)}  # la gamba dietro: dal nero all'avorio in ombra
NERI, OMBRA = {(0, 0, 0), (4, 6, 9)}, (110, 102, 88)


def gambe(a, direzione):
    """PixelLab fa nera la gamba piu' lontana, e a ogni direzione cambia quale: diventa avorio in ombra. A nord ne disegna una sola: diventano due."""
    a = a.copy()
    if direzione == "north":
        y0 = next(y for y in range(60, 80) if (a[y, :, 3] > 0).sum() <= 9)  # la prima riga sotto la gonna
        gamba = a[y0:].copy()
        a[y0:] = 0
        for s in (-4, 4):
            m = np.roll(gamba, s, 1)
            pieno = m[..., 3] > 0
            a[y0:][pieno] = m[pieno]
        return a
    t = [[tuple(int(v) for v in a[y, x, :3]) if a[y, x, 3] else None for x in range(80)] for y in range(80)]
    for y in range(58, 79):
        for x in range(1, 79):
            c = t[y][x]
            if c in SCURI:
                a[y, x, :3] = SCURI[c]
            elif c in NERI and all(q in NERI or q in SCURI for q in (t[y - 1][x], t[y + 1][x], t[y][x - 1], t[y][x + 1])):
                a[y, x, :3] = OMBRA  # dentro la gamba; il contorno resta nero
    return a


def ferma(chi, direzione):
    return Image.open(os.path.join(QUI, chi, "Idle", "rotations", direzione + ".png")).convert("RGBA")


def coppia(direzione):
    verso, posti = (-1 if "west" in direzione else 1), POSTO[direzione.replace("west", "east")]
    cella = Image.new("RGBA", (W, W))
    for chi, (x, y) in zip(("ambrus", "odile"), posti):  # prima lui, che sta piu' indietro
        im, sx, sy = ferma(chi, direzione), W // 2 - 40 + x * verso, W - TERRA - 78 + y
        b = im.getbbox()
        assert sx + b[0] >= 0 and sx + b[2] <= W and sy + b[1] >= 0 and sy + b[3] <= W, f"{chi}, {direzione}: esce dalla cella"
        cella.alpha_composite(im, (max(0, sx), max(0, sy)), (max(0, -sx), max(0, -sy)))
    return cella


def ritocca(cartella):
    fuori = os.path.join(QUI, "odile", "Idle", "rotations")
    os.makedirs(fuori, exist_ok=True)
    for d in DIR:
        a = np.array(Image.open(os.path.join(cartella, "Idle", "rotations", d + ".png")).convert("RGBA"))
        b = gambe(a, d)
        Image.fromarray(b).save(os.path.join(fuori, d + ".png"))
        print(d, int((a != b).any(-1).sum()), "pixel cambiati")


def anteprima(uscita):
    foglio = Image.new("RGBA", (W * 4, W * 3), (70, 76, 96, 255))
    for i, d in enumerate(DIR):
        c = coppia(d)
        b = c.getbbox()
        print(d, "larga", b[2] - b[0], "alta", b[3] - b[1])
        foglio.alpha_composite(c, (i % 4 * W, i // 4 * W))
    for x, nome in ((-64, "cicala"), (64, "mastodonte")):  # esagoni larghi 64
        im = Image.open(os.path.join(SPRITE, nome, "Idle", "rotations", "south.png")).convert("RGBA")
        foglio.alpha_composite(im, (W * 2 - 40 + x, W * 3 - TERRA - 78))
    foglio.alpha_composite(coppia("south"), (W * 2 - W // 2, W * 2))
    foglio.resize((foglio.width * 3, foglio.height * 3), Image.NEAREST).save(uscita)


if __name__ == "__main__":
    {"ritocca": ritocca, "anteprima": anteprima}[sys.argv[1]](sys.argv[2])
