"""Crea la pagina di anteprima (HTML) delle arene: la pianta fissa del tutorial
più le arene casuali fatte con src/arene/generatore.js (incluso nella pagina).

Uso: python3 tools/arene/anteprima.py assets/arene/studio-zenit/prima-serata.json docs/arene/anteprima-arene.html
"""
import os
import json
import sys

PAGINA = r"""<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>__TITOLO__</title>
<meta name="claude:search" content="Anteprima della pianta di un'arena a esagoni per un gioco tattico a turni futuristico. Mostra livelli d'altezza, coperture, maxischermi, zone da conquistare, Nodus e zone di schieramento delle due squadre. Si tocca un esagono per leggerne i dati e si gira la vista dal lato di una squadra o dell'altra.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark;--bg:#0b0e1a;--ink:#e9edf8;--dim:#9aa4c2;--panel:#141a2c;--acc:#3ee0d0}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,sans-serif;overflow-x:clip}
h1{font:700 clamp(28px,5vw,44px)/1.05 "Chakra Petch",sans-serif;margin:0}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style></head><body>
<style>
header{padding:20px 16px 8px;max-width:1240px;margin:auto}
header p{margin:6px 0 0;color:var(--dim)}
main{max-width:1240px;margin:auto;padding:0 16px 32px;display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}
@media(min-width:960px){main{grid-template-columns:minmax(0,1fr) 300px}}
#mappa{width:100%;height:auto;display:block;background:radial-gradient(ellipse at center,#1a2240,#0b0e1a 75%);border-radius:14px}
aside{background:var(--panel);border-radius:14px;padding:16px;display:grid;gap:14px;align-content:start}
.bottoni{display:flex;gap:8px;flex-wrap:wrap}
button{font:600 15px Inter,sans-serif;min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #2c3658;background:#1c2440;color:var(--ink);cursor:pointer}
button[aria-pressed=true]{background:var(--acc);color:#04211e;border-color:var(--acc)}
button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#info{min-height:72px;background:#0e1322;border-radius:10px;padding:12px;font-size:15px}
#info b{font-family:"Chakra Petch",sans-serif}
ul{margin:0;padding:0;list-style:none;display:grid;gap:6px;font-size:14px}
li{display:flex;gap:10px;align-items:center}
li i{flex:none;width:18px;height:18px;border-radius:4px;display:inline-block}
.num{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.num div{background:#0e1322;border-radius:10px;padding:8px 10px;font-size:13px;color:var(--dim)}
.num b{display:block;font:700 22px "Chakra Petch",sans-serif;color:var(--ink)}
</style>
<header><h1 id="titolo">__TITOLO__</h1><p id="sotto">Pianta 16 × 16, simmetrica per le due squadre. Tocca un esagono per leggerne i dati.</p></header>
<main>
<svg id="mappa" role="img" aria-label="Pianta dell'arena"></svg>
<aside>
<div class="bottoni" role="group" aria-label="Tipo di arena">
<button id="tTut" aria-pressed="true">Tutorial</button><button id="tCas" aria-pressed="false">Arena casuale</button></div>
<div class="bottoni" id="riga-seme" hidden><label for="seme" style="align-self:center">Seme</label>
<input id="seme" type="number" min="1" max="999999" inputmode="numeric" style="font:16px Inter,sans-serif;width:110px;min-height:44px;padding:0 10px;border-radius:10px;border:1px solid #2c3658;background:#0e1322;color:var(--ink)">
<button id="nuova">Nuova arena</button></div>
<div class="bottoni" role="group" aria-label="Lato della vista">
<button id="vA" aria-pressed="true">Vista squadra A</button><button id="vB" aria-pressed="false">Vista squadra B</button></div>
<div id="info">Tocca un esagono.</div>
<div class="num" id="num"></div>
<ul id="chiave"></ul>
</aside>
</main>
<script id="dati" type="application/json">__DATI__</script>
<script>__GENERATORE__</script>
<script>
{
const TUT=JSON.parse(document.getElementById('dati').textContent);
let M=TUT;
const N=M.griglia.righe,S=22,W=Math.sqrt(3)*S,H=8; // H = pixel per livello
const svg=document.getElementById('mappa');
const LIV=['#2a3150','#3a4670','#4d5d92','#6878b4'];
const LATO=['#161b30','#1f2742','#29345a','#35447a'];
const TER={'pista-led':'pista LED','tetto':'tetto','palco':'palco','pedana':'pedana','passerella':'passerella a grata','tetto-insegna':'tetto dell\u2019insegna'};
const NOMI={vetrata:'Vetrata olografica (copertura +1, resistenza 1)',cassa:'Cassa (copertura +1, resistenza 3)',distributore:'Distributore (copertura +1, resistenza 3)',muretto:'Muretto blindato (copertura +2, resistenza 5)',maxischermo:'Maxischermo (muro indistruttibile: blocca passaggio e vista)',nodus:'Nodus Resonans (chi si ferma prende 1 Vis e 1 dado in più al prossimo attacco; uno per round)',scala:'Scala',zona:'Zona',schieramento:'Schieramento'};
const VERSI={E:'est',O:'ovest',NE:'nord-est',NO:'nord-ovest',SE:'sud-est',SO:'sud-ovest'};
let lv,og;
function imposta(m){M=m;lv=M.livelli.map(r=>[...r].map(Number));og={};M.oggetti.forEach(o=>(og[o.r+','+o.c]??=[]).push(o));sel=null;
 document.getElementById('titolo').textContent=M.nome;
 const ctl=HyperiumArene.controllaArena(M),dz=ctl.distanze;
 document.getElementById('sotto').textContent=(M.seme?'Arena casuale dal seme '+M.seme+'. ':'Pianta fissa del tutorial. ')+'Controllo: '+(ctl.ok?'nessun errore':ctl.errori.length+' errori')+'. Distanza delle zone dallo schieramento (A/B): '+Object.entries(dz).map(([z,[a,b]])=>z+' '+a+'/'+b).join(', ')+'.';
 document.getElementById('info').textContent='Tocca un esagono.';conta();disegna()}
let lato='A',sel=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function pos(r,c){if(lato==='B'){r=N-1-r;c=N-1-c}return[16+W/2+c*W+(r&1?W/2:0),16+S+3*H+r*1.5*S,r]}
function hexp(x,y,s){let p=[];for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);p.push((x+s*Math.cos(a)).toFixed(1)+','+(y+s*Math.sin(a)).toFixed(1))}return p}
function disegna(){
 const celle=[];
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){const[x,y,vr]=pos(r,c);celle.push({r,c,x,y,vr})}
 celle.sort((a,b)=>a.vr-b.vr||a.x-b.x);
 let s='';
 for(const k of celle){
  const L=lv[k.r][k.c],y=k.y-L*H,p=hexp(k.x,y,S-.6);
  if(L>0){const b=hexp(k.x,k.y,S-.6);s+=`<polygon points="${p[0]} ${p[1]} ${p[2]} ${p[3]} ${b[3]} ${b[2]} ${b[1]} ${b[0]}" fill="${LATO[L]}"/>`}
  const o=og[k.r+','+k.c]||[];
  const sch=o.find(q=>q.tipo==='schieramento'),zo=o.find(q=>q.tipo==='zona');
  s+=`<polygon class="h" data-k="${k.r},${k.c}" points="${p.join(' ')}" fill="${LIV[L]}" stroke="${sel===k.r+','+k.c?'#fff':'#0b0e1a'}" stroke-width="${sel===k.r+','+k.c?2.5:1}"/>`;
  if(sch)s+=`<polygon points="${hexp(k.x,y,S-4).join(' ')}" fill="${sch.squadra==='A'?'#2f7bff':'#ff4a4a'}" opacity=".45" pointer-events="none"/>`;
  if(zo)s+=`<polygon points="${hexp(k.x,y,S-4).join(' ')}" fill="none" stroke="#5dff8a" stroke-width="2.5" pointer-events="none"/>`;
  for(const q of o){
   const X=k.x,Y=y;
   if(q.tipo==='vetrata')s+=`<rect x="${X-12}" y="${Y-14}" width="24" height="16" rx="2" fill="#7fe9ff" opacity=".7" stroke="#d8fbff" pointer-events="none"/>`;
   if(q.tipo==='cassa')s+=`<rect x="${X-10}" y="${Y-14}" width="20" height="18" fill="#d98a2b" stroke="#ffd29a" pointer-events="none"/><path d="M${X-10} ${Y-14}L${X+10} ${Y+4}M${X+10} ${Y-14}L${X-10} ${Y+4}" stroke="#8a5212" pointer-events="none"/>`;
   if(q.tipo==='distributore')s+=`<rect x="${X-8}" y="${Y-22}" width="16" height="26" rx="2" fill="#e0457a" stroke="#ffc2d6" pointer-events="none"/><rect x="${X-5}" y="${Y-19}" width="10" height="9" fill="#ffe7ef" pointer-events="none"/>`;
   if(q.tipo==='muretto')s+=`<rect x="${X-14}" y="${Y-12}" width="28" height="15" fill="#7d8598" stroke="#c9cfdc" pointer-events="none"/><path d="M${X-14} ${Y-5}H${X+14}M${X} ${Y-12}V${Y+3}" stroke="#4d5466" pointer-events="none"/>`;
   if(q.tipo==='maxischermo')s+=`<rect x="${X-15}" y="${Y-34}" width="30" height="34" fill="#0d2a33" stroke="#3ee0d0" stroke-width="2" pointer-events="none"/><rect x="${X-11}" y="${Y-30}" width="22" height="16" fill="#3ee0d0" opacity=".55" pointer-events="none"/>`;
   if(q.tipo==='nodus')s+=`<circle cx="${X}" cy="${Y}" r="11" fill="#a23bff" opacity=".35" pointer-events="none"/><path d="M${X} ${Y-8}L${X+6} ${Y}L${X} ${Y+8}L${X-6} ${Y}Z" fill="#c77dff" stroke="#f0dcff" pointer-events="none"/>`;
  }
 }
 for(const k of celle){const y=k.y-lv[k.r][k.c]*H,X=k.x,Y=y;for(const q of og[k.r+','+k.c]||[]){
   if(q.tipo==='scala'){const a={E:0,NE:-60,NO:-120,O:180,SO:120,SE:60}[q.verso]+(lato==='B'?180:0),rad=a*Math.PI/180;
    for(let i=1;i<=3;i++){const d=i*5,cx=X+Math.cos(rad)*d,cy=Y+Math.sin(rad)*d,nx=-Math.sin(rad)*5,ny=Math.cos(rad)*5;s+=`<line x1="${cx+nx}" y1="${cy+ny}" x2="${cx-nx}" y2="${cy-ny}" stroke="#fff" stroke-width="2" pointer-events="none"/>`}}
 }}
 const w=16*W+W/2+32,h=15*1.5*S+2*S+3*H+32;
 svg.setAttribute('viewBox',`0 0 ${w.toFixed(0)} ${h.toFixed(0)}`);svg.innerHTML=s;
}
function info(k){
 const[r,c]=k.split(',').map(Number),o=og[k]||[],L=lv[r][c];
 let t=`<b>Esagono ${r}, ${c}</b> · livello ${L} · ${esc(TER[M.terreno[r][c]]||M.terreno[r][c])}`;
 for(const q of o){let n=NOMI[q.tipo]||q.tipo;if(q.tipo==='scala')n+=' verso '+VERSI[q.verso]+' (sale di 2 livelli)';if(q.tipo==='zona')n+=' «'+q.zona+'»';if(q.tipo==='schieramento')n+=' squadra '+q.squadra;t+='<br>'+esc(n)}
 document.getElementById('info').innerHTML=t;
}
svg.addEventListener('click',e=>{const k=e.target.dataset?.k;if(!k)return;sel=k;disegna();info(k)});
for(const[id,v]of[['vA','A'],['vB','B']])document.getElementById(id).addEventListener('click',()=>{lato=v;document.getElementById('vA').setAttribute('aria-pressed',v==='A');document.getElementById('vB').setAttribute('aria-pressed',v==='B');disegna()});
function conta(){const cont={};M.oggetti.forEach(o=>cont[o.tipo]=(cont[o.tipo]||0)+1);
const liv=[0,0,0,0];lv.flat().forEach(v=>liv[v]++);
document.getElementById('num').innerHTML=[['Coperture',(cont.vetrata||0)+(cont.cassa||0)+(cont.distributore||0)+(cont.muretto||0)],['Maxischermi',cont.maxischermo||0],['Esagoni rialzati',liv[1]+liv[2]+liv[3]],['Nodus',cont.nodus||0]].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join('')}
document.getElementById('chiave').innerHTML=[['#2a3150','Livello 0 · pista e tetto'],['#3a4670','Livello 1 · palco e pedane'],['#4d5d92','Livello 2 · passerella'],['#6878b4','Livello 3 · insegna gigante'],['#5dff8a','Zona da controllare'],['#2f7bff','Schieramento A'],['#ff4a4a','Schieramento B'],['#7fe9ff','Vetrata olografica'],['#d98a2b','Cassa'],['#e0457a','Distributore'],['#7d8598','Muretto blindato'],['#3ee0d0','Maxischermo'],['#c77dff','Nodus Resonans'],['#ffffff','Scala (righe bianche)']].map(([c,t])=>`<li><i style="background:${c}"></i>${t}</li>`).join('');
const tasti=v=>{document.getElementById('tTut').setAttribute('aria-pressed',v==='t');document.getElementById('tCas').setAttribute('aria-pressed',v==='c');document.getElementById('riga-seme').hidden=v!=='c'};
const semeEl=document.getElementById('seme');
function casuale(s){s=Math.max(1,Math.min(999999,Math.floor(+s)||1));semeEl.value=s;try{imposta(HyperiumArene.generaArena(s))}catch(e){document.getElementById('sotto').textContent='Nessuna arena valida per il seme '+s+'.'}}
document.getElementById('tTut').addEventListener('click',()=>{tasti('t');imposta(TUT)});
document.getElementById('tCas').addEventListener('click',()=>{tasti('c');casuale(semeEl.value||1+Math.floor(Math.random()*999999))});
document.getElementById('nuova').addEventListener('click',()=>casuale(1+Math.floor(Math.random()*999999)));
semeEl.addEventListener('change',()=>casuale(semeEl.value));
imposta(TUT);
}
</script>
</body></html>
"""

if __name__ == "__main__":
    dati = json.load(open(sys.argv[1], encoding="utf-8"))
    testo = json.dumps(dati, ensure_ascii=False).replace("</", "<\\/")
    qui = os.path.dirname(os.path.abspath(__file__))
    gen = open(os.path.join(qui, "..", "..", "src", "arene", "generatore.js"), encoding="utf-8").read().replace("</", "<\\/")
    html = PAGINA.replace("__TITOLO__", "Arene di Hyperium").replace("__DATI__", testo).replace("__GENERATORE__", gen)
    with open(sys.argv[2], "w", encoding="utf-8") as f:
        f.write(html)
    print("scritto", sys.argv[2])
