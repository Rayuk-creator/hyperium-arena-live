"""Prepara lo zip per itch.io con i soli file che servono al gioco.

Uso: python3 tools/itch/fai_zip.py [USCITA.zip]     (di partenza: hyperium-arena-live-itch.zip, nella cartella da cui si lancia)
     python3 tools/itch/fai_zip.py --elenco         (scrive solo l'elenco dei file)

L'elenco si fa da solo, non va aggiornato a mano: si parte da index.html, si seguono gli import e si cercano nel codice
tutti i percorsi di immagini, dati e librerie (anche quelli con un pezzo variabile, come dati/campioni/${id}.png).
Se il codice nomina un file che non c'è, lo script si ferma. Le licenze delle librerie entrano sempre nello zip.
Restano fuori le cose che valgono solo per l'app installata dal sito: sw.js, manifest e icone.
Dopo: python3 tools/itch/prova_itch.py USCITA.zip
"""
import fnmatch
import io
import os
import posixpath
import re
import subprocess
import sys
import zipfile

R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
FUORI = {"sw.js", "manifest.webmanifest", "icone/icona-192.png", "icone/icona-512.png"}  # li usa solo src/motore/app.js, che dentro itch.io non fa niente
TIPI = r"\.(?:png|jpe?g|webp|svg|json|m?js|css|woff2?|ogg|mp3|wav|glb)"
# limiti di itch.io per i giochi nel browser: https://itch.io/docs/creators/html5
MAX_FILE, MAX_NOME, MAX_UNO, MAX_TUTTO = 1000, 240, 200e6, 500e6


def ferma(testo):
    sys.exit("ERRORE: " + testo)


# solo i file del repository: niente avanzi rimasti nella cartella di lavoro
nel_git = subprocess.run(["git", "-C", R, "ls-files", "-z", "--cached", "--others", "--exclude-standard"], check=True, capture_output=True).stdout.decode().split("\0")
TUTTI = sorted(f for f in nel_git if f and os.path.isfile(os.path.join(R, f)))
INSIEME, CARTELLE = set(TUTTI), {posixpath.dirname(f) + "/" for f in TUTTI}
leggi = lambda f: open(os.path.join(R, f), encoding="utf-8").read()


def pagina():
    """index.html senza i collegamenti dell'app e senza la descrizione per la pagina su Claude."""
    s, n = re.subn(r'<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>', "", leggi("index.html"))
    s, m = re.subn(r'<meta name="claude:search"[^>]*>\n?', "", s)
    if (n, m) != (3, 1):
        ferma(f"index.html è cambiato: tolti {n} collegamenti dell'app su 3 e {m} descrizioni su 1. Controlla pagina() in questo script.")
    return s


def senza_commenti(s):
    # toglie i commenti di riga e di blocco senza toccare https:// e i testi tra apici
    return re.sub(r"""('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|/\*.*?\*/|(?<![:\\])//[^\n]*""", lambda m: m[1] or " ", s, flags=re.S)


def cerca():
    """Tutti i file raggiunti da index.html, con chi li chiede."""
    chi, coda, assoluti = {"index.html": "la pagina"}, [], []

    def prendi(f, da):
        if f in FUORI or f in chi:
            return
        if f not in INSIEME:
            ferma(f"{da} chiede {f}, che non esiste (attenzione anche a maiuscole e minuscole)")
        chi[f] = da
        if re.search(r"\.m?js$", f) and not f.startswith("lib/"):
            coda.append(f)

    html = pagina()
    indirizzi = re.findall(r'(?:src|href)="([^"#]+)"', html) + re.findall(r"url\(([^)]+)\)", html) + re.findall(r'"(\./[^"]+)"', "".join(re.findall(r'<script type="importmap">(.*?)</script>', html, flags=re.S)))
    for u in indirizzi:
        u = u.strip("'\"")
        if u.startswith("/") or re.match(r"https?:", u):
            assoluti.append(f"index.html: {u}")
        elif not u.startswith("data:"):
            prendi(posixpath.normpath(u), "index.html")
    if any(f.startswith("lib/three/") for f in chi):  # la libreria è divisa in due file: il primo importa il secondo
        for u in re.findall(r"""from\s*['"](\./[^'"]+)['"]""", leggi("lib/three/three.module.js")):
            prendi(posixpath.normpath(posixpath.join("lib/three", u)), "lib/three/three.module.js")
    basi = {""}
    while coda:
        f = coda.pop()
        s = senza_commenti(leggi(f))
        for u in re.findall(r"""(?:from|import)\s*\(?\s*['"](\.{1,2}/[^'"]+)['"]""", s):
            prendi(posixpath.normpath(posixpath.join(posixpath.dirname(f), u)), f)
        basi |= {x for x in re.findall(r"""['"]([\w./-]+/)['"]""", s) if x in CARTELLE}  # cartelle usate come inizio di un percorso, come ZENIT
        assoluti += [f"{f}: {u}" for u in re.findall(r"""['"`](/[\w./-]+""" + TIPI + ")", s) if u[1:] not in FUORI]
        for u in re.findall(r"""['"`]((?:[\w./-]|\$\{[^{}]*\})+""" + TIPI + ")", s):
            if u.startswith(".") or u.lstrip("/") in FUORI:
                continue  # un import, già seguito, o un file dell'app installata
            forma = re.sub(r"\$\{[^{}]*\}", "*", u)
            trovati = [g for b in basi for g in (fnmatch.filter(TUTTI, b + forma) if "*" in forma else [b + forma] if b + forma in INSIEME else []) if g.count("/") == (b + forma).count("/")]
            if not trovati:
                ferma(f"{f} nomina {u}, ma non trovo nessun file così")
            for g in trovati:
                prendi(g, f)
    if assoluti:
        ferma("percorsi assoluti o esterni, dentro itch.io non funzionano: " + "; ".join(assoluti))
    for f in list(chi):  # le licenze delle librerie usate
        if f.startswith("lib/"):
            prendi(posixpath.dirname(f) + "/LICENSE", "licenza")
    return chi


def main():
    chi = cerca()
    pesi = {f: len(pagina().encode()) if f == "index.html" else os.path.getsize(os.path.join(R, f)) for f in sorted(chi)}
    if "--elenco" in sys.argv:
        for f, n in pesi.items():
            print(f"{n / 1e3:9.1f} kB  {f}   ({chi[f]})")
    grossi = [f for f, n in pesi.items() if n > MAX_UNO]
    lunghi = [f for f in pesi if len(f) > MAX_NOME]
    if len(pesi) > MAX_FILE or sum(pesi.values()) > MAX_TUTTO or grossi or lunghi:
        ferma(f"fuori dai limiti di itch.io: {len(pesi)} file, {sum(pesi.values()) / 1e6:.1f} MB, troppo grossi {grossi}, nomi troppo lunghi {lunghi}")
    if "--elenco" not in sys.argv:
        uscita = next((a for a in sys.argv[1:] if not a.startswith("-")), "hyperium-arena-live-itch.zip")
        # date fisse e ordine alfabetico: gli stessi file danno sempre lo stesso zip
        memoria = io.BytesIO()
        with zipfile.ZipFile(memoria, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            for f in pesi:
                info = zipfile.ZipInfo(f, (2026, 1, 1, 0, 0, 0))
                info.compress_type, info.external_attr = zipfile.ZIP_DEFLATED, 0o644 << 16
                z.writestr(info, pagina().encode() if f == "index.html" else open(os.path.join(R, f), "rb").read())
        with open(uscita, "wb") as o:
            o.write(memoria.getvalue())
        print(f"{uscita}: {os.path.getsize(uscita) / 1e6:.1f} MB")
    print(f"{len(pesi)} file, {sum(pesi.values()) / 1e6:.1f} MB da aperti (limiti di itch.io: {MAX_FILE} file, {MAX_TUTTO / 1e6:.0f} MB)")


if __name__ == "__main__":
    main()
