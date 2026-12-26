"""Ritocca gli sprite di Ysolde Kray usciti da PixelLab.

Uso: python3 tools/arene/rifinisci_ysolde.py CARTELLA_PIXELLAB USCITA [scambia] [CARTELLA_ANIMAZIONE]
CARTELLA_PIXELLAB e' Idle dello zip (con rotations/ e animations/), oppure lo zip di una sola animazione con le
direzioni in cima: allora l'ultima parola e' il nome della cartella, CORSA, ATTACCO, COLPO, KO o VITTORIA qui sotto; USCITA e' assets/sprites/occhio-cremisi/Idle.
Con «scambia» est e ovest si scambiano (nel personaggio del 26 dicembre 2026, ore 00:34, le caselle erano invertite, e anche nello zip della corsa).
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
# --- Corsa -----------------------------------------------------------------------------------------------------------
# La testa e' rigida: PixelLab la ridisegna a ogni frame (occhio spento, lente e antenna che cambiano), quindi si riprende
# quella del personaggio fermo, spostata dove l'ha messa il frame. Per direzione: riquadro per misurare lo spostamento;
# fin dove si copia anche il vuoto (toglie i pixel sparsi); fasce x0, x1, y0, y1 da copiare. Coordinate 80 x 80.
TESTA = {
    "south": ((30, 3, 51, 20), 13, [(27, 52, 0, 14), (31, 51, 14, 17), (31, 48, 17, 20), (36, 46, 20, 23)]),
    "south-west": ((27, 2, 45, 18), 11, [(24, 51, 0, 13), (28, 46, 13, 18), (31, 42, 18, 21)]),
    "south-east": ((32, 2, 47, 18), 12, [(26, 51, 0, 13), (33, 50, 13, 18), (41, 47, 18, 22)]),
    "west": ((30, 2, 46, 18), 12, [(27, 49, 0, 14), (30, 46, 14, 18), (33, 41, 18, 21)]),
    "east": ((34, 2, 50, 18), 12, [(31, 53, 0, 14), (34, 50, 14, 18), (39, 47, 18, 21)]),
    "north": ((30, 2, 47, 18), 13, [(26, 50, 0, 15), (29, 44, 15, 18)]),
    "north-east": ((27, 1, 50, 16), 15, [(25, 54, 0, 16)]),
    "north-west": ((33, 2, 48, 18), 12, [(27, 53, 0, 11), (27, 49, 11, 14), (30, 46, 14, 18)])}
def allarga(a, lato=144):
    """Tutto su una tela grande, con il quadrato 80 x 80 che comincia in 32, 32."""
    o = np.zeros((lato, lato, 4), np.uint8); q = (lato - a.shape[0]) // 2
    o[q:q + a.shape[0], q:q + a.shape[1]] = a; o[o[..., 3] == 0] = 0
    return o
def stringi(o, n):
    q = (o.shape[0] - n) // 2
    return o[q:q + n, q:q + n].copy()
def testa_ferma(a, ferma, d, solo=None, dove=None):
    """solo = (vuoto, fasce) al posto di quelli di TESTA, quando il fucile copre un pezzo del viso; dove = spostamento gia' misurato."""
    (x0, y0, x1, y1), vuoto, fasce = TESTA[d]; vuoto, fasce = solo or (vuoto, fasce); n = a.shape[0]; a, r = allarga(a), allarga(ferma)
    pezzo = r[32 + y0:32 + y1, 32 + x0:32 + x1, :3].astype(int)
    _, dx, dy = min((int(np.abs(a[32 + y0 + j:32 + y1 + j, 32 + x0 + i:32 + x1 + i, :3].astype(int) - pezzo).sum()), i, j)
                    for i in range(-5, 6) for j in range(-4, 5)) if not dove else (0, *dove)
    for fx0, fx1, fy0, fy1 in fasce:
        if fy0 == 0: a[:32 + dy, 32 + fx0 + dx:32 + fx1 + dx] = 0
        for y in range(fy0, fy1):
            for x in range(fx0, fx1):
                if r[32 + y, 32 + x, 3] or y <= vuoto: a[32 + y + dy, 32 + x + dx] = r[32 + y, 32 + x]
    return stringi(a, n), dx, dy
# sud-est: PixelLab perde la lente cremisi in fondo al mirino del fucile. Colonna di destra e prima riga della lente
LENTE = {1: (63, 38), 2: (63, 37), 3: (60, 36), 4: (58, 36), 5: (58, 38), 6: (60, 40)}
def corsa(frames, ferme):
    """frames[direzione][i], ferme[direzione]: ritocca e restituisce frames."""
    sposta = {}
    for d in set(TESTA) - {"east"}:
        for i in range(1, 7): frames[d][i], *sposta[d, i] = testa_ferma(frames[d][i], ferme[d], d)
    for i, (x, y) in LENTE.items():
        a = frames["south-east"][i]; m = (a.shape[0] - 80) // 2
        for q, w in ((y, x), (y + 1, x)): a[m + q, m + w] = ferme["south-east"][39, 62]
        for w in (x - 1, x): a[m + y + 2, m + w] = ferme["south-east"][41, 62]
    # nord-est, frame 2: la canna del fucile sparisce; torna quella del frame 1, dietro al cappotto
    a, b = frames["north-east"][2], frames["north-east"][1]; ma, mb = (a.shape[0] - 80) // 2, (b.shape[0] - 80) // 2
    for y in range(48, 54):
        for x in range(12, 23):
            if b[mb + y, mb + x, 3] and not a[ma + y - 2, ma + x - 1, 3]: a[ma + y - 2, ma + x - 1] = b[mb + y, mb + x]
    # nord-est, frame 4 e 5: un pixel rosa vicino alla canna diventa contorno
    for i in (4, 5):
        a = frames["north-east"][i]; r = a[..., :3].astype(int); m = (a.shape[0] - 80) // 2
        q = (r[..., 0] > 80) & (r[..., 0] > 1.4 * r[..., 1]); q[:, m + 27:] = False; q[m + 57:] = False
        a[q] = (0, 0, 0, 255)
    # est: PixelLab stacca una mano e gira il fucile all'indietro; si usa l'ovest specchiato, con la lente cremisi sull'occhio
    spec, est = ferme["west"][:, ::-1], ferme["east"]
    diversi = np.argwhere((spec != est).any(-1) & (est[..., 3] > 0))
    frames["east"] = [ferme["east"].copy()]
    for i in range(1, 7):
        a = frames["west"][i][:, ::-1].copy(); dx, dy = sposta["west", i]; m = (a.shape[0] - 80) // 2
        for y, x in diversi: a[m + y + dy, m + x - dx] = est[y, x]
        frames["east"].append(a)
    print({k: v for k, v in sposta.items()})
    return frames
# --- Attacco ---------------------------------------------------------------------------------------------------------
BIANCHI = {1: (80, 50), 2: (82, 39), 3: (83, 30)}   # sud-est: scia bianca davanti alla canna; da x, y in poi si toglie
VISO = {(41, 14): "490727", (42, 14): "3a1829", (43, 14): "3a1829", (44, 14): "3a1829", (41, 15): "490727", (42, 15): "f3997f", (43, 15): "81d5db",
        (44, 15): "28356f", (45, 15): "fac5a5", (41, 16): "490727", (42, 16): "e26f5c", (43, 16): "fac5a5", (44, 16): "fac5a5", (45, 16): "fac5a5",
        (41, 17): "490727", (42, 17): "f3997f", (43, 17): "fac5a5", (44, 17): "fac5a5", (45, 17): "fac5a5"}   # sud-est senza lente, per lo specchio
MENTO = {(41, 18): "f3997f", (42, 18): "fac5a5", (43, 18): "fac5a5", (44, 18): "fac5a5"}
COPERTO = {   # fasce della testa nei frame in cui mira
    "north": (11, [(28, 50, 0, 12)]), "north-east": (12, [(26, 51, 0, 13)]), "north-west": (10, [(27, 49, 0, 11)])}
def senza_scia(a, i):
    """Prima di riportare i colori: toglie la scia bianca davanti alla canna, a sud-est."""
    if i not in BIANCHI: return
    x0, y0 = BIANCHI[i]; m = (a.shape[0] - 80) // 2; z = a[m + y0:m + y0 + 5, m + x0:]
    z[z[..., :3].max(-1) > 90] = 0; y = {1: 52, 2: 40, 3: 31}[i]; a[m + y, m + x0] = (0, 0, 0, 255)
def rinculo(a, verso, forza):
    """Il busto arretra di forza pixel, la vita di uno; gambe ferme."""
    m = (a.shape[0] - 80) // 2; b = a.copy()
    for y in range(a.shape[0]):
        k = forza if y < m + 34 else forza - 1 if y < m + 48 else 0
        if k: b[y] = np.roll(a[y], verso * k, axis=0)
    return b
def attacco(frames, ferme):
    m_di = lambda a: (a.shape[0] - 80) // 2; sposta = {}
    for d in ("south", "south-east", "east", "north", "north-east", "north-west"):
        for i in range(1, 9):
            solo = COPERTO.get(d) if 3 <= i <= 7 else None
            if d in ("south", "south-east", "east") and 3 <= i <= 7:
                solo = (0, [])   # mira: il viso e' dietro al fucile, si misura soltanto
            if d in ("south-east", "east") and i in (3, 7): solo = None
            if d == "south" and i == 7: solo = (12, [(27, 47, 0, 13), (31, 44, 13, 22)])
            frames[d][i], *sposta[d, i] = testa_ferma(frames[d][i], ferme[d], d, solo)
    # nord-est: il calcio e il mirino escono marroni; diventano grigi con la stessa luce
    for i in range(3, 8):
        a = frames["north-east"][i]; m = m_di(a); z = a[m + 16:m + 30, m + 49:]; r = z[..., :3].astype(int)
        q = (r[..., 0] > 1.15 * r[..., 1]) & (r[..., 0] < 150) & (r[..., 0] > 20) & (r[..., 0] - r[..., 1] < 60) & (z[..., 3] > 0)
        z[q] = [h("3b4354") if l < 60 else h("576674") for l in r[q].max(-1)]
    # sud-est, frame 5: tre pixel marroni sopra la testa
    a = frames["south-east"][5]; m = m_di(a); z = a[m + 6, m + 37:m + 44]; z[z[:, :3].max(-1) > 30] = 0
    # ovest e sud-ovest: est e sud-est specchiati, con l'occhio sinistro azzurro al posto della lente
    spec, ov = ferme["east"][:, ::-1], ferme["west"]; diversi = np.argwhere((spec != ov).any(-1) & (ov[..., 3] > 0))
    for d, da in (("west", "east"), ("south-west", "south-east")):
        frames[d] = [ferme[d].copy()]
        for i in range(1, 9):
            a = frames[da][i][:, ::-1].copy(); dx, dy = sposta[da, i]; m = m_di(a)
            if d == "west":
                for y, x in diversi: a[m + y + dy, m + x - dx] = ov[y, x]
            else: metti(a, {(m + 79 - x - dx, m + y + dy): c for (x, y), c in ({**VISO, **MENTO} if i in (1, 2, 3, 7, 8) else VISO).items()})
            frames[d].append(a)
    for d in D:
        v = 1 if d in ("west", "south-west", "north-west", "north") else -1
        frames[d][5] = rinculo(frames[d][5], v, 2); frames[d][6] = rinculo(frames[d][6], v, 1)
    print("attacco", sposta)
    return frames
# --- Colpo subito ----------------------------------------------------------------------------------------------------
def senza_lampo(a, d, i, primo):
    """Prima di riportare i colori: a sud (1, 2) una fiammata alla canna, a nord (3) una scintilla arancione."""
    m, m0 = (a.shape[0] - 80) // 2, (primo.shape[0] - 80) // 2
    if d == "north" and i == 3:
        a[m + 38:m + 45, m + 69:] = 0
    if d == "south" and i in LAMPO:
        x0, y0, dx, dy = LAMPO[i]; a[m + y0:, m + x0:] = 0
        for y in range(48, 64):   # la canna torna quella della posa ferma
            for x in range(x0 - dx, 80):
                if primo[m0 + y, m0 + x, 3]: a[m + y + dy, m + x + dx] = primo[m0 + y, m0 + x]
LAMPO = {1: (70, 48, 0, -1), 2: (70, 52, 0, 2)}
def spinta(a, verso, forza):
    """Il corpo va indietro per il colpo: di piu' in alto, sempre meno verso le ginocchia; piedi fermi."""
    m = (a.shape[0] - 80) // 2; b = a.copy()
    for y in range(a.shape[0]):
        k = max(0, forza - (0 if y < m + 30 else 1 if y < m + 42 else 2 if y < m + 54 else 3))
        if k: b[y] = np.roll(a[y], verso * k, axis=0)
    return b
def colpo(frames, ferme):
    sposta = {}
    # sud-est: nei frame 3 e 4 un braccio si stacca dal fucile; si torna indietro con i frame 2 e 1
    frames["south-east"][3], frames["south-east"][4] = frames["south-east"][2].copy(), frames["south-east"][1].copy()
    for d in ("south", "south-east", "south-west", "west", "north", "north-east", "north-west"):
        for i in range(1, 5): frames[d][i], *sposta[d, i] = testa_ferma(frames[d][i], ferme[d], d)
    for i in range(1, 5):   # sud: la lente del mirino del fucile ha pixel color pelle
        a = frames["south"][i]; m = (a.shape[0] - 80) // 2; z = a[m + 38:m + 50, m + 54:m + 64]
        z[(z[..., 0] > 200) & (z[..., 1] > 80) & (z[..., 0].astype(int) - z[..., 2] > 60)] = h("d91f42")
    # est: ovest specchiato con la lente, come nella corsa
    spec, est = ferme["west"][:, ::-1], ferme["east"]; diversi = np.argwhere((spec != est).any(-1) & (est[..., 3] > 0))
    frames["east"] = [est.copy()]
    for i in range(1, 5):
        a = frames["west"][i][:, ::-1].copy(); dx, dy = sposta["west", i]; m = (a.shape[0] - 80) // 2
        for y, x in diversi: a[m + y + dy, m + x - dx] = est[y, x]
        frames["east"].append(a)
    for d in D:
        v = 1 if d in ("west", "south-west", "north-west", "north") else -1
        for i, k in ((1, 3), (2, 2), (3, 1)): frames[d][i] = spinta(frames[d][i], v, k)
    print("colpo", sposta)
    return frames
# --- K.O. (solo sud) -------------------------------------------------------------------------------------------------
# PixelLab la lasciava sdraiata a testa alta, a occhi aperti, come se mirasse. Il suo frame 1 e' quasi uguale allo 0 e si toglie;
# alla fine se ne aggiunge uno con la testa a terra. Coordinate 112 x 112; TESTA_KO: dove PixelLab ha messo la testa rigida.
TESTA_KO = {1: (2, 1), 2: (3, 3), 3: (5, 8), 4: (8, 19), 5: (11, 35), 6: (13, 43)}
SPENTA = {(37, 14): "3d4658", (38, 14): "3d4658", (39, 14): "4b5867", (40, 14): "2c3245", (36, 15): "4b5867", (37, 15): "2c3245", (38, 15): "490727", (39, 15): "252a3b",
          (40, 15): "2c3245", (36, 16): "4b5867", (37, 16): "490727", (38, 16): "660e2b", (39, 16): "490727", (36, 17): "2c3245", (37, 17): "4b5867",
          (38, 17): "2c3245", (39, 17): "2c3245", (40, 17): "3d4658",   # mirino spento
          (42, 15): "e26f5c", (43, 15): "f3997f", (44, 15): "f3997f", (42, 16): "490727", (43, 16): "490727", (44, 16): "490727"}   # occhio chiuso
RIGHE_TESTA = {3: (35, 41), 4: (33, 42), 5: (32, 43), 6: (31, 44), 7: (30, 45), 8: (30, 46), 9: (30, 46), 10: (30, 46), 11: (30, 46), 12: (29, 46), 13: (29, 47),
               14: (29, 47), 15: (29, 46), 16: (29, 46), 17: (30, 46), 18: (30, 45), 19: (32, 45), 20: (35, 45), 21: (36, 42), 22: (38, 42), 23: (39, 42)}
def ko(ff, ferma):
    dorme = ferma.copy(); metti(dorme, SPENTA); ff = [a.copy() for a in ff]; grezzo = ff[6].copy()
    for i in range(1, 7): ff[i], *_ = testa_ferma(ff[i], dorme if i == 6 else ferma, "south", dove=TESTA_KO[i])
    # frame 5: la treccia si apriva in tre punte; torna quella del frame 3, che sta ricadendo
    a, b = ff[5], ff[3]; a[58:77, 26:47] = 0; a[58:70, 47:57] = 0
    for y in range(36, 58):
        for x in range(18, 51):
            if b[y, x, 3] and (x < 43 or y < 44): a[y + 27, x + 6] = b[y, x]
    metti(a, {**{(x, 69): "000000" for x in range(48, 54)}, (47, 70): "000000", (48, 70): "3d4658", (47, 71): "000000", (46, 72): "000000", (46, 73): "000000", (46, 74): "000000", (46, 75): "000000", (46, 76): "000000"})
    # frame 6: gli stivali sparivano; tornano quelli del frame 5, dietro all'orlo del cappotto
    ff[6][69:74, 55:59] = np.where(ff[6][69:74, 55:59, 3:] > 0, ff[6][69:74, 55:59], grezzo[69:74, 55:59])   # radice della treccia
    def stivali(a):
        for y in range(80, 94):
            for x in range(12, 21):
                if ff[5][y, x, 3] and not a[y + 2, x - 4, 3]: a[y + 2, x - 4] = ff[5][y, x]
    stivali(ff[6]); stivali(grezzo)
    for a in (ff[6], grezzo): metti(a, {(x, 82): "660e2b" for x in (40, 41, 42)})   # la punta della treccia era staccata
    # frame aggiunto: testa del frame fermo girata di un quarto, guancia a terra, occhi chiusi, mirino spento
    a = grezzo; q = a[:85, 60:80]; q[:] = 0; a[74:85, 60:62] = ff[6][74:85, 60:62]; a[:74, 56:62] = 0
    X, Y = 61, 77; linea = [(54, 71), (57, 71), (60, 73), (63, 76), (64, 79)]; punti = []
    for (x0, y0), (x1, y1) in zip(linea, linea[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0)); punti += [(round(x0 + (x1 - x0) * t / n), round(y0 + (y1 - y0) * t / n)) for t in range(n)]
    for r, c in ((2, None), (1, 1)):
        for k, (x, y) in enumerate(punti):
            for j in range(-r, r + 1):
                for i in range(-r, r + 1):
                    if abs(i) + abs(j) > r + (r == 1) * 0: continue
                    if c is None:
                        if a[y + j, x + i, 3] == 0 or y + j > 72: a[y + j, x + i] = (0, 0, 0, 255)
                    else: a[y + j, x + i] = h(("a1b4bb" if j < 1 else "657681") if k in (7, 8) else "9a2331" if j < 0 else "660e2b" if j == 0 else "490727")
    m = np.zeros(a.shape[:2], bool)
    for y, (x0, x1) in RIGHE_TESTA.items():
        for x in range(x0, x1 + 1):
            if dorme[y, x, 3]: a[Y + x - 28, X + 23 - y] = dorme[y, x]; m[Y + x - 28, X + 23 - y] = True
    for y, x in np.argwhere(m):   # contorno nero dove la testa finisce con un colore
        if a[y, x, :3].max() > 12:
            for v, w in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if not m[v, w]: a[v, w] = (0, 0, 0, 255)
    z = a[78:88, 60:66]; z[z[..., 3] == 0] = h("171825")   # il collo, tra colletto e guancia
    return [ff[0], *ff[2:7], a]
# --- Vittoria (solo sud) ---------------------------------------------------------------------------------------------
# Coordinate 112 x 112. Alza il fucile con la destra e saluta con la sinistra. TESTA_VIT: dove sta la testa rigida.
TESTA_VIT = {1: (1, 1), 2: (1, 0), 3: (-1, -1), 4: (-2, -1), 5: (-2, -1), 6: (-1, -1), 7: (-1, -1), 8: (-1, -1)}
SORRISO = {(41, 19): "7e172e", (42, 19): "7e172e", (43, 19): "7e172e"}   # bocca aperta, nei frame 6 e 8
CANNOCCHIALE = {4: (28, 36), 5: (28, 35), 6: (29, 34), 7: (30, 34), 8: (29, 34)}   # punta del mirino del fucile
MANO = {4: (0, 0), 5: (-1, -1), 6: (0, -2), 7: (-1, -2), 8: (0, -2)}   # mano sul fucile, rispetto al frame 4
def sotto(a, x, y, c):
    if a[y, x, 3] == 0: a[y, x] = h(c) if isinstance(c, str) else c
def calcio(a, dx, dy):
    """Sotto la mano il fucile finiva: si aggiunge il calcio, dietro a mano e cappotto."""
    for t in range(12):
        y, x = 64 + t + dy, 30 + (t + 1) // 4 + dx; largo = 4 if t < 7 else 5
        fila = ["000000", *(("252a3b",) * largo if t == 10 else ("000000",) * largo if t == 11 else ("7e8f9a", "657681", "576674", "3d4658", "2c3245")[:largo]), "000000"]
        for i, c in enumerate(fila):
            if t < 11 or 0 < i <= largo: sotto(a, x + i, y, c)
def vittoria(ff, ferma):
    allegra = ferma.copy(); metti(allegra, SORRISO); ff = [a.copy() for a in ff]
    for i in range(1, 9): ff[i], *_ = testa_ferma(ff[i], allegra if i in (6, 8) else ferma, "south", dove=TESTA_VIT[i])
    f3, f4 = ff[3], ff[4].copy()
    # la treccia spariva dietro alla spalla: torna quella del frame 4; la punta sotto al gomito e' quella del 6
    f6 = ff[6].copy(); ff[8][49:68, 38:44] = f6[49:68, 38:44]; ff[5][57:67, 35:39] = 0
    for i in range(4, 9):
        a = ff[i]; dx = TESTA_VIT[i][0] + 2
        for y in range(29, 51):
            for x in range(31, 46):
                p = f4[y, x]
                if i > 4 and p[3] and (a[y, x + dx, 3] == 0 or (y < 38 and x < 43 and a[y, x + dx, :3].max() < 60)): a[y, x + dx] = p
        for y in range(56, 68):
            for x in range(35, 40):
                if f6[y, x, 3]: sotto(a, x - 1 + dx, y, f6[y, x])
        x, y = CANNOCCHIALE[i]; metti(a, {(x, y): "d91f42", (x + 1, y): "d44f49", (x, y + 1): "af2c3a", (x + 1, y + 1): "660e2b"})
        calcio(a, *MANO[i])
    # frame 3: il fucile si rompeva in due. Si parte dal 4: fucile coricato davanti alle gambe, braccio sinistro e treccia del 3
    q = ff[4].copy(); fucile = np.zeros(q.shape[:2], bool); fucile[17:59, :33] = True; fucile[58:67, :30] = True; fucile &= q[..., 3] > 0; k = np.zeros_like(q); calcio(k, 0, 0)
    a = f4.copy(); a[17:59, :33] = 0; a[58:67, :30] = 0
    for y in range(36, 51):
        s = 38 if y < 45 else 37 if y < 47 else 36 if y < 49 else 35
        a[y, 27:s] = 0; a[y, s] = (0, 0, 0, 255)
    a[34:61, 61:92] = f3[34:61, 62:93]
    for y in range(30, 62):
        for x in range(27, 46):
            if f3[y, x, 3] and x < 47 - (y - 30) * .8 + (4 if y > 45 else 0): sotto(a, x - 1, y, f3[y, x])
    mano = a[58:67, 30:36].copy(); PX, PY = 31, 61
    for y, x in np.argwhere(fucile):
        X, Y = PX + PY - y, PY - x + PX
        a[Y, X] = q[y, x]
    for y, x in np.argwhere(k[..., 3] > 0): sotto(a, PX + PY - y, PY - x + PX, k[y, x])
    m = mano[..., 3] > 0; a[58:67, 30:36][m] = mano[m]
    for y in range(57, 63): sotto(a, 29, y, "000000"); sotto(a, 30, y, "000000")
    ff[3] = a
    for a in ff[4:]:   # pixel grigi sparsi fuori dal contorno, vicino a canna e mano
        p = np.pad(a[..., 3] > 0, 1); v = p[:-2, 1:-1].astype(int) + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]
        q = (a[..., 3] > 0) & (v <= 2) & (a[..., :3].max(-1) > 40); q[34:] = False; q[:, 27:71] = False; a[q] = 0
    return [ff[0], *ff[2:]]
VITTORIA = "lowers_the_rifle_butt_to_the_ground"
KO = "drops_the_rifle_falls_to_both_knees"
COLPO = "takes_a_hit_flinches_back_one_step"
ATTACCO = "raises_the_rifle_to_her_shoulder"
CORSA = "full_run_cycle_knees_lifting"
# lo zip di una sola animazione ha le direzioni in cima, senza rotations/ ne' animations/: per ora e' successo con corsa e attacco
cartelle = [(DA, sys.argv[-1] if sys.argv[-1] in (CORSA, ATTACCO, COLPO, KO, VITTORIA) else CORSA)] if os.path.isdir(os.path.join(DA, "south")) else [(c, os.path.basename(c)) for c in sorted(glob.glob(os.path.join(DA, "animations", "*")))]
for cart, nome in cartelle:
    tutti, ferme = {}, {}
    for d in D:
        if not os.path.isdir(os.path.join(cart, S[d])): continue
        tavola = np.unique(leggi(os.path.join(A, "rotations", d + ".png")).reshape(-1, 4), axis=0)
        tavola = tavola[tavola[:, 3] > 0][:, :3].astype(int)
        fuori = os.path.join(A, "animations", nome, d); os.makedirs(fuori, exist_ok=True); tot = 0
        for i, f in enumerate(sorted(glob.glob(os.path.join(cart, S[d], "*.png")))):
            a = leggi(f)
            if nome == ATTACCO and d == "south-east": senza_scia(a, i)
            if nome == COLPO and i: senza_lampo(a, d, i, primo)
            if i == 0: primo = a.copy()
            else: a, n = ai_colori(a, tavola); pulisci(a); tot += n
            if nome.startswith("calm_watchful"):
                if d == "west" and i in OCCHIO: metti(a, OCCHIO[i])
                if d == "north-east" and i in (1, 2): piedi_fermi(a, primo, 36, 70, 79)
            tutti.setdefault(d, []).append(a)
        ferme[d] = leggi(os.path.join(A, "rotations", d + ".png"))
        print(nome[:14], d, "pixel riportati ai colori:", tot)
    if nome == CORSA: tutti = corsa(tutti, ferme)
    if nome == ATTACCO: tutti = attacco(tutti, ferme)
    if nome == COLPO: tutti = colpo(tutti, ferme)
    if nome == KO: tutti = {"south": ko(tutti["south"], ferme["south"])}
    if nome == VITTORIA: tutti = {"south": vittoria(tutti["south"], ferme["south"])}
    for d, ff in tutti.items():
        for i, a in enumerate(ff): Image.fromarray(a).save(os.path.join(A, "animations", nome, d, f"frame_{i:03d}.png"))
