"""Prova lo zip dentro un riquadro come quello di itch.io: italiano e inglese, PC e telefono, anche con la memoria del browser bloccata.

Uso: python3 tools/itch/prova_itch.py FILE.zip [CARTELLA_FOTO]
Servono playwright per Python e Chrome (CHROME=/percorso per sceglierne uno). Non si collega a internet.

Come itch.io: la pagina sta su un sito e il gioco su un altro (qui due siti finti sullo stesso computer), in un iframe con gli stessi permessi
(letti da una pagina vera a ottobre 2026: c'è web-share, mancano gli appunti), e parte solo dopo «Run game». Il gioco è servito dallo zip:
se manca un file, o ha una maiuscola sbagliata, la prova lo dice. I passi sono quelli di un giocatore: menu, squadra, sponsor, schieramento,
prima attivazione, con clic e tocchi veri.
"""
import http.server
import json
import mimetypes
import os
import sys
import tempfile
import threading
import urllib.parse
import zipfile

from playwright.sync_api import sync_playwright

ZIP = sys.argv[1]
FOTO = sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp(prefix="itch-foto-")
os.makedirs(FOTO, exist_ok=True)
PAGINA, GIOCO, BASE = "pagina.localhost", "giochi.localhost", "/html/1234567/"
PERMESSI = "autoplay; fullscreen *; geolocation; microphone; camera; midi; monetization; xr-spatial-tracking; gamepad; gyroscope; accelerometer; xr; cross-origin-isolated; web-share"
RIQUADRO = (1100, 640)  # la misura consigliata per la pagina di itch.io
z = zipfile.ZipFile(ZIP)
FILE = {i.filename: z.read(i) for i in z.infolist() if not i.is_dir()}
chiesti, mancanti = set(), set()
mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("font/woff2", ".woff2")


class Sito(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        host, u = self.headers.get("Host", "").split(":")[0], urllib.parse.urlsplit(self.path)
        tipo, stato = "text/html; charset=utf-8", 200
        if host == PAGINA:
            q = dict(urllib.parse.parse_qsl(u.query))
            pieno = q.get("telefono") == "1"
            w, h = ("100vw", "100vh") if pieno else (f"{RIQUADRO[0]}px", f"{RIQUADRO[1]}px")
            corpo = f"""<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><title>Riquadro di prova</title>
<style>body{{margin:0;background:#ddd;font:16px sans-serif}}#q{{width:{w};height:{h};margin:{'0' if pieno else '40px auto'};background:#222;display:grid;place-items:center}}iframe{{width:100%;height:100%;border:0}}#sotto{{height:900px}}</style>
<div id=q><button id=via>Run game</button></div>{'' if pieno else '<div id=sotto></div>'}
<script>via.onclick=()=>{{const f=document.createElement('iframe');f.allow={json.dumps(PERMESSI)};f.allowFullscreen=true;f.scrolling='no';f.src='http://{GIOCO}:{self.server.server_port}{BASE}index.html?v=1';q.replaceChildren(f);f.focus()}}</script>""".encode()
        else:
            nome = urllib.parse.unquote(u.path).removeprefix(BASE)
            corpo = FILE.get(nome)
            if corpo is None:
                stato, corpo = (403 if nome.endswith("/") or not nome else 404), b""
                mancanti.add(u.path)
            else:
                chiesti.add(nome)
                tipo = mimetypes.guess_type(nome)[0] or "application/octet-stream"
        self.send_response(stato)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def log_message(self, *a):
        pass


class Server(http.server.ThreadingHTTPServer):
    def handle_error(self, *a):
        pass  # il browser chiude spesso i collegamenti a metà


server = Server(("127.0.0.1", 0), Sito)
threading.Thread(target=server.serve_forever, daemon=True).start()
PORTA = server.server_port

# i testi italiani rimasti sullo schermo quando la lingua è l'inglese, e i pulsanti che escono dal riquadro
GUARDA = """async () => {
  const { EN } = await import(new URL('src/motore/inglese.js', location.href)), si = (e) => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }), it = [], fuori = [];
  const g = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (g.nextNode()) { const t = g.currentNode.nodeValue.trim(); if (t && !/^(SCRIPT|STYLE)$/.test(g.currentNode.parentNode.tagName) && si(g.currentNode.parentNode) && Object.hasOwn(EN, t) && EN[t] !== t) it.push(t); }
  const menu = document.body.classList.contains('menu');
  for (const b of document.querySelectorAll('button,select')) { if (!si(b) || b.closest('#pannello:not(.aperto)') || (menu && !b.closest('#menu,#rete'))) continue; const r = b.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1)) fuori.push(b.textContent.trim() || b.id); }
  const c = document.getElementById('comando'); if (si(c)) { const r = c.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight + 1) fuori.push(`riquadro in basso, da ${Math.round(r.top)} a ${Math.round(r.bottom)} su ${innerHeight}`); }
  const t = document.getElementById('tabella'); if (si(c) && si(t)) { const a = c.getBoundingClientRect(), b = t.getBoundingClientRect(); if (a.top < b.bottom - 1 && a.left < b.right && a.right > b.left) fuori.push('riquadro in basso sopra il tabellone'); }
  return { it, fuori, lingua: document.documentElement.lang, scorre: document.documentElement.scrollWidth > innerWidth };
}"""
# il campione scelto si deve vedere: testa, petto e piedi dentro lo schermo e non sotto tabellone, riquadro o pulsanti
SCOPERTO = """() => { const g = prova.gioco, k = prova.motore.pedine.find((x) => x.i === (g.partita.attiva >= 0 ? g.partita.attiva : g.partita.pedine.findIndex((x) => x.nome.startsWith(document.querySelector('#squadra [aria-pressed=true] strong')?.textContent || '-'))));
  if (!k) return 'nessun campione scelto'; const l = [['testa', k.info.altezza - 4], ['petto', k.info.altezza / 2], ['piedi', 2]].filter(([, h]) => { const [x, y] = prova.proietta(k.pos.x, k.pos.y + h, k.pos.z); if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return true;
    return ['tabella', 'comando', 'vista', 'destra'].some((id) => { const r = document.getElementById(id).getBoundingClientRect(); return r.width && x > r.left && x < r.right && y > r.top && y < r.bottom; }); });
  return l.length ? `${k.info.nome} coperto (${l.map((x) => x[0]).join(', ')})` : ''; }"""
STATO = "() => { const g = prova.gioco, p = g.partita; return p && { fase: p.fase, turno: p.turno, attiva: p.attiva, occupato: g.occupato, round: p.round, schierati: p.pedine.filter((x) => x.sq === 'A' && x.r >= 0).length }; }"
AUDIO = "(() => { const V = globalThis.AudioContext; globalThis.__audio = []; if (V) globalThis.AudioContext = class extends V { constructor(...a) { super(...a); __audio.push(this); } }; })()"
BLOCCA = "Object.defineProperty(globalThis, 'localStorage', { get() { throw new DOMException('bloccata', 'SecurityError'); } })"

problemi = []


def prova(br, nome, lingua, vista, tocco, bloccata=False):
    errori, esterni = [], []
    c = br.new_context(viewport=vista, locale=lingua, has_touch=tocco, is_mobile=tocco, device_scale_factor=1)
    c.add_init_script(AUDIO)
    if bloccata:
        c.add_init_script(BLOCCA)
    pg = c.new_page()
    pg.set_default_timeout(90000)
    pg.on("pageerror", lambda e: errori.append(str(e)))
    pg.on("console", lambda m: errori.append(m.text) if m.type == "error" and "favicon" not in (m.location or {}).get("url", "") else None)
    pg.on("request", lambda r: esterni.append(r.url) if not r.url.startswith((f"http://{PAGINA}:{PORTA}", f"http://{GIOCO}:{PORTA}", "data:", "blob:")) else None)
    male = lambda t: problemi.append(f"{nome}: {t}")
    foto = lambda n: pg.screenshot(path=f"{FOTO}/{nome}-{n}.png")
    pg.goto(f"http://{PAGINA}:{PORTA}/?telefono={int(tocco)}")
    premi = lambda l: l.tap() if tocco else l.click()
    premi(pg.locator("#via"))

    def riquadro():
        pg.wait_for_selector("iframe")
        f = pg.query_selector("iframe").content_frame()
        f.wait_for_selector("body.pronto", state="attached")
        return f

    f = riquadro()

    def controlla(dove, l):
        r = f.evaluate(GUARDA)
        if r["lingua"] != l:
            male(f"{dove}: lingua {r['lingua']} invece di {l}")
        if l == "en" and r["it"]:
            male(f"{dove}: testi rimasti in italiano {r['it']}")
        if r["fuori"] or r["scorre"]:
            male(f"{dove}: fuori dal riquadro {r['fuori']} {'(pagina più larga)' if r['scorre'] else ''}")

    l = lingua[:2]
    controlla("menu", l)
    foto("0-menu")
    # cambio lingua dal menu, andata e ritorno: la pagina dentro il riquadro si ricarica
    for nuova in ("en" if l == "it" else "it", l):
        f.evaluate("globalThis.vecchia = 1")
        f.select_option("#gLingua", nuova)
        f.wait_for_function("() => !globalThis.vecchia && document.body?.classList.contains('pronto')")
        controlla("cambio lingua", nuova)
    premi(f.locator("#gComputer"))
    f.wait_for_function("() => prova.gioco.partita")
    f.evaluate("prova.motore.velocita = 0.2")
    fatte = set()
    aspetta = lambda: f.wait_for_function("() => { const g = prova.gioco, p = g.partita; return !g.occupato && (p.turno === 'A' || p.fase === 'fine'); }")
    for _ in range(60):
        aspetta()
        s = f.evaluate(STATO)
        fase = s["fase"]
        if fase not in fatte:
            fatte.add(fase)
            pg.wait_for_timeout(700)
            controlla(fase, l)
            foto(f"{len(fatte)}-{fase}")
        if fase in ("scelta", "sponsor"):
            premi(f.locator("#scelta .griglia button:not(:disabled)" if fase == "scelta" else "#sponsor button:not(:disabled)").first)
            if fase + "-toccato" not in fatte:  # con la scheda aperta il riquadro è più alto
                fatte.add(fase + "-toccato")
                controlla(fase + " toccato", l)
                foto(f"{len(fatte)}-{fase}-toccato")
            premi(f.locator("#azioni button.si"))
        elif fase == "schieramento":
            premi(f.locator("#squadra button:not(:disabled)").first)
            pg.wait_for_timeout(900)
            # un tocco vero su un esagono libero, nel punto dove si vede
            box = pg.query_selector("iframe").bounding_box()
            punti = f.evaluate("""() => { const g = prova.gioco, p = g.partita, l = [];
              for (const k of p.posti.A.filter((k) => p.libero(k))) { const v = prova.motore.centro(k), [x, y] = prova.proietta(v.x, v.y, v.z); if (x > 5 && y > 5 && x < innerWidth - 5 && y < innerHeight - 5 && document.elementFromPoint(x, y)?.id === 'tela') { const c = prova.cellaIn(x, y); if (c && c[0] * 16 + c[1] === k) l.push([x, y]); } } return l; }""")
            if not punti:
                male("schieramento: nessun esagono libero toccabile sullo schermo")
                foto("schieramento-problema")
                break
            x, y = punti[0]
            (pg.touchscreen.tap if tocco else pg.mouse.click)(box["x"] + x, box["y"] + y)
            if tocco:  # col mouse il clic schiera subito, col dito si conferma
                premi(f.locator("#azioni button.si"))
            f.wait_for_function("(n) => prova.gioco.partita.pedine.filter((x) => x.sq === 'A' && x.r >= 0).length > n", arg=s["schierati"])
        elif fase == "attivazioni":
            premi(f.locator("#squadra button:not(:disabled)").first)
            pg.wait_for_timeout(900)
            controlla("campione scelto", l)
            coperto = f.evaluate(SCOPERTO)
            if coperto:
                male(f"campione scelto: {coperto}")
            foto(f"{len(fatte)}-campione")
            premi(f.locator("#azioni [data-fa=guardia]"))
            pg.wait_for_timeout(300)
            premi(f.locator("#azioni [data-fa=fine]"))
            f.wait_for_function("() => prova.gioco.partita.pedine.some((x) => x.sq === 'A' && x.fatto)")
            fatte.add("giocata")
            break
        else:
            premi(f.locator("#azioni button").first)
    if "giocata" not in fatte:
        male(f"la prima attivazione non è finita, fasi viste: {sorted(fatte)}")
    premi(f.locator("#apri"))
    pg.wait_for_timeout(500)
    controlla("pannello Regola", l)
    foto("regola")
    premi(f.locator("#chiudi"))
    if f.evaluate("__audio.length && !__audio.some((a) => a.state === 'running')"):
        male("i suoni non partono")
    if not tocco:
        premi(f.locator("#intero"))
        pg.wait_for_timeout(600)
        if not f.evaluate("!!document.fullscreenElement"):
            male("lo schermo intero non parte")
        foto("schermo-intero")
    if not bloccata and f.evaluate("localStorage.getItem('hyperium-lingua')") != l:
        male("la lingua scelta non viene ricordata")
    if errori:
        male(f"errori {errori}")
    if esterni:
        male(f"richieste a siti esterni {sorted(set(esterni))}")
    c.close()
    print(f"{nome}: provato fino alla prima attivazione", flush=True)


with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--host-resolver-rules=MAP *.localhost 127.0.0.1", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    PC, TEL, TEL_L = {"width": 1366, "height": 768}, {"width": 390, "height": 760}, {"width": 800, "height": 360}
    TEL_P, TEL_G = {"width": 667, "height": 375}, {"width": 861, "height": 407}  # TEL_G: il telefono dell'utente dentro itch.io
    CASI = [("pc-it", "it-IT", PC, False), ("pc-en", "en-US", PC, False), ("telefono-it", "it-IT", TEL, True), ("telefono-en", "en-US", TEL, True), ("telefono-disteso-it", "it-IT", TEL_P, True), ("telefono-disteso-en", "en-US", TEL_L, True), ("telefono-disteso-grande-it", "it-IT", TEL_G, True), ("pc-en-memoria-bloccata", "en-US", PC, False, True)]
    for caso in CASI:
        if os.environ.get("SOLO") and os.environ["SOLO"] not in caso[0]:
            continue
        try:
            prova(br, *caso)
        except Exception as e:  # si continua con gli altri casi, ma la prova non è riuscita
            problemi.append(f"{caso[0]}: fermata, {str(e).splitlines()[0]}")
    br.close()

if mancanti:
    problemi.append(f"file chiesti e non trovati nello zip: {sorted(mancanti)}")
if not os.environ.get("SOLO"):
    print("Mai chiesti in questa prova:", ", ".join(sorted(set(FILE) - chiesti)) or "nessuno")
print("Foto in", FOTO)
print("\n".join(["PROBLEMI:"] + problemi) if problemi else f"Tutto a posto: {len(FILE)} file nello zip, nessun errore.")
sys.exit(bool(problemi))
