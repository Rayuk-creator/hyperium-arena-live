"""Controlla che nessuno passi dentro pavimenti e coperture mentre si muove: camminate, salti, cadute, spinte, scale, voli.

Uso: python3 tools/motore/prova_movimenti.py [ARENE]   (di partenza 12 per luogo, più «Prima serata»)
Servono playwright per Python con Chromium (CHROME=/percorso per sceglierne uno). Per ogni passo possibile, in ogni modo di muoversi,
segue i piedi del campione punto per punto con le stesse funzioni del gioco: non devono mai stare sotto il pavimento né dentro una copertura.
Da lanciare dopo ogni modifica a `quota`, `volo`, `cima`, `percorri`, `salta`, `spingi`, MODI (src/motore/prova.js) o INGOMBRO.
"""
import functools
import http.server
import os
import sys
import threading

from playwright.sync_api import sync_playwright

RADICE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARENE = int(sys.argv[1]) if len(sys.argv) > 1 else 12


class Sito(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


CONTA = r"""async (arene) => {
  const G = await import(new URL('src/motore/geometria.js', location.href)), V = [0, 1, 2].map((i) => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)]);
  prova.ferma(); const E = prova.motore, k = E.pedine[0], n = {}, esempi = [], serata = E.serata, rc = (x) => [x >> 4, x & 15];
  const segna = (modo, sotto, dove) => { const x = n[modo] ||= { tratti: 0, dentro: 0, peggio: 0 }; x.tratti++; if (sotto > 1) { x.dentro++; if (sotto > x.peggio) { x.peggio = +sotto.toFixed(1); if (esempi.length < 12) esempi.push(modo + ': ' + dove + ' per ' + sotto.toFixed(1)); } } };
  for (let s = 0; s <= arene * 2; s++) {
    E.monta(s ? HyperiumArene.generaArena(s % 2 ? s : 100000 + s) : serata); const P = E.pianta;
    for (let x = 0; x < 256; x++) if ((x * 7 + s) % 29 === 0 && !P.copertura(...rc(x)) && !P.scale.has(x)) P.aggiungi(x, ['guscio', 'siepe', 'schiuma'][x % 3], 0);
    // quanto sta sotto i piedi il pavimento, o la copertura, nel punto p. aria: quanto ci si allarga intorno alle coperture
    const sopra = (p, aria) => { let alto = -99; for (let r = Math.max(0, Math.round((p.z + 415) / 55.4) - 1); r < 16; r++) { const z0 = G.centro(r, 0)[1]; if (z0 > p.z + 46) break; for (let c = 0; c < 16; c++) { const [cx, cz] = G.centro(r, c), dx = p.x - cx, dz = p.z - cz; if (Math.abs(dx) > 46) continue; const y = P.y(r, c); if (V.every(([u, v]) => Math.abs(dx * u + dz * v) < 31.99)) alto = Math.max(alto, y);
      const t = P.resta(r, c) > 0 ? P.copertura(r, c) : null, [w, h, q] = G.INGOMBRO[t] || [0, 0, 0]; if (!h) continue; const a = ['muretto', 'vetrata', 'maxischermo'].includes(t) ? P.angolo({ r, c, tipo: t }) : 0; if (Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < w / 2 + aria && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < q / 2 + aria) alto = Math.max(alto, y + h); } } return alto; };
    const guarda = (modo, dove, aria) => { let sotto = 0; for (const v of k.via) for (let i = 0; i <= 24; i++) { const f = i / 24, p = v.da.clone().lerp(v.a, f); p.y = prova.quota(v, f); sotto = Math.max(sotto, sopra(p, aria) - p.y); } segna(modo, sotto, `arena ${s}, ${dove}`); k.via = []; };
    const parti = (a) => { k.r = a >> 4; k.c = a & 15; k.via = []; k.pos.copy(E.centro(a)); };
    for (let a = 0; a < 256; a++) { if (P.bloccato(...rc(a))) continue; for (const d of G.DIREZIONI) {
      const [r, c] = G.vicino(...rc(a), d); if (!G.dentro(r, c) || P.bloccato(r, c)) continue; const b = r * 16 + c, su = P.lv[r][c] - P.lv[a >> 4][a & 15], scala = P.scale.get(a) === d;
      const modi = [...(su < 2 || scala ? ['muovi', 'scia', 'impulso', 'valzer'] : []), ...(su < 2 ? ['carica', 'espressa', 'portato'] : []), ...(su < 3 ? ['filo'] : []), ...(Math.abs(su) < 2 ? ['balzo'] : []), ...(su < 1 ? ['scivolata', 'muta', 'spinta'] : []), ...(su < 1 && su > -2 ? ['passo'] : [])];
      for (const m of modi) { parti(a); if (m === 'spinta') E.spingi(k, [a, b]); else E.percorri(k, [a, b], m); guarda(m, `da ${a} a ${b}, ${su} livelli`, 4); }
    }
    for (let b = 0; b < 256; b++) { const d = G.distanza(a, b); if (!d || P.bloccato(...rc(b))) continue; if (d < 3) { parti(a); E.salta(k, b, 'salto'); guarda('salto', `da ${a} a ${b}`, 4); } if (d < 13 && (a * 31 + b * 17) % 11 === 0) { parti(a); E.salta(k, b, 'riavvolgi'); guarda('riavvolgi', `da ${a} a ${b}`, 4); } } }
  }
  return { n, esempi };
}"""

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sito, directory=RADICE))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = br.new_page(viewport={"width": 640, "height": 400})
    pg.set_default_timeout(600000)
    pg.goto(f"http://127.0.0.1:{server.server_port}/index.html")
    pg.wait_for_selector("body.pronto", state="attached")
    v = pg.evaluate(CONTA, ARENE)
    br.close()
for modo, x in v["n"].items():
    print(f"{modo:10} {x['tratti']:7} tratti, dentro qualcosa {x['dentro']:6}, al massimo per {x['peggio']} pixel")
for e in v["esempi"]:
    print("  " + e)
sys.exit(any(x["dentro"] for x in v["n"].values()))
