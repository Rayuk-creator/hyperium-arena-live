"""Prova il mouse e il dito sull'arena, nel gioco vero e con lo schermo di un tablet: clic fermi, clic con la mano che si muove, trascinamenti, palmo sullo schermo, tasto destro, visuale ferma mentre il puntatore passa sui nemici.

Uso: python3 tools/motore/prova_mouse.py
Servono playwright per Python con Chromium (CHROME=/percorso per sceglierne uno). Gli eventi sono mandati alla tela come fa il browser, con pointerType, button e buttons.
Controlla anche che nessun riquadro invisibile stia sopra l'arena e si prenda il clic.
"""
import functools
import http.server
import importlib.util
import os
import sys
import threading

from playwright.sync_api import sync_playwright

R = os.environ.get("BASE") or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sp = importlib.util.spec_from_file_location("immagini", os.path.join(R, "tools", "itch", "immagini.py"))
imm = importlib.util.module_from_spec(sp)
sp.loader.exec_module(imm)
# ogni prova parte da un campione blu scelto e da un esagono libero raggiungibile: il comando è arrivato se il campione si è mosso lì
PREPARA = """async()=>{ document.querySelector('#gArena').value='serata'; await allestisci({ordine:['lupo-rovente','mastodonte','serra-viva','riavvolgitore','lanterna-palude','vedova-di-seta','controcorrente'],sponsor:['noctelia','frizzalume'],
  posti:{'lupo-rovente':[8,7],'serra-viva':[1,2],'lanterna-palude':[1,4],'controcorrente':[1,6],'mastodonte':[14,6],'riavvolgitore':[14,8],'vedova-di-seta':[14,10],'campana-di-schiuma':[14,12]},stato:{p:{round:1,turno:'A'},A:{},B:{}}});
  window.tela=document.querySelector('#tela'); tela.setPointerCapture=()=>{};
  window.ev=(tipo,x,y,o={})=>tela.dispatchEvent(new PointerEvent(tipo,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,pointerType:'mouse',isPrimary:true,button:tipo==='pointermove'?-1:0,buttons:0,...o}));
  window.pronto=async()=>{ const p=P_(),i=idx('lupo-rovente'); Object.assign(p,{attiva:-1,azioni:0,turno:'A',fase:'attivazioni'}); p.pedine.forEach(q=>{q.fatto=false}); Object.assign(p.pedine[i],{r:8,c:7}); E_.posa(ped_('lupo-rovente'),8,7); G_().prossimo(); G_().seleziona(i); await F.passi(.2);
    prova.vista.x=prova.vista.xA=E_.centro(8*16+7).x; prova.vista.z=prova.vista.zA=E_.centro(8*16+7).z; prova.vista.zoom=prova.vista.zoomA=1; await F.passi(.2);
    for(const [k,v] of p.arrivi(i,1)){ if(v.danno) continue; const c=E_.centro(k),[x,y]=E_.proietta(c.x,c.y,c.z); if(x>60&&x<innerWidth-60&&y>140&&y<innerHeight-260&&E_.pedine.every(q=>{const [a,b]=E_.proietta(q.pos.x,q.pos.y,q.pos.z); return Math.abs(a-x)>60||y>b+12||y<b-110})) return {k,x,y}; } throw Error('nessun esagono libero in vista'); };
  window.andato=async(k)=>{ await F.passi(.1); await F.finche(()=>!G_().occupato,20); return P_().cella(idx('lupo-rovente'))===k; }; }"""
PROVE = {
    "clic fermo": (True, "ev('pointermove',x,y); ev('pointerdown',x,y,{buttons:1}); ev('pointerup',x,y);"),
    "clic con la mano che trema (12 px di strada, 3 di distanza)": (True, "ev('pointerdown',x,y,{buttons:1}); for(const d of [3,0,3,0,3]) ev('pointermove',x+d,y,{buttons:1}); ev('pointerup',x+3,y);"),
    "clic veloce con la mano in movimento (12 px)": (True, "ev('pointerdown',x,y,{buttons:1}); ev('pointermove',x+6,y+1,{buttons:1}); ev('pointermove',x+12,y+2,{buttons:1}); ev('pointerup',x+12,y+2);"),
    "clic con un palmo sullo schermo": (True, "ev('pointerdown',60,500,{pointerId:7,pointerType:'touch',buttons:1}); ev('pointerdown',x,y,{buttons:1}); ev('pointerup',x,y); ev('pointerup',60,500,{pointerId:7,pointerType:'touch'});"),
    "clic dopo un tocco mai finito": (True, "ev('pointerdown',60,500,{pointerId:8,pointerType:'touch',buttons:1}); ev('lostpointercapture',60,500,{pointerId:8,pointerType:'touch'}); ev('pointerdown',x,y,{buttons:1}); ev('pointerup',x,y);"),
    "clic sinistro mentre il destro è premuto": (True, "ev('pointerdown',x,y,{button:2,buttons:2}); ev('pointermove',x,y,{button:0,buttons:3}); ev('pointermove',x,y,{button:0,buttons:2}); ev('pointerup',x,y,{button:2});"),
    "trascinamento": (False, "ev('pointerdown',x,y,{buttons:1}); for(let d=8;d<=80;d+=8) ev('pointermove',x+d,y,{buttons:1}); ev('pointerup',x+80,y);"),
    "tasto destro da solo": (False, "ev('pointerdown',x,y,{button:2,buttons:2}); ev('pointerup',x,y,{button:2});"),
    "clic annullato dal sistema": (False, "ev('pointerdown',x,y,{buttons:1}); ev('pointercancel',x,y);"),
    "due tocchi col dito che trema": (True, "for(let n=0;n<2;n++){ const o={pointerId:3,pointerType:'touch'}; ev('pointerdown',x,y,{...o,buttons:1}); for(const d of [3,0,4,1,3]) ev('pointermove',x+d,y,{...o,buttons:1}); ev('pointerup',x+3,y,o); await F.passi(.1); }"),
}
# il puntatore illumina ancora gli esagoni dopo il tasto destro rilasciato fuori ordine
PASSA = """async()=>{ const {x,y}=await pronto(); ev('pointerdown',x,y,{button:2,buttons:2}); ev('pointermove',x,y,{button:0,buttons:3}); ev('pointermove',x,y,{button:2,buttons:1}); ev('pointerup',5,5,{button:0}); await F.passi(.2); await F.finche(()=>!G_().occupato,20); const m=await pronto(); ev('pointermove',m.x+1,m.y); ev('pointermove',m.x,m.y); await F.passi(.3); return document.querySelector('#cosa').textContent; }"""
# il puntatore fermo su un nemico, su un esagono libero o sul vuoto: compaiono i dadi e il riquadro cresce, ma sotto il puntatore resta lo stesso esagono; poi il clic fa quello che si vedeva
FERMA = """async()=>{ await pronto(); const p=P_(),i=idx('lupo-rovente'); Object.assign(p.pedine[idx('mastodonte')],{r:8,c:8}); E_.posa(ped_('mastodonte'),8,8); G_().prossimo(); G_().seleziona(i); ev('pointermove',5,300); await F.passi(1.5); const male=[]; let crescita=0;
  const basso=()=>document.querySelector('#basso').offsetHeight, h0=basso();
  for(let giro=0;giro<2;giro++) for(const [r,c] of [[8,8],[9,7],[8,8],[4,7],[7,7],[8,8]]) for(const su of [4,-30]){ const v=E_.centro(r*16+c),[x,a]=E_.proietta(v.x,v.y,v.z),y=a+su; if(document.elementFromPoint(x,y)!==tela) continue; const chi=()=>`${prova.cellaIn(x,y)}`, prima=chi(); ev('pointermove',x-1,y); ev('pointermove',x,y);
    for(let n=0;n<30;n++){ await F.passi(1/15,1/15); crescita=Math.max(crescita,basso()-h0); if(chi()!==prima){ male.push(`${r},${c}: ${prima} diventa ${chi()}`); break; } } }
  const v=E_.centro(8*16+8),[x,y]=E_.proietta(v.x,v.y,v.z); ev('pointermove',x,y-30); await F.passi(1); ev('pointerdown',x,y-30,{buttons:1}); ev('pointerup',x,y-30); await F.passi(.5); const cosa=document.querySelector('#cosa').textContent; if(!/Okoro/.test(cosa)) male.push('il clic sul nemico: '+cosa); if(crescita<30) male.push('il riquadro non è cresciuto: la prova non prova niente'); return male; }"""
SOPRA = """async()=>{ await pronto(); document.querySelector('#avviso').classList.remove('su'); await F.passi(.5); const m={}; for(let x=5;x<innerWidth;x+=15) for(let y=5;y<innerHeight;y+=15){ const e=document.elementFromPoint(x,y); if(!e||e.id==='tela') continue; let v=e; while(v&&!v.id) v=v.parentElement; let o=1; for(let z=e;z;z=z.parentElement) o*=+getComputedStyle(z).opacity; if(o<.05) m[v?.id||e.className||e.tagName]=(m[v?.id||e.className||e.tagName]||0)+1; } return m; }"""

if __name__ == "__main__":
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(imm.Sito, directory=R))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    male = 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        g = imm.apri(b, s.server_port, 1280, 800, 1)
        g.evaluate(PREPARA)
        for nome, (atteso, gesto) in PROVE.items():
            r = g.evaluate("async()=>{const {k,x,y}=await pronto(); %s return andato(k);}" % gesto)
            male += r != atteso
            print("OK " if r == atteso else "NO ", nome, "→", "si muove" if r else "non si muove")
        t = g.evaluate(PASSA)
        bene = "moves" in t or "si muove di" in t
        male += not bene
        print("OK " if bene else "NO ", "esagono illuminato sotto il puntatore dopo destro e sinistro insieme:", t[:70])
        f = g.evaluate(FERMA)
        male += bool(f)
        print("NO " if f else "OK ", "la visuale resta ferma sotto il puntatore:", f or "sì")
        m = g.evaluate(SOPRA)
        male += bool(m)
        print("NO " if m else "OK ", "riquadri invisibili sopra l'arena:", m or "nessuno")
        b.close()
    sys.exit(1 if male else 0)
