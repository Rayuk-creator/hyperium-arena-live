"""Ritocca gli sprite di Dulcie Marr usciti da PixelLab.
Uso: python3 tools/arene/rifinisci_dulcie.py CARTELLA_DELLO_ZIP/Idle assets/sprites/scia-dolce/Idle
Copia tutto (la cartella d'uscita viene rifatta) e corregge solo quello che serve; i frame da saltare o ripetere li sceglie SOLO
in tools/motore/prepara_dati.py. Descrizione in assets/sprites/scia-dolce/STATO.md."""
import glob
import os
import shutil
import sys

import numpy as np
from PIL import Image

DA, A = sys.argv[1:3]
D = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
INIZIO = {"attesa": "calm_confident", "corsa": "full_run", "attacco": "strong_forward", "colpo": "takes_a_hit", "ko": "falls_to", "vittoria": "stomps_her"}
ROSA, OMBRA, NERO = (252, 137, 180, 255), (203, 63, 127, 255), (0, 0, 0, 255)


def cartella(nome):
    return next(x for x in os.listdir(os.path.join(A, "animations")) if x.startswith(INIZIO[nome]))


def file(nome, d, i):
    return sorted(glob.glob(os.path.join(A, "animations", cartella(nome), d, "*.png")))[i]


def leggi(nome, d, i):
    return np.array(Image.open(file(nome, d, i)).convert("RGBA"))


def scrivi(nome, d, i, im):
    Image.fromarray(im).save(file(nome, d, i))


def gruppi(m, diagonale=True):
    """Gruppi di pixel vicini, dal piu' grande."""
    visti, tutti = np.zeros_like(m), []
    vicini = [(a, b) for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and (diagonale or not (a and b))]
    for y, x in zip(*np.where(m)):
        if visti[y, x]:
            continue
        pila, g = [(y, x)], []
        visti[y, x] = True
        while pila:
            a, b = pila.pop()
            g.append((a, b))
            for i, j in vicini:
                i, j = a + i, b + j
                if 0 <= i < m.shape[0] and 0 <= j < m.shape[1] and m[i, j] and not visti[i, j]:
                    visti[i, j] = True
                    pila.append((i, j))
        tutti.append(g)
    return sorted(tutti, key=len, reverse=True)


def canali(im):
    c = im.astype(int)
    return c[..., 0], c[..., 1], c[..., 2], c[..., 3] > 0


def rosa(im):
    r, g, b, p = canali(im)
    return p & (r > g + 60) & (r > 150) & (b > 90)


def posto(da, box, a, raggio=7):
    """Di quanto si e' spostato il pezzo box = (x0, y0, x1, y1), estremi esclusi, passando dal frame da al frame a: (dy, dx)."""
    x0, y0, x1, y1 = box
    q = da[y0:y1, x0:x1].astype(int)
    meglio = None
    for dy in range(-raggio, raggio + 1):
        for dx in range(-raggio, raggio + 1):
            if y0 + dy < 0 or x0 + dx < 0 or y1 + dy > a.shape[0] or x1 + dx > a.shape[1]:
                continue
            t = a[y0 + dy:y1 + dy, x0 + dx:x1 + dx].astype(int)
            voto = (np.abs(q - t).sum(-1) * (q[..., 3] > 0)).clip(0, 300).sum() + dy * dy + dx * dx
            if meglio is None or voto < meglio[0]:
                meglio = (voto, dy, dx)
    return meglio[1:]


def stacca(im, tieni=1):
    """Toglie i pezzetti staccati dal corpo."""
    for g in gruppi(im[..., 3] > 0)[tieni:]:
        for y, x in g:
            im[y, x] = 0


if os.path.isdir(A):
    shutil.rmtree(A)
shutil.copytree(DA, A)

# 1. le 8 direzioni: la macchia a forma di occhio sulla schiena (nord, nord-est, nord-ovest) e quattro pixel malva a sud-ovest
OCCHIO = {"north": (38, 23, 42, 28), "north-east": (31, 24, 35, 28), "north-west": (43, 24, 47, 28)}  # x0, y0, x1, y1 (estremi esclusi)
fermo = {}
for d in D:
    f = os.path.join(A, "rotations", d + ".png")
    im = np.array(Image.open(f).convert("RGBA"))
    if d in OCCHIO:
        x0, y0, x1, y1 = OCCHIO[d]
        q = im[y0:y1, x0:x1].astype(int)
        im[y0:y1, x0:x1][(q[..., 3] > 0) & ~((q[..., 0] > q[..., 1] + 60) & (q[..., 0] > 180))] = ROSA
    im[(im == (157, 75, 139, 255)).all(-1)] = OMBRA
    Image.fromarray(im).save(f)
    fermo[d] = np.pad(im, ((16, 16), (16, 16), (0, 0)))
tavola = np.unique(np.concatenate([im[im[..., 3] > 0][:, :3] for im in fermo.values()]), axis=0).astype(int)

# 2. la stessa macchia in ogni frame: si cerca dentro la corazza della schiena, seguendone lo spostamento, e si riempie di rosa
SCHIENA = {"north": (50, 35, 62, 49), "north-east": (45, 36, 57, 49), "north-west": (55, 36, 67, 49)}  # la corazza nel frame fermo
MACCHIA = {"north": (52, 37, 60, 46), "north-east": (45, 38, 52, 46), "north-west": (58, 38, 65, 46)}  # dove puo' stare la macchia
for nome in INIZIO:
    for d in OCCHIO:
        if not os.path.isdir(os.path.join(A, "animations", cartella(nome), d)):
            continue
        for i in range(len(os.listdir(os.path.join(A, "animations", cartella(nome), d)))):
            im = leggi(nome, d, i)
            dy, dx = posto(fermo[d], SCHIENA[d], im)
            x0, y0, x1, y1 = MACCHIA[d]
            x0, y0, x1, y1 = x0 + dx, y0 + dy, x1 + dx, y1 + dy
            ro, n = rosa(im), 0
            # dove nel frame fermo la corazza e' rosa (e lo e' tutto intorno) deve esserlo anche qui
            base = rosa(fermo[d])
            interno = base & np.roll(base, 1, 0) & np.roll(base, -1, 0) & np.roll(base, 1, 1) & np.roll(base, -1, 1)
            for y in range(y0, y1):
                for x in range(x0, x1):
                    if interno[y - dy, x - dx] and im[y, x, 3] and not ro[y, x]:
                        im[y, x] = fermo[d][y - dy, x - dx]
                        n += 1
            ro = rosa(im)
            for g in gruppi((im[..., 3] > 0) & ~ro, False):
                if len(g) <= 22 and all(y0 <= y < y1 and x0 <= x < x1 for y, x in g):
                    for y, x in g:
                        im[y, x] = ROSA
                    n += len(g)
            for _ in range(3):  # puntini rosa scuro rimasti in mezzo al rosa chiaro
                chiari = (im == ROSA).all(-1).astype(int)
                for y in range(y0 - 1, y1 + 4):
                    for x in range(x0 - 3, x1 + 3):
                        if im[y, x, 3] and not chiari[y, x] and chiari[y - 1:y + 2, x - 1:x + 2].sum() >= 6:
                            im[y, x] = ROSA
            scrivi(nome, d, i, im)

# 3. attacco a nord: PixelLab ha aggiunto dei cerchi blu e bianchi nei frame 5-7. Il braccio e lo stivale a terra sono quelli dei frame 4 e 3
pulito3, pulito4 = leggi("attacco", "north", 3), leggi("attacco", "north", 4)


def blu(im):
    r, g, b, p = canali(im)
    return p & (b > 120) & (b > r + 60) & (b > g + 60)


def incolla(im, da, box, dy, dx, solo_vuoti=False):
    x0, y0, x1, y1 = box
    for y in range(y0, y1):
        for x in range(x0, x1):
            if da[y, x, 3] and (not solo_vuoti or not im[y + dy, x + dx, 3]):
                im[y + dy, x + dx] = da[y, x]


for i, (dy, dx) in ((5, (-1, -2)), (6, (0, -3))):
    im = leggi("attacco", "north", i)
    r, g, b, p = canali(im)
    b_ = blu(im)
    vicino = b_.copy()  # l'arco bianco e' quello che tocca il blu
    for _ in range(3):
        v = vicino.copy()
        v[1:] |= vicino[:-1]; v[:-1] |= vicino[1:]; v[:, 1:] |= vicino[:, :-1]; v[:, :-1] |= vicino[:, 1:]
        vicino = b_ | (v & p & (np.minimum(np.minimum(r, g), b) > 200) & (b >= r))
    im[vicino] = 0
    if i == 5:
        im[43:58, 65:] = 0                       # braccio destro, coperto dall'arco
        im[57:71, 78:] = 0
        im[72:, 50:] = 0                         # sotto lo stivale alzato: si rimette quello a terra
        im[71, 50:57] = 0
        incolla(im, pulito3, (56, 71, 72, 92), 0, 0, True)
        # punta dello stivale alzato: tacco, suola grigia e contorno, come nello stivale a terra ma girati di lato
        for y in range(59, 71):
            for x in range(71, 80):
                dentro = 61 <= y <= 68
                if x == 71 or not dentro:
                    if x > 71:
                        im[y, x] = NERO if y in (60, 69) and x < 79 else 0
                elif x == 79:
                    im[y, x] = NERO
                elif x == 78:
                    im[y, x] = (143, 166, 190, 255) if y < 67 else (94, 116, 143, 255)
                elif not im[y, x, 3] or b_[y, x]:
                    im[y, x] = ROSA if y < 67 else OMBRA
    else:
        im[43:62, 65:] = 0
        im[:, 78:] = 0
        im[60:92, :49] = 0
        im[78:92, 45:72] = 0
        incolla(im, pulito3, (56, 78, 72, 92), 0, 0)
    incolla(im, pulito4, (64, 44, 82, 62), dy, dx, True)
    r, g, b, p = canali(im)  # resti blu scuro dell'arco sui bordi
    resti = p & (b > r + 40) & (b > g + 40)
    resti[:56] = False
    im[resti] = NERO
    stacca(im)
    scrivi("attacco", "north", i, im)
scrivi("attacco", "north", 7, pulito3)  # il cerchio copriva tutte e due le gambe

# 4. colpo subito: scintille a sud (frame 1-3), arco azzurro a nord-ovest (4), scoppio a sud-ovest (1-3)
for i in (1, 2, 3):
    im, da = leggi("colpo", "south", i), leggi("colpo", "south", 4)
    r, g, b, p = canali(im)
    im[:34][(p & (np.minimum(np.minimum(r, g), b) > 200) & (b >= r - 8))[:34] & (np.abs(np.arange(112) - 56) > 11)[None]] = 0
    for box in ((36, 26, 48, 38), (64, 26, 76, 38)):  # i due tubi puliti del frame 4, sotto a quello che c'e'
        dy, dx = posto(da, box, im, 4)
        incolla(im, da, box, dy, dx, True)
    stacca(im)
    scrivi("colpo", "south", i, im)
im = leggi("colpo", "north-west", 4)
r, g, b, p = canali(im)
via = p & (b > 200) & (g > 180) & (r < 130)
via[:, 47:] = False
via[70:, 42:] = False
im[via] = 0
stacca(im)
scrivi("colpo", "north-west", 4, im)

# 5. il tubo di scarico a sud-ovest: scoppiato (colpo 1-2) o girato in orizzontale (corsa 3, attacco 3-7). Si rimette quello del personaggio fermo,
#    alla stessa distanza dalla spallina
f0 = fermo["south-west"]
SPALLINA = (58, 34, 66, 45)
tubo = [(y, x) for y in range(27, 40) for x in range(64, 77) if f0[y, x, 3] and not rosa(f0)[y, x] and (x > 65 or y in (33, 34, 35))]
attacco_tubo = [(y, x) for y in range(31, 39) for x in range(62, 66) if f0[y, x, 3] and not rosa(f0)[y, x]]
for nome, i, fondo in (("colpo", 1, 41), ("colpo", 2, 43), ("colpo", 3, 38), ("corsa", 3, 40), ("attacco", 3, 41), ("attacco", 4, 41), ("attacco", 5, 40), ("attacco", 6, 41), ("attacco", 7, 43)):
    im = leggi(nome, "south-west", i)
    dy, dx = posto(f0, SPALLINA, im)
    r, g, b, p = canali(im)
    ro = rosa(im)
    lato = 66 + dx  # a destra della spallina
    if nome == "colpo":  # raggi e scintille color crema, dovunque sopra la mano
        chiaro = p & (r > 200) & (g > 170) & (b > 120)
        chiaro[:, :59 + dx] = False
        chiaro[44:] = False
        chiaro[34 + dy:45 + dy, 58 + dx:66 + dx] = False  # il riflesso sulla spallina
        if i == 3:
            chiaro[27:40, 62:76] = False
            stacca(im)
            r, g, b, p = canali(im)
        im[chiaro & ~ro] = 0
        alto = np.where((im[:40, 44:58, :3].astype(int).sum(-1) < 60) & (im[:40, 44:58, 3] > 0))[0].min()
        im[:alto + 1][(im[:alto + 1, :, :3].astype(int).sum(-1) > 60)] = 0  # scintille sopra il casco
    if not (nome == "colpo" and i == 3):
        zona = np.zeros(p.shape, bool)
        zona[:fondo, lato:] = True
        braccio = zona & ro & (np.arange(112)[:, None] > 38)
        zona &= ~braccio
        im[zona] = 0
        if nome == "attacco":
            im[:43, 74 + dx:] = 0
        for y, x in tubo + attacco_tubo:
            if not im[y + dy, x + dx, 3]:
                im[y + dy, x + dx] = f0[y, x]
    stacca(im)
    scrivi(nome, "south-west", i, im)

# pixel chiari rimasti fuori dal contorno, attorno a casco e tubi
for d, i in (("south", 1), ("south", 2), ("south", 3), ("south-west", 1), ("south-west", 2), ("south-west", 3)):
    im = leggi("colpo", d, i)
    vuoto = np.pad(im[..., 3] == 0, 1, constant_values=True)
    bordo = vuoto[:-2, 1:-1] | vuoto[2:, 1:-1] | vuoto[1:-1, :-2] | vuoto[1:-1, 2:]
    via = (im[..., 3] > 0) & bordo & (im[..., :3].astype(int).sum(-1) > 250)
    via[40:] = False
    im[via] = 0
    stacca(im)
    scrivi("colpo", d, i, im)

# colpo subito a nord: nei frame 2 e 4 PixelLab la solleva da terra; si riportano gli stivali al suolo (il 3, a mezz'aria, non si usa)
for i, giu in ((2, 3), (4, 2)):
    im = leggi("colpo", "north", i)
    o = np.zeros_like(im)
    o[giu:] = im[:-giu]
    scrivi("colpo", "north", i, o)

# 6. pochi pixel gialli, viola o verdi (colori riservati a Vis e Nodus, o errori): il colore piu' vicino tra quelli del personaggio fermo
r, g, b = tavola.T
buoni = tavola[~(((r > 190) & (g > 170) & (b < 120)) | ((b > r + 15) & (r > g + 40) & (b > 90)) | ((g > r + 40) & (g > b + 25)))]
for f in sorted(glob.glob(os.path.join(A, "animations", "*", "*", "*.png"))):
    im = np.array(Image.open(f).convert("RGBA"))
    r, g, b, p = canali(im)
    strani = p & (((r > 190) & (g > 170) & (b < 120)) | ((b > r + 15) & (r > g + 40) & (b > 90)) | ((g > r + 40) & (g > b + 25)))
    for y, x in zip(*np.where(strani)):
        im[y, x, :3] = buoni[((buoni - im[y, x, :3].astype(int)) ** 2).sum(1).argmin()]
    if strani.any():
        Image.fromarray(im).save(f)
