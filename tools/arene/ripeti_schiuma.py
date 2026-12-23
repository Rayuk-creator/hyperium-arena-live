"""Rende ripetibile una trama della schiuma indurita (prompt 9c): dalla cella (60 × 60 pixel utili) tiene le bolle intere,
toglie quelle tagliate dal bordo e riempie il vuoto con altre bolle intere della stessa cella, infilate dietro a quelle che
ci sono già. La piastrella 64 × 64 si ripete senza bordi e nessuna bolla è tagliata. Solo pixel di PixelLab, mai ridimensionati.
Uso: python3 tools/arene/ripeti_schiuma.py FOGLIO.png RIGA-COLONNA USCITA.png [colore delle fessure, 3a5c7d] [schiarita delle fessure, da 0 a 1]
La schiarita porta le fessure verso l'azzurro #a5cce2: scure sembrano sassi, chiare sembrano schiuma."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

N, U = 64, 60
foglio, cella, uscita = sys.argv[1:4]
FESSURA = np.array(list(bytes.fromhex(sys.argv[4] if len(sys.argv) > 4 else "3a5c7d")), float)
r, c = (int(v) - 1 for v in cella.split("-"))
a = np.array(Image.open(foglio).convert("RGBA"))[r * N + 2:r * N + 62, c * N + 2:c * N + 62].astype(float)
lum = a[..., :3] @ [.299, .587, .114]
chiaro = (a[..., 3] > 0) & (lum > 178)
CROCE = nd.generate_binary_structure(2, 1)
nomi, quante = nd.label(chiaro, CROCE)

bolle = []  # bolle intere: maschera, colori, posto nella cella
for i, (sy, sx) in enumerate(nd.find_objects(nomi), 1):
    m = nd.binary_fill_holes(nomi[sy, sx] == i)
    if sy.start == 0 or sx.start == 0 or sy.stop == U or sx.stop == U or m.sum() < 9:
        continue
    pieno = m.sum() / m.size
    allungata = max(m.shape) / min(m.shape)
    colori = np.where((a[sy, sx, 3] > 0)[..., None], a[sy, sx, :3], FESSURA)
    bolle.append(dict(m=m, col=colori, y=sy.start, x=sx.start, tonda=pieno > 0.62 and allungata < 1.6, usi=1))

t = np.tile(FESSURA, (N, N, 1))
presa = np.zeros((N, N), bool)   # pixel di una bolla
bordo = np.zeros((N, N), bool)   # contorno di una bolla: chi arriva dopo ci passa dietro


def gira(m):
    return nd.binary_dilation(np.pad(m, 1, mode="wrap"), CROCE)[1:-1, 1:-1]


def metti(b, y, x):
    yy, xx = np.nonzero(b["m"])
    py, px = (yy + y) % N, (xx + x) % N
    ok = ~(presa[py, px] | bordo[py, px])
    t[py[ok], px[ok]] = b["col"][yy[ok], xx[ok]]
    nuova = np.zeros((N, N), bool)
    nuova[py[ok], px[ok]] = True
    presa[:] |= nuova
    bordo[:] |= gira(nuova) & ~presa


# fessure: quelle della cella dove ci sono, così restano le loro sfumature
vero = (a[..., 3] > 0) & (lum <= 140)
t[2:62, 2:62][vero] = a[..., :3][vero]
for b in bolle:
    metti(b, b["y"] + 2, b["x"] + 2)
intere = len(bolle)

F = np.fft.fft2
aggiunte = 0
timbri = [b for b in bolle if b["tonda"]]
while True:
    libero = ~(presa | bordo)
    Fl = F(libero.astype(float))
    meglio = (0, None)
    for b in timbri:
        k = np.zeros((N, N))
        k[:b["m"].shape[0], :b["m"].shape[1]] = b["m"]
        visti = np.rint(np.fft.ifft2(Fl * np.conj(F(k))).real)
        area = b["m"].sum()
        voto = visti - 0.75 * (area - visti) - 0.06 * area * (b["usi"] - 1)
        voto[(visti < 0.6 * area) | (visti < 7)] = -1
        i = np.unravel_index(voto.argmax(), voto.shape)
        if voto[i] > meglio[0]:
            meglio = (voto[i], b, i)
    if meglio[1] is None:
        break
    metti(meglio[1], *meglio[2])
    meglio[1]["usi"] += 1
    aggiunte += 1
if len(sys.argv) > 5:
    k = float(sys.argv[5])
    t[~presa] = np.rint(t[~presa] * (1 - k) + np.array([0xa5, 0xcc, 0xe2]) * k)
Image.fromarray(t.astype(np.uint8)).save(uscita)
print(f"cella {cella}: {intere} bolle intere tenute, {aggiunte} aggiunte, bolle {presa.mean():.0%} della faccia, luminosità {(t @ [.299, .587, .114]).mean():.0f}")
