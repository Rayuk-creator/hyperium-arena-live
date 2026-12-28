"""Disegna le texture PROVVISORIE del Mercato dei Canali, in attesa di quelle PixelLab (dal 14 gennaio 2027).

Uso: python3 tools/arene/provvisorie_mercato.py [anteprima.png]
Scrive in assets/arene/mercato-dei-canali/provvisorie/ un PNG per faccia; poi python3 tools/motore/prepara_dati.py texture.
Quando arriva il disegno vero si salva con lo stesso nome in assets/arene/mercato-dei-canali/pezzi/: prepara_dati.py preferisce quello.

Colori: pietra grigia, legno slavato, giada chiara. Niente giallo (Vis), viola (Nodus), rosso e arancione (squadra rossa);
il verde acceso delle zone non si usa. Il ciano dei LED (r basso, g e b alti) nel motore brilla da solo.
"""
import os
import random
import sys

from PIL import Image, ImageDraw

R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
FUORI = os.path.join(R, "assets", "arene", "mercato-dei-canali", "provvisorie")
PIETRA = ["#2c3138", "#3e444c", "#4b525a", "#585f67", "#6e757c"]   # dal più scuro al più chiaro
LEGNO = ["#2b2f33", "#474a49", "#5a5c58", "#6b6d66", "#83857b"]
TEGOLA = ["#1c2b38", "#263a4a", "#31495b", "#3e596c", "#52707f"]
MUSCHIO, SCURO, CIANO, GIADA, BIANCO = "#3f5f55", "#141c22", "#3ee0d0", "#a9d8c6", "#d9e6e2"
ESA = [(32, 0), (63, 16), (63, 47), (32, 63), (0, 47), (0, 16)]
facce = {}


def nuova(nome, w, h, fondo):
    im = Image.new("RGB", (w, h), fondo)
    facce[nome] = im
    return ImageDraw.Draw(im), im, random.Random(nome)


def bordo(d, chiaro, scuro):
    """Contorno dell'esagono: fuori scuro, dentro una riga più chiara, come nelle texture dello Studio Zenit."""
    d.line(ESA + ESA[:1], fill=scuro, width=2)
    d.polygon([(32, 3), (60, 17), (60, 46), (32, 60), (3, 46), (3, 17)], outline=chiaro)


def lastre(d, r, colori, righe, macchie=MUSCHIO, n=5):
    y = 0
    for k, h in enumerate(righe):
        x = -r.randint(0, 14)
        while x < 64:
            w = r.choice([13, 16, 19, 22])
            c = r.choice(colori[1:4] + [colori[2]])
            d.rectangle([x, y, x + w - 2, y + h - 2], fill=c)
            d.line([(x, y), (x + w - 2, y)], fill=colori[min(4, colori.index(c) + 1)])
            d.line([(x + w - 2, y), (x + w - 2, y + h - 2)], fill=colori[max(0, colori.index(c) - 1)])
            x += w
        y += h
    for _ in range(n):
        x, y = r.randint(8, 54), r.randint(10, 52)
        d.point([(x, y), (x + 1, y), (x, y + 1)], fill=macchie)


def tavole(d, r, w, h, passo, colori, verticali=True):
    for a in range(0, w if verticali else h, passo):
        c = r.choice(colori[1:4])
        k = colori.index(c)
        box = [a, 0, a + passo - 2, h] if verticali else [0, a, w, a + passo - 2]
        d.rectangle(box, fill=c)
        d.line([(a, 0), (a, h)] if verticali else [(0, a), (w, a)], fill=colori[k + 1])
        for _ in range(3):  # venature
            p, q = r.randint(0, (h if verticali else w) - 8), r.randint(2, max(2, passo - 3))
            d.line([(a + q, p), (a + q, p + r.randint(3, 8))] if verticali else [(p, a + q), (p + r.randint(3, 8), a + q)], fill=colori[k - 1])
        t = r.randint(4, (h if verticali else w) - 4)  # giunta
        d.line([(a, t), (a + passo - 2, t)] if verticali else [(t, a), (t, a + passo - 2)], fill=colori[0])


# ---------- terreno: 64 x 64, esagono che riempie il quadrato ----------
for v in range(1, 5):
    d, im, r = nuova(f"m-banchina-{v}", 64, 64, PIETRA[0])
    lastre(d, r, PIETRA, [11, 13, 10, 12, 18], n=3 + v)
    if v == 4:  # tombino
        d.rectangle([24, 25, 40, 37], fill=PIETRA[0], outline=PIETRA[4])
        for x in range(27, 39, 3):
            d.line([(x, 27), (x, 35)], fill=SCURO)
    bordo(d, PIETRA[3], PIETRA[0])
for v in range(1, 3):  # passerella di legno sull'acqua: tavole e corde ai lati
    d, im, r = nuova(f"m-legno-{v}", 64, 64, SCURO)
    tavole(d, r, 64, 64, 7, LEGNO, False)
    for x in (10, 53):
        for y in range(4, 62, 4):
            d.rectangle([x, y, x + 1, y + 2], fill=BIANCO if y % 8 else GIADA)
    bordo(d, LEGNO[4], SCURO)
for v in range(1, 4):  # piazza: mosaico ad anelli, con il filo di LED dello show
    d, im, r = nuova(f"m-piazza-{v}", 64, 64, PIETRA[0])
    for y in range(0, 64, 4):
        for x in range(0, 64, 4):
            q = max(abs(x + 2 - 32), abs(y + 2 - 32) + abs(x + 2 - 32) // 2) // 6
            d.rectangle([x, y, x + 2, y + 2], fill=r.choice([PIETRA[3], PIETRA[4]] if q % 2 == v % 2 else [PIETRA[2], PIETRA[1]]))
    bordo(d, PIETRA[4], PIETRA[0])
    d.polygon([(32, 6), (57, 18), (57, 45), (32, 57), (6, 45), (6, 18)], outline=CIANO)
for v in range(1, 4):  # pontile, livello 1
    d, im, r = nuova(f"m-pontile-{v}", 64, 64, SCURO)
    tavole(d, r, 64, 64, 9, LEGNO)
    for x, y in ((10, 20), (53, 20), (10, 43), (53, 43)):
        d.rectangle([x, y, x + 1, y + 1], fill=BIANCO)
    bordo(d, LEGNO[4], SCURO)
for v in range(1, 3):  # ponte alto, livello 2: ciottoli
    d, im, r = nuova(f"m-ponte-{v}", 64, 64, PIETRA[0])
    for j, y in enumerate(range(0, 64, 6)):
        for x in range(-(j % 2) * 4, 64, 8):
            c = r.choice([2, 3, 3, 4])
            d.rounded_rectangle([x, y, x + 6, y + 4], 2, fill=PIETRA[c])
            d.line([(x + 2, y), (x + 4, y)], fill=PIETRA[min(4, c + 1)])
    bordo(d, BIANCO, PIETRA[0])
for v in range(1, 3):  # altana, livello 3: tegole e una pedana di legno
    d, im, r = nuova(f"m-altana-{v}", 64, 64, TEGOLA[0])
    for j, y in enumerate(range(0, 64, 7)):
        for x in range(-(j % 2) * 4, 64, 8):
            c = r.choice([1, 2, 2, 3])
            d.rectangle([x, y, x + 6, y + 5], fill=TEGOLA[c])
            d.line([(x, y + 5), (x + 6, y + 5)], fill=TEGOLA[c + 1])
    bordo(d, TEGOLA[4], TEGOLA[0])

# ---------- lati dei prismi: 32 x 32 ----------
for v in range(1, 5):
    d, im, r = nuova(f"m-lato-pietra-{v}", 32, 32, PIETRA[0])
    d.rectangle([0, 0, 31, 3], fill=PIETRA[4])
    d.line([(0, 4), (31, 4)], fill=PIETRA[0])
    for j, y in enumerate((6, 15, 24)):
        for x in range(-(j % 2) * 7 - v, 32, 14):
            c = r.choice([1, 2, 3])
            d.rectangle([x, y, x + 12, y + 7], fill=PIETRA[c])
            d.line([(x, y), (x + 12, y)], fill=PIETRA[c + 1])
    for _ in range(4):
        x = r.randint(1, 29)
        d.line([(x, 28), (x, 31)], fill=MUSCHIO)
for v in range(1, 5):
    d, im, r = nuova(f"m-lato-legno-{v}", 32, 32, SCURO)
    tavole(d, r, 32, 32, 8, LEGNO, v % 2 == 0)
    d.rectangle([0, 0, 31, 2], fill=LEGNO[4])
    d.line([(0, 3), (31, 3)], fill=SCURO)
for v in range(1, 3):  # sotto il ponte: l'arco scuro, in due metà da 32 (sopra e sotto)
    d, im, r = nuova(f"m-arco-{v}", 32, 32, PIETRA[2])
    for y in (0, 8, 16, 24):
        for x in range(-(y // 8 % 2) * 7, 32, 14):
            d.rectangle([x, y, x + 12, y + 6], fill=PIETRA[r.choice([2, 3])])
            d.line([(x, y), (x + 12, y)], fill=PIETRA[4])
    if v == 1:
        d.rectangle([0, 0, 31, 3], fill=PIETRA[4])
        d.pieslice([3, 12, 28, 52], 180, 360, fill=SCURO, outline=PIETRA[4])
    else:
        d.rectangle([3, 0, 28, 31], fill=SCURO)
        d.line([(3, 0), (3, 31)], fill=PIETRA[4])
        d.line([(28, 0), (28, 31)], fill=PIETRA[4])
        for y in range(20, 32, 4):
            d.line([(5 + y % 3, y), (26 - y % 5, y)], fill="#1d3a42")

# ---------- coperture ----------
def crepe(d, r, w, h, n=3):
    for _ in range(n):
        x, y = r.randint(4, w - 5), r.randint(3, h - 6)
        for _ in range(6):
            nx, ny = x + r.randint(-4, 4), y + r.randint(1, 4)
            d.line([(x, y), (nx, ny)], fill=SCURO)
            x, y = nx, ny


for v in range(1, 5):  # cassa di merce: lato 32 x 32
    for danno in (False, True):
        d, im, r = nuova(f"m-cassa-lato-{'danneggiato-' if danno else ''}{v}", 32, 32, SCURO)
        for y in range(1, 31, 6):
            c = r.choice([2, 3, 3])
            d.rectangle([1, y, 30, y + 4], fill=LEGNO[c])
            d.line([(1, y), (30, y)], fill=LEGNO[c + 1])
        for x in (1, 26):
            d.rectangle([x, 1, x + 4, 30], fill=LEGNO[4], outline=LEGNO[1])
        if v % 2:  # marchio del mercato: un'onda
            d.line([(10, 17), (12, 15), (14, 17), (16, 15), (18, 17), (20, 15), (22, 17)], fill="#1f5a5e")
            d.line([(10, 20), (12, 18), (14, 20), (16, 18), (18, 20), (20, 18), (22, 20)], fill="#1f5a5e")
        if danno:
            d.polygon([(9, 7), (20, 5), (23, 13), (13, 16)], fill=SCURO)
            crepe(d, r, 32, 32)
for v in range(1, 4):  # sopra: ghiaccio e pesce argento, oppure verdura chiara
    for danno in (False, True):
        d, im, r = nuova(f"m-cassa-coperchio-{'danneggiato-' if danno else ''}{v}", 32, 32, LEGNO[1])
        d.rectangle([0, 0, 31, 31], outline=LEGNO[4], width=3)
        d.rectangle([3, 3, 28, 28], fill="#5f7f8a" if v != 2 else "#33493f")
        for _ in range(34):
            x, y = r.randint(4, 26), r.randint(4, 26)
            d.rectangle([x, y, x + 1, y + 1], fill=r.choice(["#8fb0b8", "#b9d2d6", "#6f929c"] if v != 2 else ["#5d7a66", "#7d9a83", "#46614f"]))
        if v != 2:
            for y in (8, 15, 22):
                x = r.randint(6, 12)
                d.ellipse([x, y - 2, x + 11, y + 2], fill="#aab9c4", outline="#4b5f6c")
                d.polygon([(x + 11, y), (x + 15, y - 3), (x + 15, y + 3)], fill="#8295a2")
                d.point([(x + 2, y - 1)], fill=SCURO)
        if danno:
            crepe(d, r, 32, 32, 4)
for v in range(1, 5):  # parapetto di pietra: 64 x 40
    for danno in (False, True):
        d, im, r = nuova(f"m-parapetto-{'danneggiato-' if danno else ''}{v}", 64, 40, PIETRA[1])
        d.rectangle([0, 0, 63, 7], fill=PIETRA[4])
        d.line([(0, 0), (63, 0)], fill="#8b9298")
        d.line([(0, 8), (63, 8)], fill=PIETRA[0])
        for x in range(2, 64, 10):  # colonnine
            d.rectangle([x, 10, x + 7, 31], fill=SCURO)
            d.rectangle([x + 2, 10, x + 5, 31], fill=PIETRA[3])
            d.rectangle([x + 1, 17, x + 6, 24], fill=PIETRA[4])
            d.line([(x + 2, 11), (x + 2, 30)], fill="#8b9298")
        d.rectangle([0, 32, 63, 39], fill=PIETRA[3])
        d.line([(0, 32), (63, 32)], fill=PIETRA[4])
        for _ in range(5):
            x = r.randint(1, 60)
            d.rectangle([x, 37, x + 1, 39], fill=MUSCHIO)
        if danno:
            x = r.choice([12, 32])
            d.rectangle([x, 10, x + 17, 31], fill=SCURO)
            d.polygon([(x + 2, 0), (x + 13, 0), (x + 8, 6)], fill=SCURO)
            crepe(d, r, 64, 40)
for v in range(1, 5):  # bancarella: 40 x 60, tenda a righe sopra, banco sotto
    for danno in (False, True):
        d, im, r = nuova(f"m-bancarella-{v}{'-danneggiata' if danno else ''}", 40, 60, "#1a262c")
        a, b = [("#2f6f70", BIANCO), ("#3a5f7d", BIANCO), ("#4f6e62", BIANCO), ("#2f6f70", "#a9c4c9")][v - 1]
        for i, x in enumerate(range(0, 40, 8)):
            d.rectangle([x, 0, x + 7, 14], fill=a if i % 2 else b)
            d.pieslice([x, 9, x + 7, 19], 0, 180, fill=a if i % 2 else b)
        d.line([(0, 0), (39, 0)], fill=BIANCO)
        for x in (0, 37):
            d.rectangle([x, 14, x + 2, 59], fill=LEGNO[3])
        for x in (12, 26):  # lampadine
            d.rectangle([x, 21, x + 1, 23], fill=CIANO)
        for y in (30, 37):  # merce sugli scaffali
            for x in range(4, 35, 4):
                c = r.choice(["#8fb0b8", "#b9d2d6", "#7d9a83", "#9fb0ab", "#5f7f8a"])
                d.rectangle([x, y - r.randint(2, 4), x + 2, y], fill=c)
            d.line([(3, y + 1), (36, y + 1)], fill=LEGNO[4])
        d.rectangle([0, 41, 39, 59], fill=LEGNO[2])
        d.line([(0, 41), (39, 41)], fill=LEGNO[4])
        for x in range(0, 40, 8):
            d.line([(x, 42), (x, 59)], fill=LEGNO[1])
        d.rectangle([10, 46, 29, 54], fill="#1a262c", outline=LEGNO[4])
        d.line([(13, 50), (15, 48), (17, 50), (19, 48), (21, 50), (23, 48), (26, 50)], fill=GIADA)
        if danno:
            d.polygon([(8, 0), (18, 0), (15, 13), (11, 17)], fill="#1a262c")
            d.rectangle([4, 26, 18, 30], fill="#1a262c")
            crepe(d, r, 40, 60, 4)
d, im, r = nuova("m-bancarella-tetto", 40, 24, "#2f6f70")  # la tenda vista da sopra
for i, x in enumerate(range(0, 40, 8)):
    d.rectangle([x, 0, x + 7, 23], fill="#2f6f70" if i % 2 else "#b7c9c7")
    d.line([(x, 0), (x, 23)], fill="#245455")
d.line([(0, 12), (39, 12)], fill="#8fa9a8")

# ---------- macerie: la banchina con i resti sopra ----------
for tipo, colori in (("legno", LEGNO), ("pietra", PIETRA)):
    for v in range(1, 5):
        d, im, r = nuova(f"m-macerie-{tipo}-{v}", 64, 64, PIETRA[0])
        im.paste(facce["m-banchina-1"].point(lambda c: int(c * 0.72)))
        for _ in range(9):
            x, y, a = r.randint(12, 48), r.randint(13, 47), r.choice([(9, 3), (4, 8), (7, 6), (11, 4)])
            s = r.randint(-3, 3)
            p = [(x, y), (x + a[0], y + s), (x + a[0] - 1, y + a[1] + s), (x - 1, y + a[1])]
            d.polygon([(q[0] + 1, q[1] + 2) for q in p], fill=SCURO)
            d.polygon(p, fill=colori[r.choice([2, 3, 4])], outline=colori[1])
        for _ in range(12):
            d.point((r.randint(10, 53), r.randint(12, 51)), fill=BIANCO if tipo == "legno" else colori[4])

# ---------- stendardo dell'altana: 36 x 93 ----------
L = {"C": "111100100100111", "A": "010101111101101", "N": "10011101101110011001", "L": "100100100100111", "I": "111010010010111"}
d, im, r = nuova("m-stendardo", 36, 93, "#17393f")
d.rectangle([0, 0, 35, 92], outline=LEGNO[4], width=2)
d.rectangle([3, 3, 32, 89], outline="#2f6f70")
for i, l in enumerate("CANALI"):
    n = len(L[l]) // 5  # quante colonne è larga la lettera
    for k, b in enumerate(L[l]):
        if b == "1":
            x, y = 18 - n * 3 // 2 + k % n * 3, 6 + i * 14 + k // n * 2
            d.rectangle([x, y, x + 2, y + 1], fill=CIANO)

if __name__ == "__main__":
    os.makedirs(FUORI, exist_ok=True)
    for f in os.listdir(FUORI):
        os.remove(os.path.join(FUORI, f))
    for n, im in facce.items():
        im.save(os.path.join(FUORI, n + ".png"))
        for c in set(im.get_flattened_data() if hasattr(im, "get_flattened_data") else im.getdata()):
            assert not (c[0] > 120 and c[1] > 0.7 * c[0] and c[2] < 0.55 * c[0]), (n, "giallo", c)
            assert not (c[0] > c[1] * 1.35 and c[0] > 90), (n, "rosso, arancione o viola", c)
    print(len(facce), "facce provvisorie")
    if len(sys.argv) > 1:
        x = y = alto = 0
        foglio = Image.new("RGB", (16 * 66, 700), "#ff00ff")
        for im in facce.values():
            if x + im.width > foglio.width:
                x, y, alto = 0, y + alto + 2, 0
            foglio.paste(im, (x, y))
            x, alto = x + im.width + 2, max(alto, im.height)
        foglio.crop((0, 0, foglio.width, y + alto)).resize((foglio.width * 2, (y + alto) * 2), 0).save(sys.argv[1])
