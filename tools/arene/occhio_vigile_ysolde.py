"""Monta l'animazione di Occhio vigile di Ysolde Kray (in ginocchio, in mira) dallo zip di PixelLab e dai disegni gia' approvati.

Uso: python3 tools/arene/occhio_vigile_ysolde.py CARTELLA_DELLO_ZIP assets/sprites/occhio-cremisi/Idle
Nello zip si inginocchia davvero solo a ovest e a nord-ovest (che li' si chiamano east e north-east: est e ovest sono scambiati).
Il busto in mira viene dall'Attacco approvato, abbassato; le gambe in ginocchio dallo zip e, a sud, dal K.O.; testa e treccia dalla
posa ferma. Perche' e come: assets/sprites/occhio-cremisi/STATO.md. Tutto su tele da 112 x 112, coordinate comprese.
"""
import os
import sys
import numpy as np
from PIL import Image
L = 112
D = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
NOME = "goes_down_on_one_knee_and_stays_there_aiming"
h = lambda c: tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def leggi(p):
    a = np.array(Image.open(p).convert("RGBA")); o = np.zeros((L, L, 4), np.uint8); q = (L - a.shape[0]) // 2
    o[q:q + a.shape[0], q:q + a.shape[1]] = a; o[o[..., 3] < 128] = 0; o[o[..., 3] > 0, 3] = 255
    return o


def ai_colori(a, tavola):
    """Ogni pixel prende il colore piu' vicino tra quelli del personaggio fermo."""
    m = a[..., 3] > 0; p = a[m][:, :3].astype(int); b = np.zeros_like(a)
    b[m] = np.c_[tavola[((p[:, None] - tavola[None]) ** 2 * (2, 4, 3)).sum(-1).argmin(1)], np.full(len(p), 255)]
    return b


def sposta(a, dx, dy):
    o = np.zeros_like(a); x0, x1, y0, y1 = max(0, dx), min(L, L + dx), max(0, dy), min(L, L + dy)
    o[y0:y1, x0:x1] = a[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
    return o


def ritaglia(a, *zone):
    """Tiene solo i pixel nelle zone x0, x1, y0, y1."""
    o = np.zeros_like(a)
    for x0, x1, y0, y1 in zone: o[y0:y1, x0:x1] = a[y0:y1, x0:x1]
    return o


def via(a, *zone):
    a = a.copy()
    for x0, x1, y0, y1 in zone: a[y0:y1, x0:x1] = 0
    return a


def sopra(*strati):
    o = strati[0].copy()
    for s in strati[1:]: o[s[..., 3] > 0] = s[s[..., 3] > 0]
    return o


specchio = lambda a: a[:, ::-1].copy()


def falda(a):
    """La falda sinistra del cappotto senza la gamba: in ogni riga fino al bordo rosso."""
    o = a.copy()
    for y in range(L):
        r = o[y, :, :3].astype(int); q = np.where((o[y, :, 3] > 0) & (r[:, 0] > 90) & (r[:, 0] > 1.6 * r[:, 1]))[0]
        if len(q): o[y, q.max() + 1:] = 0
    return o


SUOLA = ["..KKKK..", ".KmgmdK.", ".KggmdK.", ".KmmddK.", ".KdsssK.", ".KmgmdK.", "KmggmddK", "KgggmmdK", "KdmmmddK", ".KKKKKK."]
COL = {"K": "000000", "g": "7e8f9a", "m": "576674", "d": "3d4658", "s": "171825"}


def disegna(righe, x, y):
    o = np.zeros((L, L, 4), np.uint8)
    for j, r in enumerate(righe):
        for i, c in enumerate(r):
            if c != ".": o[y + j, x + i] = h(COL[c])
    return o


def togli_righe(a, righe):
    """Toglie qualche riga sparsa e avvicina: il cappotto si accorcia senza scalini. Quello che sta sopra resta fermo."""
    b = np.delete(a, righe, axis=0); return np.concatenate([b, np.zeros((len(righe), L, 4), np.uint8)])


def rinculo(a, verso, forza):
    """Il busto arretra di forza pixel, la vita di uno; gambe e ginocchio a terra fermi."""
    b = a.copy()
    for y in range(L):
        k = forza if y < 58 else forza - 1 if y < 66 else 0
        if k: b[y] = np.roll(a[y], verso * k, axis=0)
    return b


def monta(zip_, idle):
    A = os.path.join(idle, "animations", "raises_the_rifle_to_her_shoulder"); K = os.path.join(idle, "animations", "drops_the_rifle_falls_to_both_knees", "south")
    ferma = {d: leggi(os.path.join(idle, "rotations", d + ".png")) for d in D}
    t = np.unique(np.concatenate([f.reshape(-1, 4) for f in ferma.values()]), axis=0); t = t[t[:, 3] > 0][:, :3].astype(int)
    z = lambda d, i: ai_colori(leggi(os.path.join(zip_, d, f"frame_{i:03d}.png")), t)
    at = lambda d, i: leggi(os.path.join(A, d, f"frame_{i:03d}.png"))
    fuori = {}
    # --- ovest e sud-ovest: gambe dello zip (ovest, li' si chiama east), busto e fucile dell'Attacco. Est e sud-est: specchiati dall'Attacco
    gambe = {4: via(z("east", 4), (0, L, 0, 61), (68, L, 0, 64), (40, 51, 61, 70)),
             3: via(z("east", 3), (0, L, 0, 58), (69, L, 0, 60), (40, 50, 58, 65)), 2: via(z("east", 2), (0, L, 0, 55), (68, L, 0, 62), (0, 51, 0, 61))}
    treccia = {"west": ritaglia(ferma["west"], (62, 80, 30, 63)), "south-west": ritaglia(specchio(ferma["south-east"]), (63, 90, 28, 36), (66, 90, 36, 40), (71, 90, 40, 67))}
    def busto(d, i, a):
        if d == "west": return via(ritaglia(a, (0, 67, 0, 53)), (62, 67, 32, 37), (64, L, 30, 38)) if i == 4 else via(ritaglia(a, (0, 67, 0, 53)), (65, L, 31, 36))
        return via(ritaglia(a, (0, L, 0, 57)), (68, L, 31, 39), (73, L, 0, 57), (64, 80, 50, 57)) if i == 4 else via(ritaglia(a, (0, L, 0, 57)), (70, L, 30, 36), (73, L, 0, 57), (64, 80, 50, 57))
    for d, dx in (("west", 1), ("south-west", -1)):
        for nome, prendi in ((d, lambda i: at(d, i)), (d.replace("west", "east"), lambda i: specchio(at(d.replace("west", "east"), i)))):
            ff = [ferma[d] if nome == d else specchio(ferma[nome]), prendi(2)]
            for n, i, giu in ((2, 3, 2), (3, 4, 5), (4, 4, 8)):
                a = sopra(gambe[n], sposta(treccia[d], dx - 1, giu + (2 if i == 4 else 1)), sposta(busto(d, i, prendi(i)), dx, giu))
                q = a[51 + giu:54 + giu, 61:{2: 64, 3: 66, 4: 67}[n]]
                if d == "south-west": q[q[..., 3] == 0] = h("252a3b")   # la vita, tra busto e cappotto
                ff.append(a)
            fuori[nome] = ff if nome == d else [specchio(a) for a in ff]
    # --- nord-ovest: dallo zip (li' si chiama north-east); alla fine la treccia della posa ferma, che pende
    nw = via(z("north-east", 4), (64, L, 36, 44), (66, L, 44, 50), (67, L, 50, 62), (69, L, 61, 65))
    tr = via(ritaglia(ferma["north-west"], (61, 90, 29, 36), (65, 90, 36, 44), (70, 90, 44, 68)), (60, 75, 56, 68))
    fuori["north-west"] = [ferma["north-west"], *(z("north-east", i) for i in (1, 2, 3)), sopra(sposta(tr, 1, 9), nw)]
    # --- nord e nord-est: si abbassa, il cappotto tocca terra, dietro spunta la suola dello stivale
    def spalle(a, giu, righe, piedi=None, suola=None):
        o = sposta(ritaglia(togli_righe(a, righe), (0, L, 0, 84 - len(righe))), 0, giu); y = 84 - len(righe) + giu
        o[y][o[y - 1, :, :3].max(-1) > 12] = (0, 0, 0, 255)   # il filo nero sotto l'orlo
        return sopra(piedi if piedi is not None else np.zeros_like(a), o, suola if suola is not None else np.zeros_like(a))
    suole = {"north": disegna(SUOLA, 60, 84), "north-east": disegna([r[::-1] for r in SUOLA], 46, 84)}
    for d, primo, f in (("north", at("north", 2), {3: z("north", 3), 4: z("north", 4)}), ("north-east", at("north-east", 7), {3: at("north-east", 3), 4: at("north-east", 4)})):
        fuori[d] = [ferma[d], primo, spalle(f[3], 3, [], ritaglia(f[3], (0, L, 84, L))), spalle(f[4], 7, [68, 76], sposta(suole[d], 0, 0)), spalle(f[4], 10, [60, 65, 70, 75, 80], None, suole[d])]
    # --- sud: busto dell'Attacco, un ginocchio a terra (K.O., frame 3), l'altra gamba piantata (Attacco)
    ko = leggi(os.path.join(K, "frame_003.png")); a = at("south", 4)
    b = via(ritaglia(a, (0, L, 0, 65)), (0, 45, 0, 37), (0, 39, 0, 62), (39, 44, 37, 38), (0, 47, 53, 62), (0, 43, 62, 65), (61, 72, 50, 62), (59, 72, 62, 65), (51, 59, 63, 65))
    tr = via(ritaglia(ferma["south"], (28, 47, 29, 38), (28, 41, 38, 44), (28, 38, 44, 50), (28, 37, 50, 63)), (35, 40, 46, 54))
    ginocchio = ritaglia(ko, (22, 51, 87, 96), (28, 51, 83, 87), (40, 51, 75, 83)); gamba = sposta(via(ritaglia(a, (59, 74, 70, 96)), (59, 63, 70, 72)), 2, 0)
    def sud(su):
        lembo = sopra(falda(sposta(ritaglia(a, (30, 47, 53, 66)), 0, 11 - su)), falda(sposta(ritaglia(a, (30, 40, 75 - su, 86)), 0, 2)))
        f = np.zeros((L, L, 4), np.uint8); f[72 - su:86, 46:66] = (0, 0, 0, 255); f[86, 48:64] = h("490727"); f[87, 48:64] = (0, 0, 0, 255)
        for y in range(64 - su, 84): f[y, max(36, 46 - (y - 64 + su) // 2):48] = (0, 0, 0, 255)
        return sopra(f, sposta(ginocchio, 0, -min(su, 1)), gamba, lembo, sposta(tr, 0, 12 - su), sposta(b, 0, 11 - su))
    c = at("south", 3); piega = sopra(ritaglia(c, (0, L, 66, L)), sposta(ritaglia(c, (0, L, 0, 62)), 0, 4))
    fuori["south"] = [ferma["south"], at("south", 2), piega, sud(3), sud(0)]
    for d, ff in fuori.items():
        v = 1 if d in ("west", "south-west", "north-west", "north") else -1
        ff += [rinculo(ff[4], v, 2), rinculo(ff[4], v, 1)]
    return fuori


if __name__ == "__main__":
    for d, ff in monta(*sys.argv[1:3]).items():
        c = os.path.join(sys.argv[2], "animations", NOME, d); os.makedirs(c, exist_ok=True)
        for i, a in enumerate(ff): Image.fromarray(a).save(os.path.join(c, f"frame_{i:03d}.png"))
        print(d, len(ff), "frame")
