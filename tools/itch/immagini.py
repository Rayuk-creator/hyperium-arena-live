"""Rifa le immagini della pagina di itch.io dal gioco vero: copertina 630 x 500 e immagini 1920 x 1080, in inglese.

Uso: python3 tools/itch/immagini.py [CARTELLA] [NOMI...]   (cartella di partenza: docs/itch; senza nomi le rifa tutte)
Servono playwright per Python con Chromium (CHROME=/percorso per sceglierne uno), pillow, numpy e opencv.

Il gioco si apre in Chromium, il suo ciclo si ferma e il tempo avanza a passi: si disegnano solo i fotogrammi da salvare.
Regole, grafica e testi sono quelli del gioco; posizioni, punteggi e dadi sono preparati qui, scena per scena.
La copertina unisce due fotogrammi dello stesso colpo (fiamme dell'ascia senza la falce davanti a Okoro) e aggiunge il titolo a pixel.
"""
import functools
import http.server
import io
import os
import sys
import threading

import cv2
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

RADICE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


class Sito(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


# ---------- il tempo del gioco, a passi ----------
OROLOGIO=r"""() => {
  const G=prova, R=G.render, vero=R.render.bind(R); G.ferma(); let T=20000, id=1; const code=new Map();
  window.setTimeout=(f,ms=0)=>{code.set(++id,{t:T+(+ms||0),f});return id}; window.clearTimeout=(i)=>code.delete(i); window.setInterval=()=>0;
  const chan=new MessageChannel(); let sveglia=null; chan.port1.onmessage=()=>sveglia&&sveglia(); const tick=()=>new Promise(r=>{sveglia=r;chan.port2.postMessage(0)});
  const nate=new Map();
  const css=()=>{for(const a of document.getAnimations()){ if(!nate.has(a)){nate.set(a,T);a.pause()} const el=T-nate.get(a), fine=a.effect.getComputedTiming().endTime; if(el>=fine)a.finish(); else a.currentTime=el;} };
  window.F={ get T(){return T}, async passi(s,dt=1/30){ R.render=()=>{}; for(let n=Math.round(s/dt);n>0;n--){ T+=dt*1000; for(const [i,o] of [...code]) if(o.t<=T){code.delete(i);o.f()} await tick(); G.disegna(T/1000,dt); css(); } },
    async finche(f,max=60){ let s=0; while(!f()&&s<max){await F.passi(1/30);s+=1/30} return s<max },
    scatta(logo=0){ css(); R.render=vero; const n=Math.floor(T/24000)*24+(logo?12:0)+3+(T/1000%1); G.disegna(n,1e-5); G.disegna(n+.13,1e-5); }, vero };
}"""

# ---------- comandi per preparare le scene ----------
REGIA=r"""()=>{
 window.G_=()=>prova.gioco; window.P_=()=>prova.gioco.partita; window.E_=prova.motore; const caso0=Math.random;
 window.pronta=()=>F.finche(()=>!G_().occupato);
 window.fa=async(a)=>{G_().fai(a);await F.passi(.1);await pronta()};
 window.scelta=async(ids)=>{ document.querySelector('#gSquadre').value='turno'; Math.random=()=>0.3; G_().nuova(false); await F.passi(1); for(const id of ids) await fa({tipo:'prendi',id}); };
 window.allestisci=async({ordine,sponsor,posti,stato})=>{
   await scelta(ordine); for(const id of Object.keys(posti)) if(P_().fase==='scelta'&&P_().liberi().includes(id)) await fa({tipo:'prendi',id}); for(const id of sponsor) await fa({tipo:'sponsor',id});
   const p=P_(); while(p.fase==='schieramento'){ const i=p.daFare(p.turno)[0],k=p.posti[p.turno].find(x=>p.libero(x)); await fa({tipo:'schiera',i,r:k>>4,c:k&15}); }
   await F.finche(()=>!G_().occupato); Math.random=caso0;
   E_.pedine.slice().sort((a,b)=>a.i-b.i).forEach(k=>{ const x=p.pedine[k.i],s=posti[k.info.id]; if(!s) throw Error('manca '+k.info.id); const [r,c,int,vis]=s; if(p.pianta.bloccato(r,c)) throw Error('occupato '+k.info.id+' '+r+','+c); Object.assign(x,{r,c}); if(int!==undefined)x.integrita=int; if(vis!==undefined)x.energia=vis; E_.posa(k,r,c); });
   for(const [id,s] of Object.entries(posti)){ if(s[4]){ const k=ped_(id), t=E_.centro(s[4][0]*16+s[4][1]); E_.volta(k,t.x,t.z);} }
   Object.assign(p,stato.p); Object.assign(p.squadre.A,stato.A); Object.assign(p.squadre.B,stato.B); (stato.fatti||[]).forEach(id=>{p.pedine[ped_(id).i].fatto=true}); if(stato.dopo) stato.dopo(p);
   G_().prossimo(); await F.passi(.3); };
 window.ped_=(id)=>E_.pedine.find(k=>k.info.id===id); window.idx=(id)=>ped_(id).i;
 window.inq=async(r,c,zoom,dx=0,dz=0,s=1.6)=>{const v=E_.centro(r*16+c); prova.vista.xA=v.x+dx; prova.vista.zA=v.z+dz; prova.vista.zoomA=zoom; await F.passi(s);};
 window.dadi=(l)=>{let n=0; P_().caso=()=>((l[n++%l.length]-1)+.5)/6;};
 // porta subito la telecamera sul punto, senza attese
 window.taglia=(r,c,zoom,dx=0,dz=0)=>{const v=E_.centro(r*16+c); const V=prova.vista; V.x=V.xA=v.x+dx; V.z=V.zA=v.z+dz; V.zoom=V.zoomA=zoom;};
 // mette il punto (esagono r,c, alzato di h) alla posizione px,py dello schermo (0-1), con lo zoom scelto
 window.punta=async(r,c,zoom,px,py,h=30)=>{ const V=prova.vista,v=E_.centro(r*16+c); V.zoom=V.zoomA=zoom; await F.passi(1.5); for(let n=0;n<6;n++){ await F.passi(1/30); const [x,y]=E_.proietta(v.x,v.y+h,v.z),dx=(px*innerWidth-x)/zoom,dy=(py*innerHeight-y)/zoom/Math.sin(40*Math.PI/180),a=V.az; V.x=V.xA=V.x-Math.cos(a)*dx-Math.sin(a)*dy; V.z=V.zA=V.z+Math.sin(a)*dx-Math.cos(a)*dy; } await F.passi(1/30); };
 window.gira=async(k)=>{E_.gira(prova.vista.az+k*Math.PI/3);await F.passi(2.5)};
 window.avvisoVia=()=>document.querySelector('#avviso').classList.remove('su');
}"""

# ---------- le scene ----------
# nome del file: (scena, passi da 1/30 di secondo prima di ogni foto)
SCENE = {
    "1-searing-cleave": (r"""async()=>{ await allestisci({ordine:['lupo-rovente','mastodonte','serra-viva','riavvolgitore','lanterna-palude','vedova-di-seta','controcorrente'],sponsor:['noctelia','frizzalume'],
      posti:{'lupo-rovente':[8,7,7,3,[8,8]],'serra-viva':[5,4,9,4,[7,7]],'lanterna-palude':[8,4,8,3,[7,6]],'controcorrente':[8,9,6,2,[8,8]],
             'mastodonte':[8,8,11,3,[8,7]],'riavvolgitore':[10,6,6,2,[8,7]],'vedova-di-seta':[9,10,9,3,[8,9]],'campana-di-schiuma':[6,12,8,2,[8,9]]},
      stato:{p:{round:2,turno:'A'},A:{punti:2,hype:1},B:{punti:3,hype:1}}});
      const i=idx('lupo-rovente'),j=idx('mastodonte'); G_().seleziona(i); await F.passi(.3); dadi([6,6,5,2,4,6, 6,3,2,4,1]); G_().agisci(i,{tipo:'abilita',quale:'tecno',k:P_().cella(j)}); await F.passi(.3); await punta(8,8,1.7778,.5,.35); await F.finche(()=>[...document.querySelectorAll('.scritta')].some(x=>/^−/.test(x.textContent)),20); avvisoVia(); await F.passi(1/60,1/60)}""", 3),
    "2-ko-from-the-tower": (r"""async()=>{ await allestisci({ordine:['riavvolgitore','lupo-rovente','mastodonte','campana-di-schiuma','controcorrente','serra-viva','vedova-di-seta'],sponsor:['noctelia','tutelior'],
      posti:{'riavvolgitore':[2,13,7,3,[7,7]],'mastodonte':[7,8,9,2,[7,7]],'controcorrente':[6,5,6,2,[7,6]],'vedova-di-seta':[5,9,8,3,[7,7]],
             'lupo-rovente':[7,7,2,2,[7,8]],'campana-di-schiuma':[9,9,8,3,[7,8]],'serra-viva':[8,2,9,3,[7,3]],'lanterna-palude':[8,13,6,2,[7,8]]},
      stato:{p:{round:4,turno:'A'},A:{punti:7,hype:5},B:{punti:7,hype:1}}});
      const i=idx('riavvolgitore'),j=idx('lupo-rovente'); G_().seleziona(i); await F.passi(.3); dadi([6,5,3,6,2,4, 3,2,1]);
      G_().agisci(i,{tipo:'attacca',j}); await punta(7,7,.88,.58,.41); await F.finche(()=>[...document.querySelectorAll('.scritta')].some(x=>x.textContent==='K.O.'),20); await F.finche(()=>document.querySelector('#avviso').classList.contains('su'),3); avvisoVia(); document.querySelector('#avviso').style.transition='none'; await F.passi(.1)}""", 0),
    "3-live-bloom": (r"""async()=>{ await allestisci({ordine:['lupo-rovente','mastodonte','serra-viva','riavvolgitore','lanterna-palude','vedova-di-seta','controcorrente'],sponsor:['noctelia','frizzalume'],
      posti:{'lupo-rovente':[6,9,7,3,[7,8]],'serra-viva':[5,8,9,4,[8,7]],'lanterna-palude':[5,6,8,3,[7,7]],'controcorrente':[9,10,6,2,[8,8]],
             'mastodonte':[7,7,11,3,[5,8]],'riavvolgitore':[11,8,6,2,[5,8]],'vedova-di-seta':[8,8,9,3,[5,8]],'campana-di-schiuma':[7,6,8,2,[5,8]]},
      stato:{p:{round:2,turno:'A'},A:{punti:2,hype:3},B:{punti:3,hype:2}}});
      const i=idx('serra-viva'),k=7*16+7; G_().seleziona(i); await F.passi(.3); avvisoVia(); await punta(7,7,1.6667,.5,.37); G_().agisci(i,{tipo:'abilita',quale:'tecno',k}); await F.finche(()=>ped_('serra-viva').azione?.nome,10); await F.finche(()=>!ped_('serra-viva').azione,10); await F.passi(.18)}""", 1),
    "4-odds-before-you-attack": (r"""async()=>{ await allestisci({ordine:['riavvolgitore','lupo-rovente','mastodonte','campana-di-schiuma','controcorrente','serra-viva','vedova-di-seta'],sponsor:['noctelia','tutelior'],
      posti:{'riavvolgitore':[4,6,7,3,[7,7]],'mastodonte':[7,8,9,2,[7,7]],'controcorrente':[5,3,6,2,[6,2]],'vedova-di-seta':[5,9,8,3,[7,7]],
             'lupo-rovente':[7,7,6,2,[7,8]],'campana-di-schiuma':[9,9,8,3,[7,8]],'serra-viva':[8,11,9,3,[7,8]],'lanterna-palude':[8,2,6,2,[8,3]]},
      stato:{p:{round:3,turno:'A'},A:{punti:5,hype:4},B:{punti:4,hype:3}}});
      const i=idx('riavvolgitore'),j=idx('lupo-rovente'); G_().seleziona(i); await F.passi(.3); const t=P_().tiro(i,j); if(t.no) throw Error(t.no); G_().indicaTiro({j,t}); avvisoVia(); await punta(6,7,1.2,.52,.34); await F.passi(1.2)}""", 0),
    "5-draft": (r"""async()=>{ await scelta(['riavvolgitore','lupo-rovente','mastodonte','campana-di-schiuma']); taglia(7,7,1.0); avvisoVia();
      const b=[...document.querySelectorAll('#scelta .griglia button')].find(x=>x.textContent.startsWith('Ren')); b.click(); await F.passi(1.5)}""", 0),
    "6-canal-market": (r"""async()=>{ document.querySelector('#gArena').value='mercato'; await allestisci({ordine:['scia-dolce','lupo-rovente','cicala','mastodonte','lanterna-palude','controcorrente','vedova-di-seta'],sponsor:['noctelia','frizzalume'],
      posti:{'scia-dolce':[7,7,7,3,[7,8]],'cicala':[8,4,8,3,[7,6]],'lanterna-palude':[6,6,8,3,[7,7]],'vedova-di-seta':[9,5,9,2,[8,7]],
             'lupo-rovente':[7,8,7,3,[7,7]],'mastodonte':[7,11,11,3,[7,8]],'controcorrente':[8,9,6,2,[8,8]],'riavvolgitore':[10,11,7,2,[8,8]]},
      stato:{p:{round:3,turno:'A'},A:{punti:7,hype:1},B:{punti:5,hype:1},dopo:(p)=>{Object.assign(p.bandiere[0],{k:8*16+8,chi:-1})}}});
      const i=idx('scia-dolce'),j=idx('lupo-rovente'); G_().seleziona(i); await F.passi(.3); dadi([6,6,5,2,4,6]); G_().agisci(i,{tipo:'attacca',j}); await punta(7,8,1.55,.5,.36); await F.finche(()=>[...document.querySelectorAll('.scritta')].some(x=>/^−/.test(x.textContent)),20); avvisoVia(); await F.passi(1/60,1/60)}""", 3),
    "riserva-studio-blackout": (r"""async()=>{ await allestisci({ordine:['lupo-rovente','mastodonte','serra-viva','riavvolgitore','lanterna-palude','vedova-di-seta','controcorrente'],sponsor:['noctelia','frizzalume'],
      posti:{'lupo-rovente':[7,7,7,3,[7,8]],'serra-viva':[5,6,9,4,[7,7]],'lanterna-palude':[5,9,8,3,[7,8]],'controcorrente':[8,4,6,2,[8,6]],
             'mastodonte':[7,8,11,3,[7,7]],'riavvolgitore':[11,9,6,2,[7,7]],'vedova-di-seta':[9,9,9,3,[7,7]],'campana-di-schiuma':[8,13,8,2,[7,9]]},
      stato:{p:{round:4,turno:'B'},A:{punti:6,hype:3},B:{punti:5,hype:6}}});
      const i=idx('mastodonte'); G_().seleziona(i); await F.passi(.3); await punta(7,7,1.0,.5,.47); G_().agisci(i,{tipo:'colpo',celle:[],j:-1}); await F.passi(1.0)}""", 0),
}
SCONTRO = r"""async()=>{ await allestisci({ordine:['lupo-rovente','mastodonte','serra-viva','riavvolgitore','lanterna-palude','vedova-di-seta','controcorrente'],sponsor:['noctelia','frizzalume'],
      posti:{'lupo-rovente':[8,7,7,3,[8,8]],'serra-viva':[4,4,9,4,[7,7]],'lanterna-palude':[6,4,8,3,[7,7]],'controcorrente':[8,2,6,2,[8,8]],
             'mastodonte':[8,8,11,3,[8,7]],'riavvolgitore':[13,13,6,2,[8,7]],'vedova-di-seta':[9,11,9,3,[8,9]],'campana-di-schiuma':[6,12,8,2,[8,9]]},
      stato:{p:{round:2,turno:'A'},A:{punti:2,hype:1},B:{punti:3,hype:1}}}); const i=idx('lupo-rovente'),j=idx('mastodonte'); G_().seleziona(i); await F.passi(.3); dadi([6,6,5,2,4,6,6,3,2,4,1]); G_().agisci(i,{tipo:'abilita',quale:'tecno',k:P_().cella(j)}); await F.passi(.3); prova.val.sfocatura=0; await punta(8,8,3,.315,.81); await F.finche(()=>[...document.querySelectorAll('.scritta')].some(x=>/^−/.test(x.textContent)),20); await F.passi(1/60,1/60); }"""
NUDO = "()=>{document.body.classList.add('pulito');const s=document.createElement('style');s.textContent='#segni,.hud,#basso,#alto,#tabella{opacity:0!important}';document.head.append(s)}"


def apri(br, porta, w=1280, h=720, dpr=1.5):
    c = br.new_context(viewport=dict(width=w, height=h), device_scale_factor=dpr, locale="en-US")
    c.add_init_script("try{localStorage.setItem('hyperium-lezione','si');localStorage.setItem('zenit-prova-2',JSON.stringify({qualita:'alta'}))}catch{}")
    pg = c.new_page()
    pg.set_default_timeout(180000)
    pg.on("pageerror", lambda e: print("ERRORE nella pagina:", e))
    pg.goto(f"http://127.0.0.1:{porta}/index.html")
    pg.wait_for_selector("body.pronto", state="attached")
    pg.evaluate(OROLOGIO)
    pg.evaluate(REGIA)
    return pg


def foto(pg):
    pg.evaluate("async()=>{F.scatta(0)}")
    return pg.screenshot(animations="allow")


# ---------- titolo a pixel ----------
G={'H':"XX...XX XX...XX XX...XX XX...XX XXXXXXX XXXXXXX XX...XX XX...XX XX...XX",
'Y':"XX...XX XX...XX XX...XX XXX.XXX .XXXXX. ..XXX.. ..XXX.. ..XXX.. ..XXX..",
'P':"XXXXXX. XXXXXXX XX...XX XX...XX XXXXXXX XXXXXX. XX..... XX..... XX.....",
'E':"XXXXXXX XXXXXXX XX..... XXXXX.. XXXXX.. XX..... XX..... XXXXXXX XXXXXXX",
'R':"XXXXXX. XXXXXXX XX...XX XX...XX XXXXXXX XXXXXX. XX.XXX. XX..XXX XX...XX",
'I':"XXXX XXXX .XX. .XX. .XX. .XX. .XX. XXXX XXXX",
'U':"XX...XX XX...XX XX...XX XX...XX XX...XX XX...XX XX...XX XXXXXXX .XXXXX.",
'M':"XX....XX XXX..XXX XXXXXXXX XXXXXXXX XX.XX.XX XX....XX XX....XX XX....XX XX....XX"}
S={'A':".XXX. XX.XX XX.XX XXXXX XX.XX XX.XX XX.XX",'R':"XXXX. XX.XX XX.XX XXXX. XX.XX XX.XX XX.XX",'E':"XXXXX XX... XX... XXXX. XX... XX... XXXXX",
'N':"XX..XX XXX.XX XXXXXX XX.XXX XX..XX XX..XX XX..XX",'L':"XX... XX... XX... XX... XX... XX... XXXXX",'I':"XX XX XX XX XX XX XX",'V':"XX.XX XX.XX XX.XX XX.XX XX.XX .XXX. ..X..",' ':"... ... ... ... ... ... ..."}
def maschera(t,F,sp=1):
    r=[F[c].split() for c in t]; h=len(r[0]); w=sum(len(g[0]) for g in r)+sp*(len(r)-1); m=np.zeros((h,w),np.uint8); x=0
    for g in r:
        for y,l in enumerate(g):
            for i,c in enumerate(l): m[y,x+i]=255*(c=='X')
        x+=len(g[0])+sp
    return m
def lingua(m,u): return cv2.resize(m,None,fx=u,fy=u,interpolation=cv2.INTER_NEAREST)
def titolo(img,t,F,u,cx,y,sfum,spess,alone=(62,224,208),est=(18,84,96),sp=1,forza=.55):
    """lettere a pixel: alone, contorno scuro, spessore in basso, colore a fasce"""
    m0=maschera(t,F,sp); H,W=m0.shape; p=4; m0=np.pad(m0,p); m=lingua(m0,u); h,w=m.shape; x=cx-w//2; y0=y-p*u
    base=np.array(img).astype(np.float32); tela=np.zeros(base.shape[:2],np.uint8)
    def metti(mm,dy=0,dx=0):
        t=np.zeros(base.shape[:2],np.uint8); ys,xs=y0+dy,x+dx; a=max(0,ys);b=min(base.shape[0],ys+h);c=max(0,xs);d=min(base.shape[1],xs+w); t[a:b,c:d]=mm[a-ys:b-ys,c-xs:d-xs]; return t
    pieno=metti(m); prof=pieno.copy()
    for d in range(1,spess+1): prof=np.maximum(prof,metti(m,d))
    k=max(2,u//2); cont=cv2.dilate(prof,np.ones((2*k+1,2*k+1),np.uint8))
    al=cv2.GaussianBlur(cont,(0,0),u*1.8).astype(np.float32)/255*forza
    base=base+al[...,None]*np.array(alone,np.float32); base=np.minimum(base,255)
    base[cont>0]=(6,10,20); base[prof>0]=est
    righe=np.clip((np.arange(base.shape[0])-y)//u,0,H-1); col=np.array(sfum,np.float32)
    idx=np.clip((righe*len(col)//H),0,len(col)-1); C=np.repeat(col[idx][:,None,:],base.shape[1],1); base[pieno>0]=C[pieno>0]
    # filo di luce in alto su ogni lettera
    su=(pieno>0)&(np.roll(pieno,max(1,u//4),0)==0); base[su]=(255,255,255)
    return Image.fromarray(base.astype(np.uint8))
TITOLO=[(240,255,252),(210,252,246),(140,242,232),(74,226,212),(46,196,190)]
def velo(img,alto,basso=0,forza=.85):
    a=np.array(img).astype(np.float32); h=a.shape[0]; y=np.arange(h); f=np.clip(1-y/alto,0,1)**.8*forza
    if basso: f=np.maximum(f,np.clip((y-(h-basso))/basso,0,1)*.6)
    a=a*(1-f[:,None,None])+np.array((6,10,20))*f[:,None,None]; return Image.fromarray(a.astype(np.uint8))
def logo(img,cx,y,u=8,v=4,gap=16):
    img=titolo(img,'HYPERIUM',G,u,cx,y,TITOLO,u//2+2)
    y2=y+9*u+u//2+2+gap
    return titolo(img,'ARENA LIVE',S,v,cx,y2,[(255,255,255)],max(2,v//2),est=(28,85,150),alone=(47,123,255),sp=2,forza=.5)


def copertina(br, porta):
    pg = apri(br, porta, 630, 500, 1)
    pg.evaluate(NUDO)
    pg.evaluate(SCONTRO)
    f = []
    for _ in range(9):
        f.append(Image.open(io.BytesIO(foto(pg))).convert("RGB"))
        pg.evaluate("F.passi(1/30)")
    pg.context.close()
    im, q = f[8], (522, 172, 630, 500)
    im.paste(f[6].crop(q), q[:2])
    return logo(velo(im, 170), 315, 18)


if __name__ == "__main__":
    dove = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RADICE, "docs", "itch")
    nomi = sys.argv[2:] or ["cover", *SCENE]
    os.makedirs(dove, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sito, directory=RADICE))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        for n in nomi:
            if n == "cover":
                copertina(br, srv.server_port).save(os.path.join(dove, "cover.png"))
            else:
                scena, passi = SCENE[n]
                pg = apri(br, srv.server_port)
                pg.evaluate(scena)
                for _ in range(passi):
                    foto(pg)  # come quando sono state approvate: una foto a passo
                    pg.evaluate("F.passi(1/30)")
                with open(os.path.join(dove, n + ".png"), "wb") as x:
                    x.write(foto(pg))
                pg.context.close()
            print(n, "fatta", flush=True)
        br.close()
