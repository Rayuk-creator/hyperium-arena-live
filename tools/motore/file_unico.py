"""Fa la prova in UN SOLO file HTML, da aprire con un doppio clic sul PC (senza server e senza internet).

Uso: python3 tools/motore/file_unico.py USCITA.html
Serve esbuild (npx lo scarica da solo). Immagini e dati finiscono dentro la pagina.
"""
import base64
import glob
import json
import os
import re
import subprocess
import sys

R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
Z = "assets/arene/studio-zenit/"
os.chdir(R)
js = subprocess.run(["npx", "--yes", "esbuild@0.25.0", "src/motore/prova.js", "--bundle", "--format=iife", "--minify-whitespace", "--charset=utf8",
                     "--legal-comments=inline", "--alias:three=./lib/three/three.module.js"], check=True, capture_output=True, text=True).stdout
dati = {f: json.load(open(f, encoding="utf-8")) for f in [Z + "prima-serata.json", "dati/texture.json", "dati/campioni.json"]}
png = [*glob.glob("assets/sponsor/*.png"), *glob.glob("assets/sprites/crisalide/guscio/guscio*.png"), "dati/texture.png", "dati/nodus.png", "dati/bandiera.png", "dati/facciata.png", *glob.glob("dati/campioni/*.png"), *glob.glob("dati/ritratti/*.png"), Z + "siepe/siepe.png", Z + "siepe/siepe-rovinata.png", Z + "schiuma/schiuma.png", Z + "schiuma/schiuma-rovinata.png", Z + "decorazioni/riflettore/riflettore.png",
       Z + "decorazioni/drone-telecamera/rotations/small_flying_broadcast_camera.png", "assets/sprites/lanterna-palude/drone-lanterna/rotations/big_round_glass_globe_on_top_g.png", *glob.glob(Z + "decorazioni/tribune/tribuna-*.png"),
       *glob.glob(Z + "coperture/vetrata/vetrata-*.png")]
# tutte le immagini e i dati che il gioco usa, secondo lo strumento dello zip: se qui ne manca una il file non parte
elenco = subprocess.run([sys.executable, "tools/itch/fai_zip.py", "--elenco"], check=True, capture_output=True, text=True).stdout
servono = {m[1] for m in re.finditer(r"kB  (\S+\.(?:png|json))", elenco)}
mancano = servono - set(png) - set(dati)
assert not mancano, f"mancano nel file unico: {sorted(mancano)}"
for f in png:
    dati[f] = "data:image/png;base64," + base64.b64encode(open(f, "rb").read()).decode()
chiudi = lambda s: s.replace("</script", "<\\/script")
html = open("index.html", encoding="utf-8").read()
html, n = re.subn(r'<script src="src/arene/generatore.js">.*?(?=</body>)', lambda _: "".join(
    f"<script>{chiudi(s)}</script>\n" for s in (open("lib/peerjs/peerjs.min.js", encoding="utf-8").read(), open("src/arene/generatore.js", encoding="utf-8").read(), "globalThis.DATI=" + json.dumps(dati, ensure_ascii=False), js)), html, flags=re.S)
assert n == 1
# in un file solo niente app da installare; i caratteri entrano nella pagina
html = re.sub(r'<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>', "", html)
html = re.sub(r"url\((lib/chakra-petch/[^)]+)\)", lambda m: "url(data:font/woff2;base64," + base64.b64encode(open(m[1], "rb").read()).decode() + ")", html)
open(sys.argv[1], "w", encoding="utf-8").write(html)
print(sys.argv[1], round(os.path.getsize(sys.argv[1]) / 1e6, 1), "MB")
