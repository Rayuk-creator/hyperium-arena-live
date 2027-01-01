// La telecronaca di Vis-à-Vis: una frase breve del presentatore quando succede qualcosa, legata a quello che è successo davvero. Solo testo: non tocca regole né tempi.
// Si accende e si spegne in «Regola»; ogni dispositivo lo ricorda. Prova: node tools/regole/prova_telecronaca.mjs
import { ROUND, TRAGUARDO, altra } from '../regole/partita.js';
import { corto } from '../regole/campioni.js';
import { T } from './lingua.js';

const DOVE = 'hyperium-telecronaca'; let accesa = true; try { accesa = localStorage.getItem(DOVE) !== 'spenta'; } catch { /* niente memoria: accesa */ }
export const telecronaca = () => accesa;
export function cambiaTelecronaca(si) { accesa = si; try { localStorage.setItem(DOVE, si ? 'accesa' : 'spenta'); } catch { /* come sopra */ } }

// ogni voce è una lista di frasi: non si ripete finché non sono uscite tutte. x: chi agisce, y: chi subisce. Niente parole al maschile o al femminile per i campioni
const FRASI = {
  // chi manda K.O.: una frase tutta sua, a volte
  'ko-mastodonte': [(x, y) => T`${y} contro una porta blindata di nome Okoro. Ha vinto la porta.`, () => T`Okoro ha bussato. Una volta sola.`],
  'ko-lupo-rovente': [(x, y) => T`Il lupo ha fame, e ${y} era nel menu.`, () => T`Asce calde, pubblico bollente: Varek non delude.`],
  'ko-riavvolgitore': [() => T`Reel-9 ha già pronta la replica.`, (x, y) => T`Clic, nastro, sparo: ${y} esce di scena.`],
  'ko-vedova-di-seta': [(x, y) => T`Un filo tira l'altro, e ${y} finisce nella tela.`, () => T`Vesna sorride alla telecamera. Brivido in sala.`],
  'ko-serra-viva': [(x, y) => T`Nerine coglie il fiore di stagione: ${y}.`, () => T`Il pollice verde di Nerine fa male, molto male.`],
  'ko-lanterna-palude': [() => T`Chi cura sa anche dove colpire: chiedete a Ilka.`, (x, y) => T`Ilka spegne la luce a ${y}.`],
  'ko-campana-di-schiuma': [(x, y) => T`Incendio domato: Thessa archivia la pratica ${y}.`, () => T`Lavaggio completo, offre Thessa.`],
  'ko-controcorrente': [() => T`Avete visto passare Ren? Nemmeno noi.`, (x, y) => T`Una pinnata e via: ${y} sta ancora cercando Ren.`],
  'ko-crisalide': [() => T`Tibor ha tutta la calma del mondo. E uno spadone.`, (x, y) => T`Lezione di scherma alla vecchia maniera per ${y}.`],
  'ko-cicala': [() => T`Una nota sola, e cala il sipario: applausi a Leander.`, (x, y) => T`Il canto della cicala, ultimo atto di ${y}.`],
  'ko-occhio-cremisi': [() => T`Ysolde sbatte le palpebre dopo. Prima spara.`, (x, y) => T`Il puntino rosso era su ${y}. Ora non c'è più nessuno.`],
  'ko-colosso-innestato': [() => T`Ordan non alza mai la voce. Alza i pugni.`, (x, y) => T`Ordine eseguito: ${y} lascia l'arena.`],
  'ko-valzer-corazzato': [() => T`Ambrus lancia, Odile colpisce: mille serate insieme, e si vede.`, (x, y) => T`Ultimo giro di valzer per ${y}. La pista resta ad Ambrus e Odile.`],
  'ko-scia-dolce': [() => T`Stivali enormi, impronta enorme. Dulcie, signore e signori!`, (x, y) => T`Dolce per chi guarda, amaro per ${y}.`],
  ko: [(x, y) => T`Fuori ${y}! La regia chiede un altro replay!`, (x, y) => T`${y} finisce al tappeto, e la discussione è chiusa.`, () => T`Questo finisce nella sigla di domani!`, () => T`E il pubblico salta in piedi!`, () => T`Signore e signori, qui non si scherza.`],
  torna: [(x, y) => T`Un applauso per ${y}, che ci riprova al prossimo round.`], // non all'ultimo
  doppio: [(x) => T`Ancora ${x}! Due K.O. nella stessa attivazione!`, () => T`Due! Ne ha messi giù due! Qualcuno chiami i soccorsi!`],
  sorpasso: [(x, y, s) => T`Sorpasso! Adesso guida la squadra ${s}!`, (x, y, s) => T`Il tabellone si ribalta: squadra ${s} in testa!`],
  pareggio: [() => T`Tutto da rifare: siamo di nuovo pari!`, () => T`Pareggio! In regia non si siede più nessuno.`],
  botta: [(x, y) => T`Che botta! ${y} la sente fino ai titoli di coda!`, () => T`Colpo pesantissimo: i microfoni hanno fischiato!`, (x) => T`${x} ha messo tutto in quel colpo.`, (x, y) => T`${y} resta in piedi, ma non chiedeteci come.`, () => T`Questa l'hanno sentita anche in ultima fila.`],
  critico: [() => T`Critici a raffica: il pubblico impazzisce!`, (x) => T`I dadi amano ${x}, stasera.`, () => T`Un colpo così si vede una volta a stagione. O due.`],
  vuoto: [(x) => T`${x} colpisce… l'aria dello studio.`, (x, y) => T`${y} ringrazia i dadi.`, () => T`Niente da fare: il colpo resta in canna.`, () => T`Tanto rumore per nulla, ma che bel rumore.`, (x, y) => T`Difesa da manuale di ${y}.`],
  sfonda: [() => T`Era una copertura. Era.`, () => T`La scenografia non è assicurata per questo!`],
  volo: [(x, y) => T`Giù dal bordo! ${y} ha scelto l'uscita più rapida.`, () => T`Un volo così meritava la musica.`],
  bandieraPresa: [(x) => T`${x} ha la bandiera, e adesso tutti hanno un bersaglio!`, () => T`Bandiera in viaggio: tenete d'occhio i ponti!`, (x) => T`Mani sulla bandiera: corri, ${x}, corri!`],
  bandieraPassata: [() => T`Passaggio al volo! Qui si gioca di squadra.`, (x, y) => T`Da ${x} a ${y}: la bandiera non si ferma.`],
  bandieraCade: [() => T`Bandiera a terra! Chi arriva prima?`, () => T`E la bandiera scivola via: tutto riaperto!`],
  bandieraConsegnata: [(x) => T`${x} a casa con la bandiera: tre punti e un boato!`, () => T`Consegna effettuata! Il Mercato è in festa!`, () => T`Dalla piazza a casa senza scontrino: tre punti!`],
  sganciato: [(x) => T`${x} sguscia via! Ma come ha fatto?`, () => T`Circondata la bandiera? Evidentemente no.`],
  bloccato: [(x) => T`Porta chiusa: ${x} non passa.`, () => T`Troppa gente intorno: da lì non si esce.`],
  zefirax: [() => T`Attenzione alla testa: consegna a domicilio!`], noctelia: [() => T`Chi ha spento la luce? Ah, lo sponsor.`], frizzalume: [() => T`Una pausa, una bibita, e si torna a picchiare.`], tutelior: [(x, y) => T`C'è una taglia su ${y}: leggete bene la polizza.`],
  vigile: [() => T`Qualcuno stava guardando proprio lì…`, (x, y) => T`Mai attraversare la strada davanti a ${x}.`], risposta: [() => T`Botta e risposta, alla lettera!`, (x) => T`Mai attaccare ${x} mentre è in posa.`],
  scambio: [() => T`Era un ologramma! Ci siamo cascati anche noi.`, () => T`Vesna non è mai dove la guardate.`],
  reazione: [(x, y) => T`${y} passa vicino, e ${x} non lascia correre.`, () => T`Pedaggio obbligatorio, da quelle parti.`],
  nodus: [(x) => T`Il Nodus si spegne: adesso ${x} vibra come un amplificatore.`, () => T`Un sorso di viola, e si riparte.`],
  via: [() => T`Benvenuti a Vis-à-Vis: due squadre, cinque round, nessuna controfigura!`, () => T`Luci, telecamere, dadi: si comincia!`, () => T`Allacciate le cinture, anche in poltrona: siamo in diretta!`],
  round: [() => T`Si riparte: chi ha ancora fiato?`, () => T`Nuovo round, vecchi rancori.`, () => T`Bentornati: non vi siete persi niente, anzi sì.`],
  ultimo: [() => T`Ultimo round! O adesso, o alla prossima puntata.`, () => T`Cinque di cinque: qui si decide tutto!`],
  vicino: [(x, y, s) => T`La squadra ${s} vede il traguardo: è a un passo!`],
  cappotto: [(x, y, s) => T`Tre zone su tre! La squadra ${s} si è presa lo studio intero.`],
  alCardiopalma: [() => T`Finale al cardiopalma! Qualcuno porti dell'acqua al regista.`, () => T`Decisa per un soffio: rivedetela, ne vale la pena!`],
  trionfo: [(x, y, s) => T`Dominio totale della squadra ${s}: sigla!`, (x, y, s) => T`Serata perfetta per la squadra ${s}. Per l'altra, un po' meno.`],
  fine: [(x, y, s) => T`Vince la squadra ${s}! A voi la linea, a noi il caffè.`, (x, y, s) => T`È finita! La squadra ${s} si prende la puntata.`],
  pari: [() => T`Pari! Dopo tutto questo, pari! Ci rivediamo presto.`],
};
export const VOCI_CRONACA = FRASI;

export function creaCronista(caso = Math.random) {
  const mazzi = {}, stato = { attivo: undefined, ko: false }; // chi sta giocando, e se nella sua attivazione ha già messo K.O. qualcuno
  const pesca = (v, ...dati) => { let m = mazzi[v]; if (!m?.length) { m = mazzi[v] = FRASI[v].map((_, i) => i); for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(caso() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } } return FRASI[v][m.pop()](...dati); };
  // La frase per l'evento n della lista, o null. punti: il tabellone prima dell'evento; squadra(sq): il nome da mostrare
  function racconta(ev, n, p, { punti, squadra }) {
    const e = ev[n], nome = (i) => (i >= 0 ? corto(p.pedine[i]?.nome || '') : ''), poco = (q) => caso() < q;
    // il tabellone cambia: sorpasso o pareggio contano più del resto
    const cambia = (sq, x) => { const io = punti[sq], lui = punti[altra(sq)]; return io < lui && io + x > lui ? 'sorpasso' : io < lui && io + x === lui && p.round > 1 ? 'pareggio' : null; };
    switch (e.tipo) {
      case 'attivato': stato.attivo = e.i; stato.ko = false; return null;
      case 'ko': {
        const a = ev.slice(0, n).reverse().find((x) => (x.tipo === 'attacco' && x.j === e.i) || (x.tipo === 'mosso' && x.i === e.i && x.danno)), k = a?.tipo === 'attacco' ? a.i : -1, suo = k >= 0 && k === (stato.attivo ?? p.attiva), doppio = suo && stato.ko; if (suo) stato.ko = true; // due nella stessa attivazione: conta solo chi sta giocando, non chi risponde, reagisce o sorveglia
        const s = squadra(e.sq);
        if (k < 0) return pesca('ko', '', nome(e.i), s); if (doppio && poco(0.8)) return pesca('doppio', nome(k)); const c = cambia(e.sq, e.punti); if (c) return pesca(c, nome(k), nome(e.i), s); if (p.round < ROUND && p.fase !== 'fine' && poco(0.1)) return pesca('torna', nome(k), nome(e.i));
        return pesca(poco(0.5) ? `ko-${p.pedine[k].id}` : 'ko', nome(k), nome(e.i), s);
      }
      case 'attacco': {
        if (e.j === undefined) return null; for (let i = n + 1; i < ev.length && ev[i].tipo !== 'attacco'; i++) if (ev[i].tipo === 'ko' && ev[i].i === e.j) return null; // parlerà il K.O.
        if (e.danno > 3) return pesca('botta', nome(e.i), nome(e.j)); if (e.critici > 1) return pesca('critico', nome(e.i), nome(e.j)); return !e.danno && e.A.length > 2 && poco(0.35) ? pesca('vuoto', nome(e.i), nome(e.j)) : null;
      }
      case 'spinto': return e.danno && !ev.slice(n).some((x) => x.tipo === 'ko' && x.i === e.i) ? pesca('volo', '', nome(e.i)) : null;
      case 'copertura': return e.sfondata ? pesca('sfonda') : null;
      case 'bandiera': {
        if (e.cosa === 'consegnata') { const c = cambia(e.sq, e.punti); return c && poco(0.6) ? pesca(c, nome(e.i), '', squadra(e.sq)) : pesca('bandieraConsegnata', nome(e.i)); }
        return e.cosa === 'presa' ? pesca('bandieraPresa', nome(e.i)) : e.cosa === 'passata' ? pesca('bandieraPassata', nome(e.i), nome(e.j)) : e.cosa === 'cade' && poco(0.7) ? pesca('bandieraCade') : null;
      }
      case 'sgancio': return pesca(e.riuscito ? 'sganciato' : 'bloccato', nome(e.i));
      case 'colpo': return pesca(e.id, '', nome(ev.slice(n).find((x) => x.tipo === 'premio')?.i ?? -1));
      case 'vigile': case 'risposta': case 'scambio': return pesca(e.tipo, nome(e.i), nome(e.j));
      case 'reazione': return poco(0.4) ? pesca('reazione', nome(e.i), nome(e.j)) : null;
      case 'nodus': return poco(0.35) ? pesca('nodus', nome(e.i)) : null;
      case 'round': return e.n === 1 ? pesca('via') : e.n === ROUND ? pesca('ultimo') : poco(0.6) ? pesca('round') : null;
      case 'fineRound': {
        const l = Object.values(e.zone); if (l.length === 3 && l[0] && l.every((x) => x === l[0])) return pesca('cappotto', '', '', squadra(l[0]));
        const sq = ['A', 'B'].find((x) => TRAGUARDO - p.squadre[x].punti > 0 && TRAGUARDO - p.squadre[x].punti < 3 && p.squadre[x].punti > p.squadre[altra(x)].punti); return sq && p.fase !== 'fine' ? pesca('vicino', '', '', squadra(sq)) : null;
      }
      case 'finita': { const d = Math.abs(p.squadre.A.punti - p.squadre.B.punti); return !e.vince ? pesca('pari') : pesca(d < 2 ? 'alCardiopalma' : d > 7 ? 'trionfo' : 'fine', '', '', squadra(e.vince)); }
      default: return null;
    }
  }
  return { racconta };
}
