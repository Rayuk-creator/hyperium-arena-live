"""Guscio vuoto della Muta di Tibor, ricavato dalla schiena del suo sprite (vista nord), senza spendere crediti PixelLab.
Uso: python3 tools/arene/ricava_guscio.py NORD.png USCITA.png
Ritaglia il guscio lungo il suo contorno nero, lo schiarisce (vuoto e secco, cosi' non si scambia per Tibor di spalle) e apre la spaccatura da cui e' uscito."""
import math, sys
from PIL import Image

CX, CY, A, B = 39.5, 38, 20.5, 32.5
im = Image.open(sys.argv[1]).convert("RGBA"); P = im.load(); fuori = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); Q = fuori.load()
nero = lambda x, y: P[x, y][3] > 0 and sum(P[x, y][:3]) < 48
bordi = {}
for y in range(7, 70):
    m = A * math.sqrt(max(0.0, 1 - ((y - CY) / B) ** 2)); lati = []
    for verso in (-1, 1):  # il pixel nero piu' vicino all'ellisse; se manca, l'ellisse
        att = CX + verso * m; v = [x for x in range(int(att) - 3, int(att) + 5) if nero(x, y)]
        lati.append(min(v, key=lambda x: abs(x - att)) if v else round(att))
    bordi[y] = lati
for y in bordi:  # contorno simmetrico: la media dei due lati
    s, d = bordi[y]; bordi[y] = round(((CX - s) + (d - CX)) / 2 - 0.5)
righe = sorted(bordi)  # 63 righe: ci stanno nelle 64
for y in righe[1:-1]:  # una riga non sporge mai piu' delle due vicine
    bordi[y] = min(bordi[y], max(bordi[y - 1], bordi[y + 1]))
def chiaro(c):
    l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; g = (l * 1.02 + 22, l * 1.1 + 26, l * 0.92 + 20)
    return tuple(round(min(255, a * 0.5 + b * 0.5)) for a, b in zip(c[:3], g)) + (255,)
for y in righe:
    n = bordi[y]
    for x in range(int(CX - n - 0.5), int(CX + n + 0.5) + 1):
        k = abs(x - CX) > n - 0.6; c = P[x, y]
        Q[x - 8, y - 7] = (0, 0, 0, 255) if k else chiaro(c if c[3] and not nero(x, y) else (34, 47, 65, 255))
for y in (righe[0], righe[-1]):  # chiude sopra e sotto
    for x in range(64):
        if Q[x, y - 7][3]: Q[x, y - 7] = (0, 0, 0, 255)
# la spaccatura: larga in alto, a zigzag, buia dentro e con il bordo chiaro
zig = [0, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, 0, -1, -1, 0, 1, 1, 0, 0, -1, -1, 0, 0, 1, 1, 0, 0]
for i, z in enumerate(zig):
    m = 6.5 * (1 - i / len(zig)) ** 0.8; y = 1 + i
    for x in range(64):
        d = abs(x - 31.5 - z)
        if not Q[x, y][3] or Q[x, y][:3] == (0, 0, 0): continue
        if d <= m: Q[x, y] = (13, 9, 21, 255) if d < m - 1 or i < 2 else (34, 31, 52, 255)
        elif d <= m + 1: Q[x, y] = (198, 216, 184, 255)
fuori.save(sys.argv[2]); print(fuori.getbbox(), len({c for _, c in fuori.getcolors(4096)}), "colori")
