"""Prepara i dati per il motore 3D a partire dagli asset approvati.

Uso: python3 tools/motore/prepara_dati.py
Scrive in dati/:
  texture.png + texture.json   tutte le facce opache in celle 64 x 96 (una cella = uno strato del motore)
  nodus.png                    i 7 frame di attesa in fila
  campioni/NOME.png            attesa e corsa in 8 direzioni, celle 112 x 112
  campioni.json                frame da usare per ogni direzione e punto d'appoggio

I pixel approvati non vengono cambiati: si riempie solo la parte di cella fuori
dalla faccia, copiando il pixel di bordo piu' vicino, per non avere fili scuri
sulle giunture quando la telecamera si allontana.
Le regole sugli sprite (direzioni specchiate, frame da saltare) vengono dagli
STATO.md dei campioni.
"""
import glob
import json
import os
import re

import numpy as np
from PIL import Image

RADICE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
ZENIT = os.path.join(RADICE, "assets", "arene", "studio-zenit")
SPRITE = os.path.join(RADICE, "assets", "sprites")
FUORI = os.path.join(RADICE, "dati")
CW, CH, COLONNE = 64, 96, 16


def dilata(a):
    """Riempie i pixel trasparenti con il colore del pixel pieno piu' vicino."""
    pieno = a[..., 3] > 127
    rgb = a[..., :3].copy()
    while not pieno.all():
        nuovo, col = pieno.copy(), rgb.copy()
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            p = np.zeros_like(pieno)
            c = np.zeros_like(rgb)
            sy, ty = slice(max(0, -dy), CH - max(0, dy)), slice(max(0, dy), CH - max(0, -dy))
            sx, tx = slice(max(0, -dx), CW - max(0, dx)), slice(max(0, dx), CW - max(0, -dx))
            p[ty, tx] = pieno[sy, sx]
            c[ty, tx] = rgb[sy, sx]
            qui = p & ~nuovo
            col[qui] = c[qui]
            nuovo |= p
        pieno, rgb = nuovo, col
    return rgb


def texture():
    cartelle = ["terreno/pista-led", "terreno/tetto", "terreno/palco", "terreno/pedana", "terreno/passerella",
                "terreno/tetto-insegna", "terreno/lati", "macerie", "coperture/cassa", "coperture/muretto",
                "coperture/distributore", "maxischermo", "scala", "insegna"]
    facce = []
    for c in cartelle:
        facce += [f for f in sorted(glob.glob(os.path.join(ZENIT, c, "*.png"))) if "anteprima" not in f]
    righe = -(-len(facce) // COLONNE)
    foglio = np.zeros((righe * CH, COLONNE * CW, 3), np.uint8)
    indice = {}
    for i, f in enumerate(facce):
        im = Image.open(f).convert("RGBA")
        cella = np.zeros((CH, CW, 4), np.uint8)
        cella[: im.height, : im.width] = np.array(im)
        y, x = divmod(i, COLONNE)
        foglio[y * CH:(y + 1) * CH, x * CW:(x + 1) * CW] = dilata(cella)
        indice[os.path.basename(f)[:-4]] = [i, im.width, im.height]
    Image.fromarray(foglio).save(os.path.join(FUORI, "texture.png"))
    dati = {"cella": [CW, CH], "colonne": COLONNE, "strati": len(facce), "facce": indice}
    with open(os.path.join(FUORI, "texture.json"), "w") as h:
        json.dump(dati, h)
    print("texture:", len(facce), "facce, foglio", foglio.shape[1], "x", foglio.shape[0])


def nodus():
    f = sorted(glob.glob(os.path.join(ZENIT, "nodus", "animations", "*", "unknown", "*.png")))
    o = Image.new("RGBA", (48 * len(f), 48))
    for i, p in enumerate(f):
        o.paste(Image.open(p).convert("RGBA"), (48 * i, 0))
    o.save(os.path.join(FUORI, "nodus.png"))
    print("nodus:", len(f), "frame")


DIR = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
CAMPIONI = [  # cartella, nome, ruolo
    ("mastodonte", "Okoro Varr", "Bastione"), ("lupo-rovente", "Varek Sund", "Lama"),
    ("riavvolgitore", "Reel-9", "Cecchino"), ("vedova-di-seta", "Vesna Thale", "Arcanista"),
    ("serra-viva", "Nerine Valk", "Arcanista"), ("lanterna-palude", "Ilka Moor", "Tecnico"),
    ("campana-di-schiuma", "Thessa Mord", "Tecnico"), ("controcorrente", "Ren Kasuda", "Corridore")]
SPECCHIA = {("mastodonte", "attesa", "west"): "east", ("mastodonte", "corsa", "west"): "east",
            ("lanterna-palude", "attesa", "west"): "east", ("serra-viva", "corsa", "south-west"): "south-east"}
SOLO = {("riavvolgitore", "attesa", "south-east"): [0, 3, 4], ("riavvolgitore", "attesa", "north-west"): [0, 1, 2],
        ("vedova-di-seta", "corsa", "north-west"): [1, 2, 3, 4, 5]}
L = 112


def campioni():
    os.makedirs(os.path.join(FUORI, "campioni"), exist_ok=True)
    elenco = []
    for cart, nome, ruolo in CAMPIONI:
        base = os.path.join(SPRITE, cart, "Idle")
        anim = os.listdir(os.path.join(base, "animations"))
        att = [a for a in anim if "idle" in a or "ready_stance" in a]
        cor = [a for a in anim if re.search(r"_run_|_sprint_", a)]
        assert len(att) == 1 and len(cor) == 1, (cart, att, cor)
        foglio = Image.new("RGBA", (12 * L, 8 * L))
        usa = {"attesa": [], "corsa": []}
        for j, d in enumerate(DIR):
            for k, a, x0 in (("attesa", att[0], 0), ("corsa", cor[0], 5)):
                da = SPECCHIA.get((cart, k, d), d)
                ff = sorted(glob.glob(os.path.join(base, "animations", a, da, "*.png")))
                assert len(ff) == (5 if k == "attesa" else 7), (cart, k, da, len(ff))
                for i, f in enumerate(ff):
                    im = Image.open(f).convert("RGBA")
                    if da != d:
                        im = im.transpose(Image.FLIP_LEFT_RIGHT)
                    m = (L - im.width) // 2
                    foglio.paste(im, ((x0 + i) * L + m, j * L + m))
                # corsa: il frame 0 e' la posa ferma, il ciclo parte dal frame 1
                usa[k].append([x0 + i for i in SOLO.get((cart, k, d), range(0 if k == "attesa" else 1, len(ff)))])
        # appoggio: riga piu' bassa del disegno, mediana delle 8 rotazioni, in coordinate della cella
        piedi = [Image.open(os.path.join(base, "rotations", d + ".png")).convert("RGBA").getbbox() for d in DIR]
        basso = sorted(b[3] for b in piedi)[4] + (L - 80) // 2
        alto = basso - (sorted(b[1] for b in piedi)[4] + (L - 80) // 2)
        foglio.save(os.path.join(FUORI, "campioni", cart + ".png"))
        elenco.append({"id": cart, "nome": nome, "ruolo": ruolo, "piede": basso, "altezza": alto, **usa})
        print(cart, "piede", basso, "alto", alto)
    with open(os.path.join(FUORI, "campioni.json"), "w") as h:
        json.dump({"cella": L, "colonne": 12, "direzioni": DIR, "campioni": elenco}, h, ensure_ascii=False)


if __name__ == "__main__":
    os.makedirs(FUORI, exist_ok=True)
    texture()
    nodus()
    campioni()
