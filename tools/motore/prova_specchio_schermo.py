"""Gli errori di schermo, memoria e uso senza rete trovati nel controllo del 29 dicembre 2026, riprodotti nel gioco vero.

Uso: python3 tools/motore/prova_specchio_schermo.py [CARTELLA di un'altra copia del gioco, per vedere che cosa fallisce lì]
Serve playwright per Python con Chromium (CHROME=/percorso per sceglierne uno). Quelli delle regole sono in tools/regole/prova_specchio.mjs.
"""
import functools
import http.server
import os
import pathlib
import sys
import threading
import time

from playwright.sync_api import sync_playwright

RADICE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]).resolve()
RETE = {"ferma": False}  # ferma: il server accetta la richiesta e non risponde, come una rete pessima


class Sito(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        if RETE["ferma"]:
            time.sleep(25)
            return
        super().do_GET()


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sito, directory=RADICE))
server.daemon_threads = True
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{server.server_port}/index.html"
male = []


def esito(nome, bene, che=""):
    print("  ok  " if bene else "ERRORE", nome, che)
    if not bene:
        male.append(nome)


def pronto(g):
    g.wait_for_function("window.prova&&document.body.classList.contains('pronto')", timeout=180000)


# una partita in due con questi campioni, schierata; poi li si mette dove serve
PREPARA = """async([ordine,arena])=>{ const g=prova.gioco, via=(ms)=>new Promise(r=>setTimeout(r,ms)), pronto=async()=>{ while(g.occupato) await via(30); }; prova.motore.velocita=.02; document.querySelector('#gSquadre').value='turno'; document.querySelector('#gArena').value=arena; g.nuova(false); await via(300); await pronto();
  for(const id of ordine){ await g.fai({tipo:'prendi',id}); await pronto(); } const p=g.partita; for(const id of ['zefirax','noctelia']){ await g.fai({tipo:'sponsor',id}); await pronto(); }
  while(p.fase==='schieramento'){ const i=p.daFare(p.turno)[0], k=p.posti[p.turno].find(x=>p.libero(x)); await g.fai({tipo:'schiera',i,r:k>>4,c:k&15}); await pronto(); } return p.fase; }"""
SQUADRE = ["vedova-di-seta", "campana-di-schiuma", "scia-dolce", "serra-viva", "mastodonte", "lupo-rovente", "lanterna-palude", "riavvolgitore"]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    errori = []

    def pagina(lingua="it", **x):
        c = b.new_context(viewport={"width": 900, "height": 600}, locale=lingua, **x)
        g = c.new_page()
        g.on("pageerror", lambda e: errori.append(str(e)))
        return c, g

    # ---------- caricamento ----------
    c, g = pagina(service_workers="block")
    g.add_init_script("""addEventListener('DOMContentLoaded',()=>{ window.passi_=[]; new MutationObserver(()=>passi_.push(parseFloat(document.getElementById('barra').style.width))).observe(document.getElementById('barra'),{attributes:true}); })""")
    g.goto(URL)
    pronto(g)
    l = g.evaluate("passi_")
    esito("La barra di caricamento arriva a 100 solo alla fine", max(l) <= 100.01 and abs(l[-1] - 100) < 0.01, f"{len(l)} passi, l'ultimo a {l[-1]:.0f}%")

    # ---------- partita: schiuma sotto il doppione e sotto un'area ----------
    g.evaluate(PREPARA, [SQUADRE, "serata"])
    r = g.evaluate("""async()=>{ const p=prova.gioco.partita, E=prova.motore, N=16, id=(x)=>p.pedine.findIndex(q=>q.id===x), P=p.pianta; let k=-1; for(let i=100;i<200;i++){ const r=i>>4,c=i&15; if(p.libero(i)&&!P.tipi(r,c).length&&P.lv[r][c]===0&&p.libero(i+1)&&P.lv[r][c+1]===0&&!P.tipi(r,c+1).length){ k=i; break; } }
      const v=id('vedova-di-seta'), t=id('campana-di-schiuma');
      P.aggiungi(k,'schiuma',t); p.pedine[v].doppione=k; p.aree.push({tipo:'fioritura',i:id('serra-viva'),k:k+1,celle:[k,k+1]}); E.sincronizza(p); const alto=()=>{ const l=[]; prova.scena.traverse(o=>{ if(o.material?.uniforms?.uTempo&&o.material.fragmentShader?.includes('437.5')) l.push(o.parent.position.y); }); return l; };
      const terra=()=>{ const l=[]; prova.scena.traverse(o=>{ if(o.material?.map&&o.geometry?.type==='PlaneGeometry'&&o.material.alphaTest===.5&&o.renderOrder===2){ const c=E.centro(k); if(Math.hypot(o.position.x-c.x,o.position.z-c.z)<2) l.push(o.position.y-c.y); } }); return l; };
      const su=alto()[0], terraSu=terra()[0]; P.togli(k); E.sincronizza(p); const giu=alto()[0], terraGiu=terra()[0], pav=E.centro(k).y; p.pedine[v].doppione=-1; p.aree.length=0; E.sincronizza(p); return {su,giu,pav,terraSu,terraGiu,resta:alto().length}; }""")
    esito("Rotto il blocco di schiuma, il doppione e l'area scendono con il pavimento", abs(r["giu"] - r["pav"]) < 2 and abs(r["su"] - r["pav"] - 32) < 2 and abs(r["terraGiu"] - r["terraSu"]) < 0.1 and r["resta"] == 0, str(r))

    # ---------- parapetto danneggiato ----------
    g.evaluate("prova.gioco.menu()")
    g.evaluate(PREPARA, [SQUADRE, "mercato"])
    t = g.evaluate("""async()=>{ const g=prova.gioco,p=g.partita,P=p.pianta, via=(ms)=>new Promise(r=>setTimeout(r,ms)); const i=p.daFare(p.turno)[0]; await g.fai({tipo:'attiva',i}); while(g.occupato) await via(20);
      let o=P.oggetti.find(x=>x.tipo==='muretto'); const q=p.pedine[i]; const l=[]; const avv=document.getElementById('avviso'); const m=new MutationObserver(()=>l.push(avv.textContent)); m.observe(avv,{childList:true,characterData:true,subtree:true});
      for(const x of P.oggetti.filter(y=>y.tipo==='muretto')){ for(let k=0;k<256;k++){ if(!p.libero(k)) continue; [q.r,q.c]=[k>>4,k&15]; const t=p.tiroCopertura(i,x.r*16+x.c); if(!t.no){ o=x; k=999; } } if(!p.tiroCopertura(i,o.r*16+o.c).no) break; }
      p.squadre.A.hype=p.squadre.B.hype=0; p.caso=()=>.7; await g.fai({tipo:'attacca',k:o.r*16+o.c}); while(g.occupato) await via(20); await via(50); m.disconnect(); return l.filter(x=>/anneggiat/.test(x)); }""")
    esito("«Danneggiato parapetto», non «Danneggiata»", len(t) > 0 and all(x.startswith("Danneggiato parapetto") for x in t), str(t[:1]))

    # ---------- il Consiglio nello schieramento guarda l'esagono giusto ----------
    g.evaluate("prova.gioco.menu()")
    r = g.evaluate("""async()=>{ const g=prova.gioco, via=(ms)=>new Promise(r=>setTimeout(r,ms)), pronto=async()=>{ do await via(40); while(g.occupato||g.partita.turno==='B'); }; document.querySelector('#gSquadre').value='caso'; document.querySelector('#gArena').value='serata'; g.nuova(true); await via(300); await pronto(); while(g.partita.fase==='sponsor'){ await g.fai({tipo:'sponsor',id:g.partita.squadre.B.sponsor==='zefirax'?'noctelia':'zefirax'}); await pronto(); }
      g.chiediConsiglio(); await via(60); const a=g.dritta.a, c=prova.motore.centro(a.r*16+a.c); return {fase:g.partita.fase, atteso:[c.x*.85,c.z*.72], guarda:[prova.vista.xA,prova.vista.zA]}; }""")
    esito("Il Consiglio, nello schieramento, inquadra l'esagono consigliato", r["fase"] == "schieramento" and all(abs(x - y) < 1 for x, y in zip(r["atteso"], r["guarda"])), str(r))

    # ---------- uscire mentre si caricano i campioni ----------
    # si esce esattamente al terzo campione: contando i millesimi, su un computer lento erano già arrivati tutti e la prova falliva senza un errore vero
    n = g.evaluate("""async()=>{ const g=prova.gioco, E=prova.motore; g.menu(); await prova.motore.provaLibera(); const via=(ms)=>new Promise(r=>setTimeout(r,ms)); document.querySelector('#gSquadre').value='caso'; let dentro=0; const vera=E.creaPedina; E.creaPedina=async(...a)=>{ const k=await vera(...a); if(!dentro&&E.pedine.length>=3){ dentro=E.pedine.length; g.menu(); } return k; }; g.nuova(false); for(let i=0;i<600&&!dentro;i++) await via(50); await via(700); E.creaPedina=vera; return [dentro,E.pedine.length]; }""")
    esito("Tornando al menu durante il caricamento non restano campioni in arena", n[0] >= 1 and n[0] < 8 and n[1] == 0, f"caricati {n[0]}, rimasti {n[1]}")

    # ---------- memoria video dopo tante partite ----------
    # orfani: forme e materiali di campioni usciti dall'arena e mai liberati. Gli ultimi 8 campioni usciti tengono apposta i loro materiali (togliPedina in prova.js), le forme no
    r = g.evaluate("""async()=>{ const g=prova.gioco, via=(ms)=>new Promise(r=>setTimeout(r,ms)), forme=new Set(), materie=new Set(), segui=(l,x)=>{ if(x&&!l.has(x)){ l.add(x); x.addEventListener('dispose',()=>l.delete(x)); } };
      const ora=(f)=>prova.scena.traverse(o=>{ if(o.geometry) f(forme,o.geometry); for(const m of [o.material,o.customDepthMaterial]) if(m) f(materie,m); });
      for(let i=0;i<8;i++){ document.querySelector('#gSquadre').value='caso'; g.nuova(false); await via(200); while(g.occupato) await via(30); prova.motore.pedine.forEach(k=>prova.motore.mostraPedina(k,true)); prova.disegna(performance.now()/1000,1/60); ora(segui); }
      const qui=[new Set(),new Set()]; ora((l,x)=>qui[l===forme?0:1].add(x)); return [[...forme].filter(x=>!qui[0].has(x)).length,[...materie].filter(x=>!qui[1].has(x)).length]; }""")
    esito("Dopo otto partite la memoria video non si riempie dei campioni usciti", r[0] == 0 and r[1] <= 40, f"forme rimaste {r[0]}, materiali {r[1]}")

    # ---------- linea di mira ----------
    r = g.evaluate("""()=>{ const M=prova.render.info.memory, f=prova.motore.fx, v=(x)=>new prova.THREE.Vector3(x,60,0); f.linea(v(0),v(500),0xffffff); prova.disegna(performance.now()/1000,1/60); const uno=M.geometries; f.linea(v(0),v(900),0xffffff); prova.disegna(performance.now()/1000,1/60); const due=M.geometries; f.linea(null); return [uno,due]; }""")
    esito("La linea di mira usa una forma sola per tutti i trattini", r[0] == r[1], str(r))

    # ---------- telecronaca, musica, online ----------
    r = g.evaluate("""async()=>{ prova.gioco.menu(); const via=(ms)=>new Promise(r=>setTimeout(r,ms)); location.hash='%E0%A4%A'; let e=''; const f=(x)=>{e=x.message}; addEventListener('error',f); document.getElementById('gOnline').click(); await via(50); removeEventListener('error',f); const aperto=!document.getElementById('rete').hidden; document.getElementById('rIndietro').click(); history.replaceState(null,'',location.pathname); return {aperto,e}; }""")
    esito("Un indirizzo rovinato dopo # non blocca il salotto online", r["aperto"] and not r["e"], str(r))
    errori[:] = [x for x in errori if "URI" not in x]
    c.close()

    # ---------- inglese ----------
    c, g = pagina("en-US", service_workers="block")
    g.goto(URL)
    pronto(g)
    t = g.evaluate("""async()=>{ const L=await import('./src/motore/lingua.js'); const f=L.motivo||((x)=>L.D(x.toLowerCase())); return ['Rincorsa','Vapore','Dietro Okoro Varr','Più in alto'].map(f).concat(L.D('Le due partite non coincidono: la partita online non può continuare')); }""")
    esito("In inglese i motivi dei dadi e l'errore dell'online sono in inglese", t == ["running start", "vapor", "behind Okoro Varr", "higher ground", "The two games do not match: the online game cannot go on"], str(t))
    c.close()

    # ---------- senza rete, dopo che il browser ha spento il service worker ----------
    c, g = pagina()
    g.goto(URL)
    pronto(g)
    g.wait_for_function("async()=>{ const c=await caches.open('hyperium-arena-live'); return (await c.keys()).length>40; }", timeout=60000)
    g.wait_for_timeout(1500)
    RETE["ferma"] = True
    g.goto(URL, wait_until="commit")
    pronto(g)
    s = c.new_cdp_session(g)
    s.send("ServiceWorker.enable")
    s.send("ServiceWorker.stopAllWorkers")
    g.wait_for_timeout(700)
    ms = g.evaluate("async()=>{ const t=performance.now(); const u=(await (await caches.open('hyperium-arena-live')).keys()).map(x=>x.url).find(x=>/campioni\\/.*png$/.test(x)); const r=await Promise.race([fetch(u).then(r=>r.ok),new Promise(r=>setTimeout(()=>r(false),12000))]); return r?performance.now()-t:-1; }")
    esito("Rete bloccata e service worker riacceso: i file arrivano subito dalla copia", 0 <= ms < 1500, f"{ms:.0f} ms" if ms >= 0 else "più di 12 secondi")
    RETE["ferma"] = False
    g.goto(URL)
    pronto(g)
    g.wait_for_timeout(800)
    resta = g.evaluate("async()=>!!(await (await caches.open('hyperium-arena-live')).match('./senza-rete'))")
    esito("Tornata la rete, si riparte dalla rete", not resta)
    c.close()
    b.close()

esito("Nessun errore nella pagina", not errori, str(errori[:3]) if errori else "")
print("Tutto a posto" if not male else f"{len(male)} cose non passano")
sys.exit(1 if male else 0)
