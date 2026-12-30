"""Controlla il foglio PixelLab della facciata del Mercato dei Canali e la mette accanto a quella di oggi.

Una cella è un piano di due moduli: 64 × 64, una finestra per modulo, centrata.
Per ogni cella dice:
- pixel trasparenti (devono essere 0; solo sul bordo si possono riempire);
- pixel dei colori riservati: giallo, viola, rosso e arancione (devono essere 0);
- finestre trovate: due, centrate a 16 e 48 (al massimo 3 pixel più in là);
- giuntura: quanto si vede l'attacco tra il lato destro e il sinistro, rispetto a
  due colonne vicine qualsiasi della stessa cella (1 = come le altre, sopra 3 si nota);
- luminosità media, da confrontare con quella di oggi.

--anteprima FILE.png: a sinistra la facciata di oggi, a destra la cella, nelle
quattro tinte, con le finestre accese a caso, alla grandezza del gioco (2 volte).
Si sceglie la cella con --cella RIGA-COLONNA; senza, la migliore.
--riferimento FILE.png: scrive solo l'immagine di stile da dare a PixelLab.

Uso:
  python3 tools/arene/controlla_facciata.py FOGLIO.png [--cella 1-3] [--anteprima anteprima.png]
  python3 tools/arene/controlla_facciata.py --riferimento stile-facciata-64x64.png
"""
import argparse
import random
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

QUI = Path(__file__).resolve().parent
L = 64
INTONACI = np.array([[74, 82, 92], [62, 76, 86], [86, 90, 96], [58, 70, 74]], float)  # come in src/motore/citta.js
LUCI = [(168, 190, 202), (150, 178, 196), (172, 163, 146), (158, 149, 133), (72, 152, 150)]


def di_oggi():
    """Le 4 facciate del gioco e il riferimento, RGB 128 × 128."""
    with tempfile.TemporaryDirectory() as c:
        subprocess.run(["node", str(QUI / "facciate_di_oggi.mjs"), c], check=True)
        leggi = lambda n: np.frombuffer((Path(c) / n).read_bytes(), np.uint8).reshape(128, 128, 4)[..., :3].copy()
        return [leggi(f"oggi-{n}.raw") for n in range(4)], leggi("riferimento.raw")


def riservati(rgb):
    """Pixel gialli, viola, rossi o arancioni abbastanza accesi da confondersi con Vis, Nodus e squadra rossa."""
    p = rgb.astype(float) / 255
    alto, basso = p.max(-1), p.min(-1)
    d = np.where(alto > basso, alto - basso, 1)
    r, g, b = p[..., 0], p[..., 1], p[..., 2]
    tinta = np.where(alto == r, ((g - b) / d) % 6, np.where(alto == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    acceso = (alto - basso > 0.35 * np.maximum(alto, 1e-6)) & (alto > 0.25)
    return acceso & ((tinta < 70) | (tinta >= 255))


def vetro(rgb):
    """Il vetro spento: blu scurissimo."""
    p = rgb.astype(float)
    return (p.mean(-1) < 42) & (p[..., 2] >= p[..., 0])


def finestre(rgb):
    """Per ogni modulo il riquadro del vetro (x0, y0, x1, y1), dove le colonne scure sono alte almeno 14 pixel."""
    m, esce = vetro(rgb), []
    for x in (0, 32):
        parte = m[:, x:x + 32]
        colonne = np.where(parte.sum(0) >= 14)[0]
        righe = np.where(parte[:, colonne].sum(1) >= max(3, len(colonne) * 0.4))[0] if len(colonne) >= 5 else []
        esce.append((x + colonne[0], righe[0], x + colonne[-1] + 1, righe[-1] + 1) if len(righe) else None)
    return esce


def giuntura(rgb):
    """Salto tra l'ultima colonna e la prima, diviso per quello di mezzo tra colonne vicine."""
    p = rgb.astype(float)
    dentro = np.abs(np.diff(p, axis=1)).mean((0, 2))
    return np.abs(p[:, -1] - p[:, 0]).mean() / max(np.median(dentro), 0.5)


def riempi(cella):
    """PixelLab a volte lascia trasparenti i 2 pixel del bordo: si allungano i pixel vicini."""
    pieno = cella[..., 3] == 255
    righe, colonne = np.where(pieno.mean(1) > 0.5)[0], np.where(pieno.mean(0) > 0.5)[0]
    if not len(righe) or not len(colonne):
        return cella[..., :3]
    a, b, c, d = righe[0], righe[-1] + 1, colonne[0], colonne[-1] + 1
    return np.pad(cella[a:b, c:d, :3], ((a, L - b), (c, L - d), (0, 0)), mode="edge")


def esamina(cella):
    rgb, vuoti = riempi(cella), cella[..., 3] < 255
    f = finestre(rgb)
    bordo = np.ones((L, L), bool)
    bordo[3:-3, 3:-3] = False
    difetti = []
    if (vuoti & ~bordo).any():
        difetti.append("trasparente dentro")
    elif vuoti.any():
        difetti.append("trasparente sul bordo (si riempie)")
    if riservati(rgb)[~vuoti].any():
        difetti.append("colori riservati")
    if None in f:
        difetti.append("non trova due finestre")
    elif any(abs((a + c) / 2 - m) > 3 for (a, _, c, _), m in zip(f, (16, 48))):
        difetti.append("finestre non centrate")
    o = giuntura(rgb)
    if o > 3:
        difetti.append("giuntura ai lati")
    luce = rgb[~vuoti].mean() if (~vuoti).any() else 0
    return {"vuoti": int(vuoti.sum()), "riservati": int(riservati(rgb)[~vuoti].sum()), "finestre": f, "lati": o, "luce": luce, "difetti": difetti}


def parete(moduli, colonne, righe, tinta, semi):
    """Una parete fatta con la cella: tinta dell'intonaco e finestre accese a caso, come fa il gioco."""
    f, m = finestre(moduli), vetro(moduli)
    muro = np.median(moduli[~m].reshape(-1, 3), axis=0)
    base = np.clip(moduli * (INTONACI[tinta] / np.maximum(muro, 1)), 0, 255)
    base[m] = moduli[m]
    esce = np.zeros((righe * L, colonne * L, 3), np.uint8)
    for r in range(righe):
        for c in range(colonne):
            p = base.copy()
            for q in f:
                if q and semi.random() < 0.4:
                    x0, y0, x1, y1 = q
                    luce = np.array(semi.choice(LUCI), float)
                    for y in range(max(0, y0 - 8), y1):
                        k = 1 if y < y0 + 3 else 0.7 - 0.42 * (y - y0) / (y1 - y0)
                        riga = m[y, x0:x1]
                        p[y, x0:x1][riga] = luce * k * 0.8
            esce[r * L:(r + 1) * L, c * L:(c + 1) * L] = p
    return esce


def main():
    a = argparse.ArgumentParser(usage=__doc__)
    a.add_argument("foglio", nargs="?")
    a.add_argument("--cella")
    a.add_argument("--anteprima")
    a.add_argument("--riferimento")
    o = a.parse_args()
    oggi, rif = di_oggi()
    if o.riferimento:
        Image.fromarray(rif[:L, :L]).save(o.riferimento)
        return print("Scritto", o.riferimento)
    if not o.foglio:
        a.error("manca il foglio")
    foglio = np.array(Image.open(o.foglio).convert("RGBA"))
    if foglio.shape[0] % L or foglio.shape[1] % L:
        sys.exit(f"Il foglio è {foglio.shape[1]} × {foglio.shape[0]}: non si divide in celle 64 × 64")
    print(f"Luminosità della facciata di oggi a finestre spente: {rif.mean():.0f}")
    celle = {}
    for r in range(foglio.shape[0] // L):
        for c in range(foglio.shape[1] // L):
            nome, cella = f"{r + 1}-{c + 1}", foglio[r * L:(r + 1) * L, c * L:(c + 1) * L]
            e = esamina(cella)
            celle[nome] = (cella, e)
            print(f"{nome}: vuoti {e['vuoti']}, riservati {e['riservati']}, giuntura {e['lati']:.1f}, luminosità {e['luce']:.0f} – {', '.join(e['difetti']) or 'buona'}")
    if not o.anteprima:
        return
    if o.cella and o.cella not in celle:
        sys.exit(f"Non c'è la cella {o.cella}")
    scelta = o.cella or min(celle, key=lambda n: (len(celle[n][1]["difetti"]), celle[n][1]["lati"]))
    cella, stacco = riempi(celle[scelta][0]), 12
    tela = np.full((4 * 128 + 3 * stacco, 2 * 256 + stacco, 3), 8, np.uint8)
    for n in range(4):
        y = n * (128 + stacco)
        tela[y:y + 128, :256] = np.tile(oggi[n], (1, 2, 1))
        tela[y:y + 128, 256 + stacco:] = parete(cella, 4, 2, n, random.Random(n + 5))
    Image.fromarray(tela).resize((tela.shape[1] * 2, tela.shape[0] * 2), Image.NEAREST).save(o.anteprima)
    print(f"Scritta {o.anteprima}: a sinistra oggi, a destra la cella {scelta}")


main()
