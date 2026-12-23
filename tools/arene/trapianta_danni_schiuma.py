"""Porta crepe e buchi della schiuma rovinata (prompt 9d) sulla trama intatta approvata: le bolle restano identiche,
così quando il blocco viene colpito cambiano solo i danni. Copia solo i pixel scuri di PixelLab.
Uso: python3 tools/arene/trapianta_danni_schiuma.py FOGLIO.png CELLE INTATTA.png USCITA.png
CELLE: una cella RIGA-COLONNA, o più d'una unite da + (es. 3-3+1-1: danni di tutte e due)."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

N = 64
foglio, celle, intatta, uscita = sys.argv[1:5]
f = np.array(Image.open(foglio).convert("RGBA"))
t = np.array(Image.open(intatta).convert("RGB"))
danni = np.zeros((N, N), bool)
for cella in celle.split("+"):
    r, c = (int(v) - 1 for v in cella.split("-"))
    s = f[r * N:(r + 1) * N, c * N:(c + 1) * N]
    scuro = (s[..., 3] > 0) & (s[..., :3] @ [.299, .587, .114] < 98)
    nomi, n = nd.label(scuro, np.ones((3, 3)))
    grandi = np.isin(nomi, [i for i in range(1, n + 1) if (nomi == i).sum() >= 14])  # via i pezzetti di contorno
    # il foglio ha un bordo chiaro di 1–2 pixel: le crepe che ci arrivano si prolungano fino al bordo della trama
    for a in (0, 1):
        for bordo, dentro in (((1, 0), 2), ((62, 63), 61)):
            for b in bordo:
                g, q = grandi.swapaxes(0, a), s.swapaxes(0, a)
                manca = g[dentro] & ~g[b]
                g[b] |= manca
                q[b][manca] = q[dentro][manca]
    t[grandi] = s[grandi][:, :3]
    danni |= grandi
Image.fromarray(t).save(uscita)
print(f"{celle}: {danni.sum()} pixel di danno ({danni.mean():.0%}), metà bassa (i lati del blocco) {danni[32:].sum()}")
