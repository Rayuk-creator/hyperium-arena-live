// La partita sullo schermo: collega le regole (src/regole/) al motore 3D. Qui solo comandi e presentazione.
import { Pianta, N, RESISTENZA } from '../regole/pianta.js';
import { CAMPIONI } from '../regole/campioni.js';
import { Partita, squadreACaso, altra, ROUND, ATTACCHI, COSTO, RITIRA } from '../regole/partita.js';
import { LIVELLI, scegli } from '../regole/computer.js';
import { almeno, previsione } from '../regole/dadi.js';
import { CASSE, SPONSOR, postiCasse } from '../regole/sponsor.js';
import { IMPATTO, SCHEGGE, VIS } from './effetti.js';
import { pannelloTiro } from './tiro.js';
import { salottoOnline } from './online.js';
import { suona } from './suoni.js';

const NOME = { A: 'blu', B: 'rossa' }, FERMA = Symbol('partita chiusa'), MIRA = 0x3ee0d0, GIALLO = 0xffe27a;
const COPERTURE = { cassa: 'la cassa', muretto: 'il muretto', distributore: 'il distributore', vetrata: 'la vetrata', siepe: 'la siepe di neon', schiuma: 'il blocco di schiuma' };
// cosa fa ogni abilità, in breve
const TESTI = {
  muro: 'gli alleati accanto hanno 1 dado di difesa in più contro i colpi da lontano, fino alla sua prossima attivazione', balzo: 'salta fino a 3 esagoni, anche 1 livello in su o in giù, senza Reazioni',
  registrazione: 'le coperture danno a un nemico 1 dado in meno fino a fine round', filo: 'fino a 3 esagoni e 2 livelli in su, senza Reazioni né danni da caduta', siepe: 'fa crescere una copertura leggera entro 3 esagoni',
  gel: 'ridà 2 Integrità e toglie Radicato, oppure ripara una copertura di 2', schiuma: 'crea entro 3 esagoni un gradino che fa anche da copertura', scivolata: 'fino a 4 esagoni, attraverso nemici e macerie, senza Reazioni',
  carica: 'corre in linea retta fino a 3 esagoni, sfonda le coperture (non muretti e maxischermi) e colpisce', fendente: "colpisce con 2 dadi in più e ignora l'azione Guardia", riavvolgi: "torna dove ha iniziato l'attivazione, senza spendere azioni ma al posto di uno dei 2 attacchi", doppione: 'mette un ologramma: il prossimo attacco contro di lei va a vuoto e si scambiano di posto',
  fioritura: '7 esagoni fioriti: i nemici dentro o che entrano sono Radicati', lanterna: '7 esagoni di vapore: 1 Integrità subito agli alleati dentro, e a chi ci finisce l\'attivazione', ignifuga: '7 esagoni di schiuma: spegne gli effetti nemici e vieta ai nemici dentro le abilità tecnomagiche', salto: 'salta entro 2 esagoni, a qualsiasi livello',
};
const DIVIETI = { muro: 'Muro spento', doppione: 'Doppione spento', fioritura: 'Fioritura spenta', lanterna: 'Lanterna spenta' };
const PLAUSO = { critico: ['critico', 'critici'], alto: ['attacco dall\'alto'], ko: ['K.O.'], copertura: ['copertura rotta'] };
// marchi degli sponsor, su una griglia di 16: cassa con eliche, lampadina spenta, bicchiere con bollicine, ombrello
const MARCHI = { zefirax: ['#7fb4ff', 'M1 2h6v2H1zM9 2h6v2H9zM3 4h2v2H3zM11 4h2v2h-2zM3 7h10v8H3zM7 7v3h2V7'], noctelia: ['#5ee0c8', 'M5 1h6v2h2v5h-2v2H5V8H3V3h2zM6 11h4v2H6zM7 14h2v1H7z'], frizzalume: ['#b8f55e', 'M3 5h10v3h-1v7H4V8H3zM5 1h2v2H5zM9 0h2v2H9zM8 3h1v1H8z'], tutelior: ['#ff9ecb', 'M7 0h2v1h3v1h2v2h1v4h-2V7h-2v1H9v5H8v2H5v-3h2V8H5V7H3v1H1V4h1V2h2V1h3z'] };
const marchio = (id) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), t = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('shape-rendering', 'crispEdges'); t.setAttribute('d', MARCHI[id][1]); t.setAttribute('fill', MARCHI[id][0]); t.setAttribute('fill-rule', 'evenodd'); s.append(t); return s; };
const LUCE_SPONSOR = { zefirax: [0x7fb4ff, 0xffffff], noctelia: [0x5ee0c8, 0x15403a], frizzalume: [0xb8f55e, 0xffffff], tutelior: [0xff9ecb, 0xffffff] };
// suoni: di che cosa è fatta ogni copertura, cosa si sente quando un'abilità lascia qualcosa in arena, e gli eventi che ne hanno sempre lo stesso
const MATERIA = { cassa: 'Metallo', distributore: 'Metallo', maxischermo: 'Metallo', muretto: 'Pietra', vetrata: 'Vetro', siepe: 'Foglie', schiuma: 'Schiuma' }, OPERA = { siepe: 'crescono', schiuma: 'schiuma', fioritura: 'crescono', lanterna: 'vapore', ignifuga: 'schiuma' };
const SUONO = { preso: 'preso', sponsor: 'preso', schierato: 'atterra', rientrato: 'rientro', radicato: 'radicato', guardia: 'guardia', nodus: 'nodus', azione: 'azione', hype: 'hype', round: 'sigla', fineRound: 'fineRound', colpo: 'sponsor', buio: 'buio', consegna: 'droni', bibita: 'bibita', premio: 'premio', muro: 'muro', registrato: 'registrato', doppione: 'ologramma', riparata: 'cura', curato: 'cura', liberato: 'libero', spento: 'spento', sciolta: 'spento', reazione: 'reazione', ko: 'ko' };
const danni = (n) => (n === 1 ? '1 danno' : `${n} danni`);
export function avviaGioco(E) {
  const $ = E.$, tiro = pannelloTiro($('tiro'));
  // computer: la squadra che non si gioca da questa pagina (il computer, oppure l'avversario online); rete: l'Incontro della partita online; invio: mossa inviata, si aspetta chi ospita
  let diChi = null, p = null, ped = [], computer = null, rete = null, invio = false, livello = 'normale', round = 0, scelto = -1, meta = null, mira = null, arrivi = new Map(), bersagli = new Map(), occupato = false, giro = 0, esito = null, puntata = '', abil = null, inquadrata = null, inTiro = false, saltato = false, fissa = false, carica = false, punti = { A: 0, B: 0 }, hype = { A: 0, B: 0 }, vita = [], etichette = [], tPlauso, spon = null, indicato = null, guardato = null; // guardato: campione toccato durante la scelta della squadra; spon: colpo di scena da confermare { id, celle, j }; indicato: sponsor toccato prima della partita
  const attesa = (ms) => { const mio = giro; return new Promise((f, no) => setTimeout(() => (mio === giro ? f() : no(FERMA)), ms * E.velocita)); };
  const guarda = (x, z) => E.inquadra(x * 0.85, z * 0.72); // un po' verso il centro, per vedere più arena che bordo
  const rc = (k) => [Math.floor(k / N), k % N], q = (i) => p.pedine[i], umano = () => p && p.turno !== computer && !occupato && p.fase !== 'fine' && (!rete || rete.collegato), LUI = () => (rete ? "L'avversario" : 'Il computer'), lui = () => (rete ? "l'avversario" : 'il computer');
  const piazza = () => p.fase === 'schieramento' || p.fase === 'rientro', posti = () => (p.fase === 'rientro' ? p.postiRientro(p.turno) : p.posti[p.turno].filter((k) => p.libero(k))), gratis = () => p.gratis && p.attiva === scelto && !saltato;

  const festa = (sq) => { E.esulta(sq); suona('boato', { ogni: 1 }); }; // il pubblico della squadra
  const arena = (seme) => (seme ? globalThis.HyperiumArene.generaArena(seme) : E.serata);
  function nuova(contro) {
    const mappa = arena($('gArena').value === 'caso' ? 1 + Math.floor(Math.random() * 99999) : 0); rete = null; livello = $('gLivello').value;
    return entra(contro ? 'B' : null, new Partita(new Pianta(mappa), $('gSquadre').value === 'caso' ? squadreACaso() : null));
  }
  // si apre una partita, nuova o già cominciata (online, quando si riprende)
  async function entra(altrui, partita) {
    const mio = ++giro; diChi = null; occupato = true; invio = false; computer = altrui; abil = spon = indicato = guardato = null; scelto = -1; meta = mira = null; arrivi = new Map(); esito = null; inTiro = carica = false; E.st.gioco = true; punti = { A: 0, B: 0 }; hype = { A: 0, B: 0 }; $('plauso').classList.remove('su'); $('annuncio').classList.remove('su');
    document.body.classList.remove('menu'); document.body.classList.add('partita'); $('svelto').textContent = rete ? 'Animazioni veloci' : 'Computer veloce'; $('esci').textContent = rete ? 'Lascia la partita' : 'Torna al menu';
    E.pedine.slice().forEach(E.togliPedina); E.primoPiano(null); E.monta({ ...partita.pianta.mappa, oggetti: partita.pianta.oggetti }); pulisci(); $('segni').replaceChildren();
    p = partita; ped = []; vita = []; etichette = []; if (p.pedine.length && !(await mettiPedine())) return;
    for (const [k] of p.pianta.colpi) E.rovina(k, p.pianta.restaFissa(...rc(k))); esito = p.vince || null;
    p.pedine.forEach((x, i) => { if (x.r >= 0) { E.posa(ped[i], x.r, x.c); Object.assign(ped[i], { r: x.r, c: x.c }); } });
    E.gira(altrui === 'A' ? 0 : Math.PI); inquadrata = null; // si guarda dal lato della propria squadra
    occupato = false; E.vista.zoomA = Math.max(0.6, Math.min(1.3, innerWidth / 640)); prossimo();
  }
  // le squadre sono fatte: si creano i campioni in arena, ancora nascosti. Falso se intanto la partita è stata chiusa
  async function mettiPedine() {
    const mio = giro; vita = p.pedine.map((x) => x.integrita);
    etichette = p.pedine.map((x) => { const d = document.createElement('div'), b = document.createElement('b'), i = document.createElement('i'), s = document.createElement('span'); d.className = 'vita ' + x.sq; d.hidden = true; b.append(i, document.createElement('u')); d.append(b, s); $('segni').append(d); return d; });
    for (const [i, x] of p.pedine.entries()) { const k = await E.creaPedina(x.id, E.COLORI[x.sq]); if (mio !== giro) { E.togliPedina(k); return false; } k.i = i; k.dir = [0, x.sq === 'A' ? 1 : -1]; E.mostraPedina(k, false); ped.push(k); } return true;
  }
  function pulisci() { for (const n of ['arrivi', 'danno', 'meta', 'strada', 'posti', 'nemici', 'mira', 'riparo', 'abil', 'area']) E.evidenzia(n, null); E.fx?.linea(null); }
  function menu() { giro++; p = null; if (rete) { rete = null; online.esci(); } occupato = inTiro = invio = false; E.st.gioco = false; pulisci(); $('segni').replaceChildren(); document.body.classList.remove('partita'); document.body.classList.add('menu'); $('chiudi').click(); }

  // ---------- turno ----------
  function prossimo() {
    const mio = giro; if (!p) return; if (rete?.coda.length) return pompa(); if (p.fase === 'ritiro') return chiediRitiro(); hype = { A: p.squadre.A.hype, B: p.squadre.B.hype }; round = p.round; scelto = -1; meta = mira = abil = spon = null; E.sincronizza(p); E.buio(p.buio); arrivi = new Map(); bersagli = new Map(); inTiro = false; pulisci(); punti = { A: p.squadre.A.punti, B: p.squadre.B.punti }; p.pedine.forEach((x, i) => { vita[i] = x.integrita; });
    if (computer !== null && p.fase !== 'fine') { if (p.turno !== computer && diChi === computer) suona('tocca'); diChi = p.turno; } // tocca di nuovo a te
    if (p.fase === 'reazione') return chiediReazione(); carica = false; // se è stato spinto via, il colpo non c'è più
    if (p.attiva >= 0) scelto = p.attiva; if (!p.gratis) saltato = false;
    if (piazza()) { const s = p.posti[p.turno], [r, c] = rc(s[Math.floor(s.length / 2)]); if (inquadrata !== p.fase + p.turno) { inquadrata = p.fase + p.turno; centraCella(r, c); } }
    else if (p.fase === 'attivazioni' && scelto < 0 && inquadrata !== 'gioco') { inquadrata = 'gioco'; E.inquadra(0, 0); }
    if (p.turno !== computer && p.fase === 'rientro') seleziona(p.daFare(p.turno)[0]); else if (p.turno !== computer && scelto >= 0) seleziona(scelto); else disegna();
    if (p.fase !== 'fine' && p.turno === computer && !rete) { occupato = true; disegna(); attesa(p.attiva >= 0 ? 250 : 650).then(() => { occupato = false; return fai(scegli(p, livello)); }).catch((e) => { if (e !== FERMA) throw e; }); }
  }
  // dadi già tirati: chi ha abbastanza Hype può ritirarne, prima di vedere il colpo
  function chiediRitiro() {
    const S = p.sospeso, sq = p.turno, attacca = sq === q(S.i).sq, d = p.danniOra(), ora = S.k === undefined ? (d ? danni(d) : 'nessun danno') : `resistenza −${d}`;
    if (sq === computer) { $('cosa').textContent = `${LUI()} guarda i dadi: per ora ${ora}`; $('cosa').className = sq; if (rete) return; occupato = true; attesa(700).then(() => { occupato = false; return fai(scegli(p, livello)); }).catch((e) => { if (e !== FERMA) throw e; }); return; }
    $('cosa').textContent = `Squadra ${NOME[sq]}, per ora ${ora}. ${COSTO.ritiro} Hype per ritirare fino a ${RITIRA} dadi ${attacca ? "d'attacco" : 'di difesa'}: tocca quali`; $('cosa').className = sq; let scelti = []; $('azioni').replaceChildren();
    const si = bottone('', () => { if (scelti.length) fai({ tipo: 'ritira', dadi: scelti }); }, true); bottone('Tieni i dadi', () => { tiro.lascia(); fai({ tipo: 'ritira', dadi: [] }); });
    tiro.scegli(attacca ? 'A' : 'D', p.ritiro(sq).dadi, RITIRA, (l) => { scelti = l; si.disabled = !l.length; si.textContent = l.length === 1 ? `Ritira 1 dado · ${COSTO.ritiro} Hype` : `Ritira ${l.length || ''} dadi · ${COSTO.ritiro} Hype`.replace('  ', ' '); });
  }
  // una Reazione possibile: decide la squadra di chi può reagire, il movimento aspetta
  function chiediReazione() {
    const i = p.reazione.chi[0], j = p.attiva, t = p.tiroReazione(i, j); E.volta(ped[i], ped[j].pos.x, ped[j].pos.z); disegna();
    if (p.turno === computer) { if (rete) return; occupato = true; attesa(350).then(() => { occupato = false; return fai(scegli(p, livello)); }).catch((e) => { if (e !== FERMA) throw e; }); return; }
    guarda(ped[j].pos.x, ped[j].pos.z); tiro.anteprima(t, p.turno, { base: q(i), bersaglio: q(j) }); E.evidenzia('mira', [p.cella(j)], MIRA, { fondo: 0.42, spesso: 4 }); E.evidenzia('posti', [p.cella(i)], 0xffffff, { fondo: 0.2 }); disegna();
  }
  function centraCella(r, c) { const k = ped.find((x) => x.r === r && x.c === c && x.s.gruppo.visible); if (k) guarda(k.pos.x, k.pos.z); else guarda((c + (r & 1) / 2 - 7.75) * 64, (r - 7.5) * 55.4); }
  async function fai(a) {
    if (rete) return mandaMossa([a]); let ev; try { ev = p.fai(a); } catch (e) { E.avviso(e.message); return; } await presenta(ev, a);
  }
  async function presenta(ev, a) {
    const mio = giro; occupato = true; invio = false; pulisci(); meta = mira = abil = spon = null; if (a.tipo === 'attacca' || a.tipo === 'ritira') inTiro = true; else disegna();
    try { for (const e of ev) { if (carica && e.i === carica.i && ['attacco', 'tirato', 'scambio'].includes(e.tipo)) await colpisciOra(e); await mostra(e); if (mio !== giro) return; } } catch (e) { if (e === FERMA) return; throw e; }
    occupato = false; prossimo();
  }
  // ---------- online: chi ospita esegue e invia, l'invitato chiede e aspetta la risposta ----------
  async function mandaMossa(l) {
    if (!umano()) { if (!rete.collegato) E.avviso('Collegamento perso: la mossa si può fare appena torna'); if (p?.fase === 'ritiro' && !occupato) prossimo(); return; } const x = rete.gioca(l); if (!x) { occupato = invio = true; pulisci(); meta = mira = abil = spon = null; $('azioni').replaceChildren(); $('cosa').textContent = 'Invio la mossa…'; return; }
    if (x.errore) E.avviso(x.errore.message); if (x.ev.length) await presenta(x.ev, l.at(-1)); else prossimo();
  }
  async function pompa() { // mostra quello che è arrivato, una cosa alla volta
    if (!rete || !p || (occupato && !invio)) return; const x = rete.prossima(); if (x) await presenta(x.ev, x.a); else if (invio && !rete.chiesta) { occupato = invio = false; prossimo(); }
  }
  const online = salottoOnline({
    $, arena, avviso: E.avviso, entra: (r) => { rete = r; return entra(r.lato === 'A' ? 'B' : 'A', r.partita); }, mosse: () => { pompa(); },
    libera: (t) => { if (t) E.avviso(t); if (invio) { occupato = invio = false; if (p) prossimo(); } },
    cambia: () => { if (p && p.fase !== 'fine') { if (rete?.uscito) E.avviso("L'avversario ha lasciato la partita"); else if (rete && !rete.collegato) E.avviso('Collegamento perso: si riprova da solo'); } if (p && !occupato && p.fase !== 'ritiro') disegna(); else if (p && !occupato) prossimo(); }, menu,
  });
  // fine della Carica: il campione è arrivato, il colpo parte quando il giocatore preme «Attacca»
  function colpisciOra(e) {
    carica = false; const x = q(e.i), y = q(e.j); E.volta(ped[e.i], ped[e.j].pos.x, ped[e.j].pos.z); inTiro = true; disegna(); $('cosa').textContent = `${x.nome} è arrivato davanti a ${y.nome}`; $('cosa').className = x.sq; E.evidenzia('mira', [ped[e.j].r * N + ped[e.j].c], MIRA, { fondo: 0.42, spesso: 4 });
    if (e.A) { const prev = previsione(e.A.length, e.D.length, e.arma.critico || 1); tiro.anteprima({ arma: e.arma, attacco: e.A.length, difesa: e.D.length, piu: e.piu, meno: e.meno, prev, ko: almeno(prev.danni, vita[e.j]) }, x.sq, { base: x, bersaglio: y }); $('tiro').hidden = false; } else $('tiro').hidden = true;
    return new Promise((ok) => { bottone('Attacca', () => { $('azioni').replaceChildren(); ok(); }, true); });
  }
  async function mostra(e) {
    const k = ped[e.i], x = p.pedine[e.i]; if (Object.hasOwn(SUONO, e.tipo)) suona(SUONO[e.tipo]); else if (e.tipo === 'creata' || e.tipo === 'area') suona(OPERA[e.cosa]);
    if (e.tipo === 'schierato' || e.tipo === 'rientrato') { vita[e.i] = x.massimo; k.dir = [0, x.sq === 'A' ? 1 : -1]; E.posa(k, x.r, x.c); if (e.tipo === 'rientrato') { E.avviso(`${x.nome} torna in arena`); await sfarfalla(k, true); } await attesa(150); }
    else if (e.tipo === 'attivato') { carica = false; E.primoPiano(k); if (x.sq === computer) { guarda(k.pos.x, k.pos.z); await attesa(350); } }
    else if (e.tipo === 'mosso') {
      const [r, c] = rc(e.celle.at(-1)); if (x.sq === computer) centraCella(r, c); if (e.modo === 'carica') { E.fx.anello(k.pos, 0xfff3b8, { a: 70, d: 0.35 }); E.fx.onda(petto(k, -40), [0xb9c2d0, 0xffffff], 14, 80); } if (e.modo && e.modo !== 'passo' && e.modo !== 'muovi') suona(e.modo);
      await new Promise((f) => { k.arrivo = f; E.percorri(k, e.celle, e.modo); if (!k.via.length) f(); }); Object.assign(k, { r, c });
      if (e.danno) { suona('caduta'); E.scossa(3); E.lampo(k); vita[e.i] -= e.danno; scritta(k, `−${e.danno}`, 'danno'); E.avviso(`${x.nome} salta giù e perde ${e.danno} Integrità`); } if (e.modo === 'balzo' || e.modo === 'filo') E.fx.onda(petto(k, -40), IMPATTO[x.id], 16, 70); if (e.modo === 'carica') { E.scossa(3.5); E.fx.anello(k.pos, 0xfff3b8, { a: 95, d: 0.4 }); } coloraZone();
    } else if (e.tipo === 'salta') {
      const [r, c] = rc(e.k), acqua = [0x8fd6ff, 0xffffff, 0xbfe9ff], qui = k.pos.clone(); suona(e.modo);
      if (e.modo === 'salto') { E.fx.fascio(qui, 0x5fb8ff, { largo: 70, alto: 200, d: 0.7 }); E.fx.pioggia(qui, acqua, 22, { su: 150, peso: 260 }); } else if (e.modo === 'riavvolgi') for (const t of [0, 0.1, 0.2]) E.fx.anello(qui, 0xfff1cf, { da: 80, a: 10, d: 0.4, t }); await new Promise((f) => { k.arrivo = f; E.salta(k, e.k, e.modo); }); suona('atterra'); if (e.modo === 'salto') { E.scossa(3); E.fx.pioggia(k.pos, acqua, 30, { su: 120, peso: 280, largo: 20 }); for (const t of [0, 0.12]) E.fx.anello(k.pos, 0x8fd6ff, { a: 100, d: 0.5, t }); } else if (e.modo === 'riavvolgi') { E.lampo(k, 0xfff1cf, 0.8, 0.35); for (const t of [0, 0.1]) E.fx.anello(k.pos, 0xfff1cf, { a: 80, d: 0.45, t }); } Object.assign(k, { r, c }); E.fx.onda(petto(k, -40), e.modo === 'salto' ? IMPATTO[x.id] : VIS, 26, 110); coloraZone(); await attesa(200);
    } else if (e.tipo === 'abilita') await abilita(e);
    else if (EFFETTI[e.tipo]) await EFFETTI[e.tipo](e, k, x);
    else if (e.tipo === 'attacco') await attacco(e);
    else if (e.tipo === 'tirato') await dadi(e);
    else if (e.tipo === 'ritirato') { hype[e.sq] -= e.costo; tabellone(); $('cosa').textContent = `La squadra ${NOME[e.sq]} ritira ${e.dadi.length === 1 ? '1 dado' : `${e.dadi.length} dadi`}`; $('cosa').className = e.sq; await tiro.ritira(e, attesa); }
    else if (e.tipo === 'azione') { hype[e.sq] -= e.costo; tabellone(); scritta(k, 'Azione in più'); if (x.sq === computer) E.avviso(`${LUI()} spende ${e.costo} Hype: un'azione in più per ${x.nome}`); await attesa(350); }
    else if (e.tipo === 'hype') { hype[e.sq] += e.n; tabellone(); plauso(e); }
    else if (e.tipo === 'copertura') await copertura(e);
    else if (e.tipo === 'spinto') {
      suona(e.tirato ? 'tirato' : 'spinto'); await new Promise((f) => { k.arrivo = f; E.spingi(k, e.celle); }); const [r, c] = rc(e.celle.at(-1)); Object.assign(k, { r, c });
      if (e.danno) { suona('caduta'); E.scossa(3); E.lampo(k); vita[e.i] = Math.max(0, vita[e.i] - e.danno); scritta(k, `−${e.danno} caduta`, 'danno'); } else scritta(k, e.tirato ? 'Tirato' : 'Spinto'); coloraZone(); await attesa(300);
    } else if (e.tipo === 'radicato') { scritta(k, 'Radicato', 'verde'); E.fx.scintille(petto(k, -30), [0x9fe6ff, 0x7ed28a], 12, 50); await attesa(350); }
    else if (e.tipo === 'ko') {
      vita[e.i] = 0; const s = altra(x.sq); scritta(k, 'K.O.', 'ko'); E.scossa(6); E.lampo(k, 0xffffff, 1, 0.35); E.fx.anello(k.pos, E.COLORI[s], { a: 120, d: 0.6 }); await E.anima(k, 'ko', { fps: 9 }); punti[s] += e.punti; tabellone(); festa(s); E.avviso(`${x.nome} è K.O.: ${e.punti > 1 ? `${e.punti} punti, con il premio Tutelior,` : '1 punto'} alla squadra ${NOME[s]}. Rientra a fine round`); await attesa(700); await sfarfalla(k, false); k.azione = null; coloraZone();
    } else if (e.tipo === 'guardia') { if (x.sq === computer) E.avviso(`${x.nome} si mette in guardia`); }
    else if (e.tipo === 'nodus') E.avviso(`${x.nome} assorbe 1 Vis dal Nodus`);
    else if (e.tipo === 'round') { round = e.n; tabellone(); ped.forEach((y) => { y.spento = false; }); E.avviso(`Round ${e.n} di ${ROUND}. Comincia ${e.sq === computer ? lui() : `la squadra ${NOME[e.sq]}`}`); await attesa(1100); }
    else if (e.tipo === 'fineRound') {
      inTiro = false; E.buio(false); const v = Object.values(e.zone), a = v.filter((s) => s === 'A').length, b = v.filter((s) => s === 'B').length; scelto = -1; punti = { A: punti.A + a, B: punti.B + b }; disegna(); $('cosa').textContent = `Fine del round ${e.n}`; $('cosa').className = ''; coloraZone(e.zone);
      E.avviso(`Fine del round ${e.n}. Zone prese: ${a} dai blu, ${b} dai rossi`); if (a !== b) festa(a > b ? 'A' : 'B'); await attesa(2200);
    } else if (e.tipo === 'rientro') { E.avviso(`Rientro: la squadra ${NOME[e.sq]} rimette in arena i suoi K.O.`); await attesa(500); }
    else if (e.tipo === 'finita') { esito = e.vince; suona(!e.vince ? 'fineRound' : e.vince === computer ? 'sconfitta' : 'vittoria'); if (e.vince) { festa(e.vince); ped.forEach((y, i) => { y.spento = false; if (q(i).sq === e.vince && q(i).r >= 0) E.anima(y, 'vittoria', { fps: 7 }); }); } }
  }
  // il campione annuncia l'abilità e fa il suo gesto
  async function abilita(e) {
    if (e.id === 'carica' && q(e.i).sq !== computer) carica = { i: e.i }; const k = ped[e.i], x = q(e.i), a = E.centro(e.k), gesto = { muro: 'abilita', siepe: 'abilita', schiuma: 'abilita', gel: 'abilita', filo: 'abilita', fioritura: 'abilita', lanterna: 'abilita', ignifuga: 'attacco', doppione: 'attacco' }[e.id];
    $('cosa').textContent = `${x.nome}: ${e.nome}`; $('cosa').className = x.sq; if (x.sq === computer) { guarda((k.pos.x + a.x) / 2, (k.pos.z + a.z) / 2); E.avviso(`${x.nome} usa ${e.nome}: ${TESTI[e.id]}`); }
    if (Math.hypot(a.x - k.pos.x, a.z - k.pos.z) > 4) E.volta(k, a.x, a.z); scritta(k, e.nome, e.quale === 'tecno' ? 'vis' : ''); suona(e.quale === 'tecno' ? 'vis' : 'abilita'); if (e.quale === 'tecno') { E.fx.scintille(petto(k, -20), VIS, 22, 70, 3, -60); E.fx.anello(k.pos, 0xffd84a, { da: 74, a: 14, d: 0.4 }); E.lampo(k, 0xffe27a, 0.6, 0.5); await attesa(320); }
    if (gesto) await E.anima(k, gesto, { fps: e.id === 'filo' ? 16 : 11 }); else await attesa(220);
  }
  const mostraOpere = async () => { E.sincronizza(p); await attesa(380); };
  // quello che resta dopo un'abilità, evento per evento
  const torna = () => { const k = ped[p.attiva]; if (k) guarda(k.pos.x, k.pos.z); }; // la vista torna su chi sta giocando
  const EFFETTI = {
    preso: async (e) => { guardato = null; if (e.sq === computer) E.avviso(`${LUI()} prende ${CAMPIONI[e.id].nome}`); disegna(); await attesa(e.sq === computer ? 500 : 200); },
    squadre: async () => { await mettiPedine(); },
    sponsor: async (e) => { indicato = null; if (e.sq === computer) { const s = SPONSOR[e.id]; E.avviso(`${LUI()} sceglie ${s.nome}. ${s.colpo}: ${s.testo}`); disegna(); await attesa(900); } },
    colpo: async (e) => {
      hype[e.sq] -= e.costo; tabellone(); const s = SPONSOR[e.id], d = $('annuncio'); d.replaceChildren(marchio(e.id), Object.assign(document.createElement('b'), { textContent: s.colpo }), Object.assign(document.createElement('span'), { textContent: `offerto da ${s.nome} alla squadra ${NOME[e.sq]}` })); d.className = `hud insala su ${e.sq}`; $('cosa').textContent = `${s.colpo}: ${s.testo}`; $('cosa').className = e.sq; $('azioni').replaceChildren(); festa(e.sq);
      await attesa(e.sq === computer ? 1900 : 1200); d.classList.remove('su');
    },
    buio: async () => { E.buio(true); await attesa(900); },
    consegna: async (e) => { const l = e.celle.map((x) => E.centro(x)); guarda(l.reduce((s, x) => s + x.x, 0) / l.length, l.reduce((s, x) => s + x.z, 0) / l.length); await E.consegna(e.celle); await attesa(500); torna(); },
    bibita: async (e, k) => { E.fx.onda(petto(k, -36), LUCE_SPONSOR.frizzalume, 20, 90); if (e.vis) { scritta(k, '+1 Vis', 'vis'); await attesa(330); } },
    premio: async (e, k) => { guarda(k.pos.x, k.pos.z); scritta(k, 'Vale 2 punti', 'ko'); E.fx.onda(petto(k, -36), LUCE_SPONSOR.tutelior, 30, 130); await attesa(1100); torna(); },
    muro: async (e, k) => { E.fx.onda(petto(k, -36), [0xfff3b8, 0xffffff], 30, 150); await attesa(350); },
    registrato: async (e, k) => { scritta(k, 'Registrato'); E.fx.scintille(petto(k), IMPATTO.riavvolgitore, 12, 50); await attesa(400); },
    creata: mostraOpere, sciolta: mostraOpere,
    // Vesna tende un filo fino al punto, e lì si accende l'ologramma
    doppione: async (e, k) => { const c = E.centro(e.k); await E.fx.colpo('vedova-di-seta', petto(k, 6), c.clone().setY(c.y + 40)); E.fx.fascio(c, 0x3ee0d0, { largo: 54, alto: 150, d: 0.9 }); for (const t of [0, 0.14, 0.28]) E.fx.anello(c, 0x3ee0d0, { a: 46, d: 0.5, t }); await mostraOpere(); },
    area: async (e, k) => {
      const c = E.centro(e.k), giro = e.celle.filter((x) => x !== e.k).map((x) => E.centro(x));
      if (e.cosa === 'fioritura') { // sboccia dal centro verso fuori
        const fiori = [0x9fe6ff, 0xffffff, 0x7ed28a]; E.fx.fascio(c, 0x7ed28a, { largo: 80, alto: 170, d: 1 }); E.fx.anello(c, 0x7ed28a, { a: 118, d: 0.7 }); E.fx.pioggia(c, fiori, 16, { su: 95 }); await attesa(160); for (const x of giro) { E.fx.pioggia(x, fiori, 9, { su: 80 }); E.fx.anello(x, 0x9fe6ff, { da: 6, a: 32, d: 0.4 }); }
      } else if (e.cosa === 'lanterna') { // la lanterna si accende in alto e il vapore sale da tutta l'area
        E.fx.fascio(c, 0x7dffc4, { largo: 130, alto: 190, d: 1.2, forza: 0.7 }); for (const t of [0, 0.2]) E.fx.anello(c, 0x7dffc4, { a: 118, d: 0.8, t }); for (const x of [c, ...giro]) E.fx.pioggia(x, [0x7dffc4, 0xd8ffee], 7, { su: 45, peso: -12, vita: 1.3, lato: 5 });
      } else { // il getto di Thessa arriva al centro e la schiuma si spande
        const neve = [0xffffff, 0xd3f1ff, 0xa9c9dc]; await E.fx.colpo('campana-di-schiuma', petto(k), c.clone().setY(c.y + 6)); E.scossa(1.5); E.fx.anello(c, 0xd3f1ff, { a: 118, d: 0.55 }); E.fx.onda(c.clone().setY(c.y + 6), neve, 34, 190); for (const x of [c, ...giro]) E.fx.pioggia(x, neve, 9, { su: 70, peso: 150, lato: 6, vita: 0.9 });
      }
      await mostraOpere(); await attesa(200);
    },
    riparata: async (e) => { const c = E.centro(e.k); if (!p.pianta.aggiunte.has(e.k)) E.rovina(e.k, e.resta); E.sincronizza(p); E.fx.scintille(c.setY(c.y + 24), IMPATTO['lanterna-palude'], 18, 60); E.avviso(`Riparata: ${COPERTURE[e.cosa]}, resistenza ${e.resta} su ${RESISTENZA[e.cosa]}`); await attesa(450); },
    curato: async (e, k, x) => { vita[e.i] = Math.min(x.massimo, vita[e.i] + e.n); scritta(k, `+${e.n}`, 'verde cura'); E.lampo(k, 0x7dffc4, 0.55, 0.45); E.fx.scintille(petto(k, -20), IMPATTO['lanterna-palude'], 14, 45, 3, -40); await attesa(400); },
    liberato: async (e, k) => { scritta(k, 'Libero', 'verde'); await attesa(350); },
    spento: async (e, k) => { E.sincronizza(p); if (k.s.gruppo.visible) scritta(k, DIVIETI[e.cosa]); await attesa(400); },
    chiede: async () => {},
    reazione: async (e, k, x) => { inTiro = true; scritta(k, 'Reazione!'); E.avviso(`${x.nome} reagisce contro ${q(e.j).nome}: si attiverà con 2 azioni`); await attesa(450); },
    // l'attacco va contro il doppione: si scambiano di posto e l'ologramma sparisce
    scambio: async (e, a, x) => {
      const v = ped[e.j], da = petto(v); E.volta(a, v.pos.x, v.pos.z); $('cosa').textContent = `${x.nome} attacca ${q(e.j).nome}`; $('cosa').className = x.sq; inTiro = false; disegna(); await attesa(200);
      E.sincronizza(p); E.posa(v, ...rc(e.k)); E.fx.scintille(petto(v), IMPATTO['vedova-di-seta'], 24, 80);
      await new Promise((fatto) => { E.anima(a, 'attacco', { fps: 12, colpo: async () => { sparo(e, x); await E.fx.colpo(e.arma.nome === 'Calcio del fucile' ? '' : x.id, bocca(a, da), da); suona('scambio'); E.fx.scintille(da, [0x3ee0d0, 0xffffff], 34, 110); fatto(); } }); });
      scritta(v, 'Era il doppione!'); E.avviso(`${q(e.j).nome} si scambia con il doppione: l'attacco va a vuoto`); coloraZone(); await attesa(700);
    },
  };
  const sparo = (e, x) => suona(e.arma.nome === 'Calcio del fucile' ? 'arma-calcio' : `arma-${x.id}`);
  const petto = (k, su = 0) => k.pos.clone().setY(k.pos.y + 44 + su);
  function bocca(k, a) { const da = petto(k), d = a.clone().sub(da).setY(0).normalize(); return da.addScaledVector(d, 24); }
  const bersaglio = (e) => (e.k === undefined ? petto(ped[e.j]) : E.centro(e.k).setY(E.centro(e.k).y + 20));
  // i dadi rotolano e si annullano; il colpo parte dopo, quando nessuno ritira più
  async function dadi(e) {
    const a = ped[e.i], b = e.k === undefined ? ped[e.j] : null, x = q(e.i), segno = bersaglio(e), nome = b ? q(e.j).nome : COPERTURE[E.pianta.copertura(...rc(e.k))];
    inTiro = true; E.volta(a, segno.x, segno.z); if (b) E.volta(b, a.pos.x, a.pos.z); if (x.sq === computer) guarda((a.pos.x + segno.x) / 2, (a.pos.z + segno.z) / 2);
    $('cosa').textContent = `${x.nome} attacca ${nome}`; $('cosa').className = x.sq; disegna(); E.evidenzia('mira', [b ? b.r * N + b.c : e.k], MIRA, { fondo: 0.2 });
    await tiro.lancia(e, x.sq, attesa, b ? `Guardia ${q(e.j).guardia}` : '');
  }
  async function attacco(e) {
    if (!e.tirato) await dadi(e); const a = ped[e.i], b = e.k === undefined ? ped[e.j] : null, x = q(e.i), segno = bersaglio(e); tiro.lascia(); $('azioni').replaceChildren();
    const testo = e.danno ? (b ? danni(e.danno) : `Resistenza −${Math.min(e.danno, E.pianta.resta(...rc(e.k)))}`) : e.A.some((d) => d > 3) ? 'Parato' : 'Mancato'; E.fx.linea(null); E.evidenzia('mira', null);
    await new Promise((fatto, no) => {
      const mio = giro, vai = setTimeout(() => { if (mio !== giro) no(FERMA); }, 6000), colpo = async () => {
        if (e.arma.nome === 'Fendente rovente') { const lato = E.proietta(segno.x, segno.y, segno.z)[0] < E.proietta(a.pos.x, a.pos.y, a.pos.z)[0]; E.fx.falce(bocca(a, segno), 0xff8a2a, { specchia: lato, gira: lato ? 0.35 : -0.35 }); E.fx.pioggia(segno.clone().setY(segno.y - 20), [0xffa24a, 0xffd9a0, 0xffffff], 20, { su: 90, peso: 120, lato: 3 }); E.scossa(2.5); }
        sparo(e, x); await E.fx.colpo(e.arma.nome === 'Calcio del fucile' ? '' : x.id, bocca(a, segno), segno); if (mio !== giro) return no(FERMA); if (b || !e.danno) suona(e.danno ? (e.critici ? 'colpitoForte' : 'colpito') : testo === 'Parato' ? 'parato' : 'mancato'); // sulle coperture suona la copertura tiro.esito(testo, e.danno);
        const colori = IMPATTO[x.id]; if (b && e.danno) { E.lampo(b, 0xffffff, e.critici ? 1 : 0.8, e.critici ? 0.28 : 0.18); if (e.critici) E.scossa(Math.min(5, 2 + e.danno * 0.6)); vita[e.j] = Math.max(0, vita[e.j] - e.danno); scritta(b, `−${e.danno}`, e.critici ? 'danno forte' : 'danno'); E.fx.scintille(segno, colori, 10 + e.danno * 5, 90); await E.anima(b, 'colpo', { fps: 11 }); } else { if (b) scritta(b, testo); E.fx.scintille(segno, colori, 6, 55, 2.5); }
        clearTimeout(vai); fatto();
      };
      E.anima(a, 'attacco', { fps: 12, colpo });
    });
    await attesa(450);
  }
  async function copertura(e) {
    const k = E.centro(e.k), su = k.clone().setY(k.y + 24), colori = SCHEGGE[e.cosa], creata = e.cosa === 'siepe' || e.cosa === 'schiuma', mostra = () => (creata ? E.sincronizza(p) : E.rovina(e.k, e.resta));
    if (e.resta > 0) { suona('crepa' + MATERIA[e.cosa]); E.fx.scintille(su, colori, 14, 70, 3.5); mostra(); E.avviso(`Danneggiata ${COPERTURE[e.cosa].replace(/^il /, '').replace(/^la /, '')}: resistenza ${e.resta} su ${RESISTENZA[e.cosa]}`.replace(/^Danneggiata (muretto|distributore|blocco)/, 'Danneggiato $1')); }
    else { if (e.cosa === 'vetrata' && !e.sfondata) { suona('crepaVetro'); E.incrina(e.k); await attesa(300); } suona('rompe' + MATERIA[e.cosa]); E.fx.scintille(su, colori, 46, 150, 5, 420); E.scossa(2.5); mostra(); const n = COPERTURE[e.cosa]; E.avviso(`Si rompe ${n}${creata || e.cosa === 'vetrata' ? '' : ': restano macerie'}`); }
    await attesa(e.sfondata ? 90 : 650);
  }
  async function sfarfalla(k, si) { for (const v of [!si, si, !si, si]) { E.mostraPedina(k, v); await attesa(90); } }
  function coloraZone(ora) { for (const z in p.zone) E.coloraZona(z, p.fase === 'schieramento' ? null : ora ? ora[z] : p.controllo(z)); }

  // ---------- scritte sopra l'arena ----------
  function scritta(k, testo, tipo = '') { const d = document.createElement('div'), s = document.createElement('span'); d.className = 'scritta'; s.className = tipo; s.textContent = testo; d.append(s); $('segni').append(d); d.dove = k.pos.clone().setY(k.pos.y + k.info.altezza + 14); d.mezza = s.offsetWidth / 2 + 6; metti(d); setTimeout(() => d.remove(), 1500); }
  function metti(d) { const [x, y] = E.proietta(d.dove.x, d.dove.y, d.dove.z); d.style.transform = `translate(${Math.max(d.mezza, Math.min(innerWidth - d.mezza, x))}px,${y}px)`; } // le scritte lunghe non escono dallo schermo
  function segni() { // Integrità e stati sotto i piedi di ogni campione; a ogni fotogramma seguono la telecamera
    if (!p) return; for (const d of $('segni').children) if (d.dove) metti(d);
    ped.forEach((k, i) => {
      const d = etichette[i], x = q(i), via = !k.s.gruppo.visible; if (d.hidden !== via) d.hidden = via; if (via) return; const [a, b] = E.proietta(k.pos.x, k.pos.y, k.pos.z); d.style.transform = `translate(${a.toFixed(1)}px,${(b + 15 * E.vista.zoom).toFixed(1)}px)`;
      const premio = p.premi.A === i || p.premi.B === i, stato = `${premio}|${vita[i]}|${x.inGuardia}|${x.radicato}|${x.registrato}|${x.muro}|${x.ridotto}|${k.spento}`; if (d.stato === stato) return; d.stato = stato; d.classList.toggle('spenta', !!k.spento); d.querySelector('i').style.width = vita[i] / x.massimo * 100 + '%'; d.querySelector('u').textContent = vita[i]; d.lastChild.textContent = [premio && 'Vale 2 punti', x.inGuardia && 'Guardia', x.muro && 'Muro', x.radicato && 'Radicato', x.registrato && 'Registrato', x.ridotto && '2 azioni'].filter(Boolean).join(' · ');
    });
  }

  // ---------- scelte del giocatore ----------
  function seleziona(i) {
    scelto = i; meta = mira = abil = spon = null; puntata = ''; pulisci(); const k = ped[i]; arrivi = new Map(); bersagli = new Map();
    if (piazza()) E.evidenzia('posti', posti(), 0xffffff, { fondo: 0.2 });
    else {
      E.primoPiano(k); if (gratis()) p.passiGratis(i).forEach((x) => arrivi.set(x, { mosse: 0, passi: 0, danno: 0, celle: [p.cella(i), x] })); else if (p.attiva !== i || p.azioni) { arrivi = p.arrivi(i, 1); bersagli = p.bersagli(i); }
      const sani = [...arrivi].filter(([, v]) => !v.danno).map(([x]) => x), rischio = [...arrivi].filter(([, v]) => v.danno).map(([x]) => x);
      E.evidenzia('arrivi', [...sani, p.cella(i)], 0xffffff, { fondo: 0.13 }); E.evidenzia('danno', rischio, 0xffb0b8, { fondo: 0.26 }); segnaNemici();
    }
    disegna();
  }
  const segnaNemici = () => E.evidenzia('nemici', [...bersagli.keys()].map((j) => p.cella(j)), MIRA, { fondo: 0.22, dentro: 5 });
  const possibile = (k) => scelto >= 0 && (piazza() ? posti().includes(k) : arrivi.has(k));
  function togliMeta() { fissa = false; if (meta === null && !mira) return; meta = mira = null; for (const n of ['meta', 'strada', 'mira', 'riparo', 'area']) E.evidenzia(n, null); E.fx.linea(null); disegna(); }
  function indica(k) {
    togliMeta(); meta = k; const v = piazza() ? null : arrivi.get(k);
    E.evidenzia('strada', v ? v.celle.slice(1, -1) : null, 0xffffff, { riga: 0, fondo: 0.34 }); E.evidenzia('meta', [k], v?.danno ? 0xffb0b8 : 0xffffff, { fondo: 0.4, dentro: 5 }); disegna();
  }
  // mostra il tiro prima di confermare: m = { j } per un nemico, { k } per una copertura
  function indicaTiro(m) {
    togliMeta(); mira = m; const e = bersaglio(m), k = m.k ?? p.cella(m.j); E.evidenzia('mira', [k], MIRA, { fondo: 0.42, spesso: 4 }); if (m.k === undefined && m.t.copertura !== null) E.evidenzia('riparo', [m.t.copertura], 0xffffff, { fondo: 0.3 });
    E.fx.linea(petto(ped[scelto]), e, MIRA); const x = q(scelto); tiro.anteprima(m.t, x.sq, { base: x, bersaglio: m.k === undefined ? q(m.j) : null }); disegna();
  }
  // ---------- abilità: si sceglie il pulsante, poi un esagono tra quelli illuminati, poi si conferma ----------
  function apri(quale) {
    if (!umano() || scelto < 0) return; const o = p.opzioni(scelto, quale); if (o.no) { E.avviso(o.no); return; } const i = scelto; seleziona(i); pulisci(); abil = { quale, x: q(i)[quale], scelte: o.scelte };
    const celle = [...o.scelte.keys()]; segnaScelte(); if (celle.length === 1) indicaAbilita(celle[0]); else disegna();
  }
  // con un'area indicata le altre scelte si attenuano, così si legge bene
  const segnaScelte = (fondo = 0.2, riga = 0.9) => E.evidenzia('abil', [...abil.scelte.keys()], abil.quale === 'tecno' ? GIALLO : MIRA, { fondo, riga, dentro: 4 });
  function indicaAbilita(k) {
    togliMeta(); meta = k; const v = abil.scelte.get(k), col = abil.quale === 'tecno' ? GIALLO : MIRA; if (v.area) segnaScelte(0.06, 0.35); E.evidenzia('meta', [k], 0xffffff, { fondo: 0.35, dentro: 5 });
    if (v.celle) E.evidenzia('strada', v.celle.slice(1, v.t ? undefined : -1), 0xffffff, { riga: 0, fondo: 0.34 }); if (v.area) E.evidenzia('area', v.area, col, { fondo: 0.34, dentro: 2, spesso: 4 });
    if (v.t) tiro.anteprima(v.t, q(scelto).sq, { base: q(scelto), bersaglio: q(v.j) }); disegna();
  }
  const toccaAbilita = (k, mouse) => { if (!abil.scelte.has(k)) { togliMeta(); E.avviso(`${abil.x.nome}: qui non si può usare`); return; } if (abil.scelte.get(k).t) { if (meta === k && fissa) E.avviso(`Premi «${tastoAbilita()}» per colpire`); else if (meta !== k) indicaAbilita(k); fissa = true; return; } if (meta === k) conferma(); else { indicaAbilita(k); if (mouse) conferma(); } };
  // ---------- colpo di scena dello sponsor ----------
  function apriSponsor() { if (!umano() || scelto < 0) return; const c = p.colpo(scelto); if (c.no) { E.avviso(c.no); return; } seleziona(scelto); spon = { id: c.id, celle: [], j: -1 }; segnaSponsor(); }
  function segnaSponsor() {
    pulisci(); if (spon.id === 'zefirax') { spon.posti = postiCasse(p, spon.celle); E.evidenzia('posti', spon.posti, 0xffffff, { fondo: 0.18, dentro: 4 }); E.evidenzia('meta', spon.celle, MIRA, { fondo: 0.45, dentro: 5 }); }
    if (spon.id === 'tutelior') { E.evidenzia('nemici', p.pedine.map((_, j) => j).filter((j) => q(j).sq !== q(scelto).sq && q(j).r >= 0 && j !== spon.j).map((j) => p.cella(j)), MIRA, { fondo: 0.22, dentro: 5 }); E.evidenzia('mira', spon.j >= 0 ? [p.cella(spon.j)] : null, MIRA, { fondo: 0.45, spesso: 4 }); } disegna();
  }
  function toccaSponsor(k, pedina) {
    if (spon.id === 'zefirax') { if (spon.celle.includes(k)) spon.celle = spon.celle.filter((x) => x !== k); else if (spon.posti.includes(k)) spon.celle.push(k); else return E.avviso(spon.celle.length >= CASSE ? `Le casse sono ${CASSE}: tocca una scelta per toglierla` : 'Qui no: serve un esagono libero vicino alle altre casse, che non chiuda la strada a nessuno'); }
    else if (spon.id === 'tutelior') { const j = pedina?.i ?? (k >= 0 ? p.chi(...rc(k)) : -1); if (j < 0 || q(j).sq === q(scelto).sq) return E.avviso('Tocca un avversario'); spon.j = j; } else return;
    segnaSponsor();
  }
  const sponsorPronto = () => (spon.id === 'zefirax' ? spon.celle.length > 0 : spon.id === 'tutelior' ? spon.j >= 0 : true);
  function testoSponsor() { const s = SPONSOR[spon.id], n = spon.celle.length; if (spon.id === 'zefirax' && n) return n < CASSE ? `${s.colpo}: ${n === 1 ? '1 cassa scelta' : `${n} casse scelte`}, puoi aggiungerne ${CASSE - n === 1 ? "un'altra" : CASSE - n}` : `${s.colpo}: ${CASSE} casse pronte`; if (spon.j >= 0) return `${s.colpo}: ${q(spon.j).nome} vale 2 punti se va K.O. entro fine round`; return `${s.colpo}: ${s.testo}${spon.id === 'zefirax' ? '. Tocca un esagono illuminato' : ''}`; }
  const tastoAbilita = () => (abil.x.id === 'carica' ? 'Carica' : abil.scelte.get(meta)?.t ? 'Attacca' : 'Usa');
  const avvisoReazioni = (celle) => { const l = p.reazioniSu(scelto, celle); return l.length ? `. Può reagire ${l.map((j) => q(j).nome).join(' e ')}` : ''; };
  function testoAbilita() {
    const { x, scelte } = abil, y = q(scelto), v = meta !== null ? scelte.get(meta) : null; if (!v) return `${x.nome}: ${TESTI[x.id]}. Tocca un esagono illuminato`;
    if (v.t) return `${x.nome} contro ${q(v.j).nome}${v.sfonda?.length ? `, sfondando ${v.sfonda.map((c) => COPERTURE[c]).join(' e ')}` : ''}${v.celle ? avvisoReazioni(v.celle) : ''}`; if (v.cura !== undefined) return `${x.nome}: ${q(v.j).nome} ${v.cura ? `recupera ${v.cura} Integrità` : ''}${v.cura && q(v.j).radicato ? ' e ' : ''}${q(v.j).radicato ? 'non è più Radicato' : ''}`;
    if (v.ripara) return `${x.nome}: ripara ${COPERTURE[v.cosa]} di ${v.ripara}`; if (v.j !== undefined) return `${x.nome}: ${q(v.j).nome} viene registrato`; if (v.celle) return `${x.nome}: ${y.nome} arriva qui${v.danno ? `, cadendo perde ${v.danno} Integrità` : ''}`; return `${x.nome}: ${TESTI[x.id]}`;
  }
  const puoTirare = () => umano() && scelto >= 0 && p.fase === 'attivazioni' && !gratis() && (p.attiva !== scelto || (p.azioni > 0 && p.attacchi < ATTACCHI));
  // quello che si può colpire sotto il dito: prima il nemico disegnato lì, poi la copertura dell'esagono
  function colpibile(k, pedina) {
    if (!puoTirare()) return null; const j = pedina?.i ?? (k >= 0 ? p.chi(...rc(k)) : -1); if (j >= 0) return bersagli.has(j) ? { j, t: bersagli.get(j) } : null;
    if (k < 0 || !p.pianta.resta(...rc(k)) || (!p.pianta.bloccato(...rc(k)) && arrivi.has(k))) return null; // sul blocco di schiuma, se si può, si sale
    const t = p.tiroCopertura(scelto, k); return t.no ? null : { k, t };
  }
  const stesso = (a, b) => a && b && a.j === b.j && a.k === b.k;
  async function conferma() {
    if (!umano() || scelto < 0 || p.fase === 'ritiro') return; const i = scelto;
    if (spon) return sponsorPronto() ? agisci(i, { tipo: 'colpo', celle: spon.celle, j: spon.j }) : undefined;
    if (abil) return meta === null ? undefined : agisci(i, { tipo: 'abilita', quale: abil.quale, k: meta });
    if (mira) return agisci(i, { tipo: 'attacca', j: mira.j, k: mira.k });
    if (meta === null) return; const [r, c] = rc(meta);
    if (piazza()) return fai({ tipo: p.fase === 'rientro' ? 'rientra' : 'schiera', i, r, c });
    await agisci(i, { tipo: gratis() ? 'passo' : 'muovi', r, c });
  }
  // il campione si attiva davvero solo con la prima azione: fino ad allora si può cambiare
  async function agisci(i, a) {
    if (rete) return mandaMossa(p.attiva < 0 ? [{ tipo: 'attiva', i }, a] : [a]);
    if (p.attiva < 0) { try { p.fai({ tipo: 'attiva', i }); } catch (e) { E.avviso(e.message); return; } }
    await fai(a);
  }
  function tocca(cella, pedina, mouse) {
    if (!p || p.fase === 'reazione' || p.fase === 'ritiro') return; const k = cella ? cella[0] * N + cella[1] : -1; if (spon && umano()) return toccaSponsor(k, pedina); if (abil && umano()) { const kk = pedina && abil.scelte.has(p.cella(pedina.i)) ? p.cella(pedina.i) : k; return kk < 0 ? undefined : toccaAbilita(kk, mouse); }
    const m = meta !== null && meta === k ? null : colpibile(k, pedina);
    if (m) { if (!stesso(m, mira)) indicaTiro(m); else if (fissa) E.avviso('Premi «Attacca» per colpire'); fissa = true; return; } // il colpo parte solo dal pulsante
    if (umano() && k >= 0 && possibile(k)) { if (mouse || meta === k) { if (meta !== k) indica(k); conferma(); } else indica(k); return; }
    const i = pedina?.i ?? (cella ? p.chi(...cella) : -1);
    if (i >= 0) {
      const x = q(i), no = puoTirare() && x.sq !== p.turno ? p.tiro(scelto, i).no : ''; E.avviso(no ? `${x.nome}: ${no[0].toLowerCase() + no.slice(1)}` : scheda(x, i));
      if (umano() && p.fase === 'attivazioni' && x.sq === p.turno && !x.fatto && p.attiva < 0) seleziona(i); return;
    }
    if (cella) { const no = puoTirare() && p.pianta.resta(...cella) > 0 && p.pianta.resta(...cella) < 9 ? p.tiroCopertura(scelto, k).no : ''; E.avviso(E.descrivi(...cella) + (no ? `. ${no}` : umano() && scelto >= 0 ? '. Fuori portata' : '')); } togliMeta();
  }
  function punta(cella, pedina) { // mouse sopra un esagono o un campione
    const k = cella ? cella[0] * N + cella[1] : -1, chiave = `${k}/${pedina?.i}`; if (chiave === puntata) return; puntata = chiave; if (k < 0 || !umano() || spon || p.fase === 'reazione' || p.fase === 'ritiro' || (fissa && (mira || (abil && meta !== null)))) return; if (abil) { const kk = pedina && abil.scelte.has(p.cella(pedina.i)) ? p.cella(pedina.i) : k; if (abil.scelte.has(kk) && meta !== kk) indicaAbilita(kk); return; } // uscendo dall'arena la mossa indicata resta, per premere il pulsante
    const m = colpibile(k, pedina); if (m) { if (!stesso(m, mira)) indicaTiro(m); } else if (possibile(k)) indica(k); else togliMeta();
  }
  const scheda = (x, i) => `${x.nome}, ${x.ruolo}: Integrità ${x.integrita} su ${x.massimo}, Passo ${p.passo(i)}, Guardia ${x.guardia}${x.inGuardia ? ' +1' : ''}, Vis ${x.energia} su ${x.vis}. ${x.armi.map((w) => `${w.nome}: ${w.dadi} dadi, ${w.gittata > 1 ? 'gittata ' + w.gittata : 'mischia'}`).join('; ')}. Abilità: ${x.base.nome}; ${x.tecno.nome} (${x.tecno.costo} Vis)`;

  // ---------- pannello ----------
  const bottone = (t, f, si) => { const b = document.createElement('button'); b.textContent = t; if (si) b.className = 'si'; b.onclick = f; $('azioni').append(b); return b; };
  function tabellone() { $('pA').textContent = punti.A; $('pB').textContent = punti.B; for (const s of 'AB') { const h = $('h' + s); h.style.setProperty('--n', hype[s]); h.lastChild.textContent = `Hype ${hype[s]}`; const S = p.squadre[s], d = $('s' + s); d.hidden = !p.squadre.A.sponsor && !p.squadre.B.sponsor; d.textContent = S.sponsor ? SPONSOR[S.sponsor].nome : ''; d.classList.toggle('usato', S.usato); d.title = S.sponsor ? `${SPONSOR[S.sponsor].colpo}: ${SPONSOR[S.sponsor].testo}${S.usato ? '. Già usato' : ''}` : ''; } $('quando').textContent = p.fase === 'scelta' ? 'Squadre' : p.fase === 'sponsor' ? 'Sponsor' : p.fase === 'schieramento' ? 'Schieramento' : p.fase === 'fine' ? 'Finita' : `Round ${Math.max(1, round)} di ${ROUND}${p.buio ? ', al buio' : ''}`; }
  // il pubblico applaude: perché la squadra guadagna Hype
  function plauso(e) { const d = $('plauso'), [uno, tanti] = PLAUSO[e.perche]; d.textContent = `+${e.n} Hype, ${e.n > 1 && tanti ? tanti : uno}`; d.className = `hud insala su ${e.sq}`; clearTimeout(tPlauso); tPlauso = setTimeout(() => d.classList.remove('su'), 2200); }
  function finale() { const t = verdetto(); return rete && esito ? `${esito === computer ? 'Hai perso' : 'Hai vinto'}! ${t}` : t; }
  function verdetto() { const { A, B } = p.squadre, [a, b] = [Math.max(A.punti, B.punti), Math.min(A.punti, B.punti)]; return !esito ? `Pareggio, ${a} pari` : a === b ? `${a} pari: vince la squadra ${NOME[esito]} per Hype, ${Math.max(A.hype, B.hype)} a ${Math.min(A.hype, B.hype)}` : `Vince la squadra ${NOME[esito]}, ${a} a ${b}`; }
  function disegna() {
    if (!p) return; const sq = p.turno, mia = umano(); tabellone(); const conDadi = !!mira || (abil && meta !== null && !!abil.scelte.get(meta)?.t) || (p.fase === 'reazione' && mia); $('tiro').hidden = !inTiro && !conDadi; $('squadra').hidden = inTiro || conDadi || !!abil || !!spon; $('sponsor').hidden = p.fase !== 'sponsor' || !mia; $('scelta').hidden = p.fase !== 'scelta'; if (p.fase === 'scelta') carteCampioni(mia);
    if (inTiro) { $('azioni').replaceChildren(); return; }
    coloraZone(); ped.forEach((k, i) => { k.spento = p.fase === 'attivazioni' && q(i).fatto; });
    const nome = computer === sq ? LUI() : rete ? 'Tocca a te' : `Squadra ${NOME[sq]}`, ultimo = p.attiva === scelto && p.attacchi === ATTACCHI - 1 && p.puoLibera(), x = scelto >= 0 ? q(scelto) : null, v = meta !== null ? arrivi.get(meta) : null; let t;
    if (p.fase === 'fine') t = finale();
    else if (p.fase === 'scelta') t = computer === sq ? `${LUI()} sceglie un campione` : `${nome}: prendi un campione, ne ${p.scelti[sq].length === 3 ? 'manca 1' : `mancano ${4 - p.scelti[sq].length}`}`;
    else if (p.fase === 'sponsor') t = computer === sq ? `${LUI()} sceglie il suo sponsor` : `${nome}: scegli lo sponsor. Il suo colpo di scena costa ${COSTO.colpo} Hype e si usa una volta a partita`;
    else if (p.fase === 'reazione') { const c = q(p.reazione.chi[0]); t = computer === sq ? `${LUI()} decide se ${c.nome} reagisce` : `${nome}: ${q(p.attiva).nome} passa accanto a ${c.nome}. Reagire? Poi ${c.nome} avrà 2 azioni invece di 3`; }
    else if (computer === sq) t = p.fase === 'schieramento' ? `${LUI()} schiera un campione` : p.fase === 'rientro' ? `${LUI()} rimette in arena un campione` : p.attiva >= 0 ? `${LUI()} gioca con ${q(p.attiva).nome}` : rete ? "Tocca all'avversario" : 'Tocca al computer';
    else if (piazza()) t = x ? meta !== null ? `${x.nome} ${p.fase === 'rientro' ? 'rientra' : 'parte'} da qui?` : `${nome}: tocca un esagono per ${p.fase === 'rientro' ? 'far rientrare ' : ''}${x.nome}` : `${nome}: scegli chi schierare`;
    else if (!x) t = `${nome}: scegli chi attivare`;
    else if (spon) t = testoSponsor();
    else if (abil) t = testoAbilita();
    else if (mira) t = mira.t.scambio ? `${x.nome} contro ${q(mira.j).nome}: ha un doppione, l'attacco andrà a vuoto` : `${x.nome} contro ${mira.k === undefined ? q(mira.j).nome : COPERTURE[p.pianta.copertura(...rc(mira.k))]}: ${mira.t.arma.nome}${ultimo ? `. Con il secondo attacco non può più usare ${x.tecno.nome}` : ''}`;
    else if (gratis()) t = `${x.nome} può spostarsi gratis di 1 esagono`;
    else if (p.attiva >= 0 && !p.azioni) t = `${x.nome} ha finito le azioni. ${[p.puoLibera() && `Può ancora usare ${x.tecno.nome}`, p.puoAzione() && `Con ${COSTO.azione} Hype può farne un'altra`, !p.colpo().no && 'Puoi ancora chiamare lo sponsor'].filter(Boolean).join('. ')}`;
    else { const a = p.attiva >= 0 ? p.azioni : p.azioniDi(scelto); t = v ? `${x.nome} si muove di ${v.celle.length - 1} (costo ${v.passi} su ${p.passo(scelto)})${v.danno ? `, cadendo perde ${v.danno} Integrità` : ''}${avvisoReazioni(v.celle)}` : `${x.nome}: ${a === 1 ? 'resta 1 azione' : `restano ${a} azioni`}. Tocca dove andare${bersagli.size ? ' o chi colpire' : ''}${x.ruolo === 'Bastione' && !x.inGuardia && Object.values(p.zone).some((z) => z.includes(p.cella(scelto))) ? '. In Guardia conta come 2 nella zona' : ''}`; }
    if (rete && p.fase !== 'fine') { if (rete.uscito) t = "L'avversario ha lasciato la partita"; else if (!rete.collegato) t = 'Collegamento perso: aspetto che torni…'; }
    $('cosa').textContent = t; $('cosa').className = p.fase === 'fine' ? esito || '' : sq;

    const lista = p.pedine.map((_, i) => i).filter((i) => q(i).sq === sq); $('squadra').replaceChildren(...(p.fase === 'fine' ? [] : lista.map((i) => {
      const y = q(i), b = document.createElement('button'), via = piazza() ? y.r >= 0 : y.fatto; b.disabled = !mia || via || (p.attiva >= 0 && p.attiva !== i); b.setAttribute('aria-pressed', scelto === i); b.title = scheda(y, i);
      const f = document.createElement('i'), n = document.createElement('strong'), d = document.createElement('small'); f.style.backgroundImage = `url(${E.foto(y.id)})`; n.textContent = y.nome.split(' ')[0]; d.textContent = p.fase === 'schieramento' && via ? 'schierato' : y.ko ? 'K.O.' : via && p.fase === 'attivazioni' ? 'fatto' : `Int. ${y.integrita}/${y.massimo}`; b.append(f, n, d);
      if (y.r >= 0) { const g = document.createElement('em'); g.title = g.ariaLabel = `Vis ${y.energia} su ${y.vis}`; for (let z = 0; z < y.vis; z++) g.append(Object.assign(document.createElement('s'), { className: z < y.energia ? 'piena' : '' })); b.append(g); }
      b.onclick = () => { if (!umano()) return; if (p.fase === 'sponsor') return E.avviso(scheda(y, i)); if (ped[i].s.gruppo.visible) guarda(ped[i].pos.x, ped[i].pos.z); seleziona(i); }; return b;
    })));
    $('azioni').replaceChildren();
    if (p.fase === 'fine') { if (!rete) bottone('Rigioca', () => nuova(computer !== null), true); else if (!rete.uscito) { const io = rete.pronti[rete.lato]; bottone(io ? 'Aspetto l\'avversario…' : rete.pronti[computer] ? 'Accetta la rivincita' : 'Rivincita', () => rete.ancora(), true).disabled = io || !rete.collegato; } bottone('Menu', menu); return; }
    if (rete?.uscito) { bottone('Menu', menu, true); return; } if (!mia) return;
    if (p.fase === 'scelta') { bottone(guardato ? `Prendi ${CAMPIONI[guardato].nome}` : 'Tocca un campione', () => { if (guardato) fai({ tipo: 'prendi', id: guardato }); }, true).disabled = !guardato; return; }
    if (p.fase === 'sponsor') { carteSponsor(); bottone(indicato ? `Scegli ${SPONSOR[indicato].nome}` : 'Tocca uno sponsor', () => { if (indicato) fai({ tipo: 'sponsor', id: indicato }); }, true).disabled = !indicato; return; }
    if (p.fase === 'reazione') { bottone('Reagisci', () => fai({ tipo: 'reagisci', si: true }), true); bottone('Lascia passare', () => fai({ tipo: 'reagisci', si: false })); return; }
    if (spon) { bottone(spon.id === 'zefirax' && spon.celle.length ? `Cala ${spon.celle.length === 1 ? '1 cassa' : `${spon.celle.length} casse`} · ${COSTO.colpo} Hype` : `Usa · ${COSTO.colpo} Hype`, conferma, true).disabled = !sponsorPronto(); bottone('Annulla', () => seleziona(scelto)); return; }
    if (abil) { if (meta !== null) bottone(tastoAbilita(), conferma, true); bottone('Annulla', () => seleziona(scelto)); return; }
    if (mira) { bottone('Attacca', conferma, true); bottone('Annulla', togliMeta); return; }
    if (meta !== null) bottone(p.fase === 'rientro' ? 'Rientra qui' : p.fase === 'schieramento' ? 'Schiera qui' : 'Muovi qui', conferma, true);
    if (gratis()) { bottone('Resta qui', () => { if (!p.azioni && !p.puoAncora()) return agisci(scelto, { tipo: 'fine' }); saltato = true; seleziona(scelto); }); return; }
    if (p.fase === 'attivazioni' && x) { const finite = p.attiva >= 0 && !p.azioni; if (meta === null) for (const quale of finite ? (p.puoLibera() ? ['tecno'] : []) : ['base', 'tecno']) { const o = p.opzioni(scelto, quale), y = x[quale], b = bottone(y.nome + (y.costo ? ` · ${y.costo} Vis` : ''), () => apri(quale)); b.classList.add(quale); if (o.no) { b.classList.add('no'); b.title = o.no; } }
      if (meta === null && !p.colpo(scelto).no) bottone(`${SPONSOR[p.squadre[sq].sponsor].colpo} · ${COSTO.colpo} Hype`, apriSponsor).classList.add('hype');
      if (p.puoAzione()) bottone(`Azione in più · ${COSTO.azione} Hype`, () => agisci(scelto, { tipo: 'azione' }), finite).classList.add('hype');
      if (!finite && (!x.inGuardia || p.attiva < 0)) bottone('Guardia', () => agisci(scelto, { tipo: 'guardia' })); bottone('Fine attivazione', () => agisci(scelto, { tipo: 'fine' })); }
  }
  // gli 8 campioni: chi è già preso ha il colore della squadra; quello toccato mostra la sua scheda
  function carteCampioni(mia) {
    const l = p.liberi(), di = (id) => (p.scelti.A.includes(id) ? 'A' : p.scelti.B.includes(id) ? 'B' : ''), el = (tag, t, c) => Object.assign(document.createElement(tag), { textContent: t, className: c || '' });
    const griglia = el('div', '', 'griglia'); griglia.append(...Object.entries(CAMPIONI).map(([id, x]) => { const b = el('button', '', di(id)), f = el('i', ''); f.style.backgroundImage = `url(${E.foto(id)})`; b.disabled = !mia || !l.includes(id); b.setAttribute('aria-pressed', guardato === id); b.append(f, el('strong', x.nome.split(' ')[0]), el('small', di(id) ? NOME[di(id)] : x.ruolo)); b.onclick = () => { guardato = id; disegna(); }; return b; }));
    const s = el('div', '', 'dati'), x = CAMPIONI[guardato], riga = (n, t) => { const r = el('p', ''); r.append(el('b', n), ` ${t}`); return r; }, frase = (t) => t[0].toUpperCase() + t.slice(1);
    if (x) s.append(el('h3', `${x.nome}, ${x.ruolo}`), el('p', `Passo ${x.passo} · Guardia ${x.guardia} · Integrità ${x.integrita} · Vis ${x.vis}`), ...x.armi.map((w) => riga(w.nome, `${w.dadi} dadi, ${w.gittata > 1 ? `gittata ${w.gittata}` : 'mischia'}`)), riga(x.base.nome, frase(TESTI[x.base.id])), riga(`${x.tecno.nome} · ${x.tecno.costo} Vis`, frase(TESTI[x.tecno.id])));
    $('scelta').replaceChildren(griglia, ...(x ? [s] : []));
  }
  function carteSponsor() {
    const preso = p.squadre[altra(p.turno)].sponsor; $('sponsor').replaceChildren(...Object.entries(SPONSOR).map(([id, s]) => {
      const b = document.createElement('button'), n = document.createElement('strong'), d = document.createElement('small'), via = id === preso; b.disabled = via; b.setAttribute('aria-pressed', indicato === id);
      n.textContent = `${s.nome} · ${s.colpo}`; d.textContent = via ? `già scelto dalla squadra ${NOME[altra(p.turno)]}` : s.testo[0].toUpperCase() + s.testo.slice(1); b.append(marchio(id), n, d); b.onclick = () => { indicato = id; disegna(); }; return b;
    }));
  }
  function aggiorna(t) { // l'anello del campione in gioco pulsa
    ped.forEach((k, i) => { if (!p) return; const on = i === scelto || i === p.attiva; k.anello.material.opacity = k.spento ? 0.35 : on ? 0.75 + 0.25 * Math.sin(t * 6) : 0.9; const g = on ? 1.18 + 0.06 * Math.sin(t * 6) : 1; k.anello.scale.set(g, g, 1); });
  }

  // difficoltà: si ricorda l'ultima scelta, se il browser lo permette
  const spiega = () => { $('dLivello').textContent = LIVELLI[$('gLivello').value].testo; }; try { const v = localStorage.getItem('hyperium-livello'); if (v && Object.hasOwn(LIVELLI, v)) $('gLivello').value = v; } catch { /* niente memoria: resta Normale */ } spiega();
  $('gLivello').onchange = () => { spiega(); try { localStorage.setItem('hyperium-livello', $('gLivello').value); } catch { /* come sopra */ } };
  $('gComputer').onclick = () => nuova(true); $('gDue').onclick = () => nuova(false); $('esci').onclick = () => { const b = $('esci'); if (!rete || rete.uscito || p?.fase === 'fine' || b.sicuro) { b.sicuro = false; return menu(); } b.sicuro = true; b.textContent = "Sicuro? La partita finisce per tutti e due"; setTimeout(() => { b.sicuro = false; if (rete) b.textContent = 'Lascia la partita'; }, 4000); }; $('almenu').onclick = menu;
  $('gLibera').onclick = async () => { giro++; p = null; document.body.classList.remove('menu', 'partita'); await E.provaLibera(); };
  $('svelto').onclick = () => { E.velocita = E.velocita === 1 ? 0.2 : 1; $('svelto').setAttribute('aria-pressed', E.velocita !== 1); };
  addEventListener('keydown', (e) => { if (e.key === 'Enter' && p && document.activeElement?.tagName !== 'BUTTON') conferma(); });
  return { tocca, punta, aggiorna, segni, nuova, menu, get partita() { return p; }, get occupato() { return occupato; }, conferma, get rete() { return rete; }, online, agisci, seleziona, apri, indicaAbilita, get abil() { return abil; }, apriSponsor, get spon() { return spon; }, indica, indicaTiro, colpibile, prossimo, fai, get vita() { return vita; }, get hype() { return hype; } };
}
