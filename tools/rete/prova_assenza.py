"""Due pagine vere collegate tra loro (un telefono dentro un riquadro come itch.io e un tablet sul sito): il telefono se ne va in vari modi
e il tablet deve accorgersene, avvisare e riprendere quando torna.

Uso: python3 tools/rete/prova_assenza.py [MODI...]    modi: sfondo copre chiude congela scade lascia; con «:itch» ospita il telefono
Servono playwright per Python con Chromium e il server PeerJS (npm i peer; PEERJS=/percorso/peerjs). Non si collega a internet.
"""
import functools
import http.server
import json
import os
import subprocess
import sys
import threading
import time

from playwright.sync_api import sync_playwright

R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
MODI = sys.argv[1:] or ["sfondo", "copre:itch", "chiude", "congela", "congela:itch", "scade", "lascia"]
# entro quanti secondi il tablet deve avvisare: congela = la pagina non risponde più, si vede dal silenzio (10 secondi)
ENTRO = {"sfondo": 5, "copre": 12, "chiude": 5, "congela": 16, "scade": 5, "lascia": 3}


class Sito(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        if not self.path.startswith("/itch"):
            return super().do_GET()
        # il gioco sta su un altro sito rispetto alla pagina, come su itch.io
        b = f"<!doctype html><meta name=viewport content='width=device-width'><body style='margin:0'><div id=q style='position:fixed;inset:0'><iframe id=f src='http://localhost:{PORTA}/index.html' allow='autoplay; fullscreen *; web-share' style='width:100%;height:100%;border:0'></iframe></div>".encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sito, directory=R))
PORTA = server.server_port
threading.Thread(target=server.serve_forever, daemon=True).start()
centralino = subprocess.Popen([os.environ.get("PEERJS", "peerjs"), "--host", "0.0.0.0", "--port", "9123", "--path", "/"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(3)
PRIMA = """globalThis.HYPERIUM_RETE={host:'127.0.0.1',port:9123,path:'/',secure:false,config:{iceServers:[]}};
try{localStorage.setItem('hyperium-lezione','si');localStorage.setItem('zenit-prova-2',JSON.stringify({qualita:'bassa'}))}catch{}
Object.defineProperty(Document.prototype,'hidden',{get(){return !!globalThis.__via},configurable:true}); globalThis.__nascondi=(v)=>{globalThis.__via=v;document.dispatchEvent(new Event('visibilitychange'))};"""
VEDE = "()=>{const e=document.getElementById('assente'),r=prova.gioco.rete;return {collegato:!!r?.collegato,uscito:!!r?.uscito,mio:r&&r.partita?.turno===r.lato,avviso:e.checkVisibility()?e.innerText.replace(/\\n+/g,' | '):''}}"


def apri(p, telefono, corto):
    b = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-features=WebRtcHideLocalIpsWithMdns"])
    c = b.new_context(viewport={"width": 861, "height": 407} if telefono else {"width": 900, "height": 600}, locale="it-IT", service_workers="block")
    c.add_init_script(PRIMA)
    if corto:  # 14 secondi di pazienza invece di 5 minuti: più degli 8 tra un tentativo e l'altro di chi si ricollega, altrimenti chi riprende rimette da parte prima che l'altro ritenti
        testo = open(R + "/src/motore/online.js", encoding="utf-8").read()
        assert "PAZIENZA = 5 * 60e3" in testo
        c.route("**/src/motore/online.js", lambda r: r.fulfill(body=testo.replace("PAZIENZA = 5 * 60e3", "PAZIENZA = 14e3"), content_type="text/javascript"))
    pg = c.new_page()
    pg.set_default_timeout(60000)
    pg.on("pageerror", lambda e: problemi.append(f"errore {e}"))
    pg.goto(f"http://127.0.0.1:{PORTA}/" + ("itch" if telefono else "index.html"))
    f = pg.wait_for_selector("#f").content_frame() if telefono else pg.main_frame
    f.wait_for_selector("body.pronto", state="attached")
    return b, pg, f


problemi = []


def aspetta(f, cosa, secondi):
    t = time.time()
    while time.time() - t < secondi:
        v = f.evaluate(VEDE)
        if cosa(v):
            return time.time() - t, v
        time.sleep(0.2)
    return None, f.evaluate(VEDE)


def prova(p, modo, ospita_telefono):
    nome = modo + (":itch" if ospita_telefono else "")
    male = lambda t: problemi.append(f"{nome}: {t}")
    T, S = apri(p, True, False), apri(p, False, modo == "scade")  # attesa corta solo sul tablet
    chi, altro = (T, S) if ospita_telefono else (S, T)
    chi[2].evaluate("()=>{document.getElementById('gOnline').click();document.getElementById('rCrea').click()}")
    chi[2].wait_for_function("()=>!document.getElementById('rAttesa').hidden")
    altro[2].evaluate("(c)=>{document.getElementById('gOnline').click();document.getElementById('rScrivi').value=c;document.getElementById('rForma').requestSubmit()}", chi[2].evaluate("()=>document.getElementById('rCodice').textContent"))
    for x in (T, S):
        x[2].wait_for_function("()=>prova.gioco.rete?.collegato&&prova.gioco.partita&&!prova.gioco.occupato")
    if modo == "scade":  # il conto alla rovescia parte solo se tocca all'avversario
        if S[2].evaluate("()=>prova.gioco.rete.partita.turno===prova.gioco.rete.lato"):
            S[2].evaluate("()=>prova.gioco.fai({tipo:'prendi',id:'mastodonte'})")
            S[2].wait_for_function("()=>prova.gioco.rete.partita.turno!==prova.gioco.rete.lato&&!prova.gioco.occupato")
    time.sleep(1.5)
    cdp = None
    if modo in ("sfondo", "scade"):
        T[2].evaluate("()=>__nascondi(true)")
    elif modo == "copre":
        T[1].evaluate("()=>{document.getElementById('q').style.display='none'}")
    elif modo == "chiude":
        T[1].close()
    elif modo == "congela":
        cdp = T[1].context.new_cdp_session(T[1])
        cdp.send("Debugger.enable")
        cdp.send("Debugger.pause")
    elif modo == "lascia":
        T[2].evaluate("()=>{const b=document.getElementById('esci');b.click();b.click()}")
    dopo, v = aspetta(S[2], lambda v: v["uscito"] if modo == "lascia" else v["avviso"], ENTRO[modo])
    if dopo is None:
        male(f"il tablet non se ne accorge in {ENTRO[modo]} secondi: {v}")
    else:
        print(f"{nome}: il tablet avvisa dopo {dopo:.1f} secondi. {v['avviso']}", flush=True)
    if modo == "scade":
        fuori, _ = aspetta(S[2], lambda v: not v["avviso"], 24)
        if fuori is None or not S[2].evaluate("()=>document.body.classList.contains('menu')&&!document.getElementById('rRiprendi').hidden"):
            male("la partita non è stata messa da parte")
        T[2].evaluate("()=>__nascondi(false)")
        S[2].evaluate("()=>document.getElementById('rRiprendi').click()")
    elif modo == "sfondo":
        T[2].evaluate("()=>__nascondi(false)")
    elif modo == "copre":
        T[1].evaluate("()=>{document.getElementById('q').style.display=''}")
    elif modo == "congela":
        cdp.send("Debugger.resume")
    if modo not in ("chiude", "lascia"):
        for chi_, f in (("tablet", S[2]), ("telefono", T[2])):
            t, v = aspetta(f, lambda v: v["collegato"] and not v["avviso"], 20)
            if t is None:
                male(f"dopo il ritorno il {chi_} non riprende: {v} {f.evaluate('()=>document.getElementById(\"rStato\").textContent')}")
            elif chi_ == "tablet":
                print(f"    ripresa dopo {t:.1f} secondi", flush=True)
    for x in (T, S):
        x[0].close()


try:
    with sync_playwright() as p:
        for m in MODI:
            prova(p, *(m.partition(":")[0], m.endswith(":itch")))
finally:
    centralino.kill()
print("\n".join(["PROBLEMI:"] + problemi) if problemi else "Tutto a posto.")
sys.exit(bool(problemi))
