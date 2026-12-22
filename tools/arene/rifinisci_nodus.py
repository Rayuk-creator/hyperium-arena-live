"""Rifinisce i 7 frame dell'attesa del Nodus Resonans usciti da PixelLab.

Uso: python3 tools/arene/rifinisci_nodus.py CARTELLA_FRAME CARTELLA_USCITA

1. toglie i pixel grigi isolati fuori dal contorno (2 nel lotto del 22 dicembre 2026, frame 2 e 3);
2. abbassa di 1 pixel i frame 2, 3 e 4, che PixelLab ha disegnato 1 pixel più in alto: il su e giù lo fa il motore.
"""
import os
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1:]
os.makedirs(out, exist_ok=True)
for k in range(7):
    a = np.array(Image.open(f'{src}/frame_{k:03d}.png').convert('RGBA'))
    p = a.astype(int)
    grigi = (p[..., 3] > 0) & (p[..., :3].max(2) - p[..., :3].min(2) < 15) & (p[..., :3] @ [.299, .587, .114] > 30)
    a[grigi] = 0
    if k in (2, 3, 4):
        assert not a[-1].any()
        a = np.roll(a, 1, axis=0)
    ys, xs = np.where(a[..., 3] > 0)
    print(k, 'grigi tolti', grigi.sum(), 'x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
    Image.fromarray(a).save(f'{out}/frame_{k:03d}.png')
