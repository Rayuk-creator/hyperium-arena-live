// La partita sullo schermo: collega le regole (src/regole/) al motore 3D. Qui solo comandi e presentazione.
import { N, RESISTENZA } from '../regole/pianta.js';
import { CAMPIONI, corto } from '../regole/campioni.js';
import { squadreACaso, altra, ROUND, TRAGUARDO, ATTACCHI, BANDIERA, COSTO, NODUS, RITIRA } from '../regole/partita.js';
import { LIVELLI, scegli } from '../regole/computer.js';
import { almeno, previsione } from '../regole/dadi.js';
import { CASSE, SPONSOR, postiCasse } from '../regole/sponsor.js';
import { dato } from './materiali.js';
import { IMPATTO, SCHEGGE, VIS } from './effetti.js';
import { pannelloTiro } from './tiro.js';
import { creaLezione } from './lezione.js';
import { Registro, rifai } from '../regole/registro.js';
import { pagella } from '../regole/pagella.js';
import { RIVALI, sceltaRivale } from '../regole/stagione.js';
import { leggiPartita, salvaPartita, togliPartita } from './salvataggio.js';
import { consiglia } from './consiglio.js';
import { creaCronista, telecronaca } from './telecronaca.js';
import { riempiPagella } from './fine.js';
import { salottoStagione } from './stagione.js';
import { salottoOnline } from './online.js';
import { suona } from './suoni.js';
import { tema } from './musica.js';
import { T, D, lingua, soggetto, COPPIA, NOME_COPPIA } from './lingua.js';

CAMPIONI[COPPIA].nome = NOME_COPPIA; // in inglese «Ambrus & Odile»
const NOME = { A: T`blu`, B: T`rossa` }, FERMA = Symbol('partita chiusa'), MIRA = 0x3ee0d0, GIALLO = 0xffe27a;
const COPERTURE = { cassa: T`la cassa`, muretto: T`il muretto`, distributore: T`il distributore`, vetrata: T`la vetrata`, siepe: T`la siepe di neon`, schiuma: T`il blocco di schiuma`, guscio: T`il guscio vuoto` };
const COPERTURE_MERCATO = { cassa: T`la cassa di merce`, muretto: T`il parapetto`, distributore: T`la bancarella` }; // al Mercato dei Canali le stesse coperture hanno un altro aspetto
// il numero dell'arena dal menu: 0 «Prima serata», fino a 99999 Studio Zenit, da 100001 Mercato dei Canali
export const numeroArena = (scelta, caso = Math.random) => (scelta === 'caso' || scelta === 'mercato' ? (scelta === 'mercato' ? 100000 : 0) + 1 + Math.floor(caso() * 99999) : 0);
// cosa fa ogni abilità, in breve
const TESTI = {
  muro: T`gli alleati accanto hanno 1 dado di difesa in più contro i colpi da lontano, fino alla sua prossima attivazione`, balzo: T`salta fino a 3 esagoni, anche 1 livello in su o in giù, senza Reazioni`,
  registrazione: T`le coperture danno a un nemico 1 dado in meno fino a fine round`, filo: T`fino a 3 esagoni e 2 livelli in su, senza Reazioni né danni da caduta`, siepe: T`fa crescere una copertura leggera entro 3 esagoni`,
  gel: T`ridà 2 Integrità e toglie Radicato, oppure ripara una copertura di 2`, schiuma: T`crea entro 3 esagoni un gradino che fa anche da copertura`, scivolata: T`fino a 4 esagoni, attraverso nemici e macerie, senza Reazioni`,
  carica: T`corre in linea retta fino a 3 esagoni, sfonda le coperture (non muretti e maxischermi) e colpisce con 1 dado in più`, fendente: T`colpisce con 2 dadi in più e ignora l'azione Guardia`, riavvolgi: T`torna dove ha iniziato l'attivazione, senza spendere azioni ma al posto di uno dei 2 attacchi`, doppione: T`mette un ologramma: il prossimo attacco contro di lei va a vuoto e si scambiano di posto`,
  fioritura: T`7 esagoni fioriti: i nemici dentro o che entrano sono Radicati`, lanterna: T`7 esagoni di vapore: 1 Integrità subito agli alleati dentro, e a chi ci finisce l'attivazione`, ignifuga: T`7 esagoni di schiuma: spegne gli effetti nemici e vieta ai nemici dentro le abilità tecnomagiche`, salto: T`salta entro 2 esagoni, a qualsiasi livello`,
  zampe: T`fino alla sua prossima attivazione nessuno lo spinge o lo tira, e ai nemici accanto allontanarsi costa 1 di movimento in più`, muta: T`si libera da Radicato e Registrazione, si sposta fino a 2 esagoni senza Reazioni e lascia un guscio vuoto che fa da copertura`,
  contrappunto: T`va in Guardia, e il primo nemico che lo attacca in mischia riceve subito un colpo di risposta`, acuto: T`un taglio in linea retta lungo 3 esagoni: attacca tutti i nemici sulla linea, con 3 dadi ciascuno`,
  rifrazione: T`il raggio piega una volta e colpisce di sorpresa anche dietro un riparo, entro 8 esagoni: 3 dadi, difesa −1`, occhio: T`sorveglia 7 esagoni fino alla prossima attivazione: il primo nemico che ci si muove riceve un colpo di fucile, difesa −1`,
  scia: T`fino a 3 esagoni, e dove passa resta il vapore: i colpi da lontano che lo attraversano hanno 1 dado in meno, per tutti`, espressa: T`fino a 4 esagoni, senza Reazioni, portando con sé un alleato accanto`,
  impulso: T`un alleato in vista entro 3 esagoni si muove subito fino a 2, senza spendere niente`, cambio: T`si scambia di posto con un alleato in vista entro 4 esagoni, senza Reazioni`,
  valzer: T`due alleati diversi, in vista entro 6 esagoni, si muovono subito di 1 a testa, senza spendere niente; il secondo ordine può aspettare`, dama: T`due alleati in vista entro 6 esagoni, e al massimo a 4 tra loro, si scambiano di posto, senza Reazioni`,
};
const DIVIETI = { muro: T`Muro spento`, zampe: T`Zampe spente`, contrappunto: T`Contrappunto spento`, doppione: T`Doppione spento`, fioritura: T`Fioritura spenta`, lanterna: T`Lanterna spenta`, occhio: T`Occhio spento`, vapore: T`Vapore spento` };
const PLAUSO = { critico: [T`critico`, T`critici`], alto: [T`attacco dall'alto`], ko: ['K.O.'], copertura: [T`copertura rotta`] };
// marchi degli sponsor, di PixelLab: 32 × 32, sempre a grandezza vera (regole in assets/sponsor/STATO.md)
export const MARCHI_PNG = { zefirax: 'assets/sponsor/zefirax.png', noctelia: 'assets/sponsor/noctelia.png', frizzalume: 'assets/sponsor/frizzalume.png', tutelior: 'assets/sponsor/tutelior.png' };
const marchio = (id) => Object.assign(new Image(32, 32), { src: dato(MARCHI_PNG[id]), alt: '', draggable: false });
const LUCE_SPONSOR = { zefirax: [0x7fb4ff, 0xffffff], noctelia: [0x5ee0c8, 0x15403a], frizzalume: [0xb8f55e, 0xffffff], tutelior: [0xff9ecb, 0xffffff] };
// suoni: di che cosa è fatta ogni copertura, cosa si sente quando un'abilità lascia qualcosa in arena, e gli eventi che ne hanno sempre lo stesso
const MATERIA = { cassa: 'Metallo', distributore: 'Metallo', maxischermo: 'Metallo', muretto: 'Pietra', vetrata: 'Vetro', siepe: 'Foglie', schiuma: 'Schiuma', guscio: 'Guscio' }, OPERA = { guscio: 'guscio', siepe: 'crescono', schiuma: 'schiuma', fioritura: 'crescono', lanterna: 'vapore', ignifuga: 'schiuma', occhio: 'occhio', vapore: 'sbuffi' };
const SUONO = { preso: 'preso', sponsor: 'preso', schierato: 'atterra', rientrato: 'rientro', radicato: 'radicato', guardia: 'guardia', nodus: 'nodus', azione: 'azione', hype: 'hype', round: 'sigla', fineRound: 'fineRound', colpo: 'sponsor', buio: 'buio', consegna: 'droni', bibita: 'bibita', premio: 'premio', muro: 'muro', registrato: 'registrato', doppione: 'ologramma', riparata: 'cura', curato: 'cura', liberato: 'libero', spento: 'spento', bandiera: '', zampe: 'zampe', piantato: 'parato', contrappunto: 'contrappunto', risposta: 'reazione', piega: 'lente', vigile: 'vigile', cambio: 'cambio', sciolta: 'spento', reazione: 'reazione', ko: 'ko' };
const ARGENTO = [0xffffff, 0xc9d6e4, 0x8fa3b8]; // i colori di Leander
const IMPULSO = [0x9ff0ff, 0xffffff, 0x4fb4d8]; // la luce tra le costole di Ordan
const VALZER = [0xf4f2e4, 0x5cb8b0, 0xffffff]; // avorio e ottanio, i colori di Odile e Ambrus
const CREMISI = [0xffffff, 0xffb3b8, 0xc93a48]; // la luce di Ysolde
const danni = (n) => (n === 1 ? T`1 danno` : T`${n} danni`);
export function avviaGioco(E) {
  const $ = E.$, tiro = pannelloTiro($('tiro'));
  // computer: la squadra che non si gioca da questa pagina (il computer, oppure l'avversario online); rete: l'Incontro della partita online; invio: mossa inviata, si aspetta chi ospita
  let diChi = null, p = null, ped = [], computer = null, rete = null, invio = false, livello = 'normale', round = 0, scelto = -1, meta = null, mira = null, arrivi = new Map(), bersagli = new Map(), occupato = false, giro = 0, esito = null, puntata = '', abil = null, inquadrata = null, inTiro = false, saltato = false, fissa = false, carica = false, punti = { A: 0, B: 0 }, hype = { A: 0, B: 0 }, vita = [], etichette = [], tPlauso, spon = null, indicato = null, guardato = null, lez = null, segnato = -1, spenti = new Set(), piega = null, reg = null, modo = null, gara = null, dritta = null, cron = null, conti = null; // reg: il registro della partita sullo stesso schermo; modo: 'libera' o 'stagione', dove si salva; gara: la puntata della Stagione { rivale, giornata, n }; dritta: il consiglio mostrato; cron: la telecronaca; conti: la pagella; piega: { p, lente } dove il raggio della Rifrazione sta per piegare; spenti: i Nodus già assorbiti, come si vedono adesso; lez: la lezione guidata, segnato: il passo già indicato con la freccia; guardato: campione toccato durante la scelta della squadra; spon: colpo di scena da confermare { id, celle, j }; indicato: sponsor toccato prima della partita
  const attesa = (ms) => { const mio = giro; return new Promise((f, no) => setTimeout(() => (mio === giro ? f() : no(FERMA)), ms * E.velocita)); };
  const guarda = (x, z) => E.inquadra(x * 0.85, z * 0.72); // un po' verso il centro, per vedere più arena che bordo
  const rc = (k) => [Math.floor(k / N), k % N], q = (i) => p.pedine[i], umano = () => p && !lez?.passo().leggi && !lez?.passo().fine && p.turno !== computer && !occupato && p.fase !== 'fine' && (!rete || rete.collegato), rivale = () => (gara ? D(RIVALI[gara.rivale].nome) : ''), LUI = () => (rete ? T`L'avversario` : rivale() || T`Il computer`), lui = () => (rete ? T`l'avversario` : rivale() || T`il computer`);
  const pensa = () => (gara ? sceltaRivale(p, gara.rivale, livello) : scegli(p, livello)); // la mossa del computer
  const piazza = () => p.fase === 'schieramento' || p.fase === 'rientro', posti = () => (p.fase === 'rientro' ? p.postiRientro(p.turno) : p.posti[p.turno].filter((k) => p.libero(k))), gratis = () => p.gratis && p.attiva === scelto && !saltato;

  const festa = (sq) => { E.esulta(sq); suona('boato', { ogni: 1 }); }; // il pubblico della squadra
  // musica: quieta fino allo schieramento, poi cresce coi round; al massimo nell'ultimo o quando a una squadra mancano 3 punti. La lezione resta tranquilla
  const colonna = () => { const f = p.fase; if (f === 'fine') return tema(p.vince && p.vince !== computer ? 'vittoria' : 'calma'); tema('partita', ['scelta', 'sponsor', 'schieramento'].includes(f) ? 0 : lez ? 1 : round === ROUND || Math.max(punti.A, punti.B) >= TRAGUARDO - 3 ? 3 : round >= 3 ? 2 : 1); };
  // la bandiera sta dove dicono le regole: a terra o sulla schiena di chi la porta
  const bandiere = () => p.bandiere.forEach((b, n) => E.mettiBandiera(n, { k: b.k, ped: b.chi >= 0 ? ped[b.chi] : null })), ruba = () => p.bandiere.length > 0;
  const cosa = (t) => (p?.pianta.mappa.luogo === 'mercato-dei-canali' && COPERTURE_MERCATO[t]) || COPERTURE[t];
  const arena = (seme) => (seme ? globalThis.HyperiumArene.generaArena(seme) : E.serata);
  function nuova(contro) {
    const numero = numeroArena($('gArena').value); livello = $('gLivello').value; return comincia('libera', contro ? 'B' : null, { arena: numero, squadre: $('gSquadre').value === 'caso' ? squadreACaso() : null });
  }
  function comincia(tipo, contro, inizio, puntata_ = null) { rete = lez = null; modo = tipo; gara = puntata_; reg = new Registro({ ...inizio, mappa: arena }); return entra(contro, reg.partita); }
  // la partita lasciata a metà: si rifà dal registro e si continua. Se non si può più rifare si toglie, e si resta nel menu
  function riprendi(tipo) {
    const x = leggiPartita(tipo); let r = null; try { if (x && !x.vecchia) r = rifai(x, arena); } catch (e) { console.warn(e); } if (!r) { togliPartita(tipo); segnaMenu(); if (tipo === 'stagione') stagione.apri(); else { const b = $('gRiprendi'); b.hidden = false; b.disabled = true; b.lastElementChild.textContent = T`Questa partita è rovinata e non si può riprendere`; } return false; }
    rete = lez = null; modo = tipo; gara = x.dati.rivale ? { rivale: x.dati.rivale, giornata: x.dati.giornata, n: x.dati.n } : null; livello = x.dati.livello; reg = r; return entra(x.dati.contro, r.partita);
  }
  // ogni azione passa da qui: si annota e si salva subito, con i dadi usciti; a partita finita si toglie il salvataggio
  function esegui(a) {
    if (!reg || reg.partita !== p) return p.fai(a); const ev = reg.fai(a);
    if (p.fase !== 'fine') salvaPartita(modo, reg, { contro: computer, livello, round: p.round, A: p.squadre.A.punti, B: p.squadre.B.punti, ...gara }); else { if (gara) stagione.finita(p, gara); togliPartita(modo); } return ev;
  }
  // si apre una partita, nuova o già cominciata (online, quando si riprende)
  async function entra(altrui, partita) {
    const mio = ++giro; diChi = null; occupato = true; invio = false; computer = altrui; if (reg?.partita !== partita) reg = modo = gara = null; dritta = conti = null; cron = lez ? null : creaCronista(); abil = spon = indicato = guardato = null; scelto = -1; meta = mira = null; arrivi = new Map(); esito = null; inTiro = carica = false; togliPiega(); E.st.gioco = true; punti = { A: 0, B: 0 }; hype = { A: 0, B: 0 }; $('plauso').classList.remove('su'); $('annuncio').classList.remove('su');
    document.body.classList.remove('menu'); document.body.classList.add('partita'); $('svelto').textContent = rete ? T`Animazioni veloci` : T`Computer veloce`; $('esci').textContent = rete ? T`Lascia la partita` : T`Torna al menu`;
    E.pedine.slice().forEach(E.togliPedina); E.primoPiano(null); E.monta({ ...partita.pianta.mappa, oggetti: partita.pianta.oggetti }); pulisci(); $('segni').replaceChildren();
    p = partita; ped = []; vita = []; etichette = []; if (p.pedine.length && !(await mettiPedine())) return;
    for (const [k] of p.pianta.colpi) E.rovina(k, p.pianta.restaFissa(...rc(k))); esito = p.vince || null;
    p.pedine.forEach((x, i) => { if (x.r >= 0) { E.posa(ped[i], x.r, x.c); Object.assign(ped[i], { r: x.r, c: x.c }); } });
    E.gira(altrui === 'A' ? 0 : Math.PI); inquadrata = null; // si guarda dal lato della propria squadra
    occupato = false; E.vista.zoomA = Math.max(0.6, Math.min(1.3, innerWidth / 640, innerHeight <= 480 && innerWidth >= 600 ? innerHeight / 520 : 1.3));
    if (p.fase === 'ritiro') { const S = p.sospeso; hype = { A: p.squadre.A.hype, B: p.squadre.B.hype }; punti = { A: p.squadre.A.punti, B: p.squadre.B.punti }; round = p.round; E.sincronizza(p); bandiere(); E.buio(p.buio); inTiro = true; disegna(); tiro.fermi({ arma: S.t.arma, A: S.A, D: S.D, piu: S.t.piu, meno: S.t.meno }, q(S.i).sq, S.k === undefined ? T`Guardia ${q(S.j).guardia}` : ''); } // ripresa mentre si decide un ritiro: i dadi già tirati tornano nel pannello
    prossimo();
  }
  // le squadre sono fatte: si creano i campioni in arena, ancora nascosti. Falso se intanto la partita è stata chiusa
  async function mettiPedine() {
    const mio = giro, mie = []; vita = p.pedine.map((x) => x.integrita);
    etichette = p.pedine.map((x) => { const d = document.createElement('div'), b = document.createElement('b'), i = document.createElement('i'), s = document.createElement('span'); d.className = 'vita ' + x.sq; d.hidden = true; b.append(i, document.createElement('u')); d.append(b, s); $('segni').append(d); return d; });
    for (const [i, x] of p.pedine.entries()) { const k = await E.creaPedina(x.id, E.COLORI[x.sq]); mie.push(k); if (mio !== giro) { mie.forEach(E.togliPedina); return false; } k.i = i; k.dir = [0, x.sq === 'A' ? 1 : -1]; E.mostraPedina(k, false); ped.push(k); } return true;
  }
  // ---------- lezione guidata: i passi sono in lezione.js, qui il testo, la freccia e i pulsanti permessi ----------
  async function lezione() { rete = reg = modo = gara = null; livello = 'normale'; lez = creaLezione(E.serata); segnato = -1; await entra('B', lez.partita); E.gira(Math.PI * 5 / 3); E.vista.zoomA = Math.max(0.85, E.vista.zoomA); } // da questo lato si vedono tutti gli esagoni della lezione
  function daSola() { const s = lez.passo(); if (!s.auto) return false; occupato = true; if (p.fase !== 'ritiro') disegna(); maestro(true); attesa(s.ms + 500).then(() => { occupato = false; return fai(s.auto, true); }).catch((e) => { if (e !== FERMA) throw e; }); return true; }
  const lecita = (a) => { if (!lez || lez.lecita(a)) return true; E.avviso(T`Per ora segui la lezione: fai quello che c'è scritto qui sotto`); return false; };
  function maestro(ora) {
    const casa = $('maestro'); casa.hidden = !lez; document.body.classList.toggle('lezione', !!lez); if (!lez) { $('cosa').hidden = false; return; } const s = lez.passo(), n = lez.n; if (occupato && !ora) return; casa.classList.remove('dopo');
    $('mTesto').textContent = s.t; $('mPasso').textContent = `${n + 1} / ${lez.quanti}`; $('mBarra').style.width = `${(n + 1) / lez.quanti * 100}%`; $('mAvanti').hidden = !s.leggi; $('mEsci').hidden = !!s.fine;
    if (s.leggi || s.fine) $('azioni').replaceChildren(); $('cosa').hidden = !!(s.leggi || s.fine); if (s.fa?.tipo !== 'seleziona') $('squadra').hidden = !s.squadra || !!abil; if (s.leggi || s.fine) $('squadra').hidden = $('tiro').hidden = true;
    if (s.fine) { try { localStorage.setItem('hyperium-lezione', 'si'); } catch { /* niente memoria */ } bottone(T`Gioca contro il computer (Facile)`, () => { $('gLivello').value = 'facile'; $('gLivello').onchange(); $('gSquadre').value = 'turno'; nuova(true); }, true); bottone('Menu', menu); }
    const f = s.fa; if (f) for (const b of $('azioni').children) { const si = b.classList.contains('si'), via = b.dataset.via === 'si'; // solo i pulsanti che servono a questo passo
      const va = { schiera: si, muovi: si, reagisci: si, ritira: si, attacca: si, guardia: b.dataset.fa === 'guardia', fine: b.dataset.fa === 'fine', abilita: abil ? si : b.classList.contains(f.quale), colpo: spon ? si : b.dataset.fa === 'colpo' }[f.tipo]; if (!va && !via) b.hidden = true; b.classList.toggle('guida', !!va); }
    if (segnato !== n) { togliFreccia(); segnato = n; const c = s.segno ?? (s.chi !== undefined && p.pedine[s.chi].r >= 0 ? p.cella(s.chi) : -1); if (c >= 0 && f) {
      E.evidenzia('lezione', [c], 0xffffff, { fondo: 0.3, spesso: 5 }); const d = document.createElement('div'); d.className = 'freccia'; d.append(document.createElement('span')); $('segni').append(d); d.dove = E.centro(c); d.dove.y += s.chi === undefined ? 14 : ped[s.chi].info.altezza + 10; d.mezza = 20; metti(d); const [x, y] = [d.dove.x, d.dove.z]; E.inquadra(x, y); } }
  }
  function togliFreccia() { E.evidenzia('lezione', null); for (const d of $('segni').querySelectorAll('.freccia')) d.remove(); }
  function pulisci() { for (const n of ['arrivi', 'danno', 'meta', 'strada', 'posti', 'nemici', 'mira', 'riparo', 'abil', 'area', 'casa']) E.evidenzia(n, null); E.fx?.linea(null); }
  function togliPiega() { piega?.lente.togli(); piega = null; }
  function menu() { tema('menu'); giro++; p = null; reg = modo = gara = dritta = conti = null; togliPiega(); lez = null; togliFreccia(); maestro(); $('cosa').hidden = false; segnaMenu(); if (rete) { rete = null; online.esci(); } occupato = inTiro = invio = false; E.st.gioco = false; pulisci(); $('segni').replaceChildren(); document.body.classList.remove('partita'); document.body.classList.add('menu'); $('chiudi').click(); }

  // ---------- turno ----------
  function prossimo() {
    const mio = giro; if (!p) return; if (rete?.coda.length) return pompa(); if (p.fase === 'ritiro') return lez && daSola() ? undefined : chiediRitiro(); hype = { A: p.squadre.A.hype, B: p.squadre.B.hype }; round = p.round; scelto = -1; meta = mira = abil = spon = dritta = null; E.sincronizza(p); bandiere(); E.buio(p.buio); E.spegniNodi(spenti = new Set(p.spenti)); arrivi = new Map(); bersagli = new Map(); inTiro = false; pulisci(); punti = { A: p.squadre.A.punti, B: p.squadre.B.punti }; p.pedine.forEach((x, i) => { vita[i] = x.integrita; }); const mirava = ped.filter((k) => k.vigile); ped.forEach((k) => { k.vigile = false; }); for (const a of p.aree) if (a.tipo === 'occhio') { const k = ped[a.i], c = E.centro(a.k); k.vigile = true; if (Math.hypot(c.x - k.pos.x, c.z - k.pos.z) > 4) E.volta(k, c.x, c.z); } for (const k of mirava) if (!k.vigile && !k.azione && k.s.gruppo.visible && k.info.alzati) E.anima(k, 'alzati', { fps: 11 }); colonna(); // Ysolde torna a guardare l'area che sorveglia; se non sorveglia più, si rialza
    if (computer !== null && p.fase !== 'fine') { if (p.turno !== computer && diChi === computer) suona('tocca'); diChi = p.turno; } // tocca di nuovo a te
    if (p.fase === 'reazione') return chiediReazione(); carica = false; // se è stato spinto via, il colpo non c'è più
    if (p.attiva >= 0) scelto = p.attiva; else if (lez && lez.passo().fa?.tipo !== 'seleziona' && p.turno === 'A') scelto = lez.passo().fa?.i ?? -1; if (!p.gratis) saltato = false;
    if (piazza()) { const s = p.posti[p.turno], [r, c] = rc(s[Math.floor(s.length / 2)]); if (inquadrata !== p.fase + p.turno) { inquadrata = p.fase + p.turno; centraCella(r, c); } }
    else if (p.fase === 'attivazioni' && scelto < 0 && inquadrata !== 'gioco') { inquadrata = 'gioco'; E.inquadra(0, 0); }
    if (p.turno !== computer && p.fase === 'rientro') seleziona(p.daFare(p.turno)[0]); else if (p.turno !== computer && scelto >= 0) seleziona(scelto); else disegna();
    if (lez) daSola(); else if (p.fase !== 'fine' && p.turno === computer && !rete) { occupato = true; disegna(); attesa(p.attiva >= 0 ? 250 : 650).then(() => { occupato = false; return fai(pensa()); }).catch((e) => { if (e !== FERMA) throw e; }); }
  }
  // dadi già tirati: chi ha abbastanza Hype può ritirarne, prima di vedere il colpo
  function chiediRitiro(segnati = []) {
    const S = p.sospeso, sq = p.turno, attacca = sq === q(S.i).sq, d = p.danniOra(), ora = S.k === undefined ? (d ? danni(d) : T`nessun danno`) : T`resistenza −${d}`;
    if (sq === computer) { $('cosa').textContent = T`${LUI()} guarda i dadi: per ora ${ora}`; $('cosa').className = sq; if (rete) return; occupato = true; attesa(700).then(() => { occupato = false; return fai(pensa()); }).catch((e) => { if (e !== FERMA) throw e; }); return; }
    $('cosa').textContent = T`Squadra ${NOME[sq]}, per ora ${ora}. ${COSTO.ritiro} Hype per ritirare fino a ${RITIRA} dadi ${attacca ? T`d'attacco` : T`di difesa`}: tocca quali`; $('cosa').className = sq; mostraDritta(); let scelti = []; $('azioni').replaceChildren();
    const si = bottone('', () => { if (scelti.length) fai({ tipo: 'ritira', dadi: scelti }); }, true); const no = bottone(T`Tieni i dadi`, () => { tiro.lascia(); fai({ tipo: 'ritira', dadi: [] }); }); if (chiede() && !dritta) tastoConsiglio(); if (dritta) (segnati.length ? si : no).classList.add('guida');
    tiro.scegli(attacca ? 'A' : 'D', dritta ? segnati : p.ritiro(sq).dadi, RITIRA, (l) => { scelti = l; si.disabled = !l.length; si.textContent = l.length === 1 ? T`Ritira 1 dado · ${COSTO.ritiro} Hype` : T`Ritira ${l.length || ''} dadi · ${COSTO.ritiro} Hype`.replace('  ', ' '); }); maestro();
  }
  // una Reazione possibile: decide la squadra di chi può reagire, il movimento aspetta
  function chiediReazione() {
    const i = p.reazione.chi[0], j = p.reazione.i, t = p.tiroReazione(i, j); E.volta(ped[i], ped[j].pos.x, ped[j].pos.z); disegna();
    if (p.turno === computer) { if (rete) return; occupato = true; attesa(350).then(() => { occupato = false; return fai(pensa()); }).catch((e) => { if (e !== FERMA) throw e; }); return; }
    guarda(ped[j].pos.x, ped[j].pos.z); tiro.anteprima(t, p.turno, { base: q(i), bersaglio: q(j) }); E.evidenzia('mira', [p.cella(j)], MIRA, { fondo: 0.42, spesso: 4 }); E.evidenzia('posti', [p.cella(i)], 0xffffff, { fondo: 0.2 }); disegna();
  }
  function centraCella(r, c) { const k = ped.find((x) => x.r === r && x.c === c && x.s.gruppo.visible); if (k) guarda(k.pos.x, k.pos.z); else guarda((c + (r & 1) / 2 - 7.75) * 64, (r - 7.5) * 55.4); }
  async function fai(a, ok, prima = []) {
    if (lez && !ok && !lecita(a)) return; lez?.prepara();
    if (rete) return mandaMossa([a]); let ev; try { ev = esegui(a); } catch (e) { E.avviso(D(e.message)); return; } if (lez) { lez.avanza(); segnato = -1; togliFreccia(); if (!ok || ok === 'tua') $('maestro').classList.add('dopo'); } await presenta([...prima, ...ev], a);
  }
  async function presenta(ev, a) {
    const mio = giro; occupato = true; invio = false; pulisci(); meta = mira = abil = spon = dritta = null; mostraDritta(); if (a.tipo === 'attacca' || a.tipo === 'ritira') inTiro = true; else disegna();
    try { for (const [n, e] of ev.entries()) { const voce = cron && telecronaca() ? cron.racconta(ev, n, p, { punti, squadra: (x) => NOME[x] }) : null; if (voce) E.voce(voce); if (carica && e.i === carica.i && ['attacco', 'tirato', 'scambio'].includes(e.tipo)) await colpisciOra(e); await mostra(e); if (mio !== giro) return; if (voce) E.voce.fine(); } } catch (e) { if (e === FERMA) return; throw e; }
    occupato = false; prossimo();
  }
  // ---------- online: chi ospita esegue e invia, l'invitato chiede e aspetta la risposta ----------
  async function mandaMossa(l) {
    if (!umano()) { if (!rete.collegato) E.avviso(T`Collegamento perso: la mossa si può fare appena torna`); if (p?.fase === 'ritiro' && !occupato) prossimo(); return; } const x = rete.gioca(l); if (!x) { occupato = invio = true; pulisci(); meta = mira = abil = spon = null; $('azioni').replaceChildren(); $('cosa').textContent = T`Invio la mossa…`; return; }
    if (x.errore) E.avviso(D(x.errore.message)); if (x.ev.length) await presenta(x.ev, l.at(-1)); else prossimo();
  }
  async function pompa() { // mostra quello che è arrivato, una cosa alla volta
    if (!rete || !p || (occupato && !invio)) return; const x = rete.prossima(); if (x) await presenta(x.ev, x.a); else if (invio && !rete.chiesta) { occupato = invio = false; prossimo(); }
  }
  const online = salottoOnline({
    $, arena, avviso: E.avviso, entra: (r) => { rete = r; return entra(r.lato === 'A' ? 'B' : 'A', r.partita); }, mosse: () => { pompa(); },
    libera: (t) => { if (t) E.avviso(D(t)); if (invio) { occupato = invio = false; if (p) prossimo(); } },
    cambia: () => { if (p && p.fase !== 'fine') { if (rete?.uscito) E.avviso(T`L'avversario ha lasciato la partita`); } if (p && !occupato && p.fase !== 'ritiro') disegna(); else if (p && !occupato) prossimo(); }, menu,
  });
  // fine della Carica: il campione è arrivato, il colpo parte quando il giocatore preme «Attacca»
  function colpisciOra(e) {
    carica = false; $('maestro').classList.remove('dopo'); const x = q(e.i), y = q(e.j); E.volta(ped[e.i], ped[e.j].pos.x, ped[e.j].pos.z); inTiro = true; disegna(); $('cosa').textContent = T`${x.nome} è arrivato davanti a ${y.nome}`; $('cosa').className = x.sq; E.evidenzia('mira', [ped[e.j].r * N + ped[e.j].c], MIRA, { fondo: 0.42, spesso: 4 });
    if (e.A) { const prev = previsione(e.A.length, e.D.length, e.arma.critico || 1); tiro.anteprima({ arma: e.arma, attacco: e.A.length, difesa: e.D.length, piu: e.piu, meno: e.meno, prev, ko: almeno(prev.danni, vita[e.j]) }, x.sq, { base: x, bersaglio: y }); $('tiro').hidden = false; } else $('tiro').hidden = true;
    return new Promise((ok) => { bottone(T`Attacca`, () => { $('azioni').replaceChildren(); ok(); }, true); });
  }
  async function mostra(e) {
    const k = ped[e.i], x = p.pedine[e.i]; if (SUONO[e.tipo] && Object.hasOwn(SUONO, e.tipo)) suona(SUONO[e.tipo]); else if (e.tipo === 'creata' || e.tipo === 'area') suona(OPERA[e.cosa]);
    if (e.tipo === 'schierato' || e.tipo === 'rientrato') { vita[e.i] = x.massimo; k.dir = [0, x.sq === 'A' ? 1 : -1]; E.posa(k, x.r, x.c); if (e.tipo === 'rientrato') { E.avviso(T`${x.nome} torna in arena`); await sfarfalla(k, true); } await attesa(150); }
    else if (e.tipo === 'attivato') { carica = false; E.primoPiano(k); if (x.sq === computer) { guarda(k.pos.x, k.pos.z); await attesa(350); } }
    else if (e.tipo === 'mosso') {
      if (e.modo === 'impulso' || e.modo === 'valzer') { const l = e.modo === 'valzer' ? VALZER : IMPULSO; E.fx.anello(k.pos, l[0], { da: 70, a: 14, d: 0.35 }); E.lampo(k, l[0], 0.6, 0.35); E.fx.scintille(petto(k, -10), l, 12, 60); } // l'ordine lo raggiunge, poi parte
      const [r, c] = rc(e.celle.at(-1)); if (x.sq === computer) centraCella(r, c); if (e.modo === 'muta') { E.lampo(k, 0xc6d8b8, 0.8, 0.4); E.fx.scintille(petto(k, -8), SCHEGGE.guscio, 30, 95, 4); E.sincronizza(p); await attesa(160); } // la corazza si apre: il guscio resta lì mentre lui ne esce
      if (e.modo === 'carica') { E.fx.anello(k.pos, 0xfff3b8, { a: 70, d: 0.35 }); E.fx.onda(petto(k, -40), [0xb9c2d0, 0xffffff], 14, 80); } if (e.modo && e.modo !== 'passo' && e.modo !== 'muovi') suona(e.modo);
      await new Promise((f) => { k.arrivo = f; E.percorri(k, e.celle, e.modo); if (!k.via.length) f(); }); Object.assign(k, { r, c });
      if (e.danno) { suona('caduta'); E.scossa(3); E.lampo(k); vita[e.i] -= e.danno; scritta(k, `−${e.danno}`, 'danno'); E.avviso(T`${x.nome} salta giù e perde ${e.danno} Integrità`); } if (e.modo === 'balzo' || e.modo === 'filo') E.fx.onda(petto(k, -40), IMPATTO[x.id], 16, 70); if (e.modo === 'carica') { E.scossa(3.5); E.fx.anello(k.pos, 0xfff3b8, { a: 95, d: 0.4 }); } coloraZone();
    } else if (e.tipo === 'salta') {
      const [r, c] = rc(e.k), acqua = [0x8fd6ff, 0xffffff, 0xbfe9ff], qui = k.pos.clone(); suona(e.modo);
      if (e.modo === 'salto') { E.fx.fascio(qui, 0x5fb8ff, { largo: 70, alto: 200, d: 0.7 }); E.fx.pioggia(qui, acqua, 22, { su: 150, peso: 260 }); } else if (e.modo === 'riavvolgi') for (const t of [0, 0.1, 0.2]) E.fx.anello(qui, 0xfff1cf, { da: 80, a: 10, d: 0.4, t }); await new Promise((f) => { k.arrivo = f; E.salta(k, e.k, e.modo); }); suona('atterra'); if (e.modo === 'salto') { E.scossa(3); E.fx.pioggia(k.pos, acqua, 30, { su: 120, peso: 280, largo: 20 }); for (const t of [0, 0.12]) E.fx.anello(k.pos, 0x8fd6ff, { a: 100, d: 0.5, t }); } else if (e.modo === 'riavvolgi') { E.lampo(k, 0xfff1cf, 0.8, 0.35); for (const t of [0, 0.1]) E.fx.anello(k.pos, 0xfff1cf, { a: 80, d: 0.45, t }); } Object.assign(k, { r, c }); E.fx.onda(petto(k, -40), e.modo === 'salto' ? IMPATTO[x.id] : VIS, 26, 110); coloraZone(); await attesa(200);
    } else if (e.tipo === 'abilita') await abilita(e);
    else if (EFFETTI[e.tipo]) await EFFETTI[e.tipo](e, k, x);
    else if (e.tipo === 'attacco') await attacco(e);
    else if (e.tipo === 'tirato') await dadi(e);
    else if (e.tipo === 'ritirato') { hype[e.sq] -= e.costo; tabellone(); $('cosa').textContent = T`La squadra ${NOME[e.sq]} ritira ${e.dadi.length === 1 ? T`1 dado` : T`${e.dadi.length} dadi`}`; $('cosa').className = e.sq; await tiro.ritira(e, attesa); }
    else if (e.tipo === 'azione') { hype[e.sq] -= e.costo; tabellone(); scritta(k, T`Azione in più`); if (x.sq === computer) E.avviso(T`${LUI()} spende ${e.costo} Hype: un'azione in più per ${x.nome}`); await attesa(350); }
    else if (e.tipo === 'hype') { hype[e.sq] += e.n; tabellone(); plauso(e); }
    else if (e.tipo === 'copertura') await copertura(e);
    else if (e.tipo === 'spinto') {
      suona(e.tirato ? 'tirato' : 'spinto'); await new Promise((f) => { k.arrivo = f; E.spingi(k, e.celle); }); const [r, c] = rc(e.celle.at(-1)); Object.assign(k, { r, c });
      if (e.danno) { suona('caduta'); E.scossa(3); E.lampo(k); vita[e.i] = Math.max(0, vita[e.i] - e.danno); scritta(k, T`−${e.danno} caduta`, 'danno'); } else scritta(k, e.tirato ? T`Tirato` : T`Spinto`); coloraZone(); await attesa(300);
    } else if (e.tipo === 'radicato') { scritta(k, T`Radicato`, 'verde'); E.fx.scintille(petto(k, -30), [0x9fe6ff, 0x7ed28a], 12, 50); await attesa(350); }
    else if (e.tipo === 'ko') {
      vita[e.i] = 0; const s = altra(x.sq); scritta(k, 'K.O.', 'ko'); E.scossa(6); E.lampo(k, 0xffffff, 1, 0.35); E.fx.anello(k.pos, E.COLORI[s], { a: 120, d: 0.6 }); await E.anima(k, 'ko', { fps: 9 }); punti[s] += e.punti; tabellone(); festa(s); E.avviso(T`${x.nome} è K.O.: ${e.punti > 1 ? T`${e.punti} punti, con il premio Tutelior,` : T`1 punto`} alla squadra ${NOME[s]}. Rientra a fine round`); await attesa(700); await sfarfalla(k, false); k.azione = null; coloraZone();
    } else if (e.tipo === 'guardia') { if (x.sq === computer) E.avviso(T`${x.nome} si mette in guardia`); }
    else if (e.tipo === 'nodus') { // il viola del cristallo si stringe sul campione e diventa Vis, gialla
      const viola = [0xa45cff, 0xd9b8ff, 0xffffff]; guarda(k.pos.x, k.pos.z); E.fx.fascio(k.pos, 0xa45cff, { largo: 74, alto: 190, d: 0.95 }); for (const t of [0, 0.13, 0.26]) E.fx.anello(k.pos, 0xa45cff, { da: 96, a: 14, d: 0.5, t }); E.fx.pioggia(k.pos, viola, 18, { largo: 30, su: 95, peso: -10, vita: 0.8 }); await attesa(560); E.lampo(k, 0xffe27a, 0.7, 0.45); E.fx.scintille(petto(k, -10), VIS, 18, 70, 3, -40); E.spegniNodi(spenti.add(e.k)); scritta(k, e.vis ? T`+${e.vis} Vis · Risonanza` : T`Risonanza`, 'vis'); E.avviso(T`${x.nome} assorbe il Nodus: ${premioNodus(e.vis)}. Si riaccende al prossimo round`); await attesa(650); }
    else if (e.tipo === 'round') { round = e.n; colonna(); E.spegniNodi(spenti = new Set()); tabellone(); ped.forEach((y) => { y.spento = false; }); E.avviso(T`Round ${e.n} di ${ROUND}. Comincia ${e.sq === computer ? lui() : T`la squadra ${NOME[e.sq]}`}`); await attesa(1100); if (e.n === 1 && ruba()) { E.avviso(T`Ruba bandiera: prendila in piazza e portala nel tuo schieramento, vale ${BANDIERA.punti} punti`); await attesa(1900); } }
    else if (e.tipo === 'fineRound') {
      inTiro = false; E.buio(false); const v = Object.values(e.zone), a = v.filter((s) => s === 'A').length, b = v.filter((s) => s === 'B').length; scelto = -1; punti = { A: punti.A + a, B: punti.B + b }; disegna(); $('cosa').textContent = T`Fine del round ${e.n}`; $('cosa').className = ''; coloraZone(e.zone);
      E.avviso(ruba() ? T`Fine del round ${e.n}` : T`Fine del round ${e.n}. Zone prese: ${a} dai blu, ${b} dai rossi`); if (a !== b) festa(a > b ? 'A' : 'B'); await attesa(ruba() ? 1100 : 2200);
    } else if (e.tipo === 'rientro') { E.avviso(T`Rientro: la squadra ${NOME[e.sq]} rimette in arena i suoi K.O.`); await attesa(500); }
    else if (e.tipo === 'finita') { esito = e.vince; tema(e.vince && e.vince !== computer ? 'vittoria' : 'calma', 0, e.vince === computer ? 1.7 : e.vince ? 2.5 : 1.3); suona(!e.vince ? 'fineRound' : e.vince === computer ? 'sconfitta' : 'vittoria'); if (e.vince) { festa(e.vince); ped.forEach((y, i) => { y.spento = false; if (q(i).sq === e.vince && q(i).r >= 0) E.anima(y, 'vittoria', { fps: 7 }); }); } }
  }
  // il campione annuncia l'abilità e fa il suo gesto
  async function abilita(e) {
    if (e.id === 'carica' && q(e.i).sq !== computer) carica = { i: e.i }; const k = ped[e.i], x = q(e.i), a = E.centro(e.k), gesto = { muro: 'abilita', siepe: 'abilita', schiuma: 'abilita', gel: 'abilita', zampe: 'abilita', filo: 'abilita', fioritura: 'abilita', lanterna: 'abilita', contrappunto: 'abilita', occhio: 'abilita', impulso: 'abilita', cambio: 'abilita', valzer: 'abilita', dama: 'abilita', ignifuga: 'attacco', doppione: 'attacco' }[e.id];
    $('cosa').textContent = `${x.nome}: ${D(e.nome)}`; $('cosa').className = x.sq; if (x.sq === computer) { guarda((k.pos.x + a.x) / 2, (k.pos.z + a.z) / 2); E.avviso(T`${x.nome} usa ${D(e.nome)}: ${TESTI[e.id]}`); }
    if (Math.hypot(a.x - k.pos.x, a.z - k.pos.z) > 4) E.volta(k, a.x, a.z); scritta(k, D(e.nome), e.quale === 'tecno' ? 'vis' : ''); suona(e.quale === 'tecno' ? 'vis' : 'abilita'); if (e.quale === 'tecno') { E.fx.scintille(petto(k, -20), VIS, 22, 70, 3, -60); E.fx.anello(k.pos, 0xffd84a, { da: 74, a: 14, d: 0.4 }); E.lampo(k, 0xffe27a, 0.6, 0.5); await attesa(320); }
    if (e.id === 'impulso') for (const t of [0.25, 0.4, 0.55]) E.fx.anello(k.pos, IMPULSO[0], { da: 14, a: 150, d: 0.55, t }); // l'onda parte dalle spine
    if (e.id === 'valzer' || e.id === 'dama') for (const t of [0.15, 0.3, 0.45]) E.fx.anello(k.pos, VALZER[t === 0.15 ? 1 : 0], { da: 14, a: 110, d: 0.5, t, forza: 0.7 }); // un tempo di valzer: uno, due, tre
    if (e.id === 'occhio') k.vigile = true; // si inginocchia e resta a mirare
    if (gesto) await E.anima(k, gesto, { fps: e.id === 'filo' ? 16 : 11 }); else await attesa(220);
  }
  const premioNodus = (vis) => (vis ? T`${vis} Vis e 1 dado in più al prossimo attacco` : T`1 dado in più al prossimo attacco`);
  const avvisoNodus = (k) => (p.acceso(k) ? T`. Qui assorbe il Nodus: ${premioNodus(Math.min(NODUS.vis, q(scelto).vis - Math.min(q(scelto).vis, q(scelto).energia + (p.attiva < 0 ? 1 : 0))))}` : '');
  const mostraOpere = async () => { E.sincronizza(p); await attesa(380); };
  // quello che resta dopo un'abilità, evento per evento
  const torna = () => { const k = ped[p.attiva]; if (k) guarda(k.pos.x, k.pos.z); }; // la vista torna su chi sta giocando
  const ROSA = [0xffa9cb, 0xfff3e6, 0xffffff];
  const NEVE = [0xffffff, 0xd9fbff, 0x35e6f2];
  const BANDIERE = {
    compare: async (e) => { E.mettiBandiera(e.b, { k: e.k }); const c = E.centro(e.k); if (round > 1 || p.round > 1) guarda(c.x, c.z); suona('bandieraTorna'); E.fx.fascio(c, 0xbff6ff, { largo: 70, alto: 200, d: 0.8 }); E.fx.anello(c, 0xd9fbff, { a: 90, d: 0.6 }); E.avviso(T`La bandiera è in piazza`); await attesa(700); },
    presa: async (e, k, x) => { E.mettiBandiera(e.b, { ped: k, vola: true }); suona('bandieraPresa'); E.fx.anello(k.pos, 0xd9fbff, { da: 70, a: 16, d: 0.4 }); E.fx.scintille(petto(k), NEVE, 20, 80); scritta(k, T`Bandiera!`); E.avviso(T`${x.nome} ha la bandiera: Passo −${BANDIERA.passo} finché la porta`); await attesa(650); },
    passata: async (e, k, x) => { const j = ped[e.j]; E.volta(k, j.pos.x, j.pos.z); E.mettiBandiera(e.b, { ped: j, vola: true }); suona('bandieraPassa'); await attesa(430); E.fx.scintille(petto(j), NEVE, 16, 70); scritta(j, T`Bandiera!`); E.avviso(T`${x.nome} passa la bandiera a ${q(e.j).nome}`); await attesa(500); },
    cade: async (e, k, x) => { E.mettiBandiera(e.b, { k: e.k, vola: true }); suona('bandieraCade'); const c = E.centro(e.k); await attesa(380); E.fx.anello(c, 0xd9fbff, { a: 60, d: 0.5 }); E.avviso(T`${x.nome} perde la bandiera: può raccoglierla chiunque`); await attesa(550); },
    consegnata: async (e, k, x) => {
      guarda(k.pos.x, k.pos.z); suona('bandieraConsegnata'); E.fx.fascio(k.pos, E.COLORI[e.sq], { largo: 90, alto: 240, d: 1.1 }); for (const t of [0, 0.14, 0.28]) E.fx.anello(k.pos, 0xd9fbff, { a: 130, d: 0.6, t }); E.fx.pioggia(k.pos, NEVE, 34, { largo: 34, su: 150, peso: 60, vita: 1.1 }); E.lampo(k, 0xffffff, 0.8, 0.4); E.scossa(3);
      E.mettiBandiera(e.b, {}); punti[e.sq] += e.punti; tabellone(); festa(e.sq); scritta(k, T`+${e.punti} punti`, 'vis'); E.avviso(T`${x.nome} porta a casa la bandiera: ${e.punti} punti alla squadra ${NOME[e.sq]}${p.round < ROUND ? T`. Torna in piazza al prossimo round` : ''}`); await attesa(1500);
    },
  };
  const avvisoBandiera = (k) => (!ruba() ? '' : p.aTerra(k) ? T`. Qui c'è la bandiera: raccoglierla costa 1 azione` : p.porta(scelto) && p.posti[q(scelto).sq].includes(k) ? T`. Qui consegna la bandiera: ${BANDIERA.punti} punti` : p.circondato(scelto, k) ? T`. Qui ha ${p.accanto(scelto, k)} avversari accanto: alla prossima attivazione dovrà sganciarsi` : '');
  // con la bandiera e circondato: la mossa indicata comincia con il tiro per sganciarsi
  // con l'Impulso e il Passo a due il tiro lo fa l'alleato che si muove
  const ordine = () => abil?.x.id === 'impulso' || abil?.x.id === 'valzer', chiMuove = () => (ordine() ? abil.j : scelto);
  const daSganciare = () => ruba() && scelto >= 0 && meta !== null && p.stretto(chiMuove()) && (ordine() || (abil ? abil.quale !== 'passa' && p.scatta(scelto, abil.quale) : !piazza() && !gratis() && arrivi.has(meta))), segnaSgancio = () => { if (daSganciare()) tiro.anteprimaSgancio(p.tiroSgancio(chiMuove()), q(scelto).sq); };
  const avvisoSgancio = () => (daSganciare() ? T`. Con ${p.accanto(chiMuove())} avversari accanto deve prima sganciarsi: ${Math.round(p.tiroSgancio(chiMuove()).riesce * 100)}%` : '');
  // l'alleato portato da Dulcie, o mosso da Ordan, ha la bandiera e finisce nel proprio schieramento
  const avvisoConsegna = (k, j = abil.j) => (ruba() && p.porta(j) && p.posti[q(j).sq].includes(k) ? T`. ${q(j).nome} consegna la bandiera: ${BANDIERA.punti} punti` : '');
  const EFFETTI = {
    // Dulcie lo ha preso al volo: la segue e le arriva accanto
    portato: async (e, k, x) => { suona('portato'); await new Promise((f) => { k.arrivo = f; E.percorri(k, e.celle, 'portato'); }); const [r, c] = rc(e.k); Object.assign(k, { r, c }); E.fx.anello(k.pos, ROSA[0], { da: 12, a: 46, d: 0.35 }); E.fx.scintille(petto(k, -30), ROSA, 12, 60); scritta(k, T`Consegnato!`); coloraZone(); await attesa(300); },
    // Ordan e un alleato, o due alleati di Ambrus e Odile, si scambiano: due colonne di luce, e quando si spengono sono uno al posto dell'altro
    cambio: async (e, k, x) => {
      const v = ped[e.j], due = [k, v], ordan = x.tecno.id === 'cambio', luci = ordan ? IMPULSO : VALZER; guarda((k.pos.x + v.pos.x) / 2, (k.pos.z + v.pos.z) / 2); for (const y of due) { E.fx.fascio(y.pos, luci[0], { largo: 74, alto: 190, d: 0.75 }); for (const t of [0, 0.12]) E.fx.anello(y.pos, luci[0], { da: 80, a: 12, d: 0.4, t }); } await attesa(330);
      E.posa(k, ...rc(e.k)); E.posa(v, ...rc(e.da)); for (const y of due) { E.lampo(y, luci[0], 0.9, 0.4); E.fx.anello(y.pos, 0xffffff, { da: 12, a: 70, d: 0.4 }); E.fx.onda(petto(y, -36), luci, 20, 90); } scritta(v, T`Cambio!`); if (!ordan) scritta(k, T`Cambio!`); coloraZone(); await attesa(550);
    },
    // con la bandiera e circondato: il tiro prima di muoversi
    sgancio: async (e, k, x) => {
      inTiro = true; if (x.sq === computer) guarda(k.pos.x, k.pos.z); disegna(); $('cosa').textContent = T`${x.nome} prova a sganciarsi`; $('cosa').className = x.sq; E.fx.anello(k.pos, 0xd9fbff, { da: 70, a: 24, d: 0.4 }); await tiro.sgancia(e, x.sq, attesa);
      const n = e.dadi.filter((d) => d > 3).length; tiro.esito(e.riuscito ? T`Sganciato` : T`Non si sgancia`, +e.riuscito); suona(e.riuscito ? 'libero' : 'parato'); scritta(k, e.riuscito ? T`Sganciato!` : T`Bloccato!`, e.riuscito ? 'verde' : ''); if (e.riuscito) E.fx.scintille(petto(k), NEVE, 16, 80);
      E.avviso(e.riuscito ? T`${x.nome} si sgancia: 1 esagono per azione fino a fine attivazione` : e.gratis ? T`${x.nome} non si libera: l'ordine è perso. Successi: ${n} su ${e.serve}` : T`${x.nome} non si libera e perde l'azione. Successi: ${n} su ${e.serve}`); await attesa(900);
    },
    bandiera: async (e, k, x) => { await BANDIERE[e.cosa](e, k, x); },
    preso: async (e) => { guardato = null; if (e.sq === computer) E.avviso(T`${LUI()} prende ${CAMPIONI[e.id].nome}`); disegna(); await attesa(e.sq === computer ? 500 : 200); },
    squadre: async () => { await mettiPedine(); },
    sponsor: async (e) => { indicato = null; if (e.sq === computer) { const s = SPONSOR[e.id]; E.avviso(T`${LUI()} sceglie ${s.nome}. ${D(s.colpo)}: ${D(s.testo)}`); disegna(); await attesa(900); } },
    colpo: async (e) => {
      hype[e.sq] -= e.costo; tabellone(); const s = SPONSOR[e.id], d = $('annuncio'); d.replaceChildren(marchio(e.id), Object.assign(document.createElement('b'), { textContent: D(s.colpo) }), Object.assign(document.createElement('span'), { textContent: T`offerto da ${s.nome} alla squadra ${NOME[e.sq]}` })); d.className = `hud insala su ${e.sq}`; $('cosa').textContent = `${D(s.colpo)}: ${D(s.testo)}`; $('cosa').className = e.sq; $('azioni').replaceChildren(); festa(e.sq);
      await attesa(e.sq === computer ? 1900 : 1200); d.classList.remove('su');
    },
    buio: async () => { E.buio(true); await attesa(900); },
    consegna: async (e) => { const l = e.celle.map((x) => E.centro(x)); guarda(l.reduce((s, x) => s + x.x, 0) / l.length, l.reduce((s, x) => s + x.z, 0) / l.length); await E.consegna(e.celle); await attesa(500); torna(); },
    bibita: async (e, k) => { E.fx.onda(petto(k, -36), LUCE_SPONSOR.frizzalume, 20, 90); if (e.vis) { scritta(k, '+1 Vis', 'vis'); await attesa(330); } },
    premio: async (e, k) => { guarda(k.pos.x, k.pos.z); scritta(k, T`Vale 2 punti`, 'ko'); E.fx.onda(petto(k, -36), LUCE_SPONSOR.tutelior, 30, 130); await attesa(1100); torna(); },
    muro: async (e, k) => { E.fx.onda(petto(k, -36), [0xfff3b8, 0xffffff], 30, 150); await attesa(350); },
    registrato: async (e, k) => { scritta(k, T`Registrato`); E.fx.scintille(petto(k), IMPATTO.riavvolgitore, 12, 50); await attesa(400); },
    // le zampe della corazza si piantano nel pavimento
    zampe: async (e, k) => { E.scossa(2); E.fx.anello(k.pos, 0xc6d8b8, { da: 60, a: 26, d: 0.35 }); E.fx.onda(petto(k, -42), [0x9aa3b5, 0x7f9c74, 0xc6d8b8], 24, 95); scritta(k, T`Piantato`, 'verde'); await attesa(380); },
    piantato: async (e, k) => { E.fx.onda(petto(k, -42), SCHEGGE.guscio, 14, 60); scritta(k, T`Non si sposta`, 'verde'); await attesa(420); },
    // Leander alza la spada e aspetta; chi lo attacca in mischia riceve la risposta
    contrappunto: async (e, k) => { E.fx.anello(k.pos, ARGENTO[1], { da: 20, a: 52, d: 0.4 }); E.fx.onda(petto(k, -30), ARGENTO, 18, 80); scritta(k, T`In posa`); await attesa(350); },
    risposta: async (e, k, x) => { inTiro = true; scritta(k, T`Contrappunto!`); E.fx.onda(petto(k, -30), ARGENTO, 16, 90); E.avviso(T`${x.nome} risponde al colpo di ${q(e.j).nome}`); await attesa(450); },
    // Ysolde: una lente si accende dove il raggio cambierà strada
    piega: async (e, k) => { togliPiega(); const c = E.centro(e.k), l = c.clone().setY(c.y + 50); piega = { p: l, lente: E.fx.lente(l) }; E.volta(k, l.x, l.z); E.fx.anello(c, 0xffffff, { da: 6, a: 34, d: 0.4 }); E.fx.scintille(l, CREMISI, 10, 45, 2.5); await attesa(420); },
    // un nemico si è mosso nell'area sorvegliata: il mirino si stringe su di lui, poi parte il colpo
    vigile: async (e, k, x) => {
      const b = ped[e.j]; inTiro = true; k.vigile = true; E.inquadra(k.pos.x * 0.12 + b.pos.x * 0.88, k.pos.z * 0.12 + b.pos.z * 0.88); $('cosa').textContent = `${x.nome}: ${D(x.tecno.nome)}`; $('cosa').className = x.sq; E.volta(k, b.pos.x, b.pos.z); scritta(k, T`Occhio vigile!`); E.avviso(T`${x.nome} sorvegliava quest'area`);
      E.fx.bagliore(petto(b, 6), 54, 0.3); for (const t of [0, 0.14, 0.28]) E.fx.anello(b.pos, t ? 0xffffff : 0xff6a78, { da: 100, a: 16, d: 0.42, t }); await attesa(560); E.sincronizza(p);
    },
    creata: mostraOpere, sciolta: mostraOpere,
    // Vesna tende un filo fino al punto, e lì si accende l'ologramma
    doppione: async (e, k) => { const c = E.centro(e.k); await tira('vedova-di-seta', petto(k, 6), c.clone().setY(c.y + 40)); E.fx.fascio(c, 0x3ee0d0, { largo: 54, alto: 150, d: 0.9 }); for (const t of [0, 0.14, 0.28]) E.fx.anello(c, 0x3ee0d0, { a: 46, d: 0.5, t }); await mostraOpere(); },
    area: async (e, k) => {
      const c = E.centro(e.k), giro = e.celle.filter((x) => x !== e.k).map((x) => E.centro(x));
      if (e.cosa === 'fioritura') { // sboccia dal centro verso fuori
        const fiori = [0x9fe6ff, 0xffffff, 0x7ed28a]; E.fx.fascio(c, 0x7ed28a, { largo: 80, alto: 170, d: 1 }); E.fx.anello(c, 0x7ed28a, { a: 118, d: 0.7 }); E.fx.pioggia(c, fiori, 16, { su: 95 }); await attesa(160); for (const x of giro) { E.fx.pioggia(x, fiori, 9, { su: 80 }); E.fx.anello(x, 0x9fe6ff, { da: 6, a: 32, d: 0.4 }); }
      } else if (e.cosa === 'lanterna') { // la lanterna si accende in alto e il vapore sale da tutta l'area
        E.fx.fascio(c, 0x7dffc4, { largo: 130, alto: 190, d: 1.2, forza: 0.7 }); for (const t of [0, 0.2]) E.fx.anello(c, 0x7dffc4, { a: 118, d: 0.8, t }); for (const x of [c, ...giro]) E.fx.pioggia(x, [0x7dffc4, 0xd8ffee], 7, { su: 45, peso: -12, vita: 1.3, lato: 5 });
      } else if (e.cosa === 'occhio') { // la lente si apre e un segno di mira si accende in ogni esagono, uno dopo l'altro
        E.fx.fascio(c, 0xdfe9f5, { largo: 60, alto: 150, d: 0.8, forza: 0.6 }); for (const t of [0, 0.16]) E.fx.anello(c, 0xffffff, { da: 118, a: 26, d: 0.5, t }); await E.sincronizza(p); for (const x of giro) { E.fx.anello(x, 0xffffff, { da: 34, a: 10, d: 0.3 }); await attesa(55); }
      } else if (e.cosa === 'vapore') { await E.sincronizza(p); for (const x of e.celle.map((y) => E.centro(y))) E.fx.pioggia(x, ROSA, 6, { su: 40, peso: -14, vita: 1.1, lato: 5, largo: 22 }); return; // i tubi di Dulcie sbuffano dove è passata
      } else { // il getto di Thessa arriva al centro e la schiuma si spande
        const neve = [0xffffff, 0xd3f1ff, 0xa9c9dc]; await tira('campana-di-schiuma', petto(k), c.clone().setY(c.y + 6)); E.scossa(1.5); E.fx.anello(c, 0xd3f1ff, { a: 118, d: 0.55 }); E.fx.onda(c.clone().setY(c.y + 6), neve, 34, 190); for (const x of [c, ...giro]) E.fx.pioggia(x, neve, 9, { su: 70, peso: 150, lato: 6, vita: 0.9 });
      }
      await mostraOpere(); await attesa(200);
    },
    riparata: async (e) => { const c = E.centro(e.k); if (!p.pianta.aggiunte.has(e.k)) E.rovina(e.k, e.resta); E.sincronizza(p); E.fx.scintille(c.setY(c.y + 24), IMPATTO['lanterna-palude'], 18, 60); E.avviso(T`Riparata: ${cosa(e.cosa)}, resistenza ${e.resta} su ${RESISTENZA[e.cosa]}`); await attesa(450); },
    curato: async (e, k, x) => { vita[e.i] = Math.min(x.massimo, vita[e.i] + e.n); scritta(k, `+${e.n}`, 'verde cura'); E.lampo(k, 0x7dffc4, 0.55, 0.45); E.fx.scintille(petto(k, -20), IMPATTO['lanterna-palude'], 14, 45, 3, -40); await attesa(400); },
    liberato: async (e, k) => { scritta(k, T`Libero`, 'verde'); await attesa(350); },
    spento: async (e, k) => { E.sincronizza(p); if (k.s.gruppo.visible) scritta(k, DIVIETI[e.cosa]); await attesa(400); },
    chiede: async () => {},
    reazione: async (e, k, x) => { inTiro = true; scritta(k, T`Reazione!`); E.avviso(T`${x.nome} reagisce contro ${q(e.j).nome}: si attiverà con 2 azioni`); await attesa(450); },
    // l'attacco va contro il doppione: si scambiano di posto e l'ologramma sparisce
    scambio: async (e, a, x) => {
      const v = ped[e.j], da = petto(v); E.volta(a, v.pos.x, v.pos.z); $('cosa').textContent = T`${x.nome} attacca ${q(e.j).nome}`; $('cosa').className = x.sq; inTiro = false; disegna(); await attesa(200);
      E.sincronizza(p); E.posa(v, ...rc(e.k)); E.fx.scintille(petto(v), IMPATTO['vedova-di-seta'], 24, 80);
      await new Promise((fatto) => { E.anima(a, 'attacco', { fps: 12, colpo: async () => { await spara(e, x, a, da); suona('scambio'); E.fx.scintille(da, [0x3ee0d0, 0xffffff], 34, 110); fatto(); } }); });
      scritta(v, T`Era il doppione!`); E.avviso(T`${q(e.j).nome} si scambia con il doppione: l'attacco va a vuoto`); coloraZone(); await attesa(700);
    },
  };
  const sparo = (e, x) => suona(e.arma.nome === 'Calcio del fucile' ? 'arma-calcio' : e.arma.nome === 'Acuto' ? 'acuto' : `arma-${x.id}`);
  const colpoDi = (e, x) => (e.arma.nome === 'Calcio del fucile' ? '' : e.arma.nome === 'Acuto' ? 'acuto' : x.id); // che cosa si vede volare
  // il colpo parte e arriva. Ambrus lancia Odile, che colpisce e torna. Quello di Ysolde esce dalla punta della canna, e con la Rifrazione passa dalla lente e cambia strada
  async function spara(e, x, a, segno) {
    sparo(e, x); if (x.id === COPPIA) return E.vola(a, segno); const id = colpoDi(e, x); if (x.id === 'occhio-cremisi') { const c = bocca(a, segno); E.fx.bagliore(c, 40); E.fx.scintille(c, CREMISI, 6, 60, 2); }
    if (piega && e.arma.nome === 'Rifrazione') { const { p: l } = piega; await tira(id, bocca(a, l), l); suona('rifrazione'); E.fx.bagliore(l, 48, 0.24); E.fx.scintille(l, CREMISI, 16, 80, 2.5); await tira(id, l, segno); togliPiega(); } else await tira(id, bocca(a, segno), segno);
  }
  const petto = (k, su = 0) => k.pos.clone().setY(k.pos.y + 44 + su);
  const bocca = (k, a) => E.uscita(petto(k), a, E.canna(k));
  // il colpo di x: scavalca quello che trova sulla linea
  const tira = (id, da, a) => E.fx.colpo(id, da, a, E.arco(da, a));
  const bersaglio = (e) => { if (e.k === undefined) return petto(ped[e.j]); const c = E.centro(e.k); return c.setY(c.y + (E.pianta.copertura(...rc(e.k)) === 'schiuma' ? -12 : 20)); }; // il centro di un blocco di schiuma è la sua cima: si mira al fianco
  // i dadi rotolano e si annullano; il colpo parte dopo, quando nessuno ritira più
  async function dadi(e) {
    const a = ped[e.i], b = e.k === undefined ? ped[e.j] : null, x = q(e.i), segno = bersaglio(e), nome = b ? q(e.j).nome : cosa(E.pianta.copertura(...rc(e.k)));
    const verso = piega && e.arma.nome === 'Rifrazione' ? piega.p : segno; inTiro = true; E.volta(a, verso.x, verso.z); if (b) E.volta(b, a.pos.x, a.pos.z); if (x.sq === computer) guarda((a.pos.x + segno.x) / 2, (a.pos.z + segno.z) / 2);
    $('cosa').textContent = T`${x.nome} attacca ${nome}`; $('cosa').className = x.sq; disegna(); E.evidenzia('mira', [b ? b.r * N + b.c : e.k], MIRA, { fondo: 0.2 });
    await tiro.lancia(e, x.sq, attesa, b ? T`Guardia ${q(e.j).guardia}` : '');
  }
  async function attacco(e) {
    if (!e.tirato) await dadi(e); const a = ped[e.i], b = e.k === undefined ? ped[e.j] : null, x = q(e.i), guardia = a.vigile && e.i !== p.attiva, fermo = !e.danno && e.riparo !== null, segno = fermo ? E.facciata(e.riparo, piega && e.arma.nome === 'Rifrazione' ? piega.p : a.pos) : bersaglio(e); tiro.lascia(); $('azioni').replaceChildren();
    const testo = e.danno ? (b ? danni(e.danno) : T`Resistenza −${Math.min(e.danno, E.pianta.resta(...rc(e.k)))}`) : e.A.some((d) => d > 3) ? T`Parato` : T`Mancato`; E.fx.linea(null); E.evidenzia('mira', null);
    await new Promise((fatto, no) => {
      const mio = giro, vai = setTimeout(() => { if (mio !== giro) no(FERMA); }, 6000), colpo = async () => {
        if (e.arma.nome === 'Fendente rovente') { const lato = E.proietta(segno.x, segno.y, segno.z)[0] < E.proietta(a.pos.x, a.pos.y, a.pos.z)[0]; E.fx.falce(bocca(a, segno), 0xff8a2a, { specchia: lato, gira: lato ? 0.35 : -0.35 }); E.fx.pioggia(segno.clone().setY(segno.y - 20), [0xffa24a, 0xffd9a0, 0xffffff], 20, { su: 90, peso: 120, lato: 3 }); E.scossa(2.5); }
        if (e.arma.nome === 'Spadone') { const lato = E.proietta(segno.x, segno.y, segno.z)[0] < E.proietta(a.pos.x, a.pos.y, a.pos.z)[0]; E.fx.falce(bocca(a, segno), 0x6f8499, { lato: 98, d: 0.28, specchia: lato, gira: lato ? 0.5 : -0.5 }); } // la falciata dello spadone, uguale da ogni lato
        if (x.id === 'cicala') { const lato = E.proietta(segno.x, segno.y, segno.z)[0] < E.proietta(a.pos.x, a.pos.y, a.pos.z)[0]; E.fx.falce(bocca(a, segno), 0xa9bccb, { lato: e.arma.nome === 'Acuto' ? 92 : 74, d: 0.24, specchia: lato, gira: lato ? 0.25 : -0.25 }); } // la lama cantante: un taglio d'argento, più largo per l'Acuto
        await spara(e, x, a, segno); if (mio !== giro) return no(FERMA); if (b || !e.danno) suona(e.danno ? (e.critici ? 'colpitoForte' : 'colpito') : testo === T`Parato` ? 'parato' : 'mancato'); tiro.esito(testo, e.danno); // sulle coperture suona la copertura
        const colori = IMPATTO[x.id]; if (b && e.danno) { E.lampo(b, 0xffffff, e.critici ? 1 : 0.8, e.critici ? 0.28 : 0.18); if (e.critici) E.scossa(Math.min(5, 2 + e.danno * 0.6)); vita[e.j] = Math.max(0, vita[e.j] - e.danno); scritta(b, `−${e.danno}`, e.critici ? 'danno forte' : 'danno'); E.fx.scintille(segno, colori, 10 + e.danno * 5, 90); await E.anima(b, 'colpo', { fps: 11 }); } else { if (b) scritta(b, testo); E.fx.scintille(segno, fermo ? SCHEGGE[E.pianta.copertura(...rc(e.riparo))] : colori, fermo ? 12 : 6, 55, 2.5); }
        clearTimeout(vai); fatto();
      };
      E.anima(a, a.vigile && a.info.sparo ? 'sparo' : 'attacco', { fps: 12, colpo, da: a.vigile ? 4 : 0 }); a.vigile = false; // chi sta già mirando spara subito, in ginocchio, e poi si rialza
    });
    await attesa(450); if (guardia && p.attiva >= 0) torna();
  }
  async function copertura(e) {
    const k = E.centro(e.k), su = k.clone().setY(k.y + 24), colori = SCHEGGE[e.cosa], creata = ['siepe', 'schiuma', 'guscio'].includes(e.cosa), mostra = () => (creata ? E.sincronizza(p) : E.rovina(e.k, e.resta));
    if (e.resta > 0) { suona('crepa' + MATERIA[e.cosa]); E.fx.scintille(su, colori, 14, 70, 3.5); mostra(); E.avviso(lingua === 'en' ? T`Danneggiata: ${cosa(e.cosa)}, resistenza ${e.resta} su ${RESISTENZA[e.cosa]}` : `${/^il /.test(cosa(e.cosa)) ? 'Danneggiato' : 'Danneggiata'} ${cosa(e.cosa).replace(/^(il|la) /, '')}: resistenza ${e.resta} su ${RESISTENZA[e.cosa]}`); }
    else { if (e.cosa === 'vetrata' && !e.sfondata) { suona('crepaVetro'); E.incrina(e.k); await attesa(300); } suona('rompe' + MATERIA[e.cosa]); E.fx.scintille(su, colori, 46, 150, 5, 420); E.scossa(2.5); mostra(); const n = cosa(e.cosa); E.avviso(T`Si rompe ${n}${creata || e.cosa === 'vetrata' ? '' : T`: restano macerie`}`); }
    await attesa(e.sfondata ? 90 : 650);
  }
  async function sfarfalla(k, si) { for (const v of [!si, si, !si, si]) { E.mostraPedina(k, v); await attesa(90); } }
  function coloraZone(ora) { for (const z in p.zone) E.coloraZona(z, p.fase === 'schieramento' ? null : ora ? ora[z] : p.controllo(z)); }

  // ---------- scritte sopra l'arena ----------
  function scritta(k, testo, tipo = '') { const d = document.createElement('div'), s = document.createElement('span'); d.className = 'scritta'; s.className = tipo; s.textContent = testo; d.append(s); $('segni').append(d); d.dove = k.pos.clone().setY(k.pos.y + k.info.altezza + 14); d.mezza = s.offsetWidth / 2 + 6; metti(d); setTimeout(() => d.remove(), 1500); }
  function metti(d) { const [x, y] = E.proietta(d.dove.x, d.dove.y, d.dove.z); d.style.transform = `translate(${Math.max(d.mezza, Math.min(innerWidth - d.mezza, x))}px,${y}px)`; } // le scritte lunghe non escono dallo schermo
  function segni() { // Integrità e stati sotto i piedi di ogni campione; a ogni fotogramma seguono la telecamera
    if (!p) return; for (const d of $('segni').children) if (d.dove) metti(d);
    const z = E.vista.zoom, visti = []; $('segni').style.setProperty('--barra', `${Math.round(Math.max(30, Math.min(40, z * 62)))}px`); // da lontano le barre si stringono, così due campioni vicini non se le coprono
    ped.forEach((k, i) => {
      const d = etichette[i], x = q(i); k.piantato = x.zampe || x.contrappunto || k.vigile; const via = !k.s.gruppo.visible; if (d.hidden !== via) d.hidden = via; if (via) return; const [a, b] = E.proietta(k.pos.x, k.pos.y, k.pos.z); d.style.transform = `translate(${a.toFixed(1)}px,${(b + 15 * z).toFixed(1)}px)`; visti.push({ d, x: a, y: b + 15 * z, su: (k.info.altezza + 15) * z + 31 });
      const premio = p.premi.A === i || p.premi.B === i, conLei = !!p.porta(i), intorno = d.intorno = conLei && (ped.some((y) => y.via.length) ? !!d.intorno : p.circondato(i)), stato = `${conLei}|${intorno}|${p.sganciato(i)}|${premio}|${vita[i]}|${x.inGuardia}|${x.radicato}|${x.registrato}|${x.muro}|${x.zampe}|${x.contrappunto}|${k.vigile}|${x.ridotto}|${x.risuona}|${k.spento}`; if (d.stato === stato) return; d.stato = stato; d.classList.toggle('spenta', !!k.spento); d.querySelector('i').style.width = vita[i] / x.massimo * 100 + '%'; d.querySelector('u').textContent = vita[i]; d.lastChild.textContent = [conLei && T`Bandiera`, p.sganciato(i) ? T`Sganciato` : intorno && T`Circondato`, premio && T`Vale 2 punti`, x.inGuardia && T`Guardia`, x.muro && T`Muro`, x.zampe && T`Piantato`, x.contrappunto && T`In posa`, k.vigile && T`Vigila`, x.radicato && T`Radicato`, x.registrato && T`Registrato`, x.ridotto && T`2 azioni`, x.risuona && T`Risonanza`].filter(Boolean).join(' · '); d.mezzo = d.lastChild.offsetWidth / 2;
    });
    // lo stato («Radicato», «Guardia»…) sta sotto la barra; se lì coprirebbe la barra o lo stato di un altro campione, va sopra la testa
    for (const v of visti) { if (!v.d.mezzo) continue; const copre = visti.some((o) => o !== v && Math.abs(o.x - v.x) < v.d.mezzo + Math.max(20, o.d.mezzo || 0) && o.y < v.y + 29 && o.y + (o.d.mezzo ? 29 : 15) > v.y + 15); v.d.lastChild.style.translate = copre ? `0 ${-v.su.toFixed(1)}px` : ''; }
  }

  // ---------- scelte del giocatore ----------
  function seleziona(i) {
    if (lez && p.attiva < 0 && p.turno === 'A' && lez.passo().fa?.i !== i) return; if (lez?.passo().fa?.tipo === 'seleziona') lez.avanza();
    scelto = i; meta = mira = abil = spon = dritta = null; puntata = ''; pulisci(); const k = ped[i]; arrivi = new Map(); bersagli = new Map();
    if (piazza()) E.evidenzia('posti', posti(), 0xffffff, { fondo: 0.2 });
    else {
      E.primoPiano(k); if (gratis()) p.passiGratis(i).forEach((x) => arrivi.set(x, { mosse: 0, passi: 0, danno: 0, celle: [p.cella(i), x] })); else if (p.attiva !== i || p.azioni) { arrivi = p.arrivi(i, 1); bersagli = p.bersagli(i); }
      const sani = [...arrivi].filter(([, v]) => !v.danno).map(([x]) => x), rischio = [...arrivi].filter(([, v]) => v.danno).map(([x]) => x);
      E.evidenzia('arrivi', [...sani, p.cella(i)], 0xffffff, { fondo: 0.13 }); E.evidenzia('danno', rischio, 0xffb0b8, { fondo: 0.26 }); if (p.porta(i)) E.evidenzia('casa', p.posti[q(i).sq], 0xd9fbff, { fondo: 0.16, spesso: 4 }); segnaNemici();
    }
    disegna();
  }
  const segnaNemici = () => E.evidenzia('nemici', [...bersagli.keys()].map((j) => p.cella(j)), MIRA, { fondo: 0.22, dentro: 5 });
  const possibile = (k) => scelto >= 0 && (piazza() ? posti().includes(k) : arrivi.has(k));
  function togliMeta() { fissa = false; if (meta === null && !mira) return; meta = mira = dritta = null; for (const n of ['meta', 'strada', 'mira', 'riparo', 'area']) E.evidenzia(n, null); E.fx.linea(null); disegna(); }
  function indica(k) {
    togliMeta(); meta = k; const v = piazza() ? null : arrivi.get(k);
    E.evidenzia('strada', v ? v.celle.slice(1, -1) : null, 0xffffff, { riga: 0, fondo: 0.34 }); E.evidenzia('meta', [k], v?.danno ? 0xffb0b8 : 0xffffff, { fondo: 0.4, dentro: 5 }); segnaSgancio(); disegna();
  }
  // mostra il tiro prima di confermare: m = { j } per un nemico, { k } per una copertura
  function indicaTiro(m) {
    togliMeta(); mira = m; const e = bersaglio(m), k = m.k ?? p.cella(m.j); E.evidenzia('mira', [k], MIRA, { fondo: 0.42, spesso: 4 }); if (m.k === undefined && m.t.copertura !== null) E.evidenzia('riparo', [m.t.copertura], 0xffffff, { fondo: 0.3 });
    E.fx.linea(petto(ped[scelto]), e, MIRA, E.arco(petto(ped[scelto]), e)); const x = q(scelto); tiro.anteprima(m.t, x.sq, { base: x, bersaglio: m.k === undefined ? q(m.j) : null }); disegna();
  }
  // ---------- abilità: si sceglie il pulsante, poi un esagono tra quelli illuminati, poi si conferma ----------
  function apri(quale) {
    if (!umano() || scelto < 0) return; const o = p.opzioni(scelto, quale); if (o.no) { E.avviso(D(o.no)); return; } const i = scelto; seleziona(i); pulisci(); abil = { quale, x: q(i)[quale], scelte: o.scelte }; if (abil.x.id === 'dama') { abil.coppie = o.scelte; return primo(o.scelte.size > 2 ? -1 : p.chi(...rc([...o.scelte.keys()][0]))); } if (abil.x.id === 'espressa' || ordine()) { abil.tutte = o.scelte; return porta([...new Set([...o.scelte.values()].flatMap((v) => [...v.con.keys()]))][0]); }
    const celle = [...o.scelte.keys()]; segnaScelte(); if (celle.length === 1) indicaAbilita(celle[0]); else disegna();
  }
  // Consegna espressa: chi porta con sé; Impulso e Passo a due: chi si muove. Le mete sono quelle in cui può portare lui; per cambiarlo si tocca un altro alleato accanto, o il suo pulsante
  const portabili = () => (abil?.tutte ? [...new Set([...abil.tutte.values()].flatMap((v) => [...v.con.keys()]))].sort((a, b) => a - b) : []);
  function porta(j) { pulisci(); meta = null; abil.j = j; abil.scelte = new Map([...abil.tutte].filter(([, v]) => v.con.has(j)).map(([k, v]) => [k, v.con.get(j)])); segnaScelte(); E.evidenzia('nemici', [p.cella(j)], 0xffffff, { fondo: 0.3, dentro: 5 }); disegna(); }
  // Cambio di dama: si toccano i due alleati, uno alla volta; j: il primo, -1 se è da scegliere. Quando i possibili sono solo due sono già scelti
  function primo(j) {
    pulisci(); meta = null; abil.primo = j; abil.scelte = j < 0 ? abil.coppie : new Map([...abil.coppie.get(p.cella(j)).con.keys()].map((x) => [p.cella(x), { j: x }])); segnaScelte();
    if (j >= 0) E.evidenzia('nemici', [p.cella(j)], 0xffffff, { fondo: 0.3, dentro: 5 }); if (j >= 0 && abil.scelte.size === 1) indicaAbilita([...abil.scelte.keys()][0]); else disegna();
  }
  function toccaDama(k) {
    const j = p.chi(...rc(k)); if (abil.primo >= 0 && j === abil.primo) { if (abil.coppie.size > 2) primo(-1); return; } if (abil.primo >= 0 && abil.scelte.has(k)) { if (meta === k) conferma(); else indicaAbilita(k); return; }
    if (abil.coppie.has(k)) return primo(j); togliMeta(); E.avviso(T`${D(abil.x.nome)}: qui non si può usare`);
  }
  // passare la bandiera: gli alleati a portata si illuminano, si tocca chi la riceve
  function apriPassa() {
    if (!umano() || scelto < 0) return; const o = p.puoPassare(scelto); if (o.no) { E.avviso(D(o.no)); return; } seleziona(scelto); pulisci(); abil = { quale: 'passa', x: { id: 'passa', nome: 'Passa la bandiera' }, scelte: new Map(o.a.map((j) => [p.cella(j), { passa: j }])) };
    segnaScelte(); if (o.a.length === 1) indicaAbilita(p.cella(o.a[0])); else disegna();
  }
  // con un'area indicata le altre scelte si attenuano, così si legge bene
  const segnaScelte = (fondo = 0.2, riga = 0.9) => E.evidenzia('abil', [...abil.scelte.keys()], abil.quale === 'tecno' ? GIALLO : MIRA, { fondo, riga, dentro: 4 });
  function indicaAbilita(k) {
    togliMeta(); meta = k; const v = abil.scelte.get(k), col = abil.quale === 'tecno' ? GIALLO : MIRA; if (v.area) segnaScelte(0.06, 0.35); E.evidenzia('meta', [k], 0xffffff, { fondo: 0.35, dentro: 5 });
    if (v.celle) E.evidenzia('strada', v.celle.slice(1, v.t ? undefined : -1), 0xffffff, { riga: 0, fondo: 0.34 }); if (v.area) E.evidenzia('area', v.area, col, { fondo: 0.34, dentro: 2, spesso: 4 });
    if (v.dove !== undefined) E.evidenzia('riparo', [v.dove], GIALLO, { fondo: 0.4, dentro: 8 }); // dove finisce l'alleato portato
    if (v.linea) { E.evidenzia('strada', v.linea, 0xffffff, { riga: 0, fondo: 0.34 }); E.evidenzia('mira', v.colpi.map((c) => p.cella(c.j)), MIRA, { fondo: 0.42, spesso: 4 }); } // l'Acuto: tutta la linea e tutti i bersagli
    if (v.piega !== undefined) { const c = E.centro(v.piega), l = c.clone().setY(c.y + 50), da = petto(ped[scelto]), a = petto(ped[v.j]); E.evidenzia('strada', [v.piega], 0xffffff, { fondo: 0.34 }); E.fx.linea(da, a, MIRA, E.arco(da, l), { p: l, alza: E.arco(l, a) }); } // la Rifrazione: la strada del raggio, con la piega
    if (v.t) tiro.anteprima(v.t, q(scelto).sq, { base: q(scelto), bersaglio: q(v.j) }); else segnaSgancio(); disegna();
  }
  const toccaAbilita = (k, mouse) => { if (abil.coppie) return toccaDama(k); if (!abil.scelte.has(k)) { const j = p.chi(...rc(k)); if (portabili().includes(j)) return porta(j); togliMeta(); E.avviso(T`${D(abil.x.nome)}: qui non si può usare`); return; } if (abil.scelte.get(k).t) { if (meta === k && fissa) E.avviso(T`Premi «${tastoAbilita()}» per colpire`); else if (meta !== k) indicaAbilita(k); fissa = true; return; } if (meta === k) conferma(); else { indicaAbilita(k); if (mouse) conferma(); } };
  // ---------- colpo di scena dello sponsor ----------
  function apriSponsor() { if (!umano() || scelto < 0) return; const c = p.colpo(scelto); if (c.no) { E.avviso(D(c.no)); return; } seleziona(scelto); spon = { id: c.id, celle: [], j: -1 }; segnaSponsor(); }
  function segnaSponsor() {
    pulisci(); if (spon.id === 'zefirax') { spon.posti = postiCasse(p, spon.celle); E.evidenzia('posti', spon.posti, 0xffffff, { fondo: 0.18, dentro: 4 }); E.evidenzia('meta', spon.celle, MIRA, { fondo: 0.45, dentro: 5 }); }
    if (spon.id === 'tutelior') { E.evidenzia('nemici', p.pedine.map((_, j) => j).filter((j) => q(j).sq !== q(scelto).sq && q(j).r >= 0 && j !== spon.j).map((j) => p.cella(j)), MIRA, { fondo: 0.22, dentro: 5 }); E.evidenzia('mira', spon.j >= 0 ? [p.cella(spon.j)] : null, MIRA, { fondo: 0.45, spesso: 4 }); } disegna();
  }
  function toccaSponsor(k, pedina) {
    if (spon.id === 'zefirax') { if (spon.celle.includes(k)) spon.celle = spon.celle.filter((x) => x !== k); else if (spon.posti.includes(k)) spon.celle.push(k); else return E.avviso(spon.celle.length >= CASSE ? T`Le casse sono ${CASSE}: tocca una scelta per toglierla` : T`Qui no: serve un esagono libero vicino alle altre casse, che non chiuda la strada a nessuno`); }
    else if (spon.id === 'tutelior') { const j = pedina?.i ?? (k >= 0 ? p.chi(...rc(k)) : -1); if (j < 0 || q(j).sq === q(scelto).sq) return E.avviso(T`Tocca un avversario`); spon.j = j; } else return;
    segnaSponsor();
  }
  const sponsorPronto = () => (spon.id === 'zefirax' ? spon.celle.length > 0 : spon.id === 'tutelior' ? spon.j >= 0 : true);
  function testoSponsor() { const S = SPONSOR[spon.id], s = { colpo: D(S.colpo), testo: D(S.testo) }, n = spon.celle.length; if (spon.id === 'zefirax' && n) return n < CASSE ? T`${s.colpo}: ${n === 1 ? T`1 cassa scelta` : T`${n} casse scelte`}, puoi aggiungerne ${CASSE - n === 1 ? T`un'altra` : CASSE - n}` : T`${s.colpo}: ${CASSE} casse pronte`; if (spon.j >= 0) return T`${s.colpo}: ${q(spon.j).nome} vale 2 punti se va K.O. entro fine round`; return `${s.colpo}: ${s.testo}${spon.id === 'zefirax' ? T`. Tocca un esagono illuminato` : ''}`; }
  const tastoAbilita = () => (abil.quale === 'passa' ? T`Passa` : abil.x.id === 'carica' ? T`Carica` : abil.scelte.get(meta)?.t ? T`Attacca` : T`Usa`);
  const avvisoReazioni = (celle, i = scelto) => { const l = p.reazioniSu(i, celle); return l.length ? T`. Può reagire ${l.map((j) => q(j).nome).join(T` e `)}` : ''; };
  function testoAbilita() {
    if (abil.quale === 'passa') return meta === null ? T`Tocca l'alleato a cui passare la bandiera` : T`${q(scelto).nome} passa la bandiera a ${q(abil.scelte.get(meta).passa).nome}: costa 1 azione`;
    const { scelte } = abil, x = { ...abil.x, nome: D(abil.x.nome) }, y = q(scelto), v = meta !== null ? scelte.get(meta) : null;
    if (abil.coppie) return abil.primo < 0 ? T`${x.nome}: tocca il primo dei due alleati da scambiare di posto` : !v ? T`${x.nome}: con chi si scambia ${q(abil.primo).nome}? Tocca un altro alleato illuminato` : T`${x.nome}: ${q(abil.primo).nome} e ${q(v.j).nome} si scambiano di posto` + avvisoConsegna(meta, abil.primo) + avvisoConsegna(p.cella(abil.primo), v.j);
    if (ordine()) { const z = q(abil.j).nome; soggetto(q(abil.j).id); return v ? T`${y.nome} ordina: ${z} si muove qui` + (v.danno ? T`, cadendo perde ${v.danno} Integrità` : '') + avvisoReazioni(v.celle, abil.j) + avvisoConsegna(meta) + avvisoSgancio() : p.puoSecondo() ? T`${y.nome} dà il secondo ordine a ${z}. Tocca dove${portabili().length > 1 ? T`, oppure un altro alleato vicino` : ''}` : T`${y.nome} dà l'ordine a ${z}. Tocca dove${portabili().length > 1 ? T`, oppure un altro alleato vicino` : ''}`; }
    if (abil.x.id === 'cambio' && v) return T`${x.nome}: ${y.nome} e ${q(v.j).nome} si scambiano di posto` + avvisoNodus(meta) + avvisoConsegna(p.cella(scelto), v.j) + avvisoBandiera(meta);
    if (abil.j !== undefined) return v ? T`${y.nome} arriva qui e porta con sé ${q(abil.j).nome}` + (v.danno ? T`, cadendo perde ${v.danno} Integrità` : '') + avvisoNodus(meta) + avvisoConsegna(v.dove) + avvisoBandiera(meta) + avvisoSgancio() : T`${y.nome} porta con sé ${q(abil.j).nome}. Tocca dove${portabili().length > 1 ? T`, oppure un altro alleato accanto` : ''}`; if (!v) return T`${x.nome}: ${TESTI[x.id]}. Tocca un esagono illuminato`;
    if (v.colpi?.length > 1) return T`${x.nome} contro ${v.colpi.map((c) => `${q(c.j).nome} (${Math.round(c.t.prev.colpisce * 100)}%)`).join(T` e `)}: un tiro ciascuno`;
    if (v.piega !== undefined) return v.t.scambio ? T`${y.nome} contro ${q(v.j).nome}: ha un doppione, l'attacco andrà a vuoto` : T`${x.nome} contro ${q(v.j).nome}: il raggio piega nell'esagono chiaro`;
    if (v.t) return T`${x.nome} contro ${q(v.j).nome}${v.sfonda?.length ? T`, sfondando ${v.sfonda.map((c) => cosa(c)).join(T` e `)}` : ''}${v.celle ? avvisoReazioni(v.celle) : ''}${avvisoSgancio()}`; if (v.cura !== undefined) soggetto(q(v.j).id); if (v.cura !== undefined) return `${x.nome}: ${q(v.j).nome} ${v.cura ? T`recupera ${v.cura} Integrità` : ''}${v.cura && q(v.j).radicato ? T` e ` : ''}${q(v.j).radicato ? T`non è più Radicato` : ''}`;
    if (v.ripara) return T`${x.nome}: ripara ${cosa(v.cosa)} di ${v.ripara}`; if (v.j !== undefined) return T`${x.nome}: ${q(v.j).nome} viene registrato`; if (v.celle) return T`${x.nome}: ${y.nome} arriva qui${v.danno ? T`, cadendo perde ${v.danno} Integrità` : ''}` + (abil.x.id === 'scia' ? avvisoReazioni(v.celle) : '') + avvisoNodus(meta) + avvisoBandiera(meta) + avvisoSgancio(); return `${x.nome}: ${TESTI[x.id]}`;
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
    if (abil?.quale === 'passa') return meta === null ? undefined : agisci(i, { tipo: 'passa', j: abil.scelte.get(meta).passa });
    if (abil?.coppie) return meta === null ? undefined : agisci(i, { tipo: 'abilita', quale: abil.quale, k: p.cella(abil.primo), j: abil.scelte.get(meta).j });
    if (abil) return meta === null ? undefined : agisci(i, { tipo: 'abilita', quale: abil.quale, k: meta, ...(abil.j === undefined ? {} : { j: abil.j }) });
    if (mira) return agisci(i, { tipo: 'attacca', j: mira.j, k: mira.k });
    if (meta === null) return; const [r, c] = rc(meta);
    if (piazza()) return fai({ tipo: p.fase === 'rientro' ? 'rientra' : 'schiera', i, r, c });
    await agisci(i, { tipo: gratis() ? 'passo' : 'muovi', r, c });
  }
  // il campione si attiva davvero solo con la prima azione: fino ad allora si può cambiare
  async function agisci(i, a) {
    if (!lecita({ ...a, i })) return;
    if (rete) return mandaMossa(p.attiva < 0 ? [{ tipo: 'attiva', i }, a] : [a]);
    let prima = []; if (p.attiva < 0) { try { prima = esegui({ tipo: 'attiva', i }).filter((e) => e.tipo === 'nodus'); } catch (e) { E.avviso(D(e.message)); return; } } // chi comincia su un Nodus acceso lo assorbe: si vede prima della mossa
    await fai(a, 'tua', prima);
  }
  function tocca(cella, pedina, mouse) {
    if (!p || p.fase === 'reazione' || p.fase === 'ritiro') return; const k = cella ? cella[0] * N + cella[1] : -1; if (lez && (!umano() || !lez.toccabile(k, pedina?.i ?? (cella ? p.chi(...cella) : -1)))) { if (umano()) E.avviso(T`Per ora segui la lezione: fai quello che c'è scritto qui sotto`); return; } if (spon && umano()) return toccaSponsor(k, pedina); if (abil && umano()) { const kk = pedina && abil.scelte.has(p.cella(pedina.i)) ? p.cella(pedina.i) : k; return kk < 0 ? undefined : toccaAbilita(kk, mouse); }
    const m = meta !== null && meta === k ? null : colpibile(k, pedina);
    if (m) { if (!stesso(m, mira)) indicaTiro(m); else if (fissa) E.avviso(T`Premi «Attacca» per colpire`); fissa = true; return; } // il colpo parte solo dal pulsante
    if (umano() && k >= 0 && possibile(k)) { if (mouse || meta === k) { if (meta !== k) indica(k); conferma(); } else indica(k); return; }
    const i = pedina?.i ?? (cella ? p.chi(...cella) : -1);
    if (i >= 0) {
      const x = q(i), no = puoTirare() && x.sq !== p.turno ? p.tiro(scelto, i).no : ''; if (no || !lez) E.avviso(no ? `${x.nome}: ${D(no)[0].toLowerCase() + D(no).slice(1)}` : scheda(x, i));
      if (umano() && p.fase === 'attivazioni' && x.sq === p.turno && !x.fatto && p.attiva < 0) seleziona(i); return;
    }
    if (cella) { const no = puoTirare() && p.pianta.resta(...cella) > 0 && p.pianta.resta(...cella) < 9 ? p.tiroCopertura(scelto, k).no : ''; E.avviso(E.descrivi(...cella) + (no ? `. ${D(no)}` : umano() && scelto >= 0 ? T`. Fuori portata` : '')); } togliMeta();
  }
  function punta(cella, pedina) { // mouse sopra un esagono o un campione
    const k = cella ? cella[0] * N + cella[1] : -1, chiave = `${k}/${pedina?.i}`; if (chiave === puntata || (lez && !lez.toccabile(k, pedina?.i))) return; puntata = chiave; if (k < 0 || !umano() || spon || p.fase === 'reazione' || p.fase === 'ritiro' || abil?.primo < 0 || (fissa && (mira || dritta || (abil && meta !== null)))) return; if (abil) { const kk = pedina && abil.scelte.has(p.cella(pedina.i)) ? p.cella(pedina.i) : k; if (abil.scelte.has(kk) && meta !== kk) indicaAbilita(kk); return; } // uscendo dall'arena la mossa indicata resta, per premere il pulsante
    const m = colpibile(k, pedina); if (m) { if (!stesso(m, mira)) indicaTiro(m); } else if (possibile(k)) indica(k); else togliMeta();
  }
  const scheda = (x, i) => T`${x.nome}, ${D(x.ruolo)}: Integrità ${x.integrita} su ${x.massimo}, Passo ${p.passo(i)}, Guardia ${x.guardia}${x.inGuardia ? ' +1' : ''}, Vis ${x.energia} su ${x.vis}. ${x.armi.map((w) => T`${D(w.nome)}: ${w.dadi} dadi, ${w.gittata > 1 ? T`gittata ${w.gittata}` : T`mischia`}`).join('; ')}. Abilità: ${D(x.base.nome)}; ${D(x.tecno.nome)} (${x.tecno.costo} Vis)`;

  // ---------- pannello ----------
  const bottone = (t, f, si) => { const b = document.createElement('button'); b.textContent = t; if (si) b.className = 'si'; b.onclick = f; $('azioni').append(b); return b; };
  function tabellone() { $('pA').textContent = punti.A; $('pB').textContent = punti.B; for (const s of 'AB') { const h = $('h' + s); h.style.setProperty('--n', hype[s]); h.lastChild.textContent = `Hype ${hype[s]}`; const S = p.squadre[s], d = $('s' + s); d.hidden = !p.squadre.A.sponsor && !p.squadre.B.sponsor; d.textContent = S.sponsor ? SPONSOR[S.sponsor].nome : ''; d.classList.toggle('usato', S.usato); d.title = S.sponsor ? `${D(SPONSOR[S.sponsor].colpo)}: ${D(SPONSOR[S.sponsor].testo)}${S.usato ? T`. Già usato` : ''}` : ''; } $('quando').textContent = p.fase === 'scelta' ? T`Squadre` : p.fase === 'sponsor' ? T`Sponsor` : p.fase === 'schieramento' ? T`Schieramento` : p.fase === 'fine' ? T`Finita` : T`Round ${Math.max(1, round)} di ${ROUND}${p.buio ? T`, al buio` : ''}`; }
  // il pubblico applaude: perché la squadra guadagna Hype
  function plauso(e) { const d = $('plauso'), [uno, tanti] = PLAUSO[e.perche]; d.textContent = `+${e.n} Hype, ${e.n > 1 && tanti ? tanti : uno}`; d.className = `hud insala su ${e.sq}`; clearTimeout(tPlauso); tPlauso = setTimeout(() => d.classList.remove('su'), 2200); }
  function finale() { const t = verdetto(); return (rete || gara) && esito ? `${esito === computer ? T`Hai perso` : T`Hai vinto`}! ${t}` : t; }
  function verdetto() { const { A, B } = p.squadre, [a, b] = [Math.max(A.punti, B.punti), Math.min(A.punti, B.punti)]; return !esito ? T`Pareggio, ${a} pari` : a === b ? T`${a} pari: vince la squadra ${NOME[esito]} per Hype, ${Math.max(A.hype, B.hype)} a ${Math.min(A.hype, B.hype)}` : T`Vince la squadra ${NOME[esito]}, ${a} a ${b}`; }
  function disegna() {
    if (!p) return; const sq = p.turno, mia = umano(); tabellone(); const conDadi = !!mira || daSganciare() || (abil && meta !== null && !!abil.scelte.get(meta)?.t) || (p.fase === 'reazione' && mia); $('tiro').hidden = !inTiro && !conDadi; $('squadra').hidden = inTiro || conDadi || !!abil || !!spon; $('sponsor').hidden = p.fase !== 'sponsor' || !mia; $('scelta').hidden = p.fase !== 'scelta'; if (p.fase === 'scelta') carteCampioni(mia);
    mostraDritta(); mostraConti(); if (inTiro) { $('azioni').replaceChildren(); return; }
    coloraZone(); queueMicrotask(() => { if (p) maestro(); }); ped.forEach((k, i) => { k.spento = p.fase === 'attivazioni' && q(i).fatto; });
    const nome = computer === sq ? LUI() : rete ? T`Tocca a te` : T`Squadra ${NOME[sq]}`, ultimo = p.attiva === scelto && p.attacchi === ATTACCHI - 1 && p.puoLibera(), x = scelto >= 0 ? q(scelto) : null, v = meta !== null ? arrivi.get(meta) : null; let t;
    soggetto(x?.id); if (p.fase === 'fine') t = finale();
    else if (p.fase === 'scelta') t = computer === sq ? T`${LUI()} sceglie un campione` : computer && !p.scelti[sq].length && p.scelti[computer].length ? T`${LUI()} ha cominciato e ha preso ${CAMPIONI[p.scelti[computer][0]].nome}. Ora tocca a te: prendi un campione, ne mancano 4` : T`${nome}: prendi un campione, ne ${p.scelti[sq].length === 3 ? T`manca 1` : T`mancano ${4 - p.scelti[sq].length}`}`;
    else if (p.fase === 'sponsor') t = computer === sq ? T`${LUI()} sceglie il suo sponsor` : T`${nome}: scegli lo sponsor. Il suo colpo di scena costa ${COSTO.colpo} Hype e si usa una volta a partita`;
    else if (p.fase === 'reazione') { const c = q(p.reazione.chi[0]); t = computer === sq ? T`${LUI()} decide se ${c.nome} reagisce` : T`${nome}: ${q(p.reazione.i).nome} passa accanto a ${c.nome}. Reagire? Poi ${c.nome} avrà 2 azioni invece di 3`; }
    else if (computer === sq) t = p.fase === 'schieramento' ? T`${LUI()} schiera un campione` : p.fase === 'rientro' ? T`${LUI()} rimette in arena un campione` : p.attiva >= 0 ? T`${LUI()} gioca con ${q(p.attiva).nome}` : rete ? T`Tocca all'avversario` : gara ? T`Tocca a ${rivale()}` : T`Tocca al computer`;
    else if (piazza()) t = x ? meta !== null ? p.fase === 'rientro' ? T`${x.nome} rientra da qui?` : T`${x.nome} parte da qui?` : p.fase === 'rientro' ? T`${nome}: tocca un esagono per far rientrare ${x.nome}` : T`${nome}: tocca un esagono per ${x.nome}` : T`${nome}: scegli chi schierare`;
    else if (!x) t = T`${nome}: scegli chi attivare`;
    else if (spon) t = testoSponsor();
    else if (abil) t = testoAbilita();
    else if (mira) t = mira.t.scambio ? T`${x.nome} contro ${q(mira.j).nome}: ha un doppione, l'attacco andrà a vuoto` : T`${x.nome} contro ${mira.k === undefined ? q(mira.j).nome : cosa(p.pianta.copertura(...rc(mira.k)))}: ${D(mira.t.arma.nome)}${ultimo ? T`. Con il secondo attacco non può più usare ${D(x.tecno.nome)}` : ''}`;
    else if (gratis()) t = T`${x.nome} può spostarsi gratis di 1 esagono`;
    else if (p.attiva >= 0 && !p.azioni) t = T`${x.nome} ha finito le azioni. ${[p.puoSecondo() && T`Il secondo ordine è pronto e non costa niente`, p.puoLibera() && T`Può ancora usare ${D(x.tecno.nome)}`, p.puoAzione() && T`Con ${COSTO.azione} Hype può farne un'altra`, !p.colpo().no && T`Puoi ancora chiamare lo sponsor`].filter(Boolean).join('. ')}`;
    else { const a = p.attiva >= 0 ? p.azioni : p.azioniDi(scelto); t = v ? T`${x.nome} si muove di ${v.celle.length - 1} (costo ${v.passi} su ${p.passo(scelto)})${v.danno ? T`, cadendo perde ${v.danno} Integrità` : ''}${avvisoReazioni(v.celle)}` + avvisoNodus(meta) + avvisoBandiera(meta) + avvisoSgancio() : T`${x.nome}: ${a === 1 ? T`resta 1 azione` : T`restano ${a} azioni`}. Tocca dove andare${bersagli.size ? T` o chi colpire` : ''}` + (p.stretto(scelto) ? T`. Con ${p.accanto(scelto)} avversari accanto, per muoversi deve sganciarsi` : '') + (p.attiva === scelto && p.puoSecondo() ? T`. Il secondo ordine è pronto e non costa niente` : ''); }
    if (rete && p.fase !== 'fine') { if (rete.uscito) t = T`L'avversario ha lasciato la partita`; else if (!rete.collegato) t = T`Collegamento perso: aspetto che torni…`; }
    $('cosa').textContent = t; $('cosa').className = p.fase === 'fine' ? esito || '' : sq;

    const lista = p.pedine.map((_, i) => i).filter((i) => q(i).sq === sq); $('squadra').replaceChildren(...(p.fase === 'fine' ? [] : lista.map((i) => {
      const y = q(i), b = document.createElement('button'), via = piazza() ? y.r >= 0 : y.fatto; b.disabled = !mia || via || (p.attiva >= 0 && p.attiva !== i); b.setAttribute('aria-pressed', scelto === i); b.title = scheda(y, i);
      const f = document.createElement('i'), n = document.createElement('strong'), d = document.createElement('small'); f.style.backgroundImage = `url(${E.foto(y.id)})`; n.textContent = corto(y.nome); if (y.id === COPPIA) n.className = 'coppia'; // due nomi, su due righe
       d.textContent = p.fase === 'schieramento' && via ? T`schierato` : y.ko && !vita[i] ? 'K.O.' : via && p.fase === 'attivazioni' ? T`fatto` : `Int. ${vita[i]}/${y.massimo}`; b.append(f, n, d);
      if (y.r >= 0) { const g = document.createElement('em'); g.title = g.ariaLabel = T`Vis ${y.energia} su ${y.vis}`; for (let z = 0; z < y.vis; z++) g.append(Object.assign(document.createElement('s'), { className: z < y.energia ? 'piena' : '' })); b.append(g); }
      b.onclick = () => { if (!umano()) return; if (p.fase === 'sponsor') return E.avviso(scheda(y, i)); if (ped[i].s.gruppo.visible) guarda(ped[i].pos.x, ped[i].pos.z); seleziona(i); }; return b;
    })));
    $('azioni').replaceChildren(); tasti(sq, mia, x);
    if (chiede() && !dritta && meta === null && !mira && !abil && !spon) tastoConsiglio();
    if (dritta) { const a = dritta.a, fa = a.tipo === 'reagisci' && !a.si ? 'lascia' : a.tipo; if (fa === 'attiva') bottone(T`Attiva ${q(a.i).nome}`, () => fai({ tipo: 'attiva', i: a.i }), true); for (const b of $('azioni').children) b.classList.toggle('guida', b.dataset.fa === fa); }
  }
  function tasti(sq, mia, x) {
    if (p.fase === 'fine') { if (gara) bottone(T`Vai alla Stagione`, () => { menu(); stagione.apri(); }, true); else if (!rete) bottone(T`Rigioca`, () => nuova(computer !== null), true); else if (!rete.uscito) { const io = rete.pronti[rete.lato]; bottone(io ? T`Aspetto l'avversario…` : rete.pronti[computer] ? T`Accetta la rivincita` : T`Rivincita`, () => rete.ancora(), true).disabled = io || !rete.collegato; } bottone('Menu', menu); return; }
    if (rete?.uscito) { bottone('Menu', menu, true); return; } if (!mia) return;
    if (p.fase === 'scelta') { bottone(guardato ? T`Prendi ${CAMPIONI[guardato].nome}` : T`Tocca un campione`, () => { if (guardato) fai({ tipo: 'prendi', id: guardato }); }, true).disabled = !guardato; return; }
    if (p.fase === 'sponsor') { carteSponsor(); bottone(indicato ? T`Scegli ${SPONSOR[indicato].nome}` : T`Tocca uno sponsor`, () => { if (indicato) fai({ tipo: 'sponsor', id: indicato }); }, true).disabled = !indicato; return; }
    if (p.fase === 'reazione') { bottone(T`Reagisci`, () => fai({ tipo: 'reagisci', si: true }), true).dataset.fa = 'reagisci'; bottone(T`Lascia passare`, () => fai({ tipo: 'reagisci', si: false })).dataset.fa = 'lascia'; return; }
    if (spon) { bottone(spon.id === 'zefirax' && spon.celle.length ? T`Cala ${spon.celle.length === 1 ? T`1 cassa` : T`${spon.celle.length} casse`} · ${COSTO.colpo} Hype` : T`Usa · ${COSTO.colpo} Hype`, conferma, true).disabled = !sponsorPronto(); bottone(T`Annulla`, () => seleziona(scelto)).dataset.via = 'si'; return; }
    if (abil?.coppie) { const l = [...(abil.primo < 0 ? abil.coppie : abil.scelte).keys()]; for (const k of l) if (k !== meta) { const j = p.chi(...rc(k)); bottone(abil.primo < 0 ? T`Scambia ${q(j).nome}` : T`Con ${q(j).nome}`, () => (abil.primo < 0 ? primo(j) : indicaAbilita(k))).dataset.porta = j; } if (meta !== null) bottone(tastoAbilita(), conferma, true); bottone(T`Annulla`, () => seleziona(scelto)).dataset.via = 'si'; return; }
    if (abil) { const altri = portabili(); if (altri.length > 1) for (const j of altri) if (j !== abil.j) bottone(ordine() ? T`Ordina a ${q(j).nome}` : T`Porta ${q(j).nome}`, () => porta(j)).dataset.porta = j; if (meta !== null) bottone(tastoAbilita(), conferma, true); bottone(T`Annulla`, () => seleziona(scelto)).dataset.via = 'si'; return; }
    if (mira) { bottone(T`Attacca`, conferma, true); bottone(T`Annulla`, togliMeta).dataset.via = 'si'; return; }
    if (meta !== null) bottone(p.fase === 'rientro' ? T`Rientra qui` : p.fase === 'schieramento' ? T`Schiera qui` : daSganciare() ? T`Sganciati` : T`Muovi qui`, conferma, true);
    if (gratis()) { bottone(T`Resta qui`, () => { if (!p.azioni && !p.puoAncora()) return agisci(scelto, { tipo: 'fine' }); saltato = true; seleziona(scelto); }); return; }
    if (p.fase === 'attivazioni' && x) { const finite = p.attiva >= 0 && !p.azioni;
      if (ruba() && meta === null && !finite) { if (!p.puoRaccogliere(scelto).no) bottone(T`Raccogli la bandiera`, () => agisci(scelto, { tipo: 'raccogli' }), true).dataset.fa = 'raccogli'; if (!p.puoPassare(scelto).no) bottone(T`Passa la bandiera`, apriPassa).dataset.fa = 'passa'; }
      if (meta === null) for (const quale of finite ? [p.puoSecondo() && 'base', p.puoLibera() && 'tecno'].filter(Boolean) : ['base', 'tecno']) { const o = p.opzioni(scelto, quale), y = x[quale], bis = quale === 'base' && p.attiva === scelto && p.puoSecondo(), b = bottone((bis ? T`Secondo ordine` : D(y.nome)) + (y.costo ? ` · ${y.costo} Vis` : ''), () => apri(quale), bis); b.classList.add(quale); if (o.no) { b.classList.add('no'); b.title = D(o.no); } }
      if (meta === null && !p.colpo(scelto).no) { const c = bottone(`${D(SPONSOR[p.squadre[sq].sponsor].colpo)} · ${COSTO.colpo} Hype`, apriSponsor); c.classList.add('hype'); c.dataset.fa = 'colpo'; }
      if (p.puoAzione()) { const b = bottone(T`Azione in più · ${COSTO.azione} Hype`, () => agisci(scelto, { tipo: 'azione' }), finite); b.classList.add('hype'); b.dataset.fa = 'azione'; }
      if (!finite && (!x.inGuardia || p.attiva < 0)) bottone(T`Guardia`, () => agisci(scelto, { tipo: 'guardia' })).dataset.fa = 'guardia'; bottone(T`Fine attivazione`, () => agisci(scelto, { tipo: 'fine' })).dataset.fa = 'fine'; }
  }
  // ---------- consiglio: la mossa del computer Difficile, già indicata sull'arena; si gioca con il solito pulsante ----------
  const chiede = () => computer !== null && !rete && !lez && umano();
  const tastoConsiglio = () => { bottone(T`Consiglio`, chiediConsiglio).classList.add('consiglio'); };
  function mostraDritta() { const d = $('perche'); d.hidden = !dritta; if (!dritta) return; const b = document.createElement('b'); b.textContent = T`Consiglio: ${dritta.testo}.`; d.replaceChildren(b, ` ${T`Perché: ${dritta.motivi.join('; ')}.`}`); }
  function chiediConsiglio() {
    if (!chiede()) return; const c = consiglia(p); if (!c) return; E.zitto(); const a = c.a, i = c.i, k = a.k ?? (a.r === undefined ? -1 : a.r * N + a.c); inquadraConsiglio(i, k, a);
    if (p.fase === 'ritiro') { dritta = c; return chiediRitiro(a.dadi); }
    if (p.fase === 'scelta') guardato = a.id; else if (p.fase === 'sponsor') indicato = a.id;
    else if (p.fase !== 'reazione') {
      if (gratis() && a.tipo !== 'passo') saltato = true; seleziona(i);
      if (['muovi', 'passo', 'schiera', 'rientra'].includes(a.tipo)) indica(k); else if (a.tipo === 'attacca') indicaTiro({ j: a.j, t: bersagli.get(a.j) });
      else if (a.tipo === 'abilita' && q(i)[a.quale].id === 'dama') { apri(a.quale); const j = p.chi(...rc(a.k)); if (abil.primo !== j) primo(j); if (meta !== p.cella(a.j)) indicaAbilita(p.cella(a.j)); }
      else if (a.tipo === 'abilita') { apri(a.quale); if (a.j !== undefined && abil.j !== a.j) porta(a.j); if (meta !== k) indicaAbilita(k); } else if (a.tipo === 'passa') { apriPassa(); indicaAbilita(p.cella(a.j)); }
      else if (a.tipo === 'colpo') { apriSponsor(); if (a.celle) spon.celle = [...a.celle]; if (a.j !== undefined) spon.j = a.j; segnaSponsor(); } fissa = true;
    }
    dritta = c; disegna();
  }
  function inquadraConsiglio(i, k, a) { const l = [i >= 0 && ped[i] && q(i).r >= 0 ? ped[i].pos : null, k >= 0 ? E.centro(k) : a.j >= 0 ? ped[a.j].pos : null].filter(Boolean); if (l.length) guarda(l.reduce((s, x) => s + x.x, 0) / l.length, l.reduce((s, x) => s + x.z, 0) / l.length); }
  // ---------- pagella di fine puntata ----------
  function mostraConti() {
    const casa = $('pagella'), si = p.fase === 'fine' && !lez && !occupato; casa.hidden = !si || !conti; if (!si || conti !== null) return;
    try { conti = pagella(reg ? reg.salvata() : { inizio: rete.inizio, azioni: rete.registro }, arena) || false; } catch (e) { console.warn(e); conti = false; } if (!conti) return; // senza i conti la partita finisce come prima
    riempiPagella(casa, conti, { mia: computer === null ? null : altra(computer), foto: E.foto, squadra: (x) => NOME[x] }); casa.scrollTop = 0; casa.hidden = false;
  }
  // i campioni: chi è già preso ha il colore della squadra; quello toccato mostra la sua scheda
  function carteCampioni(mia) {
    const l = p.liberi(), mio = computer ? altra(computer) : p.turno, pieno = (id) => !p.liberi(mio).includes(id), di = (id) => (p.scelti.A.includes(id) ? 'A' : p.scelti.B.includes(id) ? 'B' : ''), el = (tag, t, c) => Object.assign(document.createElement(tag), { textContent: t, className: c || '' });
    const griglia = el('div', '', 'griglia'); griglia.append(...Object.entries(CAMPIONI).map(([id, x]) => { const b = el('button', '', di(id)), f = el('i', ''); f.style.backgroundImage = `url(${E.foto(id)})`; b.disabled = !mia || !l.includes(id); b.setAttribute('aria-pressed', guardato === id); b.append(f, el('strong', corto(x.nome), id === COPPIA ? 'coppia' : ''), el('small', di(id) ? NOME[di(id)] : pieno(id) ? T`Massimo 1` : D(x.ruolo))); b.onclick = () => { guardato = id; disegna(); }; return b; }));
    const s = el('div', '', 'dati'), x = CAMPIONI[guardato], riga = (n, t) => { const r = el('p', ''); r.append(el('b', n), ` ${t}`); return r; }, frase = (t) => t[0].toUpperCase() + t.slice(1);
    const testa = el('div', '', 'testa'), armi = el('p', ''); if (x) { testa.append(el('h3', `${x.nome}, ${D(x.ruolo)}`), el('p', T`Passo ${x.passo} · Guardia ${x.guardia} · Integrità ${x.integrita} · Vis ${x.vis}`)); x.armi.forEach((w, i) => armi.append(i ? ' · ' : '', el('b', D(w.nome)), ` ${T`${w.dadi} dadi, ${w.gittata > 1 ? T`gittata ${w.gittata}` : T`mischia`}`}`)); }
    if (x) s.append(testa, armi, riga(D(x.base.nome), frase(TESTI[x.base.id])), riga(`${D(x.tecno.nome)} · ${x.tecno.costo} Vis`, frase(TESTI[x.tecno.id])));
    $('scelta').replaceChildren(griglia, ...(x ? [s] : []));
  }
  function carteSponsor() {
    const preso = p.squadre[altra(p.turno)].sponsor; $('sponsor').replaceChildren(...Object.entries(SPONSOR).map(([id, s]) => {
      const b = document.createElement('button'), n = document.createElement('strong'), d = document.createElement('small'), via = id === preso; b.disabled = via; b.setAttribute('aria-pressed', indicato === id);
      n.textContent = `${s.nome} · ${D(s.colpo)}`; d.textContent = via ? T`già scelto dalla squadra ${NOME[altra(p.turno)]}` : D(s.testo)[0].toUpperCase() + D(s.testo).slice(1); b.append(marchio(id), n, d); b.onclick = () => { indicato = id; disegna(); }; return b;
    }));
  }
  function aggiorna(t) { // l'anello del campione in gioco pulsa
    ped.forEach((k, i) => { if (!p) return; const on = i === scelto || i === p.attiva; k.anello.material.opacity = k.spento ? 0.35 : on ? 0.75 + 0.25 * Math.sin(t * 6) : 0.9; const g = on ? 1.18 + 0.06 * Math.sin(t * 6) : 1; k.anello.scale.set(g, g, 1); });
  }

  // difficoltà: si ricorda l'ultima scelta, se il browser lo permette
  const spiega = () => { $('dLivello').textContent = D(LIVELLI[$('gLivello').value].testo); $('dArena').textContent = $('gArena').value === 'mercato' ? T`Ruba bandiera: prendila in piazza e portala nel tuo schieramento. Chi la porta e ha ${BANDIERA.intorno} avversari accanto deve sganciarsi con un tiro per muoversi, poi ha Passo −${BANDIERA.sgancio}` : T`Conquista le zone verdi`; }; $('gArena').addEventListener('change', () => spiega()); try { const v = localStorage.getItem('hyperium-livello'); if (v && Object.hasOwn(LIVELLI, v)) $('gLivello').value = v; } catch { /* niente memoria: resta Normale */ } spiega();
  $('gLivello').onchange = () => { spiega(); try { localStorage.setItem('hyperium-livello', $('gLivello').value); } catch { /* come sopra */ } };
  const fatta = () => { try { return localStorage.getItem('hyperium-lezione') === 'si'; } catch { return false; } }, segnaMenu = () => {
    const x = leggiPartita('libera'), d = x?.dati, b = $('gRiprendi'); b.hidden = !x; b.disabled = !!x?.vecchia; if (x) b.lastElementChild.textContent = x.vecchia ? T`Non si può: il gioco è stato aggiornato e le regole sono cambiate` : `${d.contro ? T`Contro il computer, ${D(LIVELLI[d.livello].nome).toLowerCase()}` : T`In due`} · ${stagione.descrivi(d)}`;
    $('gStagione').lastElementChild.textContent = stagione.stato(); const primo = !fatta() ? 'gLezione' : x && !x.vecchia ? 'gRiprendi' : 'gComputer'; for (const id of ['gLezione', 'gRiprendi', 'gComputer']) $(id).classList.toggle('si', id === primo);
  };
  const stagione = salottoStagione({ $, foto: E.foto, gioca: ({ arena: n, livello: l, ...g }) => { livello = l; comincia('stagione', 'B', { arena: n }, g); }, riprendi: () => riprendi('stagione'), cambia: () => segnaMenu() });
  segnaMenu(); $('gRiprendi').onclick = () => riprendi('libera'); $('gLezione').onclick = lezione;  $('mEsci').onclick = () => { const b = $('mEsci'), t = b.textContent; if (b.sicuro) { b.sicuro(); return menu(); } b.textContent = T`Tocca ancora per uscire`; const fine = () => { clearTimeout(o); b.sicuro = null; b.textContent = t; }, o = setTimeout(fine, 3000); b.sicuro = fine; }; $('mAvanti').onclick = () => { if (!lez?.passo().leggi) return; lez.avanza(); prossimo(); };
  $('gComputer').onclick = () => nuova(true); $('gDue').onclick = () => nuova(false); $('esci').onclick = () => { const b = $('esci'); if (!rete || rete.uscito || p?.fase === 'fine' || b.sicuro) { b.sicuro = false; return menu(); } b.sicuro = true; b.textContent = T`Sicuro? La partita finisce per tutti e due`; setTimeout(() => { b.sicuro = false; if (rete) b.textContent = T`Lascia la partita`; }, 4000); }; $('almenu').onclick = menu;
  $('gLibera').onclick = async () => { tema('partita'); giro++; p = null; document.body.classList.remove('menu', 'partita'); await E.provaLibera(); };
  $('svelto').onclick = () => { E.velocita = E.velocita === 1 ? 0.2 : 1; $('svelto').setAttribute('aria-pressed', E.velocita !== 1); };
  addEventListener('keydown', (e) => { if (e.key === 'Enter' && p && !/^(BUTTON|SUMMARY)$/.test(document.activeElement?.tagName)) conferma(); });
  tema('menu');
  return { tocca, punta, aggiorna, segni, nuova, menu, get partita() { return p; }, get occupato() { return occupato; }, get registro() { return reg; }, riprendi, stagione, chiediConsiglio, get dritta() { return dritta; }, get conti() { return conti; }, get modo() { return modo; }, get gara() { return gara; }, get indicando() { return meta !== null || !!mira || !!abil || !!spon || inTiro || p?.fase === 'reazione' || p?.fase === 'ritiro'; }, conferma, get rete() { return rete; }, online, agisci, seleziona, apri, indicaAbilita, get abil() { return abil; }, apriSponsor, get spon() { return spon; }, get lezione() { return lez; }, indica, indicaTiro, colpibile, prossimo, fai, get vita() { return vita; }, get hype() { return hype; } };
}
