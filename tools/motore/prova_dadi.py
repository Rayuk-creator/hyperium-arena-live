"""Partite intere nel gioco vero: i dadi disegnati nel pannello, il danno scritto e la vita mostrata devono essere quelli calcolati dalle regole.

Uso: python3 tools/motore/prova_dadi.py [PARTITE] [ID]   (5 partite circa 5 minuti; ID: il campione da dare alla squadra A, di partenza occhio-cremisi)
Serve playwright per Python (CHROME=/percorso per scegliere il browser). La squadra A la muove un giocatore automatico, la B è il computer del gioco.
La scena 3D non si disegna (senza scheda grafica sarebbe lentissima): pannelli, animazioni e tempi sono quelli veri.
"""
import difflib
import functools
import http.server
import json
import os
import pathlib
import re
import sys
import threading
import time

from playwright.sync_api import sync_playwright

RADICE = pathlib.Path(__file__).resolve().parents[2]
PARTITE = int(sys.argv[1]) if len(sys.argv) > 1 else 5
CHI = sys.argv[2] if len(sys.argv) > 2 else "occhio-cremisi"


class Sito(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


GIOCA = r"""async ([n, chi]) => {
  const { Partita } = await import('/src/regole/partita.js'), { scegli } = await import('/src/regole/computer.js'), g = prova.gioco, $ = (x) => document.getElementById(x), dorme = (ms) => new Promise((f) => setTimeout(f, ms));
  const R = window.__R = { regole: [], schermo: [], vitaDiversa: 0, controlli: 0, partite: 0, finito: false }, vero = Partita.prototype.fai;
  prova.render.render = () => {}; prova.motore.velocita = 0.02;
  Partita.prototype.fai = function (a) { const ev = vero.call(this, a); if (this !== g.partita) return ev; /* la pagella rifà la partita dal registro: quei tiri non sono sullo schermo */ for (const e of ev) if (e.tipo === 'attacco') R.regole.push({ chi: this.pedine[e.i].id, arma: e.arma.nome, A: [...e.A], D: [...e.D], danno: e.danno }); return ev; };
  const punti = (r) => [...(r?.querySelectorAll('.dadi b') || [])].map((b) => (b.style.backgroundImage.match(/radial-gradient/g) || []).length);
  new MutationObserver(() => { const f = $('tiro').querySelector('.esito'); if (!f || f.dataset.letto || !f.textContent.trim()) return; f.dataset.letto = 1; const [a, d] = $('tiro').querySelectorAll('.riga'); R.schermo.push({ A: punti(a), D: punti(d), testo: f.textContent }); }).observe($('tiro'), { subtree: true, childList: true, characterData: true });
  setInterval(() => { const b = $('azioni').querySelector('button'); if (/has reached|arrivat|davanti/i.test($('cosa').innerText) && b) b.click(); }, 60); // la Carica si ferma davanti al nemico e aspetta «Attacca»
  $('gSquadre').value = 'turno';
  for (let k = 0; k < n; k++) {
    g.nuova(true); await dorme(500);
    while (g.partita.fase !== 'fine') {
      const p = g.partita; if (g.occupato || p.turno !== 'A') { await dorme(8); continue; }
      if (p.fase === 'attivazioni') { R.controlli++; p.pedine.forEach((x, i) => { if (!x.ko && g.vita[i] !== x.integrita) R.vitaDiversa++; }); }
      await g.fai(p.fase === 'scelta' && p.liberi().includes(chi) ? { tipo: 'prendi', id: chi } : scegli(p, 'normale'));
    } while (g.occupato) await dorme(8); R.partite++; // l'ultimo attacco può chiudere la partita: si aspetta di averlo visto
  }
  await dorme(1500); R.finito = true;
}"""

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sito, directory=RADICE))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = br.new_page(viewport={"width": 320, "height": 300})
    errori = []
    pg.on("pageerror", lambda e: errori.append(str(e)))
    pg.goto(f"http://127.0.0.1:{server.server_port}/index.html")
    pg.wait_for_selector("body.pronto", state="attached", timeout=180000)
    pg.evaluate("([f, a]) => { (0, eval)('(' + f + ')')(a); }", [GIOCA, [PARTITE, CHI]])
    quanti, da = -1, time.time()
    while True:
        time.sleep(5)
        r = pg.evaluate("window.__R")
        if errori or (r and r["finito"]):
            break
        if r and len(r["regole"]) != quanti:
            quanti, da = len(r["regole"]), time.time()
        elif time.time() - da > 120:
            errori.append("partita ferma da 2 minuti")
            break
    br.close()

if not r:
    sys.exit(f"La partita non è partita: {errori}")
def danno(testo):
    n = re.search(r"\d+", testo)
    return int(n.group()) if n else 0


a = [(tuple(x["A"]), tuple(x["D"]), x["danno"]) for x in r["regole"]]
b = [(tuple(x["A"]), tuple(x["D"]), danno(x["testo"])) for x in r["schermo"]]
uguali = 0
for cosa, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if cosa == "equal":
        uguali += i2 - i1
    else:
        print("DIVERSO", json.dumps({"regole": r["regole"][i1:i2], "schermo": r["schermo"][j1:j2]}, ensure_ascii=False))
suoi = [x for x in r["regole"] if x["chi"] == CHI]
print(f"{r['partite']} partite, {uguali} tiri uguali su {len(a)}, vita diversa {r['vitaDiversa']} volte su {r['controlli']} controlli. {CHI}: {len(suoi)} colpi, {sum(x['danno'] > 0 for x in suoi)} a segno, {sum(x['danno'] for x in suoi)} danni. Errori: {errori or 'nessuno'}")
sys.exit(bool(errori or uguali != len(a) or len(a) != len(b) or r["vitaDiversa"]))
