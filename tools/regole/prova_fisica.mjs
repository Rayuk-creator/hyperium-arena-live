// Controlla la fisica con un modello scritto a parte: partite con mosse a caso e del computer, nei due luoghi. Dopo ogni azione ricostruisce tutto dagli eventi
// (posti, livelli, coperture, Integrità) e lo confronta con lo stato della partita: nessuno attraversa coperture o nemici, salite, scale, cadute e spinte giuste, niente uno dentro l'altro.
// Uso: node tools/regole/prova_fisica.mjs [partite] [seme]   (di partenza 200, circa 1 minuto e mezzo). Da lanciare dopo ogni modifica a movimento, coperture, spinte o abilità
import { createRequire } from 'node:module';
const R = new URL('../../', import.meta.url).href; const { N, Pianta, distanza, vicino, dentro, DIREZIONI, RESISTENZA } = await import(R+'src/regole/pianta.js');
const { Partita, squadreACaso } = await import(R+'src/regole/partita.js'); const { SPONSOR, postiCasse } = await import(R+'src/regole/sponsor.js'); const { scegli } = await import(R+'src/regole/computer.js'); const { ABILITA } = await import(R+'src/regole/abilita.js');
const { CAMPIONI, NUOVI } = await import(R+'src/regole/campioni.js'); Object.assign(CAMPIONI, NUOVI); // anche i campioni in preparazione
const { generaArena } = createRequire(import.meta.url)('../../src/arene/generatore.js');
const rc=k=>[k>>4,k&15], ch=(r,c)=>r*16+c;
const conta={}, err=new Map(); const E=(m,d)=>{ if(!err.has(m))err.set(m,{n:0,es:[]}); const e=err.get(m); e.n++; if(e.es.length<4)e.es.push(d); };
const casuale=(s)=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
function modello(p){ const P=p.pianta, m={lv:P.lv.map(r=>[...r]),solido:new Map(),pos:p.pedine.map(q=>q.r<0?-1:ch(q.r,q.c)),vita:p.pedine.map(q=>q.integrita),dop:p.pedine.map(q=>q.doppione),schiuma:new Set()};
  for(let k=0;k<256;k++){const x=P.resta(...rc(k)); if(x>0){const t=P.copertura(...rc(k)); if(t==='schiuma')m.schiuma.add(k);else m.solido.set(k,[t,x]);}} m.mac=new Set(); for(let k=0;k<256;k++) if(P.macerie(...rc(k)))m.mac.add(k); return m; }
const L=(m,k)=>m.lv[k>>4][k&15];
const scalaDa=(P,a,b)=>{const d=P.scale.get(a); return d!==undefined&&ch(...vicino(...rc(a),d))===b;};
function segui(p,prima,ev,a,info){
  const P=p.pianta,m=prima,sq=i=>p.pedine[i].sq,D=(x)=>`${info} ${JSON.stringify(a)} ${JSON.stringify(x)}`;
  for(const e of ev){ conta[e.tipo+(e.modo?':'+e.modo:'')]=(conta[e.tipo+(e.modo?':'+e.modo:'')]||0)+1;
    switch(e.tipo){
      case 'schierato': m.pos[e.i]=p.cella(e.i); break;
      case 'rientrato': m.pos[e.i]=ch(a.r,a.c); m.vita[e.i]=p.pedine[e.i].massimo; break;
      case 'mosso': { let dan=0; const via=e.celle; if(via[0]!==m.pos[e.i])E('parte da un altro posto',D(e)); 
        for(let n=1;n<via.length;n++){const x=via[n-1],y=via[n],su=L(m,y)-L(m,x); if(distanza(x,y)!==1)E('passo non vicino '+e.modo,D(e)); if(m.solido.has(y))E('attraversa una copertura '+e.modo,D(e)+m.solido.get(y));
          const chi=m.pos.findIndex((q,j)=>q===y&&j!==e.i); if(chi>=0&&sq(chi)!==sq(e.i)&&e.modo!=='scivolata')E('attraversa un nemico '+e.modo,D(e));
          m.dop.forEach((q,j)=>{if(q===y&&sq(j)!==sq(e.i)&&e.modo!=='scivolata')E('attraversa un doppione '+e.modo,D(e));});
          const sc=scalaDa(P,x,y), giuSc=scalaDa(P,y,x);
          const max={muovi:sc?9:1,impulso:sc?9:1,valzer:sc?9:1,scia:sc?9:1,carica:1,balzo:1,filo:2,scivolata:0,muta:0,espressa:1,passo:0}[e.modo]; if(max===undefined)E('modo sconosciuto',e.modo); if(su>max)E('sale troppo '+e.modo,D(e)+' su '+su); if(sc&&su>2)E('scala piu corta del dislivello',D(e)+' su '+su);
          if(e.modo==='balzo'&&su<-1)E('balzo scende troppo',D(e)); if(e.modo==='passo'&&su<-1)E('passo scende troppo',D(e));
          if(['muovi','impulso','valzer','scia','carica','scivolata','muta','espressa'].includes(e.modo)&&su<=-2&&!giuSc)dan+=-su-1; if(giuSc&&su<-2)E('scala piu corta in discesa',D(e)+' su '+su); }
        const fine=via.at(-1); if(e.modo==='carica'&&via.length>2){const v=via.slice(1).map((y,n)=>DIREZIONI.find(d=>ch(...vicino(...rc(via[n]),d))===y)); if(new Set(v).size>1)E('carica storta',D(e));}
        if(dan!==e.danno)E('danno da caduta sbagliato '+e.modo,D(e)+' atteso '+dan); m.vita[e.i]-=e.danno; m.pos[e.i]=fine; break; }
      case 'portato': for(let n=1;n<e.celle.length;n++){ if(distanza(e.celle[n-1],e.celle[n])!==1||m.solido.has(e.celle[n])||L(m,e.celle[n])-L(m,e.celle[n-1])>1)E('portato attraverso qualcosa',D(e)); } if(e.celle[0]!==e.da||e.celle.at(-1)!==e.k)E('portato: strada sbagliata',D(e)); m.pos[e.i]=e.k; if(distanza(m.pos[e.chi],e.k)!==1&&p.pedine[e.chi].r>=0)E('portato lontano',D(e)); break;
      case 'spinto': { let dan=0; for(let n=1;n<e.celle.length;n++){const x=e.celle[n-1],y=e.celle[n],su=L(m,y)-L(m,x); if(distanza(x,y)!==1)E('spinta non vicina',D(e)); if(m.solido.has(y))E('spinto in una copertura',D(e)); if(m.pos.some((q,j)=>q===y&&j!==e.i))E('spinto su un campione',D(e)); if(m.dop.some((q,j)=>q===y))E('spinto su un doppione',D(e)); if(su>0)E('spinto in salita',D(e)); dan+=Math.max(0,-su-1);}
        if(dan!==e.danno)E('danno spinta',D(e)+dan); m.vita[e.i]-=e.danno; m.pos[e.i]=e.celle.at(-1); break; }
      case 'salta': { if(e.modo==='salto'){ if(distanza(e.da,e.k)>2)E('salto lungo',D(e)); if(distanza(e.da,e.k)===2){ const mezzo=DIREZIONI.map(d=>vicino(...rc(e.da),d)).filter(v=>dentro(...v)).map(v=>ch(...v)).filter(x=>distanza(x,e.k)===1); const h=mezzo.map(x=>(L(m,x))*32+(m.solido.has(x)?{cassa:32,muretto:40,distributore:60,vetrata:48,maxischermo:80,siepe:50,guscio:60}[m.solido.get(x)[0]]:0)); const min=Math.min(...h), base=Math.max(L(m,e.da),L(m,e.k))*32; const alt=min-base; conta['salto scavalca '+(alt>=96?'96+ sopra':alt>64?'65-95':alt>32?'33-64':alt>0?'1-32':'0')]=(conta['salto scavalca '+(alt>=96?'96+ sopra':alt>64?'65-95':alt>32?'33-64':alt>0?'1-32':'0')]||0)+1; } }
        if(m.solido.has(e.k)||m.pos.some((q,j)=>q===e.k&&j!==e.i))E('salta su un posto occupato',D(e)); m.pos[e.i]=e.k; break; }
      case 'cambio': if(m.pos[e.i]!==e.da||m.pos[e.j]!==e.k||sq(e.i)!==sq(e.j)||distanza(e.da,e.k)>4)E('cambio sbagliato',D(e)); [m.pos[e.i],m.pos[e.j]]=[e.k,e.da]; break;
      case 'scambio': if(m.solido.has(e.k)||m.pos.some((q)=>q===e.k))E('scambio su un posto occupato',D(e)); m.pos[e.j]=e.k; m.dop[e.j]=-1; break;
      case 'doppione': if(m.solido.has(e.k)||m.pos.some((q)=>q===e.k))E('doppione su un posto occupato',D(e)); m.dop[e.i]=e.k; break;
      case 'attacco': if(e.j!==undefined)m.vita[e.j]-=e.danno; break;
      case 'curato': m.vita[e.i]+=e.n; break;
      case 'ko': m.pos[e.i]=-1; m.dop[e.i]=-1; break;
      case 'copertura': if(e.resta===0){m.solido.delete(e.k); if(m.schiuma.delete(e.k))m.lv[e.k>>4][e.k&15]--;} else if(m.solido.has(e.k))m.solido.get(e.k)[1]=e.resta; break;
      case 'riparata': if(m.solido.has(e.k))m.solido.get(e.k)[1]=e.resta; break;
      case 'consegna': e.celle.forEach(k=>{ if(m.solido.has(k)||m.pos.includes(k)||m.schiuma.has(k))E('cassa su qualcosa',D(e)); m.solido.set(k,['cassa',3]);}); break;
      case 'creata': if(m.solido.has(e.k)||m.pos.includes(e.k)||m.schiuma.has(e.k))E('creata su qualcosa',D(e)); if(e.cosa==='schiuma'){m.schiuma.add(e.k);m.lv[e.k>>4][e.k&15]++;} else m.solido.set(e.k,[e.cosa,RESISTENZA[e.cosa]]); if(p.pianta.scale.has(e.k))E('creata sulla scala',D(e)); { for(const[a0,d]of P.scale)if(ch(...vicino(...rc(a0),d))===e.k)conta['creata in cima alla scala: '+e.cosa]=(conta['creata in cima alla scala: '+e.cosa]||0)+1; } break;
      case 'sciolta': if(m.schiuma.delete(e.k))m.lv[e.k>>4][e.k&15]--; m.solido.delete(e.k); break;
      case 'attivato': m.dop[e.i]=-1; break; case 'spento': if(e.cosa==='doppione')m.dop[e.i]=-1; break;
    } }
  // confronto finale
  if(p.fase==='fine')return;
  p.pedine.forEach((q,i)=>{ const k=q.r<0?-1:ch(q.r,q.c); if(k!==m.pos[i])E('posizione diversa dagli eventi',D([i,k,m.pos[i]])); if(q.r>=0&&q.integrita!==m.vita[i])E('integrita diversa dagli eventi',D([i,q.integrita,m.vita[i]])); if(q.doppione!==m.dop[i])E('doppione diverso',D([i,q.doppione,m.dop[i]])); if(k>=0&&P.bloccato(q.r,q.c))E('campione dentro una copertura',D([i,k,P.copertura(q.r,q.c)])); if(k>=0&&!p.reazione&&p.pedine.some((x,j)=>j!==i&&x.r===q.r&&x.c===q.c))E('due nello stesso posto',D([i,k])); if(!p.reazione&&q.doppione>=0&&(P.bloccato(...rc(q.doppione))||p.chi(...rc(q.doppione))>=0))E('doppione dentro qualcosa',D([i])); });
  for(let k=0;k<256;k++){ if(P.lv[k>>4][k&15]!==L(m,k))E('livello diverso dagli eventi',D([k])); const x=P.resta(...rc(k)),t=P.copertura(...rc(k)); const mm=m.schiuma.has(k)?null:m.solido.get(k); if(t==='schiuma'?!m.schiuma.has(k):(x>0)!==!!mm||(mm&&(mm[0]!==t||mm[1]!==x)))E('copertura diversa dagli eventi',D([k,t,x,mm])); if(x>0&&t!=='maxischermo'&&x>RESISTENZA[t])E('resistenza oltre il massimo',D([k])); }
  const n=new Map(); for(const[,g]of P.aggiunte){const c=g.i+g.tipo;n.set(c,(n.get(c)||0)+1);} for(const[c,x]of n)if(x>(c.includes('guscio')?1:2))E('troppe opere',D(c));
  for(const b of p.bandiere){ if(b.k>=0&&P.bloccato(...rc(b.k)))E('bandiera dentro una copertura',D(b)); if(b.k>=0&&b.chi>=0)E('bandiera doppia',D(b)); }
}
function mosse(p,rnd){ const l=[]; switch(p.fase){ case 'sponsor': return Object.keys(SPONSOR).filter(x=>p.squadre.A.sponsor!==x&&p.squadre.B.sponsor!==x).map(id=>({tipo:'sponsor',id}));
  case 'schieramento': for(const i of p.daFare(p.turno))for(const k of p.posti[p.turno])if(p.chi(...rc(k))<0)l.push({tipo:'schiera',i,r:k>>4,c:k&15}); return l;
  case 'rientro': for(const i of p.daFare(p.turno))for(const k of p.postiRientro(p.turno))l.push({tipo:'rientra',i,r:k>>4,c:k&15}); return l;
  case 'reazione': return [{tipo:'reagisci',si:true},{tipo:'reagisci',si:false}]; case 'ritiro': return [{tipo:'ritira',dadi:[]},{tipo:'ritira',dadi:[0]}];
  case 'attivazioni': if(p.attiva<0)return p.daFare(p.turno).map(i=>({tipo:'attiva',i})); break; default: return []; }
  const i=p.attiva,g=[]; const mv=[],ab=[],at=[],al=[{tipo:'fine'}]; if(p.azioni>0){for(const k of p.arrivi(i,1).keys())mv.push({tipo:'muovi',r:k>>4,c:k&15}); for(const j of p.bersagli(i).keys())at.push({tipo:'attacca',j}); if(p.attacchi<2)for(let k=0;k<256;k++)if(p.pianta.resta(...rc(k))>0&&!p.tiroCopertura(i,k).no)at.push({tipo:'attacca',k});}
  for(const q of ['base','tecno']){const o=p.opzioni(i,q);if(!o.no)for(const[k,v]of o.scelte){ab.push({tipo:'abilita',quale:q,k,...(v.con?{j:[...v.con.keys()][Math.floor(rnd()*v.con.size)]}:{})});}}
  if(p.gratis)for(const k of p.passiGratis(i))mv.push({tipo:'passo',r:k>>4,c:k&15}); if(!p.puoRaccogliere().no)at.push({tipo:'raccogli'}); const pa=p.puoPassare(); if(!pa.no)pa.a.forEach(j=>at.push({tipo:'passa',j}));
  const c=p.colpo(); if(!c.no){ if(c.id==='zefirax'){const ce=[];for(let n=0;n<3;n++){const pc=postiCasse(p,ce);if(!pc.length)break;ce.push(pc[Math.floor(rnd()*pc.length)]);}if(ce.length)al.push({tipo:'colpo',celle:ce});} else if(c.id==='tutelior'){const n=p.pedine.findIndex(q=>q.sq!==p.pedine[i].sq&&q.r>=0);if(n>=0)al.push({tipo:'colpo',j:n});} else al.push({tipo:'colpo'}); }
  if(p.puoAzione())al.push({tipo:'azione'});
  for(const x of [mv,ab,ab,at,at])if(x.length)g.push(x); if(rnd()<.12||!g.length)g.push(al); return g[Math.floor(rnd()*g.length)]; }
const quante=+process.argv[2]||200; let az=0;
for(let s=1;s<=quante;s++){ const rnd=casuale(s*77+(+process.argv[3]||0)), mappa=generaArena((s%2)*100000+s), p=new Partita(new Pianta(mappa),squadreACaso(rnd),rnd); let g=0;
  // tutti piu robusti, cosi le partite durano e capita di tutto
  while(p.fase!=='fine'&&g++<900){ if(rnd()<.3)p.squadre.A.hype=p.squadre.B.hype=10; for(const q of p.pedine)if(rnd()<.2)q.energia=q.vis; const l=mosse(p,rnd); if(!l.length){E('nessuna mossa',s+' '+p.fase);break;} const a=s%3&&rnd()<.55?scegli(p,'normale'):l[Math.floor(rnd()*l.length)], m=modello(p); let ev; 
    try{ev=p.fai(a);}catch(e){ if(!/Vis|servono/.test(e.message))E('errore '+e.message,`${s} ${JSON.stringify(a)} ${e.stack.split('\n')[1]}`);break;} az++; segui(p,m,ev,a,`arena ${s}`);} }
console.log(`${quante} partite, ${az} azioni, ${Object.entries(conta).filter(([k]) => /mosso|spinto|salta|portato/.test(k)).reduce((t, [, n]) => t + n, 0)} movimenti: ${err.size ? 'ERRORI' : 'nessun errore'}`); process.exitCode = err.size ? 1 : 0; for(const[k,v]of err)console.log('***',k,v.n,'\n   ',v.es.map(x=>x.slice(0,420)).join('\n    '));
