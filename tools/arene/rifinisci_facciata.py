"""Ricava dal foglio PixelLab della facciata del Mercato i pezzi che citta.js mette sopra l'intonaco.

PixelLab ha lasciato trasparente l'intonaco: lo dipinge il gioco, nelle 4 tinte. Dal foglio (16 celle 64 × 64) si prendono,
senza cambiare un pixel: finestre con le persiane (A), finestre con i fiori (B), mattoni scoperti e crepe. I pixel neri
pieni in fondo a tre celle sono un difetto e si tolgono. Il cornicione lo fa il gioco con i colori di quello di PixelLab.

Uso: python3 tools/arene/rifinisci_facciata.py
Scrive pezzi/facciata/facciata.png (e la copia in dati/) e stampa la riga PEZZI da tenere in src/motore/citta.js.
"""
import json
import shutil
from pathlib import Path

import numpy as np
from PIL import Image

RADICE = Path(__file__).resolve().parents[2]
QUI = RADICE / "assets/arene/mercato-dei-canali/pezzi/facciata"
A = ["1-1", "1-4", "2-1", "2-3", "2-4", "3-4", "4-2", "4-4"]
B = ["1-1", "1-2", "1-4", "2-1", "2-3", "3-2", "4-1", "4-3"]
# cella, x, y, larghezza, altezza: il posto nella cella è anche quello sulla facciata
MATTONI = [("1-4", 4, 51, 24, 11), ("2-3", 2, 50, 37, 12), ("4-2", 10, 50, 26, 13), ("4-3", 11, 52, 12, 8),
           ("2-4", 18, 3, 32, 16), ("3-3", 20, 3, 22, 12), ("4-4", 12, 3, 40, 20), ("4-2", 15, 2, 34, 23)]
CREPE = [("1-2", 21, 50, 14, 13), ("2-2", 12, 55, 10, 8), ("3-1", 9, 50, 14, 13), ("3-4", 9, 50, 13, 12),
         ("1-1", 29, 5, 8, 21), ("4-1", 27, 3, 12, 16), ("4-3", 32, 3, 9, 21), ("3-4", 33, 3, 5, 10)]

foglio = np.array(Image.open(QUI / "sorgenti/facciata-foglio-pixellab.png").convert("RGBA"))
assert foglio.shape == (256, 256, 4) and set(np.unique(foglio[..., 3])) <= {0, 255}
foglio[(foglio[..., :3].max(-1) <= 2)] = 0


def cella(nome):
    r, c = (int(v) - 1 for v in nome.split("-"))
    return foglio[r * 64:r * 64 + 64, c * 64:c * 64 + 64].copy()


def unito(k, y, x):
    """Solo i pixel attaccati a quello dato (anche in diagonale)."""
    pieno, preso = k[..., 3] > 0, np.zeros(k.shape[:2], bool)
    coda = [(y, x)]
    while coda:
        j, i = coda.pop()
        if 0 <= j < k.shape[0] and 0 <= i < k.shape[1] and pieno[j, i] and not preso[j, i]:
            preso[j, i] = True
            coda += [(j + a, i + b) for a in (-1, 0, 1) for b in (-1, 0, 1)]
    k[~preso] = 0
    return k


esce = np.zeros((148, 256, 4), np.uint8)
for riga, nomi, x0, x1, giu in ((0, A, 2, 30, 49), (1, B, 36, 60, 52)):
    for n, nome in enumerate(nomi):
        k = cella(nome)
        k[:13] = k[giu:] = 0
        k[:, :x0] = k[:, x1:] = 0
        k = unito(k, 30, x0 + 14 if riga == 0 else 48)
        esce[riga * 48:riga * 48 + 48, n * 32:n * 32 + 32] = k[8:56, riga * 32:riga * 32 + 32]
# le finestre stanno sempre nello stesso posto: da mattoni e crepe si toglie quello che cade lì
finestre = np.zeros((64, 64), bool)
for n in range(8):
    finestre[8:56, :32] |= esce[:48, n * 32:n * 32 + 32, 3] > 0
    finestre[8:56, 32:] |= esce[48:96, n * 32:n * 32 + 32, 3] > 0
pezzi = []
for y0, elenco in ((96, MATTONI), (122, CREPE)):
    x0 = 0
    for nome, x, y, w, h in elenco:
        k = cella(nome)
        k[finestre] = 0
        k = k[y:y + h, x:x + w]
        gruppi, resta = [], k.copy()
        while (resta[..., 3] > 0).any():
            j, i = np.argwhere(resta[..., 3] > 0)[0]
            g = unito(resta.copy(), j, i)
            gruppi.append(g)
            resta[g[..., 3] > 0] = 0
        gruppi.sort(key=lambda g: -(g[..., 3] > 0).sum())
        k = np.zeros_like(k)
        for g in gruppi[:1] if y0 == 96 else [g for g in gruppi if (g[..., 3] > 0).sum() > 3]:
            k += g
        esce[y0:y0 + h, x0:x0 + w] = k
        pezzi.append([x0, y0, w, h, x, y])
        x0 += w
    assert x0 <= 256, x0
Image.fromarray(esce).save(QUI / "facciata.png")
shutil.copy(QUI / "facciata.png", RADICE / "dati/facciata.png")
print("PEZZI =", json.dumps(pezzi, separators=(", ", ": ")))
