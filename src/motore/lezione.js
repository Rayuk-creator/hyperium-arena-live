// La lezione guidata: una partita vera su «Prima serata», due contro due, con mosse, avversari e dadi già decisi. Qui solo i passi; i comandi sono in gioco.js.
// Un passo è: { leggi } da leggere e basta; { fa } la mossa che deve fare il giocatore; { auto } una mossa che va da sola; { fine }.
// t: testo; segno: esagono da indicare con la freccia; dadi: i dadi che usciranno; ms: attesa prima di una mossa automatica. Controllo: node tools/regole/prova_lezione.mjs
import { N, Pianta } from '../regole/pianta.js';
import { Partita } from '../regole/partita.js';
import { L } from './lingua.js';

const OKORO = 0, REEL = 1, REN = 2, ILKA = 3, K = (r, c) => r * N + c, qui = (r, c) => ({ r, c }), A = K(6, 1), NODUS = K(7, 4);
const PASSI = [
  { leggi: true, t: L('Benvenuto a Vis-à-Vis, lo show di Hyperium! Due squadre si sfidano per 5 round: vince chi fa più punti. Tu sei la squadra blu. Trascina per spostare la vista, pizzica o usa + e − per lo zoom.', 'Welcome to Vis-à-Vis, the Hyperium show! Two teams face off for 5 rounds: whoever scores more points wins. You are the Blue team. Drag to move the view, pinch or use + and − to zoom.') },
  { leggi: true, t: L('I punti si fanno così: 1 per ogni zona verde che controlli a fine round, 1 per ogni avversario mandato K.O. Qui siete in due per squadra; in una partita vera sarete in quattro.', 'You score 1 point for each green zone you hold at the end of a round, and 1 for each opponent you knock out. Here each team has two champions; a real match has four.') },
  { fa: { tipo: 'schiera', i: OKORO, ...qui(4, 0) }, segno: K(4, 0), t: L('Prima si schiera. Tocca l\'esagono con la freccia e poi «Schiera qui»: Okoro parte da lì, vicino a una zona.', 'First, deploy. Tap the hex with the arrow, then “Deploy here”: Okoro starts there, close to a zone.') },
  { fa: { tipo: 'seleziona', i: OKORO }, chi: OKORO, t: L('In ogni round ogni campione si attiva una volta, a turno con gli avversari, e ha 3 azioni. Tocca Okoro per attivarlo.', 'Each round every champion activates once, taking turns with the opponents, and has 3 actions. Tap Okoro to activate him.') },
  { fa: { tipo: 'muovi', i: OKORO, ...qui(6, 1) }, segno: A, t: L('Gli esagoni chiari sono quelli che raggiunge con un\'azione. Entra nella zona verde: tocca l\'esagono con la freccia, poi «Muovi qui».', 'The light hexes are within reach for one action. Step into the green zone: tap the hex with the arrow, then “Move here”.') },
  { fa: { tipo: 'guardia', i: OKORO }, t: L('La zona è di chi ha più campioni dentro. Okoro è un Bastione: in Guardia conta per 2 e tira 1 dado di difesa in più. Premi «Guardia».', 'A zone belongs to whoever has more champions inside. Okoro is a Bastion: on Guard he counts as 2 and rolls 1 extra defense die. Press “Guard”.') },
  { fa: { tipo: 'abilita', i: OKORO, quale: 'base', k: A }, t: L('Ogni campione ha due abilità. Quella con il bordo azzurro costa solo l\'azione: premi «Muro di zanne», poi «Usa». Protegge gli alleati accanto dai colpi da lontano.', 'Every champion has two abilities. The one with the cyan border only costs the action: press “Tusk Wall”, then “Use”. It protects adjacent allies from ranged attacks.') },
  { auto: { tipo: 'attiva', i: ILKA }, ms: 500, t: L('Tocca agli avversari: guarda Ilka.', 'The opponents’ turn: watch Ilka.') },
  { auto: { tipo: 'muovi', ...qui(8, 4) }, ms: 300, t: L('Ilka si avvicina al cristallo viola, il Nodus Resonans.', 'Ilka moves next to the purple crystal, the Nodus Resonans.') },
  { auto: { tipo: 'fine' }, ms: 300, t: L('Chi si ferma sul Nodus assorbe subito 1 Vis, l\'energia gialla delle abilità più forti, e ha 1 dado in più al prossimo attacco. Poi il cristallo si spegne fino al round dopo: conviene arrivare primi.', 'Whoever stops on the Nodus instantly absorbs 1 Vis, the yellow energy behind the strongest abilities, and gets 1 extra die on their next attack. Then the crystal goes dark until the next round: get there first.') },
  { fa: { tipo: 'attacca', i: REEL, j: ILKA }, chi: ILKA, dadi: [6, 6, 5, 4, 2, 1, 4, 1], t: L('Ora Reel-9, il Cecchino. Tocca Ilka: vedi dadi e probabilità. Ha 1 dado in più perché è più in alto e 1 perché non si è mosso. Poi premi «Attacca».', 'Now Reel-9, the Sniper. Tap Ilka to see dice and odds. He gets 1 extra die for higher ground and 1 for not having moved. Then press “Attack”.') },
  { leggi: true, t: L('In attacco 4 e 5 colpiscono, 6 è un critico. In difesa 4 e 5 parano un colpo, ma un critico lo ferma solo un 6. I critici e i colpi dall\'alto piacciono al pubblico: guarda l\'Hype blu, è salito a 3!', 'When attacking, 4 and 5 hit and 6 is a critical. When defending, 4 and 5 block a hit, but only a 6 stops a critical. The crowd loves criticals and shots from above: look at the Blue Hype, it is up to 3!') },
  { fa: { tipo: 'attacca', i: REEL, j: ILKA }, chi: ILKA, dadi: [6, 5, 5, 4, 2, 1, 5, 2], t: L('Si può attaccare 2 volte per attivazione. Ilka ha ancora 5 di Integrità: colpiscila di nuovo.', 'You can attack twice per activation. Ilka still has 5 Integrity: hit her again.') },
  { fa: { tipo: 'ritira', dadi: [4, 5] }, dadi: [6, 6], t: L('Così sono 3 danni: non bastano. Con 2 Hype puoi ritirare 2 dadi: tocca i due spenti, il 2 e l\'1, poi premi «Ritira 2 dadi».', 'That makes 3 damage: not enough. For 2 Hype you can reroll 2 dice: tap the two dim ones, the 2 and the 1, then press “Reroll 2 dice”.') },
  { fa: { tipo: 'muovi', i: REEL, ...qui(7, 4) }, segno: NODUS, t: L('K.O.! Un punto per te, e Ilka rientra solo a fine round. Il Nodus è ancora acceso: porta lì Reel-9 con l\'ultima azione.', 'K.O.! One point for you, and Ilka is only back at the end of the round. The Nodus is still lit: take Reel-9 there with his last action.') },
  { fa: { tipo: 'fine', i: REEL }, t: L('Reel-9 ha assorbito il Nodus: il dado in più lo aspetta al prossimo attacco. Con 3 Hype potresti comprare un\'azione, ma ti serviranno dopo: premi «Fine attivazione».', 'Reel-9 has absorbed the Nodus: the extra die is ready for his next attack. For 3 Hype you could buy an action, but you will need them later: press “End activation”.') },
  { auto: { tipo: 'attiva', i: REN }, ms: 500, t: L('Tocca a Ren, il Corridore: il più veloce di tutti.', 'Now Ren, the Runner: the fastest of all.') },
  { auto: { tipo: 'muovi', ...qui(10, 1) }, ms: 200, t: L('Ren si avvicina alla tua zona…', 'Ren is getting close to your zone…') },
  { auto: { tipo: 'fine' }, ms: 300, t: L('Tutti si sono attivati: il round finisce e si contano le zone.', 'Everyone has activated: the round ends and zones are counted.') },
  { auto: { tipo: 'rientra', i: ILKA, ...qui(14, 6) }, ms: 400, t: L('Chi era K.O. rientra dal proprio lato, con Integrità piena.', 'Knocked-out champions return on their own side, with full Integrity.') },
  { leggi: true, t: L('Sei avanti 2 a 0: un punto per il K.O. e uno per la zona di Okoro. Il round 2 lo comincia la squadra rossa.', 'You lead 2 to 0: one point for the K.O. and one for Okoro’s zone. The Red team opens round 2.') },
  { auto: { tipo: 'attiva', i: REN }, ms: 400, t: L('Ren prova a entrare nella tua zona…', 'Ren tries to enter your zone…') },
  { auto: { tipo: 'muovi', ...qui(7, 1) }, ms: 200, t: L('Ren prova a entrare nella tua zona…', 'Ren tries to enter your zone…') },
  { fa: { tipo: 'reagisci', si: true }, dadi: [6, 4, 1, 2], t: L('Ren ti passa accanto! Chi ha un\'arma da mischia e non si è ancora attivato può reagire: un attacco gratis con 1 dado in meno, ma poi avrà 2 azioni invece di 3. Premi «Reagisci».', 'Ren is moving right next to you! A champion with a melee weapon who has not activated yet can react: a free attack with 1 fewer die, but then they get 2 actions instead of 3. Press “React”.') },
  { auto: { tipo: 'ritira', dadi: [] }, ms: 900, t: L('Un critico di Okoro spinge via chi colpisce: Ren finisce fuori dalla tua portata.', 'Okoro’s criticals push the target away: Ren ends up out of reach.') },
  { auto: { tipo: 'fine' }, ms: 300, t: L('La spinta ha interrotto la corsa di Ren.', 'The push cut Ren’s run short.') },
  { fa: { tipo: 'abilita', i: OKORO, quale: 'tecno', k: K(8, 2) }, squadra: true, dadi: [5, 5, 4, 2, 1], t: L('Le tacche gialle sotto il ritratto di Okoro sono la sua Vis. Le abilità con il bordo giallo la consumano: premi «Carica del Mastodonte», poi «Carica» e, quando è arrivato, «Attacca».', 'The yellow marks under Okoro’s portrait are his Vis. Abilities with a yellow border use it up: press “Mastodon Charge”, then “Charge” and, once he gets there, “Attack”.') },
  { auto: { tipo: 'ritira', dadi: [] }, ms: 900, t: L('Tre danni! Qui conviene tenere i dadi e l\'Hype.', 'Three damage! Keep the dice and save your Hype.') },
  { fa: { tipo: 'colpo', i: OKORO, j: REN }, chi: REN, t: L('Ogni squadra ha uno sponsor con un colpo di scena da 4 Hype, una volta a partita. Il tuo è Tutelior: premi «Premio assicurato», tocca Ren e poi «Usa». Se va K.O. vale 2 punti.', 'Each team has a sponsor with a plot twist worth 4 Hype, once per match. Yours is Tutelior: press “Insured Bounty”, tap Ren, then “Use”. If he is knocked out he is worth 2 points.') },
  { fa: { tipo: 'attacca', i: OKORO, j: REN }, chi: REN, dadi: [6, 5, 5, 1, 2], t: L('Ren ha 3 di Integrità e tu un\'azione: tocca Ren e premi «Attacca».', 'Ren has 3 Integrity left and you have one action: tap Ren and press “Attack”.') },
  { fine: true, t: L('K.O. da 2 punti: sei avanti 4 a 0 e la lezione finisce qui. In questa partita i dadi erano già decisi; da ora si tira davvero. In una partita intera all\'inizio sceglierai anche i 4 campioni e lo sponsor.', 'A 2-point K.O.: you lead 4 to 0, and the lesson ends here. In this match the dice were already decided; from now on you roll for real. In a full match you will also choose your 4 champions and your sponsor at the start.') },
];

export function creaLezione(mappa) {
  let n = 0, coda = []; const p = new Partita(new Pianta(mappa), { A: ['mastodonte', 'riavvolgitore'], B: ['controcorrente', 'lanterna-palude'] }, () => (coda.length ? (coda.shift() - 0.5) / 6 : 0.4));
  const metti = (i, r, c) => Object.assign(p.pedine[i], { r, c }); metti(REEL, 4, 2); metti(REN, 12, 4); metti(ILKA, 10, 4);
  p.squadre.A.sponsor = 'tutelior'; p.squadre.B.sponsor = 'zefirax'; p.fase = 'schieramento'; p.primoSchiera = 'B'; p.turno = 'A'; p.posti.A = [K(4, 0)];
  const passo = () => PASSI[n], uguali = (a, b) => (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && [...b].sort((x, y) => x - y).every((x, i) => x === a[i]) : a === b);
  return {
    partita: p, passo, quanti: PASSI.length, get n() { return n; }, avanza() { if (n < PASSI.length - 1) n++; },
    // è la mossa di questo passo? i si confronta solo se c'è: alcune mosse non lo dicono
    lecita: (a) => { const f = passo().fa; return !!f && Object.entries(f).every(([k, v]) => (k === 'i' && a.i === undefined) || uguali(v, a[k])); },
    prepara() { coda = [...(passo().dadi || [])]; },
    // si può toccare l'esagono k, con sopra il campione i?
    toccabile: (k, i) => { const { fa, segno, chi } = passo(); return !!fa && ((segno !== undefined && k === segno) || (chi !== undefined && i === chi) || (fa.tipo === 'abilita' && k === fa.k)); },
  };
}
