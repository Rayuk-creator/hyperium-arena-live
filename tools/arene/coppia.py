"""Ambrus e Odile: ritocca le figure e le animazioni di PixelLab e le unisce sullo stesso esagono, nelle 8 direzioni.

Uso: python3 tools/arene/coppia.py ritocca CARTELLA_ODILE      (la cartella dello zip che contiene Idle/): figure ferme di Odile, in assets/sprites/valzer-corazzato/odile/
     python3 tools/arene/coppia.py animazioni CARTELLA_AMBRUS CARTELLA_ODILE      Attesa e Corsa di tutti e due (rifa' le loro cartelle)
     python3 tools/arene/coppia.py anteprima USCITA.png        le 8 direzioni unite, e in basso la coppia tra Leander e Okoro su esagoni vicini
     python3 tools/arene/coppia.py movimento USCITA.gif [attesa | corsa]          la coppia in movimento, 8 direzioni, al ritmo del gioco
     python3 tools/arene/coppia.py fogli CARTELLA              tutti i frame uniti, uno accanto all'altro, per controllarli

Lei sta sempre dalla parte in cui guardano e un po' piu' vicina alla telecamera: cosi' non finisce mai nascosta dietro il guscio.
Le direzioni verso ovest usano gli scarti di quelle verso est, a specchio.
"""
import glob
import os
import shutil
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


# ---- animazioni. Le coordinate sono sempre quelle della figura ferma 80 x 80, al centro di fogli piu' grandi ----
NOMI = {"attesa": "breathing_idle", "corsa": "run_cycle"}
QUANTI = {"attesa": 5, "corsa": 7}
# corsa di Odile: dove cercare la gamba nera (x0, y0, x1, y1). Di norma sotto il ginocchio; di profilo si vede anche la coscia
ZONA = {**{("east", i): [(43, 50, 80, 62), (39, 62, 80, 80)] for i in (4, 5, 6)}, ("east", 3): [(45, 50, 80, 80)],
        **{("west", i): [(0, 57, 36, 62), (0, 62, 39, 80)] for i in (4, 5, 6)}}
# attesa di Odile: da che riga in giu' valgono le gambe ferme (58, sotto il ginocchio); dove pende la gonna si comincia sotto l'orlo: (x0, x1, riga)
ORLO = {"east": (0, 38, 64), "west": (42, 80, 64)}
# davanti si vedono le cosce, e PixelLab ne scambia luce e ombra: restano ferme anche loro, dal grembiule in giu' tra le due mani (x0, x1, riga)
COSCE = {"south": (28, 52, 45), "south-east": (28, 50, 47), "south-west": (28, 52, 47)}


def cartella_di(base, nome):
    c = [x for x in os.listdir(os.path.join(base, "Idle", "animations")) if NOMI[nome] in x]
    assert len(c) == 1, (base, nome, c)
    return c[0]


def leggi(base, nome, d, i):
    """Il frame e il margine che lo separa dalla figura 80 x 80."""
    a = np.array(Image.open(os.path.join(base, "Idle", "animations", cartella_di(base, nome), d, f"frame_{i:03d}.png")).convert("RGBA"))
    a[a[..., 3] == 0] = 0
    return a, (a.shape[0] - 80) // 2


def schiarisci(v, zone):
    """La gamba nera dentro le zone diventa avorio in ombra, con le stesse sfumature; il contorno resta nero."""
    scuro = (v[..., 3] > 0) & (v[..., :3].max(-1) < 95)
    fondo = scuro & (v[..., :3].max(-1) < 28)
    o = v.copy()
    for x0, y0, x1, y1 in zone:
        for y in range(max(1, y0), min(v.shape[0] - 1, y1)):
            for x in range(max(1, x0), min(v.shape[1] - 1, x1)):
                if fondo[y, x]:
                    if scuro[y - 1, x] and scuro[y + 1, x] and scuro[y, x - 1] and scuro[y, x + 1]:
                        o[y, x, :3] = OMBRA
                elif scuro[y, x] and int(v[y, x, 2]) > int(v[y, x, 0]) + 8:  # il grigio blu della gamba, non i bruni dell'avorio
                    o[y, x, :3] = (154, 145, 118) if v[y, x, :3].max() >= 58 else (126, 118, 102)
    return o


def odile_attesa(base, d, i):
    """PixelLab le scambia le gambe mentre respira: i piedi restano quelli della figura ferma approvata, si muove il resto. 0 1 2 1 0;
    a sud-est 0 1 1 1 0, perche' nel frame 2 il braccio lontano sparisce."""
    i = i if d == "north" else (0, 1, 1 if d == "south-east" else 2, 1, 0)[i]
    a, m = leggi(base, "attesa", d, i)
    ferma_ = np.array(ferma("odile", d))
    v = a[m:m + 80, m:m + 80]
    if i:
        a[m + 80:] = 0
        sotto = np.zeros((80, 80), bool)
        sotto[60 if d == "north" else 58:] = True
        if d in ORLO:
            x0, x1, y = ORLO[d]
            sotto[:y, x0:x1] = False
        if d in COSCE:
            sotto[51:] = True
            x0, x1, y = COSCE[d]
            sotto[y:51, x0:x1] = True
        v[sotto] = ferma_[sotto]
    else:
        a[:] = 0
        v[:] = ferma_
    return a


def odile_corsa_nord(base, i):
    """A nord PixelLab disegna una gamba sola: se ne fanno due con quella della figura ferma, una a terra e una alzata, che si alternano."""
    a, m = leggi(base, "corsa", "north", i)
    v = a[m:m + 80, m:m + 80]
    if i >= 5:  # la testa si gira e perde pezzi: torna quella del frame 2, alla stessa altezza
        t, mt = leggi(base, "corsa", "north", 2)
        t = t[mt:mt + 80, mt:mt + 80]
        alto = lambda z: np.nonzero(z[..., 3].any(1))[0][0]
        s = alto(v) - alto(t)
        c = lambda z, y: int(round(np.nonzero(z[y, :, 3])[0].mean()))
        dx = c(v, alto(v) + 10) - c(t, alto(t) + 10)
        v[:alto(t) + 13 + s] = 0
        v[alto(t) + s:alto(t) + 13 + s] = np.roll(t[alto(t):alto(t) + 13], dx, 1)
    orlo = next(y for y in range(58, 80) if (v[y, :, 3] > 0).sum() <= 12)  # la prima riga sotto la gonna
    corpo = v.copy()
    corpo[orlo:] = 0
    a[m + orlo:] = 0
    g = np.array(ferma("odile", "north"))
    y0 = next(y for y in range(58, 80) if (g[y, :, 3] > 0).sum() <= 18)
    alza = {1: 3, 2: 6, 3: 3, 4: 3, 5: 6, 6: 3}[i]
    sotto = np.zeros_like(v)
    for lato in (0, 1):
        gamba = np.zeros_like(v)
        gamba[y0:, 40 * lato:40 * (lato + 1)] = g[y0:, 40 * lato:40 * (lato + 1)]
        for y in range(54, y0):
            gamba[y] = gamba[y0]  # prosegue dietro la gonna
        if (i <= 3) == (lato == 0):
            gamba = np.roll(gamba, -alza, 0)
        pieno = gamba[..., 3] > 0
        sotto[pieno] = gamba[pieno]
    pieno = corpo[..., 3] > 0
    sotto[pieno] = corpo[pieno]
    v[:] = sotto
    return a


def odile_corsa(base, d, i):
    a, m = leggi(base, "corsa", d, i)
    if i == 0:
        a[:] = 0
        a[m:m + 80, m:m + 80] = np.array(ferma("odile", d))
        return a
    if d == "north":
        return odile_corsa_nord(base, i)
    return schiarisci(a, [(x0 + m, y0 + m, x1 + m, y1 + m) for x0, y0, x1, y1 in ZONA.get((d, i), [(-9, 58, 89, 80)])])


def ambrus_corsa(base, d, i):
    a, m = leggi(base, "corsa", d, i)
    v = a[m:m + 80, m:m + 80]
    if d == "south" and i:  # i piedi non si alzavano mai: ginocchio e stivale salgono, prima da una parte e poi dall'altra
        alza, x0, x1 = {1: 2, 2: 5, 3: 3, 4: 2, 5: 5, 6: 3}[i], *((17, 39) if i <= 3 else (39, 62))
        y0 = 61
        pezzo = v[y0:, x0:x1].copy()
        v[80 - alza:, x0:x1] = 0
        v[y0:, x0:x1] = 0
        dove = v[y0 - alza:80 - alza, x0:x1]
        pieno = pezzo[..., 3] > 0
        dove[pieno] = pezzo[pieno]
    if d == "south-east" and i == 3:  # la suola era una macchia nera
        nero = (a[..., 3] > 0) & (a[..., :3].max(-1) < 28)
        for y in range(m + 66, m + 79):
            for x in range(1, a.shape[1] - 1):
                if nero[y, x] and nero[y - 1, x] and nero[y + 1, x] and nero[y, x - 1] and nero[y, x + 1]:
                    a[y, x, :3] = (31, 48, 82)
    return a


def animazioni(ambrus, odile):
    for chi, base in (("ambrus", ambrus), ("odile", odile)):
        for nome in NOMI:
            c = cartella_di(base, nome)
            fuori = os.path.join(QUI, chi, "Idle", "animations", c)
            shutil.rmtree(fuori, ignore_errors=True)
            cambiati = 0
            for d in DIR:
                assert len(glob.glob(os.path.join(base, "Idle", "animations", c, d, "*.png"))) == QUANTI[nome], (chi, nome, d)
                os.makedirs(os.path.join(fuori, d))
                for i in range(QUANTI[nome]):
                    prima, _ = leggi(base, nome, d, i)
                    if chi == "odile":
                        a = odile_attesa(base, d, i) if nome == "attesa" else odile_corsa(base, d, i)
                    else:
                        a = ambrus_corsa(base, d, i) if nome == "corsa" else prima
                    cambiati += int((a != prima).any(-1).any())
                    Image.fromarray(a).save(os.path.join(fuori, d, f"frame_{i:03d}.png"))
            print(chi, nome, "frame ritoccati:", cambiati, "su", 8 * QUANTI[nome])
        shutil.copy(os.path.join(base, "metadata.json"), os.path.join(QUI, chi, "metadata.json"))


def unita(nome, d, i):
    """Il frame i dei due sullo stesso esagono: stessi scarti delle figure ferme."""
    verso, posti = (-1 if "west" in d else 1), POSTO[d.replace("west", "east")]
    cella = Image.new("RGBA", (W, W))
    for chi, (x, y) in zip(("ambrus", "odile"), posti):
        a, m = leggi(os.path.join(QUI, chi), nome, d, i)
        im, sx, sy = Image.fromarray(a), W // 2 - 40 - m + x * verso, W - TERRA - 78 - m + y
        b = im.getbbox()
        assert sx + b[0] >= 0 and sx + b[2] <= W and sy + b[1] >= 0 and sy + b[3] <= W, f"{chi}, {nome}, {d}, {i}: esce dalla cella"
        cella.alpha_composite(im, (max(0, sx), max(0, sy)), (max(0, -sx), max(0, -sy)))
    return cella


GIRO = {"attesa": [0, 1, 2, 3, 4, 3, 2, 1], "corsa": [1, 2, 3, 4, 5, 6]}  # come nel gioco: 5 frame al secondo l'attesa, 11 la corsa


def movimento(uscita, nome="attesa"):
    quadri, s = [], 3
    for i in GIRO[nome]:
        foglio = Image.new("RGBA", (W * 4, W * 2), (70, 76, 96, 255))
        for j, d in enumerate(DIR):
            foglio.alpha_composite(unita(nome, d, i), (j % 4 * W, j // 4 * W))
        quadri.append(foglio.convert("RGB").resize((foglio.width * s, foglio.height * s), Image.NEAREST))
    tavolozza = quadri[0].quantize(255)
    quadri = [q.quantize(palette=tavolozza, dither=0) for q in quadri]
    quadri[0].save(uscita, save_all=True, append_images=quadri[1:], duration=200 if nome == "attesa" else 90, loop=0)


def fogli(cartella):
    os.makedirs(cartella, exist_ok=True)
    for nome, n in QUANTI.items():
        for p in (0, 1):
            f = Image.new("RGBA", (W * n, W * 4), (70, 76, 96, 255))
            for j, d in enumerate(DIR[p * 4:p * 4 + 4]):
                for i in range(n):
                    f.alpha_composite(unita(nome, d, i), (i * W, j * W))
            f.resize((f.width * 2, f.height * 2), Image.NEAREST).save(os.path.join(cartella, f"{nome}-{p}.png"))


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
    {"ritocca": ritocca, "anteprima": anteprima, "animazioni": animazioni, "movimento": movimento, "fogli": fogli}[sys.argv[1]](*sys.argv[2:])
