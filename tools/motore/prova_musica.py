"""Prova la musica nel gioco vero: tema giusto in ogni fase, volumi, tasto M, blackout, pagina nascosta, ricarica, e che dall'uscita esca davvero qualcosa.

Uso: python3 tools/motore/prova_musica.py [CARTELLA_FOTO]
Servono playwright per Python con Chromium (CHROME=/percorso per sceglierne uno).
"""
import functools
import http.server
import os
import sys
import threading

from playwright.sync_api import sync_playwright

R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
FOTO = sys.argv[1] if len(sys.argv) > 1 else None


class Muto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Muto, directory=R))
threading.Thread(target=server.serve_forever, daemon=True).start()
SITO = f"http://127.0.0.1:{server.server_port}/index.html"
male = []


def controlla(cosa, vero, extra=""):
    print(("ok   " if vero else "MALE ") + cosa, extra)
    if not vero:
        male.append(cosa)


with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    cx = br.new_context(viewport={"width": 412, "height": 915}, service_workers="block", locale="it-IT")
    pg = cx.new_page()
    errori = []
    pg.on("pageerror", lambda e: errori.append(str(e)))
    pg.on("console", lambda m: errori.append(m.text) if m.type in ("error",) or "Musica non riuscita" in m.text else None)
    pg.goto(SITO)
    pg.wait_for_selector("body.pronto", timeout=120000)
    st = lambda: pg.evaluate("prova.musica()")

    def aspetta(cond, cosa, s=20):
        try:
            pg.wait_for_function(f"() => {{ const m = prova.musica(), s = m.suona; return {cond}; }}", timeout=s * 1000)
            controlla(cosa, True, str(st()["suona"]))
        except Exception:
            controlla(cosa, False, str(st()))

    # quanto esce davvero dagli altoparlanti: valore medio in 1,2 secondi
    pg.evaluate("""() => { window.forzaVera = async () => { const { audio } = await import('./src/motore/suoni.js'), { c, limite } = audio(), a = c.createAnalyser(); a.fftSize = 8192; limite.connect(a); const d = new Float32Array(8192); let e = 0, n = 0;
      for (let i = 0; i < 12; i++) { await new Promise((f) => setTimeout(f, 100)); a.getFloatTimeDomainData(d); for (const v of d) { e += v * v; n++; } } limite.disconnect(a); return 20 * Math.log10(Math.sqrt(e / n) + 1e-9); }; }""")
    controlla("prima di un tocco non suona niente", st()["suona"] is None and st()["voluto"] == "menu")
    pg.mouse.click(400, 900)
    aspetta("s?.nome === 'menu' && s.battuta >= 2", "dopo il primo tocco parte il tema del menu")
    db = pg.evaluate("forzaVera()")
    controlla("dal menu esce musica", -50 < db < -15, f"{db:.1f} dB")
    if FOTO:
        os.makedirs(FOTO, exist_ok=True)
        pg.screenshot(path=os.path.join(FOTO, "menu.png"))
    pg.select_option("#gMusica", "spenta")
    pg.wait_for_timeout(1200)
    db = pg.evaluate("forzaVera()")
    controlla("Musica spenta: silenzio", st()["suona"] is None and db < -80, f"{db:.1f} dB")
    pg.select_option("#gSuoni", "spenti")
    pg.select_option("#gMusica", "alta")
    aspetta("s?.nome === 'menu' && s.battuta >= 2", "con i suoni spenti la musica va lo stesso")
    db = pg.evaluate("forzaVera()")
    controlla("e si sente", -45 < db < -12, f"{db:.1f} dB")
    pg.reload()
    pg.wait_for_selector("body.pronto", timeout=120000)
    controlla("la scelta resta dopo la ricarica", pg.input_value("#gMusica") == "alta" and pg.input_value("#gSuoni") == "spenti" and pg.input_value("#musica") == "alta")
    pg.select_option("#gSuoni", "medi")
    pg.select_option("#gMusica", "media")
    pg.mouse.click(400, 900)
    # M: spegne tutto e rimette tutto come prima
    pg.keyboard.press("m")
    controlla("M spegne suoni e musica", pg.input_value("#gMusica") == "spenta" and pg.input_value("#gSuoni") == "spenti", pg.inner_text("#avviso"))
    pg.keyboard.press("m")
    controlla("M li rimette", pg.input_value("#gMusica") == "media" and pg.input_value("#gSuoni") == "medi", pg.inner_text("#avviso"))
    # partita
    pg.select_option("#gSquadre", "caso")
    pg.click("#gDue")
    aspetta("s?.nome === 'partita' && s.forza === 0 && s.battuta >= 1", "scelta e schieramento: partita quieta")
    controlla("fase giusta", pg.evaluate("prova.gioco.partita.fase") in ("sponsor", "schieramento"))
    pg.evaluate("""async () => { const g = prova.gioco, { scegli } = await import('./src/regole/computer.js'); document.getElementById('svelto').click();
      window.finoA = async (f) => { for (let i = 0; i < 4000 && !f(g.partita); i++) { if (!g.occupato) await g.fai(scegli(g.partita, 'facile')); await new Promise((r) => setTimeout(r, 5)); } }; await finoA((p) => p.round >= 1); }""")
    aspetta("m.forza >= 1 && s?.forza === m.forza", "primo round: cresce (cambia a inizio battuta)")
    for n, vuole in ((3, 2), (5, 3)):
        pg.evaluate(f"async () => {{ const p = prova.gioco.partita; await finoA((q) => q.fase === 'attivazioni' && !prova.gioco.occupato); p.squadre.A.punti = p.squadre.B.punti = 2; p.round = {n}; prova.gioco.prossimo(); }}")
        aspetta(f"m.forza === {vuole} && s?.forza === {vuole}", f"round {n}: forza {vuole}")
    pg.wait_for_timeout(9000)
    controlla("nell'ultimo round accelera", st()["suona"]["bpm"] > 120, str(st()["suona"]["bpm"]))
    pg.evaluate("() => { const p = prova.gioco.partita; p.round = 2; p.squadre.B.punti = 12; prova.gioco.prossimo(); }")
    controlla("a 3 punti dalla vittoria: forza 3", st()["forza"] == 3)
    pg.evaluate("prova.motore.buio(true)")
    controlla("blackout: musica coperta", st()["coperta"])
    pg.evaluate("prova.motore.buio(false)")
    controlla("e poi scoperta", not st()["coperta"])
    # la pagina bloccata per 1 secondo (arena da montare) non deve fermare la musica
    q = pg.evaluate("async () => { const { audio } = await import('./src/motore/suoni.js'); const t = performance.now(); while (performance.now() - t < 1000); return prova.musica().suona.quando - audio().c.currentTime; }")
    controlla("un blocco di 1 secondo non la interrompe", q > 0, f"restano {q:.2f} s già scritti")
    # pagina nascosta: contesto in pausa e poi di nuovo in moto
    pg.evaluate("() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
    pg.wait_for_timeout(700)
    a = st()["suona"]["quando"]
    pg.wait_for_timeout(2500)
    controlla("pagina nascosta: musica ferma", st()["suona"]["quando"] == a)
    pg.evaluate("() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }")
    aspetta(f"s.quando > {a} + 1", "quando si torna riprende da dov'era")
    pg.evaluate("finoA((p) => p.fase === 'fine')")
    v = pg.evaluate("prova.gioco.partita.vince")
    aspetta(f"s?.nome === '{'vittoria' if v else 'calma'}' && s.battuta >= 1", f"fine partita (vince {v}): tema finale", 40)
    pg.click("#esci", force=True) if pg.is_visible("#esci") else pg.evaluate("prova.gioco.menu()")
    aspetta("s?.nome === 'menu'", "di nuovo al menu: tema del menu")
    if FOTO:
        pg.evaluate("prova.gioco.nuova(true)")
        pg.wait_for_timeout(2500)
        pg.click("#apri")
        pg.wait_for_timeout(600)
        pg.screenshot(path=os.path.join(FOTO, "regola.png"))
        for i, (w, h) in enumerate(((800, 360), (1100, 640))):
            pg.evaluate("prova.gioco.menu()")
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_timeout(800)
            pg.screenshot(path=os.path.join(FOTO, f"menu-{w}.png"))
    controlla("nessun errore nella pagina", not errori, "; ".join(errori[:4]))
    br.close()
print(f"Da sistemare: {len(male)}" if male else "Musica nel gioco: tutto a posto")
sys.exit(bool(male))
