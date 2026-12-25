"""Ysolde Kray: le 8 direzioni definitive, unendo le due prove di PixelLab del 26 dicembre 2026.

Uso: python3 tools/arene/componi_ysolde.py PROVA1 PROVA2 USCITA   (cartelle con i PNG delle rotazioni)

- sud e sud-est: prova 2. Nord-est, nord e nord-ovest: prova 1 (una treccia sola), con la lente cremisi sul mirino.
- ovest: prova 2, con l'occhio sinistro azzurro al posto della lente. Est: l'ovest della prova 2 specchiato, con la lente.
- sud-ovest: corpo della prova 2, testa della prova 1 (lente solo sull'occhio destro) e la treccia dietro.
- pixel chiari o colorati rimasti fuori dal contorno: tolti o anneriti.
"""
import os
import sys
import numpy as np
from PIL import Image
P1, P2, USCITA = sys.argv[1:4]
apri = lambda c, k: np.array(Image.open(os.path.join(c, k + ".png")).convert("RGBA"))
h = lambda c: tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
def metti(a, d):
    for (x, y), c in d.items():
        a[y, x] = h(c) if c else (0, 0, 0, 0)
def pulisci(a, nome):
    n = 0
    for giro in range(2):
        m = np.pad(a[..., 3] > 0, 1)
        opachi = m[:-2, 1:-1].astype(int) + m[2:, 1:-1] + m[1:-1, :-2] + m[1:-1, 2:]
        lum = a[..., :3].astype(int).max(-1)
        for y, x in zip(*np.where((a[..., 3] > 0) & (opachi < 4) & (lum > 62))):
            a[y, x] = (0, 0, 0, 0) if opachi[y, x] <= 1 else (0, 0, 0, 255); n += 1
    # puntini beige o verdastri sul metallo: riportati al grigio azzurro dello stesso chiaro
    GRIGI = [h(c) for c in ("434f5d", "576674", "70818c", "90a2aa", "a1b4bb", "bacdd1", "d2e3e8")]
    g = 0
    for y, x in zip(*np.where(a[..., 3] > 0)):
        r, v, b = (int(c) for c in a[y, x, :3])
        if max(r, v, b) > 84 and max(r, v, b) - min(r, v, b) < 0.3 * max(r, v, b) and r > b + 3:
            l = (r + v + b) / 3
            a[y, x] = min(GRIGI, key=lambda c: abs(sum(c[:3]) / 3 - l)); g += 1
    print(f"{nome}: {n} pixel di contorno e {g} puntini sistemati")
F = {}
F["south"] = apri(P2, "south")
F["south-east"] = apri(P2, "south-east")
F["north-east"] = apri(P1, "north-east")
F["north"] = n = apri(P1, "north")
metti(n, {(18, 40): "e3f1f5", (19, 40): "d91f42", (20, 40): "af2c3a", (18, 41): "d91f42", (19, 41): "af2c3a", (20, 41): "660e2b", (19, 42): "660e2b"})
F["north-west"] = n = apri(P1, "north-west")
metti(n, {(16, 41): "d91f42", (17, 41): "e3f1f5", (16, 42): "af2c3a", (17, 42): "d91f42", (16, 43): "660e2b", (17, 43): "af2c3a", (17, 44): "490727"})
ovest = apri(P2, "west")
est = ovest.copy()
metti(est, {(35, 14): "af2c3a", (36, 14): "af2c3a", (34, 15): "d91f42", (35, 15): "d91f42", (36, 15): "af2c3a", (34, 16): "e3f1f5", (35, 16): "af2c3a", (36, 16): "660e2b"})
F["east"] = est[:, ::-1].copy()
metti(ovest, {(33, 13): "fac5a5", (34, 13): "fac5a5", (35, 13): "fac5a5", (36, 13): "f3997f",
              (33, 14): "f3997f", (34, 14): "3a1829", (35, 14): "3a1829", (36, 14): "3a1829", (37, 14): "490727",
              (33, 15): "fac5a5", (34, 15): "28356f", (35, 15): "81d5db", (36, 15): "f3997f", (37, 15): "490727",
              (33, 16): "fac5a5", (34, 16): "fac5a5", (35, 16): "fac5a5", (36, 16): "f3997f", (37, 16): "e26f5c", (38, 16): "490727",
              (34, 17): "fac5a5", (35, 17): "fac5a5", (36, 17): "fac5a5", (37, 17): "f3997f", (32, 18): "b56056"})
F["west"] = ovest
s = apri(P2, "south-west")
s[:19] = apri(P1, "south-west")[:19]
F["south-west"] = s
metti(s, {(33, 14): "d2e3e8", (32, 15): "af2c3a", (33, 15): "d91f42", (34, 15): "af2c3a", (32, 16): "af2c3a", (33, 16): "af2c3a", (34, 16): "660e2b", (39, 15): "28356f", (40, 15): "81d5db"})
for k in F:
    if k != "south":
        pulisci(F[k], k)
# sud-ovest: la treccia dell'ovest, disegnata solo dove il corpo non copre
t = apri(P2, "west"); SPOSTA = 1
for y in range(14, 46):
    for x in range(48 if y < 24 else 50 if y < 38 else 53, 62):
        if t[y, x, 3] and s[y, x + SPOSTA, 3] == 0:
            s[y, x + SPOSTA] = t[y, x]
os.makedirs(USCITA, exist_ok=True)
for k, a in F.items():
    Image.fromarray(a).save(os.path.join(USCITA, k + ".png"))
