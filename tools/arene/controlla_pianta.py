"""Controlla una pianta d'arena (file JSON) con le regole di design.md.

Controlli:
- simmetria tra le squadre (rotazione di 180°) di livelli, terreno e oggetti;
- nessun esagono con due coperture o muri, nessuna copertura su zone, Nodus,
  schieramenti o scale;
- ogni scala collega un esagono a uno di almeno 2 livelli più alto;
- ogni esagono libero si raggiunge da entrambe le zone di schieramento;
- costi di movimento dagli schieramenti a zone e Nodus (uguali per A e B).

Uso: python3 tools/arene/controlla_pianta.py assets/arene/studio-zenit/prima-serata.json
"""
import heapq
import json
import sys
from collections import Counter

COPERTURE = {"vetrata": 1, "cassa": 3, "distributore": 3, "muretto": 5}
MURI = {"maxischermo"}  # indistruttibili: bloccano passaggio e vista
VICINI = {  # odd-r, punta in alto
    0: {"E": (0, 1), "O": (0, -1), "NE": (-1, 0), "NO": (-1, -1), "SE": (1, 0), "SO": (1, -1)},
    1: {"E": (0, 1), "O": (0, -1), "NE": (-1, 1), "NO": (-1, 0), "SE": (1, 1), "SO": (1, 0)},
}
OPPOSTA = {"E": "O", "O": "E", "NE": "SO", "SO": "NE", "NO": "SE", "SE": "NO"}


def vicino(r, c, d):
    dr, dc = VICINI[r & 1][d]
    return r + dr, c + dc


def main(percorso):
    m = json.load(open(percorso, encoding="utf-8"))
    n = m["griglia"]["righe"]
    lv = [[int(ch) for ch in riga] for riga in m["livelli"]]
    ter = m["terreno"]
    errori = []

    def dentro(r, c):
        return 0 <= r < n and 0 <= c < n

    def spec(r, c):
        return n - 1 - r, n - 1 - c

    # simmetria
    for r in range(n):
        for c in range(n):
            rr, cc = spec(r, c)
            if lv[r][c] != lv[rr][cc] or ter[r][c] != ter[rr][cc]:
                errori.append(f"asimmetria terreno/livello in ({r},{c})")
    chiavi = Counter((o["tipo"], o["r"], o["c"]) for o in m["oggetti"])
    for (t, r, c) in chiavi:
        if (t,) + spec(r, c) not in chiavi:
            errori.append(f"{t} in ({r},{c}) senza copia simmetrica")

    # sovrapposizioni
    per_esagono = {}
    for o in m["oggetti"]:
        per_esagono.setdefault((o["r"], o["c"]), []).append(o["tipo"])
    coperture = set()
    for pos, tipi in per_esagono.items():
        cop = [t for t in tipi if t in COPERTURE or t in MURI]
        if len(cop) > 1:
            errori.append(f"due coperture in {pos}: {cop}")
        if cop:
            coperture.add(pos)
            altri = [t for t in tipi if t not in COPERTURE and t not in MURI]
            if altri:
                errori.append(f"copertura {cop[0]} sopra {altri} in {pos}")

    # scale
    scale = {}
    for o in m["oggetti"]:
        if o["tipo"] == "scala":
            r, c = o["r"], o["c"]
            rr, cc = vicino(r, c, o["verso"])
            if not dentro(rr, cc) or lv[rr][cc] - lv[r][c] < 2:
                errori.append(f"scala in ({r},{c}) verso {o['verso']} non porta 2+ livelli più su")
            elif (rr, cc) in coperture:
                errori.append(f"scala in ({r},{c}) porta su una copertura")
            scale[(r, c)] = o["verso"]

    # movimento: costo 1 per esagono, +1 per ogni livello salito, +1 per entrare in acqua;
    # salire 2+ livelli solo con una scala; scendere sempre possibile
    def mosse(r, c):
        for d in VICINI[r & 1]:
            rr, cc = vicino(r, c, d)
            if not dentro(rr, cc) or (rr, cc) in coperture:
                continue
            su = lv[rr][cc] - lv[r][c]
            if su >= 2 and scale.get((r, c)) != d:
                continue
            yield (rr, cc), 1 + max(su, 0) + (ter[rr][cc] == "acqua"), max(0, -su - 1)

    def costi(partenze):
        dist = {p: 0 for p in partenze}
        coda = [(0, p) for p in partenze]
        while coda:
            d, p = heapq.heappop(coda)
            if d > dist[p]:
                continue
            for q, k, _ in mosse(*p):
                if d + k < dist.get(q, 1e9):
                    dist[q] = d + k
                    heapq.heappush(coda, (d + k, q))
        return dist

    sch = {"A": [], "B": []}
    for o in m["oggetti"]:
        if o["tipo"] == "schieramento":
            sch[o["squadra"]].append((o["r"], o["c"]))
    dist = {s: costi(p) for s, p in sch.items()}
    liberi = [(r, c) for r in range(n) for c in range(n) if (r, c) not in coperture]
    for s in "AB":
        manca = [p for p in liberi if p not in dist[s]]
        if manca:
            errori.append(f"squadra {s}: esagoni irraggiungibili {manca}")

    # rapporto
    print(m["nome"])
    print("livelli:", dict(sorted(Counter(v for riga in lv for v in riga).items())))
    print("coperture e muri:", dict(Counter(t for t in sum(per_esagono.values(), []) if t in COPERTURE or t in MURI)))
    print("oggetti:", dict(Counter(o["tipo"] for o in m["oggetti"])))
    zone = {}
    for o in m["oggetti"]:
        if o["tipo"] == "zona":
            zone.setdefault(o["zona"], []).append((o["r"], o["c"]))
    print("\nCosto di movimento minimo dallo schieramento (A / B):")
    for nome, hexs in sorted(zone.items()):
        a = min(dist["A"].get(p, 99) for p in hexs)
        b = min(dist["B"].get(p, 99) for p in hexs)
        print(f"  zona {nome:7s} ({len(hexs)} esagoni): {a} / {b}")
    for o in m["oggetti"]:
        if o["tipo"] == "nodus":
            p = (o["r"], o["c"])
            print(f"  nodus ({p[0]:2d},{p[1]:2d}) livello {lv[p[0]][p[1]]}: {dist['A'].get(p)} / {dist['B'].get(p)}")
    print("\nErrori:", len(errori))
    for e in errori:
        print("  -", e)
    return 1 if errori else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
