"""Controlla che i colpi da lontano scavalchino coperture e gradini, sulle forme vere in 3D e con l'arco usato dal gioco.

Uso: python3 tools/motore/prova_colpi.py [ARENE]   (di partenza 40, metà per luogo, più «Prima serata»)
Servono playwright per Python con Chromium (CHROME=/percorso per sceglierne uno). Prova tutte le coppie di esagoni che si vedono,
da 2 a 16 esagoni di distanza (la gittata lunga di Reel-9 e Ysolde), dal petto e dalla punta dell'arma: la traiettoria, punto per punto, non deve entrare in una copertura in un maxischermo né nel pavimento.
Da lanciare dopo ogni modifica a `arco`, `curva` o alle misure in INGOMBRO.
"""
import functools
import http.server
import os
import sys
import threading

from playwright.sync_api import sync_playwright

RADICE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARENE = int(sys.argv[1]) if len(sys.argv) > 1 else 40


class Sito(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


CONTA = r"""async (arene) => {
  const { INGOMBRO } = await import(new URL('src/motore/geometria.js', location.href)), { curva, pezziRaggio, nodo } = await import(new URL('src/motore/effetti.js', location.href));
  prova.ferma(); const E = prova.motore, serata = E.serata, n = { tiri: 0, alzati: 0, alMassimo: 0, coperture: 0, pavimento: 0, peggioC: 0, peggioP: 0, esempi: [] };
  for (let s = 0; s <= arene; s++) {
    E.monta(s ? HyperiumArene.generaArena(s % 2 ? s : 100000 + s) : serata); const P = E.pianta; for (let k = 0; k < 256; k++) if ((k * 7 + s) % 31 === 0 && !P.copertura(k >> 4, k & 15) && !P.scale.has(k)) P.aggiungi(k, ['guscio', 'siepe', 'schiuma'][k % 3], 0); // qualche guscio di Tibor, siepe di Nerine e blocco di Thessa, sparsi
    const C = Array.from({ length: 256 }, (_, k) => E.centro(k)), ost = [];
    C.forEach((v, k) => { const r = k >> 4, c = k & 15, t = P.copertura(r, c), m = P.resta(r, c) > 0 && INGOMBRO[t]; if (m && m[1]) ost.push({ t, x: v.x, z: v.z, y0: v.y, y1: v.y + m[1], w: m[0] / 2, p: m[2] / 2, a: ['muretto', 'vetrata', 'maxischermo'].includes(t) ? P.angolo({ r, c, tipo: t }) : 0 }); });
    for (let a = 0; a < 256; a++) for (let b = 0; b < 256; b++) {
      if (a === b || P.bloccato(a >> 4, a & 15) || P.bloccato(b >> 4, b & 15)) continue;
      const A = C[a].clone(), B = C[b].clone(), l = Math.hypot(A.x - B.x, A.z - B.z); if (l < 100 || (l > 525 && (a * 13 + b * 7) % 5) || !P.vista(a, b).libera) continue;
      A.y += 44; B.y += 44; if ((a + b) % 2) A.copy(E.uscita(A, B)); const alza = E.arco(A, B); n.tiri++; if (alza > 0) n.alzati++; if (alza >= E.ARCO_MASSIMO) n.alMassimo++;
      let c = 0, g = 0, chi = '';
      const lp = Math.hypot(B.x - A.x, B.z - A.z), pezzi = pezziRaggio(A, B, alza), su = (f) => A.y + (B.y - A.y) * f + alza * curva(f, lp); let q = 0; // il raggio com'è disegnato: pezzi dritti tra un nodo e l'altro
      for (let i = 1, tot = Math.ceil(l / 2); i < tot; i++) {
        const f = i / tot, x = A.x + (B.x - A.x) * f, z = A.z + (B.z - A.z) * f; while (nodo((q + 1) / pezzi) < f) q++; const f0 = nodo(q / pezzi), f1 = nodo((q + 1) / pezzi), y = su(f0) + (su(f1) - su(f0)) * (f - f0) / (f1 - f0);
        for (const o of ost) { const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz < 1300 && y > o.y0 && y < o.y1 && Math.abs(dx * Math.cos(o.a) - dz * Math.sin(o.a)) < o.w && Math.abs(dx * Math.sin(o.a) + dz * Math.cos(o.a)) < o.p && o.y1 - y > c) { c = o.y1 - y; chi = o.t; } }
        let d = 1e9, y0 = 0; for (const v of C) { const q = (x - v.x) ** 2 + (z - v.z) ** 2; if (q < d) { d = q; y0 = v.y; } } g = Math.max(g, y0 - y);
      }
      if (c) { n.coperture++; n.peggioC = Math.max(n.peggioC, c); if (n.esempi.length < 5) n.esempi.push(`arena ${s}, da ${a} a ${b}: ${chi} per ${c.toFixed(1)}`); }
      if (g > 0) { if (n.esempi.length < 8) n.esempi.push(`arena ${s}, da ${a} a ${b}: pavimento per ${g.toFixed(1)}, arco ${alza.toFixed(0)}, livelli ${P.lv[a >> 4][a & 15]} e ${P.lv[b >> 4][b & 15]}, distanza ${lp.toFixed(0)}`); n.pavimento++; n.peggioP = Math.max(n.peggioP, g); }
    }
  }
  return n;
}"""

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sito, directory=RADICE))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = br.new_page(viewport={"width": 640, "height": 400})
    pg.set_default_timeout(180000)
    pg.goto(f"http://127.0.0.1:{server.server_port}/index.html")
    pg.wait_for_selector("body.pronto", state="attached")
    n = pg.evaluate(CONTA, ARENE)
    br.close()
print(f"{n['tiri']} tiri su {ARENE + 1} arene, {n['alzati']} con l'arco, {n['alMassimo']} all'altezza massima.")
print(f"Dentro una copertura: {n['coperture']} (al massimo {n['peggioC']:.1f} pixel sotto la cima). Dentro il pavimento: {n['pavimento']} (al massimo {n['peggioP']:.1f} pixel).")
for e in n["esempi"]:
    print("  " + e)
sys.exit(bool(n["coperture"] or n["pavimento"]))
