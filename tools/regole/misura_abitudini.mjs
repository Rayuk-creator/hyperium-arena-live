// Che cosa costa le partite: il computer Normale contro se stesso con una sola abitudine cambiata (senza Hype, senza abilità, spavaldo...).
// Uso: node tools/regole/misura_abitudini.mjs LUOGO DA A   (LUOGO 1 Mercato, 0 Studio Zenit); V=nohype,noabil sceglie le varianti. 400 partite per variante (DA-A di 200) in circa 2 minuti
import { createRequire } from 'node:module';
const B=new URL('../../', import.meta.url).pathname;
const { Pianta } = await import(B+'src/regole/pianta.js'); const { Partita } = await import(B+'src/regole/partita.js');
const { scegli, LIVELLI } = await import(B+'src/regole/computer.js'); const { SPONSOR } = await import(B+'src/regole/sponsor.js');
const { generaArena, casuale } = createRequire(B)(B+'src/arene/generatore.js');
const [,,luogo,da,a]=process.argv; const N=LIVELLI.normale;
Object.assign(LIVELLI,{ uguale:{...N}, spavaldo:{...N,pericolo:0}, prudente:{...N,pericolo:1}, noabil:{...N,abilita:0}, abil:{...N,abilita:1}, nohype:{...N,hype:0,sponsor:0}, hype:{...N,hype:1,sponsor:1}, mira:{...N,mira:0}, distratto:{...N,errore:22,mira:1} });
const cop=Object.keys(SPONSOR).flatMap(x=>Object.keys(SPONSOR).filter(y=>y!==x).map(y=>[x,y]));
for(const v of (process.env.V||'uguale,spavaldo,prudente,noabil,abil,nohype,hype,mira,distratto').split(',')){
 let n=0,w=0,pari=0,f1=0,f1v=0,k1=0,k1v=0,kod=0,kov=0,cd=0,cv=0;
 for(let s=+da;s<+a;s++) for(const lato of ['A','B']){ const p=new Partita(new Pianta(generaArena((+luogo?100000:0)+s)),null,casuale(s*7+3)); const sc=()=>scegli(p,p.turno===lato?v:'normale');
  while(p.fase==='scelta')p.fai(sc()); const l=cop[s%cop.length]; p.fai({tipo:'sponsor',id:l[0]}); p.fai({tipo:'sponsor',id:l[1]});
  let pc=null,pk=null,K={A:0,B:0},C={A:0,B:0},g=0; while(p.fase!=='fine'){ if(++g>4000)throw 1; for(const e of p.fai(sc())){ if(e.tipo==='ko'){pk??=e.sq;K[e.sq]++;} if(e.tipo==='bandiera'&&e.cosa==='consegnata'){pc??=e.sq;C[e.sq]++;} } }
  n++; if(!p.vince){pari++;continue;} if(p.vince===lato)w++; if(pc){f1++;if(pc===p.vince)f1v++;} if(pk){k1++;if(pk===p.vince)k1v++;} if(K.A!==K.B){kod++;if((K.A>K.B?'A':'B')===p.vince)kov++;} if(C.A!==C.B){cd++;if((C.A>C.B?'A':'B')===p.vince)cv++;} }
 const q=(x,y)=>y?Math.round(x/y*100)+'%':'-', P=w/(n-pari); console.log(luogo==1?'Mercato':'Zenit',v,'n',n,'vince',q(w,n-pari),'±'+Math.round(196*Math.sqrt(P*(1-P)/(n-pari))),'| prima consegna->vince',q(f1v,f1),'primo KO->vince',q(k1v,k1),'piu KO->vince',q(kov,kod),'piu consegne->vince',q(cv,cd));
}
