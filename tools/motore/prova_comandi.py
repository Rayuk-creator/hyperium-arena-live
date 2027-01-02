"""Un giocatore che prova tutto: partite in due giocate solo con pulsanti e tocchi sull'arena, a caso, come farebbe una persona curiosa;
una sì e una no è contro il computer, chiedendo sempre il Consiglio e premendo quello che mostra.

Uso: python3 tools/motore/prova_comandi.py [partite, 6] [seme] [it|en]
Servono playwright per Python con Chromium (CHROME=/percorso per sceglierne uno). Usa l'orologio a passi di tools/itch/immagini.py.
Ambrus e Odile sono sempre in una delle due squadre, Ordan-13 nell'altra. Controlla, dopo ogni comando:
  nessun errore nella pagina; nessuna mossa offerta dal gioco e poi rifiutata dalle regole; c'è sempre qualcosa da premere;
  campioni, Integrità, Hype, punti e Nodus sullo schermo uguali alle regole; nessun testo rotto, e Ambrus e Odile sempre al plurale.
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
GIOCA = """async([seme,arena,consiglio])=>{
  let z=seme; const caso=()=>{z=(z*16807+11)%2147483647;return z/2147483647}; Math.random=caso; const G=prova.gioco, E=prova.motore, $=(x)=>document.getElementById(x), a=(l)=>l[Math.floor(caso()*l.length)];
  $('gArena').value=arena; $('gSquadre').value='turno'; E.velocita=.2; G.nuova(consiglio); await F.passi(1); await F.finche(()=>!G.occupato,30);
  const p=G.partita, r={arena:p.pianta.mappa.nome,comandi:0,usate:{},male:[]}, male=(che,x='')=>{ if(r.male.length<12) r.male.push(`${che} [${r.comandi}] ${x}`); }; let ultimo='';
  const vera=p.fai.bind(p); p.fai=(x)=>{ try{ const ev=vera(x); for(const e of ev){ if(e.tipo==='abilita') r.usate[e.id]=(r.usate[e.id]||0)+1; if(e.tipo==='nodus') r.usate.nodus=(r.usate.nodus||0)+1; if(e.tipo==='sgancio') r.usate.sgancio=(r.usate.sgancio||0)+1; } return ev; }catch(e){ male('offerta e poi rifiutata: '+e.message,JSON.stringify(x)+' dopo '+ultimo); throw e; } };
  const testo=(t,dove)=>{ if(/undefined|NaN|\\bnull\\b|\\[object|\\{\\d\\}/.test(t)) male('testo rotto in '+dove,t); if(/Ambrus e Odile (si |non si |non |la )?(è|ha|attacca|usa|passa|perde|porta|recupera|arriva|salta|assorbe|ordina|dà|prova|risponde|reagisce|torna)( |$|,|!)|(^| )a Ambrus/.test(t)) male('al singolare in '+dove,t); };
  const avviso=E.avviso; E.avviso=(s)=>{ testo(s,'avviso'); avviso(s); };
  const visibili=(q)=>[...document.querySelectorAll(q)].filter(b=>!b.disabled&&b.offsetParent!==null&&!b.closest('[hidden]'));
  let fermo=0, ult='';
  while(p.fase!=='fine'&&r.comandi<2600&&r.male.length<8){
    if(G.occupato){ const b=visibili('#azioni button').find(x=>/^(Attacca|Attack)$/.test(x.textContent)); if(b) b.click(); await F.passi(1/15,1/15); if(++fermo>1500){ male('fermo, occupato',$('cosa').textContent); break; } continue; } fermo=0;
    testo($('cosa').textContent,'riga'); for(const b of document.querySelectorAll('#azioni button, #squadra button')) testo(b.textContent+' '+b.title,'pulsante');
    if(p.fase!=='ritiro'&&p.pedine.length&&p.fase!=='sponsor') for(const k of E.pedine){ const q=p.pedine[k.i]; if(!q) continue; if(q.r>=0&&!k.via.length&&(k.r!==q.r||k.c!==q.c||Math.abs(k.pos.y-p.pianta.y(q.r,q.c))>1||!k.s.gruppo.visible)) male('campione disegnato altrove',q.id+' dopo '+ultimo); if(q.r<0&&k.s.gruppo.visible) male('campione fuori ma visibile',q.id+' dopo '+ultimo); if(G.vita[k.i]!==Math.max(0,q.integrita)&&!q.ko) male('Integrità diversa',`${q.id} ${G.vita[k.i]} ${q.integrita} dopo ${ultimo}`); }
    for(const s of 'AB'){ if(G.hype[s]!==p.squadre[s].hype) male('Hype diverso','dopo '+ultimo); if(+$('p'+s).textContent!==p.squadre[s].punti) male('punti diversi',$('p'+s).textContent+' '+p.squadre[s].punti+' dopo '+ultimo); }
    const st=JSON.stringify([p.fase,p.round,p.turno,p.attiva,p.azioni,p.azioni,p.pedine.map(q=>[q.r,q.c,q.integrita,q.fatto]),p.scelti]); if(st===ult){ if(++r.uguali>260){ male('non si va avanti',$('cosa').textContent+' | '+visibili('#azioni button').map(b=>b.textContent)); break; } } else r.uguali=0; ult=st;
    const tasti=visibili('#azioni button'), squadra=visibili('#squadra button'), scelta=p.fase==='scelta'?visibili('#scelta .griglia button'):p.fase==='sponsor'?visibili('#sponsor button'):[], premi=(b)=>{ ultimo='«'+(b.textContent||b.title).slice(0,40)+'»'; b.click(); }, tocca=(k)=>{ const c=[k>>4,k&15], i=p.chi(...c); ultimo=`esagono ${k}`; G.tocca(c, i>=0?E.pedine.find(x=>x.i===i):null, false); };
    if(consiglio&&p.turno==='B'){ await F.passi(1/15,1/15); continue; }
    r.comandi++;
    // contro il computer: si chiede sempre il Consiglio e si preme quello che mostra
    if(consiglio&&caso()<.9){ const q=visibili('#azioni .consiglio')[0]; if(q||G.dritta){ if(q){ ultimo='Consiglio'; q.click(); await F.passi(1/15,1/15); testo($('perche').textContent,'consiglio'); } if(!G.dritta){ male('il Consiglio non risponde',$('cosa').textContent); break; } const d=G.dritta, b=visibili('#azioni .guida')[0]||visibili('#azioni .si')[0]; if(!b){ male('il Consiglio non si può seguire',JSON.stringify(d.a)+' '+d.testo+' | '+visibili('#azioni button').map(x=>x.textContent)); break; } r.consigli=(r.consigli||0)+1; const prima=p.fase+p.turno; premi(b); ultimo+=' (consiglio '+JSON.stringify(d.a)+')'; await F.passi(1/15,1/15); continue; } }
    if(p.fase==='scelta'){ const primo=!p.scelti[p.turno].length, mio=p.turno==='A'?'valzer-corazzato':'colosso-innestato', id=primo&&p.liberi().includes(mio)?mio:a(p.liberi().filter(x=>x!=='valzer-corazzato'&&x!=='colosso-innestato')); document.querySelectorAll('#scelta .griglia button')[Object.keys(CAMP).indexOf(id)].click(); testo($('scelta').textContent,'scheda'); await F.passi(1/15,1/15); const b=visibili('#azioni button')[0]; if(!b) male('non si può prendere',id); else premi(b); await F.passi(1/15,1/15); continue; }
    if(scelta.length){ premi(a(scelta)); await F.passi(1/15,1/15); premi(visibili('#azioni button')[0]); await F.passi(1/15,1/15); continue; }
    if(!tasti.length&&!squadra.length){ male('niente da premere',$('cosa').textContent); break; }
    if(p.fase==='ritiro'){ const d=visibili('#tiro button, #tiro .dadi b'); if(caso()<.4&&d.length) d[0].click(); else premi(a(tasti)); await F.passi(1/15,1/15); continue; }
    const buone=G.abil?[...(G.abil.coppie&&G.abil.primo<0?G.abil.coppie:G.abil.scelte).keys()]:p.fase==='schieramento'||p.fase==='rientro'?(p.fase==='rientro'?p.postiRientro(p.turno):p.posti[p.turno].filter(k=>p.libero(k))):p.attiva>=0&&p.azioni?[...p.arrivi(p.attiva,1).keys(),...[...p.bersagli(p.attiva).keys()].map(j=>p.cella(j)),...[...p.bersagli(p.attiva).keys()].map(j=>p.cella(j))]:[];
    const conta=(k)=>{ const d=(j)=>{ const f=(y)=>[(y&15)-((y>>4)-((y>>4)&1))/2,y>>4], [x1,y1]=f(k),[x2,y2]=f(j), dx=x1-x2, dy=y1-y2; return Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dx+dy)); }, mete=[...p.pedine.filter(q=>q.sq!==p.turno&&q.r>=0).map(q=>q.r*16+q.c),...p.bandiere.filter(y=>y.k>=0).map(y=>y.k),...(p.attiva>=0&&p.porta(p.attiva)?p.posti[p.turno]:[])]; return mete.length?Math.min(...mete.map(d)):0; }; // verso i nemici e la bandiera, così succede qualcosa
    if(!G.abil&&p.attiva>=0&&p.azioni&&buone.length&&caso()<.6){ buone.sort((u,v)=>conta(u)-conta(v)); buone.length=Math.min(4,buone.length); }
    const x=caso(), via=tasti.filter(b=>!/^(Fine attivazione|End activation|Annulla|Cancel|Guardia|Guard)$/.test(b.textContent));
    if(x<.06) tocca(Math.floor(caso()*256)); else if(x<.14&&squadra.length) premi(a(squadra)); else if(x<.5&&buone.length) tocca(a(buone)); else if(via.length&&x<.95) premi(a(via)); else if(tasti.length) premi(a(tasti)); else premi(a(squadra));
    await F.passi(1/15,1/15);
  }
  return {...r,fase:p.fase,round:p.round,punti:p.squadre.A.punti+' a '+p.squadre.B.punti}; }"""

if __name__ == "__main__":
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(imm.Sito, directory=R))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    quante, seme, lingua, male = int(sys.argv[1]) if len(sys.argv) > 1 else 6, int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else "it", 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        g = b.new_page(viewport={"width": 900, "height": 600}, locale="it-IT" if lingua == "it" else "en-US")
        errori = []
        g.on("pageerror", lambda e: errori.append(str(e)))
        g.goto(f"http://127.0.0.1:{s.server_port}/index.html?lang={lingua}")
        g.wait_for_function("window.prova&&document.body.classList.contains('pronto')", timeout=120000)
        g.evaluate("async()=>{ window.CAMP=(await import(new URL('src/regole/campioni.js',location.href).href)).CAMPIONI; }")
        g.evaluate(imm.OROLOGIO)
        for n in range(quante):
            r = g.evaluate(GIOCA, [(seme + n) * 7919 + 5, ("mercato", "caso", "serata")[n % 3], n % 2 == 1])
            bene = not r["male"] and not errori and r["fase"] == "fine"
            male += not bene
            print("OK " if bene else "NO ", {k: v for k, v in r.items() if k not in ("male", "uguali")}, flush=True)
            for x in r["male"] + errori[:5]:
                print("     ", x[:400])
            errori.clear()
        b.close()
    sys.exit(1 if male else 0)
