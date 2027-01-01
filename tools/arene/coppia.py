"""Ambrus e Odile: ritocca le figure e le animazioni di PixelLab e le unisce sullo stesso esagono, nelle 8 direzioni.

Uso: python3 tools/arene/coppia.py ritocca CARTELLA_ODILE      (la cartella dello zip che contiene Idle/): figure ferme di Odile, in assets/sprites/valzer-corazzato/odile/
     python3 tools/arene/coppia.py animazioni CARTELLA_AMBRUS CARTELLA_ODILE      tutte le animazioni dei due (rifa' le loro cartelle)
     python3 tools/arene/coppia.py anteprima USCITA.png        le 8 direzioni unite, e in basso la coppia tra Leander e Okoro su esagoni vicini
     python3 tools/arene/coppia.py movimento USCITA.gif [attesa | corsa | attacco | colpo | ordine | ko | vittoria]     la coppia in movimento, al ritmo del gioco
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
NOMI = {"attesa": ("breathing_idle",), "corsa": ("run_cycle",), "attacco": ("swings_both_open_hands", "flying_kick"), "colpo": ("takes_a_hit",),
        "ko": ("to_both_knees",), "vittoria": ("right_hand_on_his_chest", "elegant_curtsy"), "ordine": ("extends_her_left_arm",)}
QUANTI = {"attesa": 5, "corsa": 7, "attacco": 9, "colpo": 5, "ko": 7, "vittoria": 7, "ordine": 5}
SOLO_SUD = ("ko", "vittoria")
# corsa di Odile: dove cercare la gamba nera (x0, y0, x1, y1). Di norma sotto il ginocchio; di profilo si vede anche la coscia
ZONA = {**{("east", i): [(43, 50, 80, 62), (39, 62, 80, 80)] for i in (4, 5, 6)}, ("east", 3): [(45, 50, 80, 80)],
        **{("west", i): [(0, 57, 36, 62), (0, 62, 39, 80)] for i in (4, 5, 6)}}
# attesa di Odile: da che riga in giu' valgono le gambe ferme (58, sotto il ginocchio); dove pende la gonna si comincia sotto l'orlo: (x0, x1, riga)
ORLO = {"east": (0, 38, 64), "west": (42, 80, 64)}
# davanti si vedono le cosce, e PixelLab ne scambia luce e ombra: restano ferme anche loro, dal grembiule in giu' tra le due mani (x0, x1, riga)
COSCE = {"south": (28, 52, 45), "south-east": (28, 50, 47), "south-west": (28, 52, 47)}


def cartella_di(base, nome):
    c = [x for x in os.listdir(os.path.join(base, "Idle", "animations")) if any(n in x for n in NOMI[nome])]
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


# ---- attacco, colpo subito, K.O. e vittoria ----
SPECCHIO = {"west": "east", "south-west": "south-east", "north-east": "north-west"}  # il calcio di Odile: qui quasi non si vedeva, si specchia quello buono
ORDINE = {("odile", "colpo", "south"): (0, 1, 2, 1, 0),  # girava la testa dall'altra parte e non tornava
          ("odile", "colpo", "south-east"): (0, 2, 3, 4, 1), ("ambrus", "colpo", "south-east"): (0, 1, 3, 4, 1),
          ("ambrus", "colpo", "east"): (0, 1, 2, 3, 1), ("ambrus", "colpo", "north-east"): (0, 1, 2, 3, 1)}
# gamba nera di Odile fuori dalla zona solita (sotto il ginocchio, da y 58): coordinate dei frame di PixelLab
GAMBA = {("attacco", "south-east"): {1: [(30, 60, 38, 80)], 3: [(56, 41, 72, 50), (40, 60, 52, 80)], 4: [(42, 44, 49, 80)], 5: [(40, 43, 47, 80)],
                                     6: [(39, 48, 46, 80)], 7: [(39, 60, 46, 80)]},
         ("attacco", "east"): {3: [(39, 50, 50, 80)], 4: [(39, 40, 50, 62)], 5: [(36, 43, 50, 74)], 6: [(31, 48, 41, 80)], 7: [(30, 50, 40, 80)]},
         ("attacco", "north-west"): {2: [(24, 56, 36, 68), (40, 62, 50, 80)], 3: [(14, 40, 24, 53), (44, 54, 54, 66)], 4: [(12, 35, 22, 49), (46, 50, 56, 63)],
                                     5: [(14, 39, 24, 53), (46, 54, 54, 70)]},
         ("attacco", "north"): {3: [(23, 55, 31, 63)], 4: [(19, 39, 28, 49)], 5: [(19, 46, 24, 59)]},
         ("attacco", "south"): {4: [(33, 42, 40, 80)]},
         ("colpo", "east"): {4: [(44, 50, 60, 80), (20, 60, 44, 80)]},
         ("vittoria", "south"): {3: [(33, 44, 40, 80), (40, 58, 60, 80)], 4: [(33, 44, 40, 80), (40, 58, 60, 80)]}}
# la gamba in scorcio verso chi guarda, al culmine del calcio a sud: suola con la punta in alto. n contorno, c chiaro, m medio, s ombra, t ottanio
SUOLA = {4: (39, 39, """
....nnn....
...nccmn...
..nccmmmn..
..nccmmmn..
..ncmmmsn..
..ncmmmsn..
...nmmsn...
...nnnnn...
...ncmsn...
...nmssn...
....nnn....
"""), 5: (38, 31, """
.....nnnn.....
....nccccn....
...nccccmmn...
..nccccmmmmn..
..ncccmmmmmn..
..ncccmmmmmn..
..ncccmmmmsn..
..ncccmmmmsn..
...nccmmmsn...
...nccmmmsn...
...ncmmmssn...
....nmmmsn....
....nnnnnn....
...nccmmssn...
...nccmmssn...
...ncmmsssn...
....nmsssn....
.....nnnn.....
""")}  # frame: (x, y, disegno)
COLORI = {"n": (0, 0, 0), "c": (244, 242, 228), "m": (205, 200, 172), "s": (154, 145, 118)}


def contorna(v):
    """Rimette il filo nero sui bordi rimasti scoperti."""
    p = np.pad(v[..., 3] > 0, 1)
    vuoto = ~p[1:-1, 1:-1] & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])
    chiaro = np.pad((v[..., 3] > 0) & (v[..., :3].max(-1) >= 40), 1)
    v[vuoto & (chiaro[:-2, 1:-1] | chiaro[2:, 1:-1] | chiaro[1:-1, :-2] | chiaro[1:-1, 2:])] = (0, 0, 0, 255)


def togli_briciole(a, minimo=40):
    """Cancella i pixel rimasti staccati dalla figura."""
    resta = a[..., 3] > 0
    while resta.any():
        pezzo, fila = [], [tuple(np.argwhere(resta)[0])]
        resta[fila[0]] = False
        while fila:
            y, x = fila.pop()
            pezzo.append((y, x))
            for v in range(max(0, y - 1), min(a.shape[0], y + 2)):
                for u in range(max(0, x - 1), min(a.shape[1], x + 2)):
                    if resta[v, u]:
                        resta[v, u] = False
                        fila.append((v, u))
        if len(pezzo) < minimo:
            for q in pezzo:
                a[q] = 0
    return a


def testa_ferma(a, m):
    """A sud, nel calcio, l'occhio diventava una fascia bianca: torna la testa della figura ferma, alla stessa altezza."""
    f = np.array(ferma("odile", "south"))
    x0, x1, alta = 24, 50, 12
    cima = lambda z: np.nonzero(z[:, x0:x1, 3].any(1))[0][0]
    collo = lambda z, y: np.nonzero(z[y, 34:48, 3])[0].mean()
    c, cf = cima(a[:, m:]) , cima(f)
    dx = int(round(collo(a[:, m:], c + alta) - collo(f, cf + alta)))
    a[:c + alta, m + x0 - 4:m + x1] = 0
    pezzo = f[cf:cf + alta, x0:x1]
    dove = a[c:c + alta, m + x0 + dx:m + x1 + dx]
    dove[pezzo[..., 3] > 0] = pezzo[pezzo[..., 3] > 0]


def calcio_sud(base, i):
    """Verso chi guarda il calcio non si vedeva: al culmine (frame 4 e 5, il 5 e' quello del colpo) il piede arriva in primo piano."""
    a, m = leggi(base, "attacco", "south", {5: 4, 6: 3}.get(i, i))
    if i in (4, 5):
        a = schiarisci(a, [(x0 + m, y0 + m, x1 + m, y1 + m) for x0, y0, x1, y1 in GAMBA["attacco", "south"][4]])
        v = a[m:m + 80, m:m + 80]
        v[58:70, 41:50] = 0
        v[56:70, 40][v[56:70, 40, 3] > 0] = (0, 0, 0, 255)
        for x, fondo in zip(range(41, 50), (56, 56, 55, 55, 56, 56, 57, 56, 55)):  # la fodera della giacca, dietro la gamba alzata
            v[44:fondo, x] = (42, 46, 64, 255)
            v[fondo:58, x] = 0
            v[fondo, x] = (0, 0, 0, 255)
        x0, y0, disegno = SUOLA[i]
        for y, riga in enumerate(disegno.split()):
            for x, c in enumerate(riga):
                if c != ".":
                    v[y0 + y, x0 + x] = (*COLORI[c], 255)
    else:
        a = schiarisci(a, [(m - 9, m + 58, m + 89, m + 80)])
    testa_ferma(a, m)
    return a


def riverenza(a, m, i):
    """La riverenza quasi non si vedeva: il busto scende davvero, piegando cosce e stinchi."""
    for y, n in {2: [(47, 3)], 3: [(62, 3), (47, 3)], 4: [(47, 3)]}.get(i, []):  # dal basso: toglie n righe e fa scendere quello che sta sopra
        y += m
        a[n:y + n] = a[:y].copy()
        a[:n] = 0
    return a


def due_gambe(a, m, f, largo=12):
    """A nord: sotto la gonna di `a` le due gambe della figura ferma `f`."""
    v = a[m:m + 80, m:m + 80]
    orlo = next(y for y in range(58, 80) if (v[y, :, 3] > 0).sum() <= largo)  # la prima riga sotto la gonna
    a[m + orlo:] = 0
    sopra = v[56:orlo].copy()
    g = next(y for y in range(58, 80) if (f[y, :, 3] > 0).sum() <= 18)
    v[g:] = f[g:]
    v[56:g] = f[g]
    v[56:orlo] = np.where(sopra[..., 3:] > 0, sopra, v[56:orlo])
    v[56:orlo][(sopra[..., 3] == 0) & (np.arange(56, orlo)[:, None] < g - 3)] = 0


def odile_altro(base, nome, d, i):
    da = SPECCHIO.get(d, d) if nome == "attacco" else d
    j = ORDINE.get(("odile", nome, d), range(9))[i]
    a, m = leggi(base, nome, da, j)
    if j == 0:
        a[:] = 0
        a[m:m + 80, m:m + 80] = np.array(ferma("odile", d))
        return a
    if (nome, d) == ("attacco", "south"):
        return calcio_sud(base, i)
    if (nome, da, j) == ("attacco", "east", 3):  # una terza gamba
        v = a[m:m + 80, m:m + 80]
        pezzo = v[45:64, 49:58]
        pezzo[pezzo[..., :3].max(-1) < 95] = 0
        contorna(v)
        v[56:66, 49:60][v[56:66, 49:60, :3].max(-1) < 28] = 0
    if (nome, da, j) == ("attacco", "south-east", 3):  # la gamba in movimento era una macchia nera: il calcio parte dal frame 6, che e' pulito
        a, m = leggi(base, nome, da, 6)
        j = 6
    if nome != "ko" or j == 1:
        zone = GAMBA.get((nome, da), {}).get(j, [(-14, 58, 94, 88)])
        a = schiarisci(a, [(x0 + m, y0 + m, x1 + m, y1 + m) for x0, y0, x1, y1 in zone])
    if d == "north" and (nome == "colpo" or j == 1):  # a nord una gamba sola: tornano le due della figura ferma
        due_gambe(a, m, np.array(ferma("odile", "north")))
    if nome == "vittoria":
        a = riverenza(a, m, j)
        if j >= 3:  # il pugno alzato spariva davanti alla corazza di Ambrus: si alza l'altro braccio, la testa resta girata verso di lui
            f = a.copy()
            a = a[:, ::-1].copy()
            cima = np.nonzero(f[:, m + 34:m + 46, 3].any(1))[0][0]
            a[cima - 1:cima + 13, m + 33:m + 49] = 0
            fuori = a[cima - 1:cima + 15, m + 33:m + 55]
            fuori[(fuori[..., 0] > 110) & (fuori[..., 2].astype(int) + 60 < fuori[..., 0])] = 0  # il becco specchiato
            t = f[cima:cima + 13, m + 27:m + 47]
            dove = a[cima:cima + 13, m + 27:m + 47]
            dove[t[..., 3] > 0] = t[t[..., 3] > 0]
    a = togli_briciole(a)
    return a[:, ::-1].copy() if da != d else a


# Ordine: solo Odile, Ambrus resta in Attesa. A est e nord-est il gesto non si vedeva, si specchia; a nord-ovest il frame 4 ha la mano bianca
ORDINE_FRAME = {"north-west": (0, 1, 2, 3, 1), "south-west": (0, 1, 2, 3, 1), "north": (0, 1, 3, 4, 1)}


def odile_ordine(base, d, i):
    if i == 0:
        a, m = leggi(base, "ordine", d, 0)
        a[:] = 0
        a[m:m + 80, m:m + 80] = np.array(ferma("odile", d))
        return a
    if d == "south":  # stringeva i pugni al petto: si usa il braccio alzato della vittoria
        a = odile_altro(base, "vittoria", "south", (0, 5, 6, 6, 5)[i])
        m = (a.shape[0] - 80) // 2
        a[m + 61:] = 0
        a[m + 61:m + 80, m:m + 80] = np.array(ferma("odile", d))[61:]
        return a
    da = {"east": "west", "north-east": "north-west"}.get(d, d)
    j = ORDINE_FRAME.get(da, range(5))[i]
    a, m = leggi(base, "ordine", da, j)
    a = togli_briciole(a)  # a nord c'erano delle scintille attorno alla testa
    a = schiarisci(a, [(m - 14, m + 58, m + 94, m + 88)])
    if da != d or d == "north":  # a nord si alza il braccio dalla parte opposta ad Ambrus, se no sparisce davanti al guscio
        a = a[:, ::-1].copy()
    v, f = a[m:m + 80, m:m + 80], np.array(ferma("odile", d))
    if d in ("south-east", "south-west"):  # piedi e cosce fermi, come nell'Attesa
        x0, x1, y = COSCE[d]
        a[m + 51:] = 0
        v[51:] = f[51:]
        v[y:51, x0:x1] = f[y:51, x0:x1]
    elif d == "north":
        due_gambe(a, m, f, 18)
    return togli_briciole(a)


def ambrus_altro(base, nome, d, i):
    a, m = leggi(base, nome, d, ORDINE.get(("ambrus", nome, d), range(9))[i])
    return a


ALZA = {3: 4, 4: 8, 5: 7, 6: 3}  # attacco: Ambrus la lancia, Odile si stacca da terra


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
        for nome in QUANTI:
            if (chi, nome) == ("ambrus", "ordine"):
                continue
            c = cartella_di(base, nome)
            fuori = os.path.join(QUI, chi, "Idle", "animations", c)
            shutil.rmtree(fuori, ignore_errors=True)
            cambiati = 0
            for d in DIR[:1] if nome in SOLO_SUD else DIR:
                assert len(glob.glob(os.path.join(base, "Idle", "animations", c, d, "*.png"))) == QUANTI[nome], (chi, nome, d)
                os.makedirs(os.path.join(fuori, d))
                for i in range(QUANTI[nome]):
                    prima, _ = leggi(base, nome, d, i)
                    if chi == "odile":
                        a = odile_attesa(base, d, i) if nome == "attesa" else odile_corsa(base, d, i) if nome == "corsa" else odile_ordine(base, d, i) if nome == "ordine" else odile_altro(base, nome, d, i)
                    else:
                        a = ambrus_corsa(base, d, i) if nome == "corsa" else ambrus_altro(base, nome, d, i)
                    cambiati += int(a.shape != prima.shape or (a != prima).any())
                    Image.fromarray(a).save(os.path.join(fuori, d, f"frame_{i:03d}.png"))
            print(chi, nome, "frame ritoccati:", cambiati, "su", (1 if nome in SOLO_SUD else 8) * QUANTI[nome])
        shutil.copy(os.path.join(base, "metadata.json"), os.path.join(QUI, chi, "metadata.json"))


def unita(nome, d, i):
    """Il frame i dei due sullo stesso esagono: stessi scarti delle figure ferme."""
    verso, posti = (-1 if "west" in d else 1), POSTO[d.replace("west", "east")]
    cella = Image.new("RGBA", (W, W))
    for chi, (x, y) in zip(("ambrus", "odile"), posti):
        a, m = leggi(os.path.join(QUI, chi), "attesa" if (chi, nome) == ("ambrus", "ordine") else nome, d, i)
        im, sx, sy = Image.fromarray(a), W // 2 - 40 - m + x * verso, W - TERRA - 78 - m + y
        if chi == "odile" and nome == "attacco":
            sy -= ALZA.get(i, 0)
        b = im.getbbox()
        assert sx + b[0] >= 0 and sx + b[2] <= W and sy + b[1] >= 0 and sy + b[3] <= W, f"{chi}, {nome}, {d}, {i}: esce dalla cella"
        cella.alpha_composite(im, (max(0, sx), max(0, sy)), (max(0, -sx), max(0, -sy)))
    return cella


def da_solo(chi, d, i=5):
    """Uno dei due nel frame dell'impatto dell'attacco: Ambrus al suo posto con le braccia tese, Odile nel calcio al centro dell'esagono. Il motore la fa volare fino al bersaglio."""
    verso, (x, y) = (-1 if "west" in d else 1), POSTO[d.replace("west", "east")][0] if chi == "ambrus" else (0, 3)
    a, m = leggi(os.path.join(QUI, chi), "attacco", d, i)
    cella, im = Image.new("RGBA", (W, W)), Image.fromarray(a)
    sx, sy, b = W // 2 - 40 - m + x * verso, W - TERRA - 78 - m + y, im.getbbox()
    assert sx + b[0] >= 0 and sx + b[2] <= W and sy + b[1] >= 0 and sy + b[3] <= W, f"{chi} da solo, {d}: esce dalla cella"
    cella.alpha_composite(im, (max(0, sx), max(0, sy)), (max(0, -sx), max(0, -sy)))
    return cella


GIRO = {"attesa": [0, 1, 2, 3, 4, 3, 2, 1], "corsa": [1, 2, 3, 4, 5, 6], "attacco": [0, 0, 0, *range(1, 9), 0, 0, 0],
        "colpo": [0, 0, 0, 1, 2, 3, 4, 0, 0, 0], "ordine": [0, 0, 0, 1, 2, 3, 4, 0, 0, 0],
        "ko": [0, 0, 0, *range(1, 7), *[6] * 12], "vittoria": [0, 0, *range(1, 7), *[6] * 8]}  # come nel gioco: 5 frame al secondo l'attesa, 11 la corsa, gli altri una volta sola


def movimento(uscita, nome="attesa"):
    dirs = DIR[:1] if nome in SOLO_SUD else DIR
    quadri, s = [], 3 if len(dirs) > 1 else 5
    for i in GIRO[nome]:
        foglio = Image.new("RGBA", (W * min(4, len(dirs)), W * (1 if len(dirs) == 1 else 2)), (70, 76, 96, 255))
        for j, d in enumerate(dirs):
            foglio.alpha_composite(unita(nome, d, i), (j % 4 * W, j // 4 * W))
        quadri.append(foglio.convert("RGB").resize((foglio.width * s, foglio.height * s), Image.NEAREST))
    tavolozza = quadri[0].quantize(255)
    quadri = [q.quantize(palette=tavolozza, dither=0) for q in quadri]
    quadri[0].save(uscita, save_all=True, append_images=quadri[1:], duration=200 if nome == "attesa" else 90 if nome == "corsa" else 100, loop=0)


def fogli(cartella):
    os.makedirs(cartella, exist_ok=True)
    for nome, n in QUANTI.items():
        dirs = DIR[:1] if nome in SOLO_SUD else DIR
        for p in range(0, len(dirs), 4):
            dd = dirs[p:p + 4]
            f = Image.new("RGBA", (W * n, W * len(dd)), (70, 76, 96, 255))
            for j, d in enumerate(dd):
                for i in range(n):
                    f.alpha_composite(unita(nome, d, i), (i * W, j * W))
            f.resize((f.width * 2, f.height * 2), Image.NEAREST).save(os.path.join(cartella, f"{nome}-{p // 4}.png"))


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
