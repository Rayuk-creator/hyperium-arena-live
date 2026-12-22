"""Ricostruisce la tribuna olografica dall'uscita PixelLab.
La struttura resta quella di PixelLab; il pubblico, uscito come un intreccio
senza forma, si toglie (le righe di metallo si prolungano) e si ridisegna con
sagome leggibili, usando i ciano di PixelLab.
Uso: python3 tools/arene/ricostruisci_tribuna.py INGRESSO.png CARTELLA
Scrive tribuna-struttura.png, tribuna-pubblico-1..3.png (1 = fila in alto) e
tribuna.png (tutto insieme)."""
import sys
from collections import Counter
from PIL import Image

src = Image.open(sys.argv[1]).convert("RGBA")
out = sys.argv[2].rstrip("/")
VUOTO = (0, 0, 0, 0)

# --- struttura: ogni riga dell'interno prende il colore delle colonne pulite
X0, X1 = 15, 81            # interno, tra i due montanti
PULITE = [15, 16, 17, 80, 81]
base = src.copy()
for y in range(0, 17):     # sopra lo schienale
    for x in range(X0, X1 + 1):
        if y < 15 or 15 <= x <= 81:
            base.putpixel((x, y), VUOTO)
for y in range(0, 15):
    for x in range(96):
        base.putpixel((x, y), VUOTO)
for y in range(17, 64):
    c = Counter(src.getpixel((x, y)) for x in PULITE).most_common(1)[0][0]
    for x in range(15, 82):
        # schienale più scuro, così il pubblico si stacca; i gradini restano chiari
        k = 1 if y in (32, 33, 51, 52) else 0.6
        base.putpixel((x, y), tuple(int(v * k) for v in c[:3]) + (255,))

# --- pubblico: L luce, M medio, D ombra
POSE = {   # T = testa chiara, . = vuoto; il collo scuro stacca la testa
 "fermo": ["..TTT..", ".TTTTM.", ".TTTTM.", ".TTTMM.", "..DDD..", ".LMMMM.",
           "LMMMMMD", "LMMMMMD", "LDMMMDD", "LDMMMDD", "LDMMMDD", ".DMMMD.", ".DMDMD.", ".DMDMD."],
 "braccia": ["L.....M", "L.TTT.M", "LTTTTMM", "LTTTTMM", "LTTTMMM", "LMDDDMM", ".LMMMM.",
             ".LMMMD.", ".LMMMD.", ".LMMMD.", ".DMMMD.", ".DMMMD.", ".DMDMD.", ".DMDMD."],
 "pugno": ["......L", "..TTT.L", ".TTTTML", ".TTTTML", ".TTTMML", "..DDDLM", ".LMMMM.",
           "LMMMMD.", "LDMMMD.", "LDMMMD.", "LDMMMD.", ".DMMMD.", ".DMDMD.", ".DMDMD."],
 "coda": ["..TTT..", ".TTTTM.", "DTTTTMD", "DTTTMMD", "D.DDD.D", ".LMMMM.", "LMMMMMD",
          "LMMMMMD", "LDMMMDD", ".DMMMD.", ".LMMMD.", ".LMMMD.", ".DMDMD.", ".DMDMD."],
 "applauso": ["..TTT..", ".TTTTM.", ".TTTTM.", ".TTTMM.", "..DDD..", ".LMMMM.", "LMMLMMD",
              "LMLLLMD", ".DLLLD.", ".DMMMD.", ".DMMMD.", ".DMMMD.", ".DMDMD.", ".DMDMD."],
}
POSE["pugno2"] = [r[::-1] for r in POSE["pugno"]]
# colori presi dall'uscita di PixelLab: file dietro più scure
COL = [
 {"T": "#48aaa2", "L": "#419995", "M": "#2b6164", "D": "#26454b"},
 {"T": "#5facad", "L": "#4da3a0", "M": "#327272", "D": "#26454b"},
 {"T": "#5cbcb4", "L": "#5facad", "M": "#398282", "D": "#295156"},
]
CONTORNO = "#13161d"
FILE = [  # (y della riga dei piedi, x iniziale, pose, sbalzi in altezza)
 (31, 17, "fermo braccia applauso pugno coda fermo braccia pugno2", [0, 1, 0, 1, 0, 1, 0, 0]),
 (50, 21, "pugno2 coda braccia fermo pugno applauso braccia", [1, 0, 1, 0, 0, 1, 0]),
 (65, 17, "braccia fermo pugno coda fermo braccia applauso pugno2", [0, 0, 0, 1, 0, 0, 1, 0]),
]
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
tutto = base.copy()
for n, (piedi, x0, pose, su) in enumerate(FILE):
    liv = Image.new("RGBA", src.size, VUOTO)
    for i, nome in enumerate(pose.split()):
        righe = POSE[nome] + [POSE[nome][-1]] * su[i]
        px = {(x0 + i * 8 + c, piedi - len(righe) + 1 + r): k
              for r, riga in enumerate(righe) for c, k in enumerate(riga) if k != "."}
        for x, y in px:
            for q in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
                if q not in px and q[1] <= min(piedi, 63) and liv.getpixel(q)[3] == 0:
                    liv.putpixel(q, rgb(CONTORNO))
        for q, k in px.items():
            if q[1] <= 63:  # sotto c'è la ringhiera
                liv.putpixel(q, rgb(COL[n][k]))
    liv.save(f"{out}/tribuna-pubblico-{n + 1}.png")
    tutto.alpha_composite(liv)
base.save(f"{out}/tribuna-struttura.png")
tutto.save(f"{out}/tribuna.png")
print("riquadro:", tutto.getbbox())
