"""Prova d'ingombro per i campioni in coppia: due sprite fermi sullo stesso esagono, nelle 8 direzioni.

Uso: python3 tools/arene/prova_coppia.py GRANDE PICCOLO USCITA.png
GRANDE e PICCOLO sono cartelle di assets/sprites/. Il piccolo sta alla sinistra del grande; davanti va disegnato chi e' piu' vicino
alla telecamera. Si ferma se qualcosa esce dalla cella di 112 pixel di tools/motore/prepara_dati.py.
"""
import math
import os
import sys

from PIL import Image

SPRITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "sprites")
DIR = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
W, RAGGIO, TERRA = 112, 17, 14  # cella, distanza dal centro dell'esagono, spazio sotto i piedi
QUOTA = (0.55, 1.0)  # quanto si allontana dal centro il grande, e quanto il piccolo


def coppia(grande, piccolo, i):
    a = math.radians(90 - 45 * i)
    lato = (math.sin(a), -math.cos(a))  # la sinistra di chi guarda in quella direzione, con la y verso il basso
    pezzi = []
    for nome, k in ((grande, -QUOTA[0]), (piccolo, QUOTA[1])):
        im = Image.open(os.path.join(SPRITE, nome, "Idle", "rotations", DIR[i] + ".png")).convert("RGBA")
        im = im.crop(im.getbbox())
        x, y = W / 2 + lato[0] * RAGGIO * k, W - TERRA + lato[1] * RAGGIO * k / 2
        x, y = round(x - im.width / 2), round(y - im.height)
        assert x >= 0 and y >= 0 and x + im.width <= W and y + im.height <= W, f"{nome}, {DIR[i]}: esce dalla cella"
        pezzi.append((y + im.height, x, y, im))
    cella = Image.new("RGBA", (W, W))
    for _, x, y, im in sorted(pezzi, key=lambda p: p[0]):
        cella.alpha_composite(im, (x, y))
    return cella


if __name__ == "__main__":
    grande, piccolo, uscita = sys.argv[1:4]
    foglio = Image.new("RGBA", (W * 4, W * 2), (70, 76, 96, 255))
    for i in range(8):
        foglio.alpha_composite(coppia(grande, piccolo, i), (i % 4 * W, i // 4 * W))
    foglio.resize((foglio.width * 3, foglio.height * 3), Image.NEAREST).save(uscita)
    print("tutte e 8 le direzioni stanno nella cella di", W, "pixel")
