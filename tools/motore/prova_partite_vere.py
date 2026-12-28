"""Gioca partite intere nel gioco vero (grafica, animazioni, riquadri), in ogni arena, e controlla che non si blocchi niente.

Uso: python3 tools/motore/prova_partite_vere.py [quante per arena, 2]
Servono playwright per Python con Chromium (CHROME=/percorso per sceglierne uno). Usa l'orologio a passi di tools/itch/immagini.py.
Per la squadra blu sceglie il computer Difficile, ma passando dal gioco come farebbe un giocatore: dopo la Carica preme «Attacca».
Controlla: partita finita, nessun errore nella pagina, ogni campione disegnato dove dicono le regole (anche in acqua).
"""
import functools
import http.server
import importlib.util
import os
import sys
import threading

from playwright.sync_api import sync_playwright

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sp = importlib.util.spec_from_file_location("immagini", os.path.join(R, "tools", "itch", "immagini.py"))
imm = importlib.util.module_from_spec(sp)
sp.loader.exec_module(imm)
GIOCA = """async([seme,arena,squadre])=>{ const {scegli}=await import(new URL('src/regole/computer.js',location.href).href); let z=seme; Math.random=()=>{z=(z*16807+11)%2147483647;return z/2147483647};
  document.querySelector('#gArena').value=arena; document.querySelector('#gSquadre').value=squadre; prova.motore.velocita=.2; prova.gioco.nuova(true); await F.passi(1); await F.finche(()=>!prova.gioco.occupato,30);
  const p=prova.gioco.partita, r={nome:p.pianta.mappa.nome,mosse:0,acqua:0,storti:0}; let ult='', fermo=0;
  while(p.fase!=='fine'&&fermo<900){ const st=JSON.stringify([p.fase,p.round,p.turno,p.attiva,p.azioni,p.pedine.map(q=>[q.r,q.c,q.integrita,q.fatto])]); fermo=st===ult?fermo+1:0; ult=st;
    if(prova.gioco.occupato||p.turno==='B'){ if(fermo>30) [...document.querySelectorAll('#azioni button')].find(b=>/^(Attacca|Attack)/.test(b.textContent)&&!b.disabled)?.click(); await F.passi(1/15,1/15); continue; }
    prova.gioco.fai(scegli(p)); r.mosse++; await F.passi(1/15,1/15);
    if(!prova.gioco.occupato) for(const k of prova.motore.pedine){ const q=p.pedine[k.i]; if(!q||q.r<0||k.via.length) continue; if(p.pianta.acqua(q.r,q.c)) r.acqua++; if(k.r!==q.r||k.c!==q.c||Math.abs(k.pos.y-p.pianta.y(q.r,q.c))>1) r.storti++; } }
  return {...r,fase:p.fase,round:p.round,punti:p.squadre.A.punti+' a '+p.squadre.B.punti}; }"""

if __name__ == "__main__":
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(imm.Sito, directory=R))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    male = 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        g = b.new_page(viewport={"width": 900, "height": 600})
        errori = []
        g.on("pageerror", lambda e: errori.append(str(e)))
        g.goto(f"http://127.0.0.1:{s.server_port}/index.html")
        g.wait_for_function("window.prova&&document.body.classList.contains('pronto')", timeout=120000)
        g.evaluate(imm.OROLOGIO)
        for arena in ("mercato", "caso", "serata"):
            for n in range(int(sys.argv[1]) if len(sys.argv) > 1 else 2):
                r = g.evaluate(GIOCA, [n * 7919 + 5, arena, "turno" if n % 2 else "caso"])
                bene = r["fase"] == "fine" and not errori and not r["storti"]
                male += not bene
                print("OK " if bene else "NO ", r, errori[:3])
                errori.clear()
        b.close()
    sys.exit(1 if male else 0)
