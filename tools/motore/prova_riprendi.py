"""Chiudere e riprendere la partita nel gioco vero: una puntata della Stagione, una partita libera contro il computer e una in due.

Uso: python3 tools/motore/prova_riprendi.py [RICARICHE per partita, di partenza 14]   (circa 5 minuti)
Serve playwright per Python (CHROME=/percorso per scegliere il browser). La squadra A la muove un giocatore automatico.
La pagina si ricarica in punti a caso, e sempre almeno una volta mentre si decide un ritiro, una Reazione e un rientro. Dopo ogni ripresa dal menu:
stato identico a prima, dadi del ritiro di nuovo nel pannello, pulsanti che funzionano. A fine partita: salvataggio tolto, classifica con un risultato solo, pagella giusta.
Poi: salvataggi di un'altra versione o rovinati, e la Stagione fino alla fine.
"""
import functools
import http.server
import os
import pathlib
import random
import sys
import threading

from playwright.sync_api import sync_playwright

RADICE = pathlib.Path(__file__).resolve().parents[2]
RICARICHE = int(sys.argv[1]) if len(sys.argv) > 1 else 14
random.seed(7)


class Sito(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sito, directory=RADICE))
threading.Thread(target=server.serve_forever, daemon=True).start()
FOTO = """()=>{ const p=prova.gioco.partita; return JSON.stringify([p.fase,p.round,p.turno,p.attiva,p.azioni,p.attacchi,p.pedine,p.squadre,p.scelti,p.aree,[...p.spenti],p.premi,p.bandiere,p.usate,p.sospeso&&[p.sospeso.A,p.sospeso.D],p.reazione&&p.reazione.chi,p.pianta.lv,[...p.pianta.colpi]]); }"""
# un passo della squadra A (o di tutte e due, in due): come farebbe una persona con i pulsanti del ritiro, per il resto con la mossa del computer
PASSO = """async (due)=>{ const g=prova.gioco, dorme=(ms)=>new Promise((f)=>setTimeout(f,ms)), {scegli}=await import('/src/regole/computer.js');
  for(let n=0;n<1500;n++){ const b=[...document.querySelectorAll('#azioni button')]; if(g.occupato&&b.length===1&&b[0].textContent==='Attacca') b[0].click(); if(!g.occupato&&(g.partita.fase==='fine'||due||g.partita.turno==='A')) break; await dorme(10); }
  if(g.occupato) return 'bloccato'; const p=g.partita; if(p.fase==='fine') return 'fine'; return p.fase; }"""
MUOVI = """async ()=>{ const {scegli}=await import('/src/regole/computer.js'), g=prova.gioco; g.fai(scegli(g.partita,'normale')); }"""


def controlla(si, testo):
    if not si:
        raise SystemExit("ERRORE: " + testo)


with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = br.new_context(viewport={"width": 420, "height": 700}, locale="it-IT").new_page()
    errori = []
    pg.on("pageerror", lambda e: errori.append(str(e)))

    def apri():
        pg.goto(f"http://127.0.0.1:{server.server_port}/index.html")
        pg.wait_for_selector("body.pronto", state="attached", timeout=180000)
        pg.evaluate("prova.render.render=()=>{}; prova.motore.velocita=0.02")

    apri()
    pg.evaluate("localStorage.setItem('hyperium-lezione','si')")

    def riprendi(tipo):
        apri()
        if tipo == "stagione":
            controlla("da finire" in pg.locator("#gStagione").inner_text(), "il menu non dice che la puntata è da finire")
            pg.click("#gStagione")
            controlla("Riprendi" in pg.locator("#sCorpo button.si").inner_text(), "manca «Riprendi la puntata»")
            pg.click("#sCorpo button.si")
        else:
            controlla(pg.locator("#gRiprendi.si").count() == 1, "manca «Riprendi la partita» in evidenza nel menu")
            pg.click("#gRiprendi")
        # senza aspettare il computer: appena la partita è aperta si confronta
        pg.wait_for_function("prova.gioco.partita && prova.gioco.registro && !document.body.classList.contains('menu')")

    def partita(tipo, due=False):
        viste, fatte, passi, prossima = {}, 0, 0, random.randint(1, 12)
        while True:
            fase = pg.evaluate(PASSO, due)
            controlla(fase != "bloccato", f"{tipo}: la partita si è bloccata; {pg.locator('#cosa').inner_text()} | {errori}")
            if fase == "fine":
                break
            if fatte < RICARICHE * 3 and (passi >= prossima and fatte < RICARICHE or fase in ("ritiro", "reazione", "rientro") and viste.get(fase, 0) < 2):
                prima, dadi = pg.evaluate(FOTO), pg.evaluate("[...document.querySelectorAll('#tiro .dadi b')].map(b=>b.className.replace(/tocca|scelto/g,'').trim()+b.style.backgroundImage)")
                riprendi(tipo)
                dopo = pg.evaluate(FOTO)
                controlla(prima == dopo, f"{tipo}, {fase}: lo stato ripreso è diverso")
                controlla(pg.evaluate(PASSO, due) == fase, "ripresa in un'altra fase")
                if fase == "ritiro":
                    controlla(dadi and dadi == pg.evaluate("[...document.querySelectorAll('#tiro .dadi b')].map(b=>b.className.replace(/tocca|scelto/g,'').trim()+b.style.backgroundImage)"), "i dadi del ritiro non sono tornati uguali")
                    controlla(pg.locator("#tiro").is_visible() and pg.locator("#tiro .dadi b.tocca").count() > 0, "i dadi non si possono toccare")
                    if viste.get(fase, 0) == 0:
                        d = pg.locator("#tiro .dadi b.tocca").first
                        d.click()
                controlla(pg.locator("#azioni button, #scelta button, #squadra button").count() > 0, f"{fase}: nessun pulsante dopo la ripresa")
                viste[fase] = viste.get(fase, 0) + 1
                fatte += 1
                prossima = passi + random.randint(2, 14)
            pg.evaluate(MUOVI)
            passi += 1
        pg.wait_for_function("!prova.gioco.occupato && !document.querySelector('#pagella').hidden", timeout=30000)
        controlla(pg.evaluate("prova.gioco.conti.squadre.A.punti===prova.gioco.partita.squadre.A.punti"), "la pagella non torna")
        controlla(pg.evaluate("localStorage.getItem('hyperium-partita')===null && localStorage.getItem('hyperium-stagione-partita')===null"), "il salvataggio è rimasto dopo la fine")
        print(f"{tipo}{' in due' if due else ''}: {fatte} chiusure riprese identiche", viste)

    # Stagione: la prima puntata con le ricariche
    pg.click("#gStagione")
    pg.fill("#sNome", "Noi & <b>voi</b>")
    pg.select_option("#sLivello", "facile")
    pg.click("#sCorpo button.si")
    controlla("Noi & <b>voi</b>" in pg.locator("#sCorpo h3").first.inner_text(), "il nome della squadra")
    pg.click("#sCorpo .sfida button.si")
    partita("stagione")
    pg.click("#azioni button.si")
    controlla(pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('hyperium-stagione')).attuale; return s.giornata===1&&s.esiti.length===1&&s.esiti[0].length===3})()"), "la giornata non si è registrata una volta sola")
    apri()
    pg.click("#gStagione")
    controlla(pg.locator(".classifica tr").count() == 7 and "Giornata 2 di 5" in pg.locator("#sCorpo").inner_text(), "classifica dopo la prima giornata")
    pg.click("#sIndietro")
    # partita libera contro il computer, poi in due
    pg.select_option("#gArena", "mercato")
    pg.click("#gComputer")
    partita("libera")
    pg.click("#azioni button:has-text('Menu')")
    controlla(pg.locator("#gRiprendi").is_hidden(), "«Riprendi» resta nel menu dopo la fine")
    pg.select_option("#gSquadre", "caso")
    pg.click("#gDue")
    partita("libera", True)
    pg.click("#azioni button:has-text('Menu')")
    # dal menu si riprende anche senza ricaricare; una partita di un'altra versione o rovinata non si apre
    pg.click("#gComputer")
    pg.evaluate(PASSO, False)
    pg.evaluate(MUOVI)
    pg.evaluate(PASSO, False)
    pg.evaluate("prova.gioco.menu()")
    controlla(pg.locator("#gRiprendi").is_visible(), "dal menu manca «Riprendi»")
    pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('hyperium-partita')); s.azioni[0].h^=1; localStorage.setItem('hyperium-partita',JSON.stringify(s))})()")
    pg.click("#gRiprendi")
    controlla(pg.locator("#gRiprendi").is_disabled() and "rovinata" in pg.locator("#gRiprendi").inner_text() and pg.evaluate("document.body.classList.contains('menu')"), "partita rovinata")
    pg.click("#gComputer")
    pg.evaluate(PASSO, False)
    pg.evaluate(MUOVI)
    pg.evaluate("prova.gioco.menu()")  # se no una mossa del computer può riscrivere il salvataggio prima della ricarica
    pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('hyperium-partita')); s.v='vecchia'; localStorage.setItem('hyperium-partita',JSON.stringify(s))})()")
    apri()
    controlla(pg.locator("#gRiprendi").is_disabled() and "aggiornato" in pg.locator("#gRiprendi").inner_text() and pg.locator("#gComputer.si").count() == 1, "partita di un'altra versione")
    # il resto della Stagione, con risultati decisi: si controllano gli schermi fino alla fine
    for esito in ("vinta", "persa"):
        while True:
            fine = pg.evaluate("""(vince)=>{ const g=prova.gioco, s=JSON.parse(localStorage.getItem('hyperium-stagione')).attuale; g.stagione.finita({squadre:{A:{punti:vince?12:3},B:{punti:vince?4:9}},vince:vince?'A':'B'},{n:s.n,giornata:s.giornata}); return JSON.parse(localStorage.getItem('hyperium-stagione')).attuale.finita; }""", esito == "vinta")
            apri()
            pg.click("#gStagione")
            controlla(pg.locator(".classifica").count() == 1, "manca la classifica")
            if fine:
                break
        t = pg.locator("#sCorpo").inner_text()
        controlla("Stagione finita" in t and ("campioni di Vis-à-Vis" in t if esito == "vinta" else "Il titolo va a" in t), "schermo di fine stagione: " + t[:200])
        controlla(pg.evaluate("JSON.parse(localStorage.getItem('hyperium-stagione')).albo.length") == (1 if esito == "vinta" else 2), "albo")
        pg.click("#sCorpo .sfida button.si")
        controlla(pg.locator("#sNome").input_value() == "Noi & <b>voi</b>", "il nome non si ricorda")
        if esito == "vinta":
            pg.click("#sCorpo form button")
    print("Stagione fino in fondo, salvataggi vecchi e rovinati: a posto. Errori della pagina:", errori or "nessuno")
    controlla(not errori, "errori nella pagina")
    br.close()
