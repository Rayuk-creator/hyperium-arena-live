"""Rifinisce il marchio di Tutelior (prompt 10d): PixelLab ha messo l'ombrello dentro una medaglia e lo ha fatto alto solo 20 pixel.
L'ombrello è quindi ridisegnato qui alla misura degli altri marchi, sul modello di quello di PixelLab: cupola a tre spicchi con il centro più chiaro,
puntale, bordo a festoni, stella bianca, manico grigio (qui con il gancio). I colori passano al rosa dello sponsor (#ff9ecb).
Uso: python3 tools/arene/rifinisci_tutelior.py INGRESSO.png USCITA.png [ritaglio]    con «ritaglio» lascia l'ombrello com'è uscito, solo senza medaglia"""
import sys
from math import sqrt
from PIL import Image

esa = lambda c: (*bytes.fromhex(c), 255)
CONTORNO, SPICCHIO, ROSA, CHIARO, BIANCO = map(esa, ("3d0f28", "e0689f", "ff9ecb", "ffd0e6", "ffffff"))
GRIGIO = [esa(c) for c in ("c3c8d0", "7c8185")]  # manico: luce e ombra
STELLA = (".....ww.....", ".....ww.....", "....wwww....", "wwwwwwwwwwww", ".wwwwwwwwww.", "..wwwwwwww..", "..wwwwwwww..", ".wwww..wwww.", ".ww......ww.")
im = Image.open(sys.argv[1]).convert("RGBA")
assert im.size == (32, 32)
o, f = im.load(), {}  # f: pixel pieni dell'ombrello, senza contorno
if sys.argv[3:] == ["ritaglio"]:
    for y in range(7, 25):
        for x in range(32):
            r, g, b, _ = o[x, y]
            if min(r, g, b) >= 0xF0:
                f[x, y + 1] = BIANCO
            elif r > g + 40 and r > 0x90 and y < 18:
                f[x, y + 1] = SPICCHIO if g < 0x7C else ROSA
            elif y >= 18 and (15 <= x <= 16 or y >= 22 and 14 <= x <= 17) and max(r, g, b) > 0x30:
                f[x, y + 1] = GRIGIO[x > 15]
else:
    for y in range(4, 18):  # cupola
        m = 13.3 * sqrt(1 - ((17 - y) / 14.2) ** 2)
        for x in range(32):
            d = abs(x - 15.5)
            if d < m and not (y == 17 and x in (3, 9, 22, 28)):
                f[x, y] = ROSA if d < m * 0.56 else SPICCHIO
    for x in (4, 5, 6, 7, 8, 11, 12, 13, 14, 17, 18, 19, 20, 23, 24, 25, 26, 27):  # festoni
        f[x, 18] = f[x, 17]
    for x, y in ((15, 2), (16, 2), (15, 3), (16, 3)):  # puntale
        f[x, y] = ROSA
    for x, y in ((11, 5), (12, 5), (10, 6), (11, 6), (9, 7), (10, 7)):  # riflesso
        f[x, y] = CHIARO
    for y, riga in enumerate(STELLA):
        for x, c in enumerate(riga):
            if c == "w":
                f[10 + x, 7 + y] = BIANCO
    for y in range(20, 28):  # manico e gancio, staccato dalla cupola dal contorno
        f[15, y], f[16, y] = GRIGIO
    for x in range(12, 16):
        f[x, 28] = GRIGIO[1]
        f[x, 27] = GRIGIO[0]
    for y in (25, 26):
        f[11, y], f[12, y] = GRIGIO
    f[11, 27] = GRIGIO[0]
p = Image.new("RGBA", (32, 32))
q = p.load()
for (x, y) in f:
    for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        q[x + a, y + b] = CONTORNO
for k, c in f.items():
    q[k] = c
p.save(sys.argv[2])
print(p.getbbox(), sum(1 for v in p.getchannel("A").tobytes() if 0 < v < 255), "pixel semitrasparenti")
