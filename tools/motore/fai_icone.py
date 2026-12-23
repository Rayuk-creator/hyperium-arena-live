"""Le icone dell'app: il cristallo Nodus su un esagono della pista, tutto a pixel. Uso: python3 tools/motore/fai_icone.py"""
import math
import os
from PIL import Image

R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
nodus = Image.open(os.path.join(R, "dati/nodus.png")).convert("RGBA").crop((0, 0, 48, 48))
nodus = nodus.crop(nodus.getbbox())


def esagono(x, y, cx, cy, r, schiaccia):  # punta in alto, visto di tre quarti; < 1 dentro
    a, b = abs(x - cx), abs(y - cy) / schiaccia
    return max(a / (r * math.sqrt(3) / 2), (b + a / math.sqrt(3)) / r)


def icona(margine, sfumatura=40):
    n = 64
    im = Image.new("RGBA", (n, n), (6, 10, 20, 255))
    p, cx, cy, r = im.load(), 31.5, 41.5, 27 - margine
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - 31.5, y - 27) / sfumatura
            f = max(0.0, 1 - d) ** 1.6
            p[x, y] = (int(6 + 34 * f), int(10 + 14 * f), int(20 + 62 * f), 255)
            for giu in range(6, -1, -1):  # spessore e poi la faccia sopra
                e = esagono(x, y, cx, cy + giu, r, 0.62)
                if e < 1:
                    p[x, y] = (21, 27, 48, 255) if giu else (62, 224, 208, 255) if e > 0.9 else (36, 48, 82, 255) if e > 0.6 else (30, 40, 70, 255)
                    if giu == 0 and 0.62 > e > 0.52:
                        p[x, y] = (164, 92, 255, 255)
    c = nodus
    im.alpha_composite(c, (round(31.5 - c.width / 2 + 0.5), round(cy - c.height + 3)))
    return im


os.makedirs(os.path.join(R, "icone"), exist_ok=True)
a = icona(0)
if __name__ == "__main__":
    tonda = Image.new("L", (64, 64), 0)
    for y in range(64):
        for x in range(64):
            dx, dy = max(9 - x, x - 54, 0), max(9 - y, y - 54, 0)
            tonda.putpixel((x, y), 255 if dx * dx + dy * dy <= 90 else 0)
    a.putalpha(tonda)
    for lato in (192, 512):
        a.resize((lato, lato), Image.NEAREST).save(os.path.join(R, f"icone/icona-{lato}.png"))
    # Android ritaglia questa a cerchio o a goccia: il disegno sta nell'80% al centro
    piena = Image.new("RGBA", (512, 512), (6, 10, 20, 255))
    piena.paste(icona(0, 26).resize((384, 384), Image.NEAREST), (64, 60))
    piena.save(os.path.join(R, "icone/icona-piena-512.png"))
