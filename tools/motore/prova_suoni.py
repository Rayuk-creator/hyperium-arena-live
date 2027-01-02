"""Prova che l'audio riparta da solo quando il telefono lo interrompe, e che i suoni si sentano davvero.

Casi: primo tocco col dito, pagina dentro il riquadro di un altro sito, pagina dichiarata nascosta mentre la si tocca, audio chiuso, audio «in funzione» ma fermo, pausa e ritorno.
Uso: python3 tools/motore/prova_suoni.py
Servono playwright per Python con Chromium (CHROME=/percorso per sceglierne uno).
"""
import functools
import http.server
import os
import sys
import threading

from playwright.sync_api import sync_playwright

R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
male = []


class Muto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


class Riquadro(http.server.BaseHTTPRequestHandler):
    """una pagina di un altro sito con il gioco dentro, come itch.io e la pagina privata"""

    def log_message(self, *a):
        pass

    def do_GET(self):
        self.send_response(200)
        self.send_header("content-type", "text/html")
        self.end_headers()
        self.wfile.write(f'<body style="margin:0"><iframe sandbox="allow-scripts allow-same-origin" style="border:0;width:100vw;height:100vh" src="{SITO}"></iframe>'.encode())


def serve(chi):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), chi)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s.server_port


SITO = f"http://127.0.0.1:{serve(functools.partial(Muto, directory=R))}/index.html"
FUORI = f"http://localhost:{serve(Riquadro)}/"


def controlla(cosa, vero, extra=""):
    print(("ok   " if vero else "MALE ") + cosa, extra, flush=True)
    if not vero:
        male.append(cosa)


# quanto esce davvero: il pezzo più forte mentre si chiede un suono, con la musica spenta
MISURA = """async (nome) => { const S = await import('./src/motore/suoni.js'), x = S.audio(); if (!x) return -180; const { c, limite } = x, a = c.createAnalyser(); a.fftSize = 32768; limite.connect(a); const d = new Float32Array(32768); let m = 0;
  if (nome) S.suona(nome); const via = performance.now(); while (performance.now() - via < 2500 && m < 0.03) { await new Promise((f) => setTimeout(f, 40)); a.getFloatTimeDomainData(d); for (const v of d) m = Math.max(m, Math.abs(v)); } limite.disconnect(a); return 20 * Math.log10(m + 1e-9); }"""

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=document-user-activation-required", "--site-per-process"])
    errori = []

    def apri(dove, prima=""):
        cx = br.new_context(viewport={"width": 412, "height": 915}, has_touch=True, is_mobile=True, service_workers="block", locale="it-IT")
        cx.add_init_script("try { localStorage.setItem('hyperium-musica', 'spenta'); } catch {}" + prima)
        pg = cx.new_page()
        pg.on("pageerror", lambda e: errori.append(str(e)))
        pg.on("console", lambda m: errori.append(m.text) if "uono" in m.text else None)
        pg.goto(dove)
        pg.wait_for_timeout(800)
        fr = pg.main_frame if dove == SITO else next(f for f in pg.frames if f != pg.main_frame)
        fr.wait_for_selector("body.pronto", timeout=120000)
        fr.evaluate("prova.ferma()")  # senza disegno il computer di prova sta al passo
        return cx, pg, fr

    def tocca(pg, fr):
        fr.evaluate("document.querySelector('#menu').scrollTop = 0")
        fr.tap("#menu h1")
        pg.wait_for_timeout(700)

    def sente(pg, fr, cosa, nome="colpito"):
        db = fr.evaluate(MISURA, nome)
        controlla(cosa, db > -40, f"{db:.0f} dB")

    for dove, nome in ((FUORI, "nel riquadro di un altro sito"), (SITO, "sul sito")):
        cx, pg, fr = apri(dove)
        tocca(pg, fr)
        sente(pg, fr, f"primo tocco col dito, {nome}")
        if dove == FUORI:
            cx.close()
    for s in ("valzer", "arma-valzer-corazzato"):
        sente(pg, fr, f"suono di Ambrus e Odile: {s}", s)
    cx.close()
    CONTESTO = "const { c } = (await import('./src/motore/suoni.js')).audio();"

    def caso(cosa, guasto, musica=False):
        cx, pg, fr = apri(SITO)
        tocca(pg, fr)
        if musica:
            fr.evaluate("async () => (await import('./src/motore/musica.js')).cambiaMusica('media')")
            fr.wait_for_function("prova.musica().suona?.battuta >= 1", timeout=20000)
        fr.evaluate("async () => { " + CONTESTO + guasto + " }")
        tocca(pg, fr)
        pg.wait_for_timeout(1500)
        tocca(pg, fr)
        sente(pg, fr, cosa)
        if musica:
            fr.evaluate("async () => (await import('./src/motore/suoni.js')).cambiaVolume('spenti')")
            pg.wait_for_timeout(1500)
            db = fr.evaluate(MISURA, "")
            controlla("e anche la musica", db > -50, f"{db:.0f} dB")
        cx.close()

    caso("audio chiuso: riparte toccando", "await c.close();", True)
    # dice di andare, ma il suo orologio è fermo: può succedere dopo una chiamata o se un'altra app prende l'audio
    caso("audio bloccato: riparte toccando", "const t = c.currentTime; await c.suspend(); Object.defineProperty(c, 'state', { value: 'running' }); Object.defineProperty(c, 'currentTime', { value: t });", True)
    caso("audio che non riprende: riparte toccando", "await c.suspend(); c.resume = () => new Promise(() => {});")
    # via e ritorno velocissimi: la pausa finisce dopo il ritorno
    cx, pg, fr = apri(SITO)
    tocca(pg, fr)
    fr.evaluate("() => { const f = (v) => { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }; f(true); f(false); delete document.hidden; }")
    pg.wait_for_timeout(700)
    sente(pg, fr, "via e ritorno veloci: si sente senza toccare")
    primo = fr.evaluate("async () => { " + CONTESTO + " window.primo = c; return c.state; }")
    for _ in range(3):
        tocca(pg, fr)
        pg.wait_for_timeout(900)
    controlla("se va tutto bene l'audio non si riapre", fr.evaluate("async () => { " + CONTESTO + " return c === window.primo; }"), primo)
    fr.evaluate("() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
    pg.wait_for_timeout(500)
    controlla("pagina nascosta: in pausa", fr.evaluate("async () => { " + CONTESTO + " return c.state; }") == "suspended")
    cx.close()
    # alcuni programmi dicono «nascosta» anche mentre la pagina si vede e si tocca
    cx, pg, fr = apri(SITO, "Object.defineProperty(document, 'hidden', { get: () => true });")
    tocca(pg, fr)
    sente(pg, fr, "pagina dichiarata nascosta, ma toccata")
    cx.close()
    controlla("nessun errore", not errori, "; ".join(errori[:4]))
    br.close()
print(f"Da sistemare: {len(male)}" if male else "Suoni nel gioco: tutto a posto")
sys.exit(bool(male))
