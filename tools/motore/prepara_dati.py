"""Prepara i dati per il motore 3D a partire dagli asset approvati.

Uso: python3 tools/motore/prepara_dati.py [texture | ritratti]   (con «texture» rifa solo texture.png e texture.json, con «ritratti» solo i ritratti)
Scrive in dati/:
  texture.png + texture.json   tutte le facce opache in celle 64 x 96 (una cella = uno strato del motore)
  nodus.png                    i 7 frame di attesa in fila
  bandiera.png                 i 9 frame del telo in fila
  campioni/NOME.png            celle 112 x 112: attesa, corsa, attacco, colpo subito e abilita' in 8 direzioni (righe 0-7),
                               K.O. e vittoria solo verso sud (riga 8). Ambrus e Odile sono due figure in una cella
  ritratti/NOME.png            la prima cella del foglio (fermo, verso sud), 112 x 112: per i riquadri di scelta e squadra.
                               Il foglio intero pesa circa 15 MB una volta aperto: con 12 campioni la scelta scattava sul tablet
  campioni.json                frame da usare per ogni direzione e punto d'appoggio

I pixel approvati non vengono cambiati: si riempie solo la parte di cella fuori
dalla faccia, copiando il pixel di bordo piu' vicino, per non avere fili scuri
sulle giunture quando la telecamera si allontana.
Le regole sugli sprite (direzioni specchiate, frame da saltare) vengono dagli
STATO.md dei campioni.
"""
import glob
import json
import os
import re
import sys

import numpy as np
from PIL import Image

RADICE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(RADICE, "tools", "arene"))
from coppia import coppia as coppia_ferma, da_solo, unita  # noqa: E402  (Ambrus e Odile)
ZENIT = os.path.join(RADICE, "assets", "arene", "studio-zenit")
MERCATO = os.path.join(RADICE, "assets", "arene", "mercato-dei-canali")
SPRITE = os.path.join(RADICE, "assets", "sprites")
FUORI = os.path.join(RADICE, "dati")
CW, CH, COLONNE = 64, 96, 16


def dilata(a):
    """Riempie i pixel trasparenti con il colore del pixel pieno piu' vicino."""
    pieno = a[..., 3] > 127
    rgb = a[..., :3].copy()
    while not pieno.all():
        nuovo, col = pieno.copy(), rgb.copy()
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            p = np.zeros_like(pieno)
            c = np.zeros_like(rgb)
            sy, ty = slice(max(0, -dy), CH - max(0, dy)), slice(max(0, dy), CH - max(0, -dy))
            sx, tx = slice(max(0, -dx), CW - max(0, dx)), slice(max(0, dx), CW - max(0, -dx))
            p[ty, tx] = pieno[sy, sx]
            c[ty, tx] = rgb[sy, sx]
            qui = p & ~nuovo
            col[qui] = c[qui]
            nuovo |= p
        pieno, rgb = nuovo, col
    return rgb


def texture():
    cartelle = ["terreno/pista-led", "terreno/tetto", "terreno/palco", "terreno/pedana", "terreno/passerella",
                "terreno/tetto-insegna", "terreno/lati", "macerie", "coperture/cassa", "coperture/muretto",
                "coperture/distributore", "maxischermo", "scala", "insegna"]
    facce = []
    for c in cartelle:
        facce += [f for f in sorted(glob.glob(os.path.join(ZENIT, c, "*.png"))) if "anteprima" not in f]
    # Mercato dei Canali: le facce provvisorie fatte dal codice; un disegno PixelLab con lo stesso nome in pezzi/ prende il loro posto
    for f in sorted(glob.glob(os.path.join(MERCATO, "provvisorie", "*.png"))):
        vero = os.path.join(MERCATO, "pezzi", os.path.basename(f))
        facce.append(vero if os.path.exists(vero) else f)
    assert len(facce) <= 256, "un foglio regge al massimo 256 facce (strati garantiti da WebGL2)"
    righe = -(-len(facce) // COLONNE)
    foglio = np.zeros((righe * CH, COLONNE * CW, 3), np.uint8)
    indice = {}
    for i, f in enumerate(facce):
        im = Image.open(f).convert("RGBA")
        cella = np.zeros((CH, CW, 4), np.uint8)
        cella[: im.height, : im.width] = np.array(im)
        y, x = divmod(i, COLONNE)
        foglio[y * CH:(y + 1) * CH, x * CW:(x + 1) * CW] = dilata(cella)
        indice[os.path.basename(f)[:-4]] = [i, im.width, im.height]
    Image.fromarray(foglio).save(os.path.join(FUORI, "texture.png"))
    dati = {"cella": [CW, CH], "colonne": COLONNE, "strati": len(facce), "facce": indice}
    with open(os.path.join(FUORI, "texture.json"), "w") as h:
        json.dump(dati, h)
    print("texture:", len(facce), "facce, foglio", foglio.shape[1], "x", foglio.shape[0])


def nodus():
    f = sorted(glob.glob(os.path.join(ZENIT, "nodus", "animations", "*", "unknown", "*.png")))
    o = Image.new("RGBA", (48 * len(f), 48))
    for i, p in enumerate(f):
        o.paste(Image.open(p).convert("RGBA"), (48 * i, 0))
    o.save(os.path.join(FUORI, "nodus.png"))
    print("nodus:", len(f), "frame")


def bandiera():  # la bandiera del Mercato dei Canali: i frame del telo in fila
    f = sorted(glob.glob(os.path.join(MERCATO, "bandiera", "animazione", "*.png")))
    o = Image.new("RGBA", (64 * len(f), 64))
    for i, p in enumerate(f):
        o.paste(Image.open(p).convert("RGBA"), (64 * i, 0))
    o.save(os.path.join(FUORI, "bandiera.png"))
    print("bandiera:", len(f), "frame")


DIR = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
CAMPIONI = [  # cartella, nome, ruolo
    ("mastodonte", "Okoro Varr", "Bastione"), ("lupo-rovente", "Varek Sund", "Lama"),
    ("riavvolgitore", "Reel-9", "Cecchino"), ("vedova-di-seta", "Vesna Thale", "Arcanista"),
    ("serra-viva", "Nerine Valk", "Arcanista"), ("lanterna-palude", "Ilka Moor", "Tecnico"),
    ("campana-di-schiuma", "Thessa Mord", "Tecnico"), ("controcorrente", "Ren Kasuda", "Corridore"),
    ("crisalide", "Tibor Hask", "Bastione"), ("cicala", "Leander Sisk", "Lama"),
    ("occhio-cremisi", "Ysolde Kray", "Cecchino"), ("scia-dolce", "Dulcie Marr", "Corridore"),
    ("colosso-innestato", "Ordan-13", "Stratega"), ("valzer-corazzato", "Ambrus e Odile", "Stratega")]
# Ambrus e Odile: due personaggi PixelLab uniti sullo stesso esagono da tools/arene/coppia.py; l'abilita' e' l'Ordine di Odile, con Ambrus in Attesa
COPPIA = "valzer-corazzato"
# animazione -> (come riconoscere la cartella, frame, prima colonna nel foglio)
ANIM = {"attesa": (r"idle|ready_stance_axe|^slow_heavy_breathing", 5, 0), "corsa": (r"_run_|_sprint_", 7, 5), "attacco": (r"^raises_the_(rifle|copper|brass)|^quick_(diagonal|slash)|^points_the_golden|mace_at_shoulder|^wide_horizontal|^quick_lunge|^strong_forward_kick|^pulls_his_right_fist", 9, 12), "colpo": (r"^takes_a_hit", 5, 21)}
SUD = {"ko": (r"_to_(his|her)_knees|_to_both_knees", 7, 0), "vittoria": (r"^plants_the_mace|^spins_the_axe|^lowers_the_rifle|^curtsies|^touches_the_brim|^holds_the_(spray|fire)|^gives_a_quick|^keeps_the_greatsword|^slow_elegant|^stomps_her|^pounds_his_chest", 7, 7)}
FRAME = {("crisalide", "vittoria"): 9, ("occhio-cremisi", "vittoria"): 8}  # chi ha un numero di frame diverso
# animazione dell'abilita' base, per chi ce l'ha (dopo le altre, colonne 26-32); Varek usa la corsa, Reel-9 nessuna
ABIL = {"mastodonte": (r"^braces_in", 5), "vedova-di-seta": (r"^short_high_leap", 7), "serra-viva": (r"^kneels_and", 7), "lanterna-palude": (r"^bends_forward", 7),
        "campana-di-schiuma": (r"^crouches_and", 7), "controcorrente": (r"^drops_into_a_low", 7), "crisalide": (r"^stomps_one_foot", 5), "cicala": (r"^turns_sideways", 5),
        "occhio-cremisi": (r"^goes_down_on_one_knee", 7), "colosso-innestato": (r"^raises_his_left_hand", 5)}
CANNA = {"occhio-cremisi"}  # chi spara dalla punta della canna: il punto si misura sul frame dello sparo, il sesto dell'elenco
# chi resta in posa e spara da li' (Ysolde, Occhio vigile, in ginocchio): si inginocchia, rincula nei frame 5 e 6, si rialza. Lo sparo e' il sesto dell'elenco
SPARO = {"occhio-cremisi": [0, 1, 2, 3, 4, 5, 6, 4, 3, 2, 1, 0]}
ALZATI = {"occhio-cremisi": [3, 2, 1, 0]}  # quando smette di sorvegliare senza aver sparato
COLONNE_C, RIGHE_C = 33, 9
SPECCHIA = {("mastodonte", "attesa", "west"): "east", ("mastodonte", "corsa", "west"): "east", ("mastodonte", "attacco", "west"): "east", ("mastodonte", "colpo", "west"): "east",
            ("lanterna-palude", "attesa", "west"): "east", ("serra-viva", "corsa", "south-west"): "south-east",
            ("riavvolgitore", "attacco", "west"): "east", ("vedova-di-seta", "attacco", "west"): "east",
            ("lanterna-palude", "attacco", "east"): "west", ("campana-di-schiuma", "attacco", "north-west"): "north-east",
            ("mastodonte", "abilita", "west"): "east", ("lanterna-palude", "abilita", "east"): "west", ("lanterna-palude", "abilita", "north-east"): "north-west", ("cicala", "corsa", "west"): "east",
            ("colosso-innestato", "attacco", "west"): "east", ("colosso-innestato", "colpo", "west"): "east"}  # Ordan e' uguale dai due lati
ALTRA = {("mastodonte", "attacco", "north-west"): "mace_from_the_sh", ("mastodonte", "attacco", "south-west"): "mace_from_the_sh"}  # attacco vecchio
SOLO = {("riavvolgitore", "attesa", "south-east"): [0, 3, 4], ("riavvolgitore", "attesa", "north-west"): [0, 1, 2],
        ("vedova-di-seta", "corsa", "north-west"): [1, 2, 3, 4, 5],
        ("lupo-rovente", "attacco", "south"): [0, 1, 2, 3, 4, 5, 8], ("riavvolgitore", "attacco", "south-east"): [0, 1, 2, 3, 4, 5, 6, 8],
        ("vedova-di-seta", "attacco", "north-west"): [0, 1, 2, 3, 4, 5], ("vedova-di-seta", "attacco", "north"): [0, 1, 2, 3, 4, 5, 6, 7],
        ("serra-viva", "attacco", "north"): [0, 1, 2, 4, 5, 6, 7, 8], ("lanterna-palude", "attacco", "north"): [0, 1, 2, 3, 4, 8],
        ("mastodonte", "colpo", "south-west"): [0, 1, 2, 3], ("riavvolgitore", "colpo", "east"): [0, 1, 2, 3], ("vedova-di-seta", "colpo", "north"): [0, 1, 2, 3],
        ("mastodonte", "abilita", "north"): [0, 1, 2], ("campana-di-schiuma", "abilita", "north-east"): [0, 1, 4, 5, 6],
        # Tibor: niente frame con il lampo; qualcuno si ripete, cosi' lo Spadone si carica prima e l'impatto (il sesto) cade sulla lama tesa
        ("crisalide", "attacco", "south"): [0, 1, 1, 2, 2, 5, 6, 7, 8], ("crisalide", "attacco", "south-east"): [0, 8, 7, 6, 5, 4, 5, 6, 7, 8],
        ("crisalide", "attacco", "east"): [0, 1, 1, 1, 2, 3, 4, 5, 6, 7, 8], ("crisalide", "attacco", "north-east"): [0, 8, 1, 1, 7, 4, 5, 6, 7, 8],
        ("crisalide", "attacco", "north"): [0, 1, 1, 6, 6, 5, 6, 7, 8], ("crisalide", "attacco", "north-west"): [0, 1, 1, 6, 6, 4, 5, 6, 1, 0],
        ("crisalide", "attacco", "west"): [0, 1, 1, 2, 2, 3, 3, 6, 7, 8], ("crisalide", "attacco", "south-west"): [0, 1, 1, 2, 2, 4, 5, 6, 7, 8],
        ("crisalide", "corsa", "north-east"): [2, 3, 4, 5, 6], ("crisalide", "abilita", "north"): [0, 1, 2],
        # Leander: attesa avanti e indietro, prima che capelli e falde volino; corsa con i passi ricavati in rifinisci_leander.py; attacco con l'affondo sul sesto frame
        **{("cicala", "attesa", d): [0, 1, 2, 3, 4, 3, 2, 1] for d in ("south", "north-east", "north", "south-west")}, **{("cicala", "attesa", d): [0, 1, 2, 1] for d in ("south-east", "east", "west")}, ("cicala", "attesa", "north-west"): [0, 1, 2, 3, 2, 1],
        **{("cicala", "corsa", d): [1, 2, 3, 4] for d in ("south", "south-east", "north")}, **{("cicala", "corsa", d): [3, 4, 5, 6, 5, 4] for d in ("east", "west", "north-west")}, ("cicala", "corsa", "south-west"): [1, 2, 3, 2],
        ("cicala", "attacco", "south"): [0, 1, 2, 3, 3, 4, 5, 6, 7, 8], ("cicala", "attacco", "south-east"): [0, 2, 4, 5, 4, 3, 3, 8, 0], ("cicala", "attacco", "east"): [0, 3, 4, 5, 6, 7, 7, 8, 0],
        ("cicala", "attacco", "north-east"): [0, 1, 2, 3, 3, 4, 5, 6, 7, 8], ("cicala", "attacco", "north"): [0, 1, 2, 2, 3, 4, 5, 6, 7, 8], ("cicala", "attacco", "north-west"): [0, 1, 3, 4, 4, 2, 2, 7, 8, 0], ("cicala", "attacco", "west"): [0, 1, 2, 3, 3, 2, 2, 1, 0],
        **{("occhio-cremisi", "attesa", d): [0, 1, 2, 1] for d in DIR},  # Ysolde: poi la treccia si raddrizza e gli occhi cambiano
        **{("occhio-cremisi", "colpo", d): [1, 2, 3, 4, 0] for d in DIR},  # parte subito dal busto spinto indietro
        # attacco: lo sparo parte sul sesto frame dell'elenco, dove il busto arretra
        **{("occhio-cremisi", "attacco", d): [0, 1, 2, 3, 4, 5, 6, 7, 8, 0] for d in DIR},
        ("occhio-cremisi", "attacco", "north-east"): [0, 8, 7, 3, 4, 5, 6, 7, 8, 0], ("occhio-cremisi", "attacco", "north-west"): [0, 1, 2, 3, 4, 5, 6, 8, 2, 1, 0],
        **{("occhio-cremisi", "abilita", d): [0, 1, 2, 3, 4] for d in DIR},  # resta ferma sul 4; il 5 e il 6 sono il rinculo (SPARO)
        ("occhio-cremisi", "vittoria"): [0, 1, 2, 3, 4, 5, 6, 7, 6, 7],  # saluta tre volte
        ("cicala", "colpo", "north"): [0, 1, 1, 1, 0], ("cicala", "vittoria"): [0, 1, 2, 3, 4], **{("cicala", "abilita", d): [0, 1, 2] for d in ("south-east", "east", "north", "north-west", "west", "south-west")},
        # Dulcie: attesa solo dove le braccia restano vicine al corpo; calcio con la gamba tesa sul sesto frame; colpo a nord senza il frame a mezz'aria
        **{("scia-dolce", "attesa", d): [0, 1, 2, 1] for d in ("south-east", "east", "west", "south-west")}, ("scia-dolce", "attesa", "north-west"): [0, 1, 4, 4, 1],
        ("scia-dolce", "attacco", "north"): [0, 1, 2, 3, 4, 5, 6, 3, 2, 0], **{("scia-dolce", "attacco", d): [0, 1, 2, 3, 3, 4, 5, 6, 7, 8] for d in ("west", "south-west")},
        ("scia-dolce", "colpo", "north"): [0, 1, 2, 4, 1],
        # Ordan: PixelLab ha riempito il pugno di lampi; si usano solo i frame puliti, con il braccio teso sul sesto dell'elenco
        ("colosso-innestato", "attacco", "south"): [0, 1, 2, 3, 3, 7, 7, 8, 0], ("colosso-innestato", "attacco", "south-east"): [0, 1, 2, 3, 3, 6, 6, 7, 8, 0], **{("colosso-innestato", "attacco", d): [0, 1, 2, 8, 7, 6, 6, 7, 8, 0] for d in ("east", "west")},
        ("colosso-innestato", "attacco", "north-east"): [0, 1, 2, 2, 7, 6, 6, 7, 8, 0], ("colosso-innestato", "attacco", "north"): [0, 1, 2, 3, 3, 4, 4, 3, 2, 0], ("colosso-innestato", "attacco", "north-west"): [0, 1, 2, 2, 7, 6, 6, 7, 8, 0], ("colosso-innestato", "attacco", "south-west"): [0, 1, 2, 3, 3, 5, 5, 6, 7, 8],
        ("colosso-innestato", "corsa", "south"): [5, 4, 6, 3], **{("colosso-innestato", "abilita", d): [0, 1, 2, 3, 4, 4, 4, 3, 2] for d in DIR}, ("colosso-innestato", "vittoria"): [0, 1, 2, 3, 4, 3, 2, 3, 4, 5, 6],
        # Ambrus e Odile: attesa avanti e indietro; il braccio teso resta un po', poi si abbassa
        **{(COPPIA, "attesa", d): [0, 1, 2, 3, 4, 3, 2, 1] for d in DIR}, **{(COPPIA, "abilita", d): [0, 1, 2, 3, 3, 3, 3, 4, 0] for d in DIR},
        **{("serra-viva", "abilita", d): [0, 1, 2, 3, 4, 5] for d in ("east", "north-east", "north", "west", "south-west")}}
L = 112


def frame(base, cartella, direzione, quanti, specchia=False):
    ff = sorted(glob.glob(os.path.join(base, "animations", cartella, direzione, "*.png")))
    assert len(ff) == quanti, (cartella, direzione, len(ff))
    for f in ff:
        im = Image.open(f).convert("RGBA")
        if im.width > L:  # Ordan: fogli fino a 120, il disegno sta comunque nei 112 al centro
            m, b = (im.width - L) // 2, im.getbbox()
            assert b[0] >= m and b[1] >= m and b[2] <= m + L and b[3] <= m + L, ("non ci sta", cartella, direzione, f, b)
            im = im.crop((m, m, m + L, m + L))
        yield im.transpose(Image.FLIP_LEFT_RIGHT) if specchia else im


def coppia():
    """Il foglio di Ambrus e Odile, come quello degli altri. In fondo, nella riga del sud: lui da solo con le braccia tese (colonne 14-21)
    e lei da sola nel calcio, al centro della cella (22-29), una per direzione: servono quando vola fino al bersaglio (Presa volante)."""
    foglio, usa = Image.new("RGBA", (COLONNE_C * L, RIGHE_C * L)), {}
    for k, nome, n, x0 in [(k, k, n, x0) for k, (_, n, x0) in ANIM.items()] + [("abilita", "ordine", 5, 26)]:
        usa[k] = []
        for j, d in enumerate(DIR):
            for i in range(n):
                foglio.paste(unita(nome, d, i), ((x0 + i) * L, j * L))
            usa[k].append([x0 + i for i in SOLO.get((COPPIA, k, d), range(1 if k == "corsa" else 0, n))])
    for k, (_, n, x0) in SUD.items():
        for i in range(n):
            foglio.paste(unita(k, "south", i), ((x0 + i) * L, 8 * L))
        usa[k] = [x0 + i for i in range(n)]
    for j, d in enumerate(DIR):
        for x0, chi in ((14, "ambrus"), (22, "odile")):
            foglio.paste(da_solo(chi, d), ((x0 + j) * L, 8 * L))
    riquadri = [coppia_ferma(d).getbbox() for d in DIR]
    basso, alto = L - 14, sorted(b[1] for b in riquadri)[4]  # il centro dell'esagono sta tra i due: lui 2 pixel piu' indietro, lei 3 piu' avanti
    return foglio, {"piede": basso, "altezza": basso - alto, "mezzo": max(max(56 - b[0], b[2] - 56) for b in riquadri) - 13, "volo": [14, 22], **usa}


def campioni():
    os.makedirs(os.path.join(FUORI, "campioni"), exist_ok=True)
    elenco = []
    for cart, nome, ruolo in CAMPIONI:
        if cart == COPPIA:
            foglio, info = coppia()
            foglio.save(os.path.join(FUORI, "campioni", cart + ".png"), optimize=True)
            elenco.append({"id": cart, "nome": nome, "ruolo": ruolo, **info})
            print(cart, "piede", info["piede"], "alto", info["altezza"], "mezzo", info["mezzo"])
            continue
        base = os.path.join(SPRITE, cart, "Idle")
        anim = os.listdir(os.path.join(base, "animations"))
        def trova(regola):
            t = [a for a in anim if re.search(regola, a)]
            assert len(t) == 1, (cart, regola, t)
            return t[0]
        foglio = Image.new("RGBA", (COLONNE_C * L, RIGHE_C * L))
        tutte = {**ANIM, **({"abilita": (*ABIL[cart], 26)} if cart in ABIL else {})}
        usa = {k: [] for k in tutte}
        for k, (regola, n, x0) in tutte.items():
            for j, d in enumerate(DIR):
                da = SPECCHIA.get((cart, k, d), d)
                for i, im in enumerate(frame(base, trova(ALTRA.get((cart, k, d), regola)), da, n, da != d)):
                    m = (L - im.width) // 2
                    foglio.paste(im, ((x0 + i) * L + m, j * L + m))
                # corsa: il frame 0 e' la posa ferma, il ciclo parte dal frame 1
                usa[k].append([x0 + i for i in SOLO.get((cart, k, d), range(1 if k == "corsa" else 0, n))])
        for k, (regola, n, x0) in SUD.items():
            n = FRAME.get((cart, k), n)
            for i, im in enumerate(frame(base, trova(regola), "south", n)):
                m = (L - im.width) // 2
                foglio.paste(im, ((x0 + i) * L + m, 8 * L + m))
            usa[k] = [x0 + i for i in SOLO.get((cart, k), range(n))]
        for nome_, elenco_ in (("sparo", SPARO), ("alzati", ALZATI)):
            if cart in elenco_: usa[nome_] = [[26 + i for i in elenco_[cart]]] * 8
        # appoggio: riga piu' bassa del disegno, mediana delle 8 rotazioni, in coordinate della cella
        ferme = [Image.open(os.path.join(base, "rotations", d + ".png")).convert("RGBA") for d in DIR]
        piedi, m = [im.getbbox() for im in ferme], (L - ferme[0].width) // 2
        basso = sorted(b[3] for b in piedi)[4] + m
        alto = basso - (sorted(b[1] for b in piedi)[4] + m)
        foglio.save(os.path.join(FUORI, "campioni", cart + ".png"), optimize=True)
        if cart in CANNA:  # da sud a nord-est la canna guarda a destra, nelle altre direzioni a sinistra: e' il pixel piu' esterno. [quanto a destra del centro, quanto sopra i piedi]
            for dove, da in (("bocca", "attacco"), ("boccaSparo", "sparo")):
                usa[dove] = []
                for j in range(8):
                    x0, a = usa[da][j][5] * L, np.array(foglio.getchannel("A"))
                    cella = a[j * L:(j + 1) * L, x0:x0 + L] > 127
                    if da == "sparo": cella[80:] = False  # in ginocchio lo stivale di dietro puo' sporgere quanto la canna
                    xs = np.where(cella.any(0))[0]
                    x = xs[-1] if j < 4 else xs[0]
                    usa[dove].append([int(x) - L // 2 + (j < 4), basso - int(round(np.where(cella[:, x])[0].mean()))])
        elenco.append({"id": cart, "nome": nome, "ruolo": ruolo, "piede": basso, "altezza": alto, **usa})
        print(cart, "piede", basso, "alto", alto)
    with open(os.path.join(FUORI, "campioni.json"), "w") as h:
        json.dump({"cella": L, "colonne": COLONNE_C, "righe": RIGHE_C, "direzioni": DIR, "campioni": elenco}, h, ensure_ascii=False)


def ritratti():
    dove = os.path.join(FUORI, "ritratti")
    os.makedirs(dove, exist_ok=True)
    with open(os.path.join(FUORI, "campioni.json"), encoding="utf-8") as h:
        dati = json.load(h)
    L = dati["cella"]
    for c in dati["campioni"]:
        Image.open(os.path.join(FUORI, "campioni", c["id"] + ".png")).convert("RGBA").crop((0, 0, L, L)).save(os.path.join(dove, c["id"] + ".png"), optimize=True)
    print("ritratti", len(dati["campioni"]))


if __name__ == "__main__":
    os.makedirs(FUORI, exist_ok=True)
    if sys.argv[1:] == ["ritratti"]:
        ritratti()
        sys.exit()
    texture()
    if sys.argv[1:] != ["texture"]:
        nodus()
        bandiera()
        campioni()
        ritratti()
