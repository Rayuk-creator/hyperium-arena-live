"""Controlla i tasselli esagonali PixelLab del terreno (PNG sciolti, cartelle o zip).

Per ogni tassello dice:
- grandezza dell'immagine e del tassello visibile (pixel non trasparenti);
- quanto la forma assomiglia a un esagono con la punta in alto visto da sopra:
  esagono regolare (rapporto altezza/larghezza 1,155, cioè 64 × 74) oppure il
  formato di PixelLab «hex pointy» (esagono che riempie un quadrato, 64 × 64:
  il motore 3D lo stira in altezza del 15,5% sulla faccia del prisma);
- pixel gialli o viola (colori riservati a Vis e Nodus: devono essere 0);
- colore medio e luminosità media (per confrontare i pezzi tra loro).

Con --mosaico FILE.png compone tutti i tasselli in un nido d'api 8 × 6
(odd-r, come la griglia del gioco), ingrandito 2 volte, per vedere come stanno
uno accanto all'altro e se si nota la ripetizione.

Con --lati controlla invece i tasselli dei lati dei prismi (quadrati pieni visti
di fronte): niente pixel trasparenti, differenza tra i bordi opposti (per vedere
se si ripetono bene), colori riservati e luminosità; il --mosaico diventa una
parete di lati affiancati e impilati (3 livelli), stirati in larghezza come nel
motore (32 → 37 pixel).

Uso:
  python3 tools/arene/controlla_tasselli.py CARTELLA_O_ZIP_O_PNG [...] [--lati] [--mosaico anteprima.png]
"""
import colorsys
import io
import math
import random
import sys
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image

RAPPORTO_IDEALE = 2 / math.sqrt(3)  # altezza / larghezza di un esagono regolare con la punta in alto
RAPPORTO_PIXELLAB = 1.0  # «hex pointy» di PixelLab: l'esagono riempie un quadrato
GIALLO = (40, 70)  # gradi di tinta
VIOLA = (255, 320)


def carica(percorsi):
    """Restituisce una lista di (nome, immagine RGBA)."""
    tasselli = []
    for p in map(Path, percorsi):
        if p.is_dir():
            for f in sorted(p.rglob("*.png")):
                if f.name.startswith("anteprima"):  # i mosaici non sono tasselli
                    continue
                tasselli.append((str(f), Image.open(f).convert("RGBA")))
        elif p.suffix.lower() == ".zip":
            with zipfile.ZipFile(p) as z:
                for nome in sorted(z.namelist()):
                    if nome.lower().endswith(".png"):
                        img = Image.open(io.BytesIO(z.read(nome))).convert("RGBA")
                        tasselli.append((f"{p.name}:{nome}", img))
        else:
            tasselli.append((str(p), Image.open(p).convert("RGBA")))
    return tasselli


def maschera_esagono(w, h):
    """Esagono con la punta in alto che riempie un rettangolo w × h."""
    y, x = np.mgrid[0:h, 0:w]
    cx, cy = (w - 1) / 2, (h - 1) / 2
    dx = np.abs(x - cx) / (w / 2)
    dy = np.abs(y - cy) / (h / 2)
    # lati verticali a |dx| <= 1; lati obliqui: dy <= 1 - dx/2
    return (dx <= 1) & (dy <= 1 - dx / 2 + 1e-6)


def tinte_riservate(rgb):
    conta = {"giallo": 0, "viola": 0}
    for r, g, b in rgb:
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if s < 0.35 or v < 0.3:
            continue
        gradi = h * 360
        if GIALLO[0] <= gradi <= GIALLO[1]:
            conta["giallo"] += 1
        elif VIOLA[0] <= gradi <= VIOLA[1]:
            conta["viola"] += 1
    return conta


def analizza_lato(nome, img):
    """Tassello per i lati dei prismi: quadrato pieno, visto di fronte."""
    a = np.asarray(img)
    opaco = a[:, :, 3] > 0
    righe = [f"== {nome}", f"   immagine {img.width} × {img.height}"]
    problemi = False
    vuoti = int((~opaco).sum())
    righe.append(f"   forma: {vuoti} pixel trasparenti (devono essere 0: il lato è un rettangolo pieno)")
    if img.width != img.height:
        righe.append("   ATTENZIONE: non è quadrato")
        problemi = True
    if vuoti > 0.01 * opaco.size:
        righe.append("   ATTENZIONE: troppi pixel trasparenti (forma tagliata o esagono invece di quadrato?)")
        problemi = True
    rgb_img = a[:, :, :3].astype(int)
    lr = np.abs(rgb_img[:, 0] - rgb_img[:, -1]).mean()
    tb = np.abs(rgb_img[0] - rgb_img[-1]).mean()
    righe.append(f"   bordi: differenza sinistra/destra {lr:.0f}, sopra/sotto {tb:.0f} "
                 "(bassa = si ripete senza salti; alta va bene solo se sul bordo c'è una giuntura voluta)")
    rgb = a[:, :, :3][opaco]
    conta = tinte_riservate(rgb)
    righe.append(f"   colori riservati: giallo {conta['giallo']}, viola {conta['viola']} pixel")
    if conta["giallo"] or conta["viola"]:
        righe.append("   ERRORE: ci sono pixel gialli o viola (riservati a Vis e Nodus)")
        problemi = True
    medio = rgb.mean(axis=0)
    lum = (0.2126 * rgb[:, 0] + 0.7152 * rgb[:, 1] + 0.0722 * rgb[:, 2]).mean()
    righe.append("   colore medio #%02x%02x%02x, luminosità media %.0f / 255, %d colori diversi"
                 % (*medio.astype(int), lum, len({tuple(p) for p in rgb})))
    return righe, problemi


def parete(tasselli, uscita, colonne=6, livelli=3, seme=1):
    """Lati di prismi affiancati: ogni lato stirato in larghezza come nel motore
    (lato dell'esagono 37 pixel su un esagono largo 64), un livello sopra l'altro."""
    rng = random.Random(seme)
    imgs = [t[1] for t in tasselli]
    w0, h0 = imgs[0].size
    w = round(w0 * RAPPORTO_IDEALE)
    tela = Image.new("RGBA", (colonne * w + 8, livelli * h0 + 8), (12, 14, 24, 255))
    for c in range(colonne):
        for l in range(livelli):
            t = rng.choice(imgs).resize((w, h0), Image.NEAREST)
            tela.alpha_composite(t, (4 + c * w, 4 + l * h0))
    tela = tela.resize((tela.width * 3, tela.height * 3), Image.NEAREST)
    tela.save(uscita)


def analizza(nome, img):
    a = np.asarray(img)
    opaco = a[:, :, 3] > 0
    righe = [f"== {nome}", f"   immagine {img.width} × {img.height}"]
    if not opaco.any():
        righe.append("   ERRORE: tassello tutto trasparente")
        return righe, True
    ys, xs = np.nonzero(opaco)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    w, h = x1 - x0 + 1, y1 - y0 + 1
    rapporto = h / w
    righe.append(f"   tassello visibile {w} × {h} (da x {x0}, y {y0}); "
                 f"rapporto altezza/larghezza {rapporto:.3f} "
                 f"(regolare {RAPPORTO_IDEALE:.3f}, PixelLab {RAPPORTO_PIXELLAB:.3f})")
    ritaglio = opaco[y0:y1 + 1, x0:x1 + 1]
    ideale = maschera_esagono(w, h)
    fuori = int((ritaglio & ~ideale).sum())
    buchi = int((~ritaglio & ideale).sum())
    righe.append(f"   forma: {fuori} pixel fuori dall'esagono ideale, {buchi} pixel vuoti dentro")
    problemi = False
    if abs(rapporto - RAPPORTO_IDEALE) <= 0.03:
        righe.append("   formato: esagono regolare")
    elif abs(rapporto - RAPPORTO_PIXELLAB) <= 0.03:
        righe.append("   formato: PixelLab (esagono in un quadrato, il motore lo stira in altezza)")
    else:
        righe.append("   ATTENZIONE: non è un esagono visto da sopra (vista inclinata o lati visibili?)")
        problemi = True
    if (fuori + buchi) > 0.04 * ideale.sum():
        righe.append("   ATTENZIONE: la forma si scosta dall'esagono più del 4%")
        problemi = True
    rgb = a[:, :, :3][opaco]
    conta = tinte_riservate(rgb)
    righe.append(f"   colori riservati: giallo {conta['giallo']}, viola {conta['viola']} pixel")
    if conta["giallo"] or conta["viola"]:
        righe.append("   ERRORE: ci sono pixel gialli o viola (riservati a Vis e Nodus)")
        problemi = True
    medio = rgb.mean(axis=0)
    lum = (0.2126 * rgb[:, 0] + 0.7152 * rgb[:, 1] + 0.0722 * rgb[:, 2]).mean()
    righe.append("   colore medio #%02x%02x%02x, luminosità media %.0f / 255, %d colori diversi"
                 % (*medio.astype(int), lum, len({tuple(p) for p in rgb})))
    return righe, problemi


def ritaglia(img):
    bbox = img.getbbox()
    return img.crop(bbox) if bbox else img


def mosaico(tasselli, uscita, colonne=8, righe=6, seme=1):
    pezzi = [ritaglia(img) for _, img in tasselli]
    w = max(p.width for p in pezzi)
    h = max(p.height for p in pezzi)
    passo_y = int(h * 0.75)  # per difetto: i tasselli si toccano senza fessure
    tela = Image.new("RGBA", (colonne * w + w // 2 + 8, (righe - 1) * passo_y + h + 8), (12, 14, 24, 255))
    rnd = random.Random(seme)
    for r in range(righe):
        for c in range(colonne):
            p = rnd.choice(pezzi)
            x = 4 + c * w + (w // 2 if r % 2 else 0) + (w - p.width) // 2
            y = 4 + r * passo_y + (h - p.height) // 2
            tela.alpha_composite(p, (x, y))
    tela = tela.resize((tela.width * 2, tela.height * 2), Image.NEAREST)
    tela.save(uscita)
    print(f"Mosaico salvato in {uscita} ({len(pezzi)} tasselli diversi, seme {seme})")


def main(argv):
    uscita = None
    lati = "--lati" in argv
    if lati:
        argv = [x for x in argv if x != "--lati"]
    if "--mosaico" in argv:
        i = argv.index("--mosaico")
        uscita = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    if not argv:
        print(__doc__)
        return 2
    tasselli = carica(argv)
    if not tasselli:
        print("Nessun PNG trovato.")
        return 2
    errori = 0
    for nome, img in tasselli:
        righe, problemi = (analizza_lato if lati else analizza)(nome, img)
        print("\n".join(righe))
        errori += problemi
    print(f"\n{len(tasselli)} tasselli controllati, {errori} con problemi.")
    if uscita:
        (parete if lati else mosaico)(tasselli, uscita)
    return 1 if errori else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
