"""Genera la pianta di «Prima serata» nello Studio Zenit.

Griglia 16 x 16 di esagoni con la punta in alto (pointy-top), coordinate
"odd-r": le righe dispari sono spostate di mezzo esagono a destra.
Riga 0 in alto (squadra A), riga 15 in basso (squadra B).

La simmetria tra le squadre è una rotazione di 180° intorno al centro:
l'esagono (r, c) corrisponde a (15 - r, 15 - c). Ogni elemento viene
messo con put() e la funzione mette da sola la sua copia simmetrica.

Uso: python3 tools/arene/genera_prima_serata.py
Scrive assets/arene/studio-zenit/prima-serata.json
"""
import json
import os

N = 16
OPPOSTA = {"E": "O", "O": "E", "NE": "SO", "SO": "NE", "NO": "SE", "SE": "NO"}

livelli = [[0] * N for _ in range(N)]
terreno = [["pista-led"] * N for _ in range(N)]
oggetti = []


def specchio(r, c):
    return N - 1 - r, N - 1 - c


def livello(r, c, liv, ter):
    for rr, cc in ((r, c), specchio(r, c)):
        livelli[rr][cc] = liv
        terreno[rr][cc] = ter


def oggetto(tipo, r, c, **extra):
    """Mette un oggetto e la sua copia simmetrica (squadre A/B scambiate)."""
    a = {"tipo": tipo, "r": r, "c": c}
    a.update(extra)
    rr, cc = specchio(r, c)
    b = {"tipo": tipo, "r": rr, "c": cc}
    for k, v in extra.items():
        if k == "verso":
            v = OPPOSTA[v]
        elif k == "squadra":
            v = {"A": "B", "B": "A"}[v]
        elif k == "zona" and v.endswith("-a"):
            v = v[:-2] + "-b"
        b[k] = v
    oggetti.append(a)
    if (rr, cc) != (r, c):
        oggetti.append(b)


# --- Bordo del tetto: piastrelle normali sulle prime e ultime colonne ---
for r in range(N):
    for c in (0, 15):
        terreno[r][c] = "tetto"

# --- Zone di schieramento (livello 0) ---
for r in (0, 1):
    for c in range(5, 11):
        oggetto("schieramento", r, c, squadra="A")

# --- Palco centrale (livello 1) con la zona centrale ---
palco = [(6, 7), (6, 8), (7, 6), (7, 7), (7, 8)]
for r, c in palco:
    livello(r, c, 1, "palco")
for r, c in [(7, 6), (7, 7), (7, 8)]:
    oggetto("zona", r, c, zona="centro")
# vetrate olografiche sul bordo del palco, verso le due squadre
oggetto("vetrata", 6, 7)
oggetto("vetrata", 6, 8)

# --- Zone laterali (livello 0): sinistra vicino ad A, destra vicino a B ---
for r, c in [(6, 1), (6, 2), (7, 1), (7, 2), (8, 2)]:
    oggetto("zona", r, c, zona="lato-a")

# --- Passerella della squadra A (livello 2) sul lato sinistro ---
for r, c in [(3, 1), (4, 1), (4, 2), (5, 2)]:
    livello(r, c, 2, "passerella")
oggetto("scala", 2, 1, verso="SE")      # dal livello 0 alla passerella
livello(5, 3, 1, "pedana")              # gradino: livello 1 accanto alla passerella

# --- Insegna gigante (livello 3) in alto a destra, vicino ad A ---
for r, c in [(2, 13), (2, 14), (3, 14)]:
    livello(r, c, 3, "tetto-insegna")
livello(3, 13, 1, "pedana")
oggetto("scala", 3, 13, verso="NO")     # dalla pedana (livello 1) all'insegna (livello 3)

# --- Pedane basse (livello 1) ---
for r, c in [(4, 5), (4, 6), (6, 11), (6, 12)]:
    livello(r, c, 1, "pedana")

# --- Nodus Resonans ---
oggetto("nodus", 6, 14)                 # accanto alla zona laterale (in cima all'insegna non ci arrivava nessuno)
oggetto("nodus", 7, 4)                  # tra la zona laterale e il palco

# --- Coperture ---
oggetto("vetrata", 7, 5)
oggetto("vetrata", 4, 8)
oggetto("cassa", 2, 4)
oggetto("cassa", 2, 11)
oggetto("cassa", 3, 6)
oggetto("cassa", 3, 9)
oggetto("cassa", 8, 3)
oggetto("cassa", 5, 13)
oggetto("distributore", 5, 5)
oggetto("muretto", 6, 3)
oggetto("muretto", 4, 11)
oggetto("muretto", 4, 12)

# --- Maxischermi: muri indistruttibili che bloccano passaggio e vista ---
oggetto("maxischermo", 2, 7)            # ripara lo schieramento A dal centro
oggetto("maxischermo", 2, 8)
oggetto("maxischermo", 6, 10)           # spezza la linea tra palco e lato destro
oggetto("maxischermo", 7, 10)

dati = {
    "nome": "Studio Zenit – Prima serata",
    "scenario": "prima-serata",
    "griglia": {
        "colonne": N,
        "righe": N,
        "forma": "esagoni con la punta in alto (pointy-top)",
        "coordinate": "odd-r: le righe dispari sono spostate di mezzo esagono a destra; riga 0 in alto",
        "simmetria": "rotazione di 180°: (r, c) <-> (15 - r, 15 - c)",
        "direzioni": "E, NE, NO, O, SO, SE",
    },
    "livelli": ["".join(str(v) for v in riga) for riga in livelli],
    "terreno": [list(riga) for riga in terreno],
    "oggetti": oggetti,
}

if __name__ == "__main__":
    qui = os.path.dirname(os.path.abspath(__file__))
    out = os.path.join(qui, "..", "..", "assets", "arene", "studio-zenit", "prima-serata.json")
    out = os.path.normpath(out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(dati, f, ensure_ascii=False, indent=1)
    print("scritto", out, len(oggetti), "oggetti")
