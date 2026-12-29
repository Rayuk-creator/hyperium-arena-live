"""Tutto il codice del gioco in una pagina HTML sola, da leggere e copiare: ogni file con il suo pulsante «Copia», più «Copia tutto».

Uso: python3 tools/motore/codice_html.py USCITA.html
Ci sono i file scritti per il gioco (pagina, regole, motore, online, dati di testo). Immagini e librerie di altri (Three.js, PeerJS) no: sono solo elencate.
Per giocare senza internet serve invece il file unico: python3 tools/motore/file_unico.py USCITA.html
"""
import html
import os
import subprocess
import sys

R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
tutti = subprocess.run(["git", "-C", R, "ls-files"], check=True, capture_output=True, text=True).stdout.split("\n")
GRUPPI = [("La pagina", ["index.html", "sw.js", "manifest.webmanifest"]), ("Regole (senza grafica)", [f for f in tutti if f.startswith("src/regole/")]), ("Arene", [f for f in tutti if f.startswith("src/arene/")]),
          ("Motore, grafica e schermate", [f for f in tutti if f.startswith("src/motore/")]), ("Partita online", [f for f in tutti if f.startswith("src/rete/")]),
          ("Dati", ["dati/campioni.json", "dati/texture.json", "assets/arene/studio-zenit/prima-serata.json"])]
fatti, corpo, indice, n, righe = 0, [], [], 0, 0
for gruppo, file in GRUPPI:
    corpo.append(f"<h2>{html.escape(gruppo)}</h2>")
    for f in file:
        t = open(os.path.join(R, f), encoding="utf-8").read()
        q = t.count("\n") + 1
        righe += q
        n += 1
        corpo.append(f'<details id="f{n}"><summary>{html.escape(f)} <small>{q} righe, {len(t.encode()) / 1000:.0f} kB</small></summary><button data-n="{n}">Copia questo file</button><pre data-file="{html.escape(f)}">{html.escape(t)}</pre></details>')
fuori = [f for f in tutti if f.startswith("lib/") and f.endswith(".js")]
pagina = f"""<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hyperium: Arena Live, il codice</title>
<style>:root{{color-scheme:dark}}body{{margin:0;background:#060a14;color:#e6edf7;font:16px/1.5 system-ui,sans-serif}}main{{max-width:1000px;margin:auto;padding:20px 16px 90px}}h1{{margin:0;line-height:1.15}}h2{{margin:28px 0 8px;font-size:19px;color:#3ee0d0}}p,small{{color:#9fb0c9}}details{{border:1px solid #33415f;border-radius:6px;margin:6px 0;background:#131a2e}}summary{{padding:12px;cursor:pointer;overflow-wrap:anywhere}}button{{font:inherit;min-height:46px;padding:0 16px;border:0;border-radius:6px;background:#3ee0d0;color:#04211e;font-weight:600}}details button{{margin:0 12px 10px}}pre{{margin:0;padding:12px;overflow:auto;max-height:70vh;background:#0b1120;font:13px/1.45 ui-monospace,Menlo,Consolas,monospace;tab-size:2;user-select:text;-webkit-user-select:text}}#su{{position:fixed;left:0;right:0;bottom:0;padding:10px 16px;background:#131a2efa;border-top:1px solid #33415f;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap}}</style></head><body><main>
<h1>Hyperium: Arena Live</h1><p>Tutto il codice scritto per il gioco: {n} file, {righe} righe. Tocca un file per leggerlo e copiarlo, oppure copia tutto insieme: ogni file comincia con il suo nome.</p>
<p>Non ci sono le immagini, perché non sono testo, e le librerie di altri: {html.escape(", ".join(fuori))}. Con questi file e il repository il gioco è completo.</p>
{"".join(corpo)}</main><div id="su"><button id="tutto">Copia tutto il codice</button><span id="detto" role="status"></span></div>
<script>const detto=document.getElementById('detto'),pre=[...document.querySelectorAll('pre')];
async function copia(t,nome){{let ok=true;try{{await navigator.clipboard.writeText(t)}}catch{{const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;opacity:0';document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}}detto.textContent=ok?`Copiato: ${{nome}}`:'Non riesco a copiare: tieni premuto sul testo e scegli «Seleziona tutto»'}}
document.onclick=(e)=>{{const n=e.target.dataset?.n;if(n){{const p=document.querySelector(`#f${{n}} pre`);copia(p.textContent,p.dataset.file)}}}};
document.getElementById('tutto').onclick=()=>copia(pre.map((p)=>`===== ${{p.dataset.file}} =====\\n${{p.textContent}}`).join('\\n\\n'),`tutti i ${{pre.length}} file`);</script></body></html>
"""
open(sys.argv[1], "w", encoding="utf-8").write(pagina)
print(sys.argv[1], n, "file,", righe, "righe,", round(os.path.getsize(sys.argv[1]) / 1e6, 2), "MB")
