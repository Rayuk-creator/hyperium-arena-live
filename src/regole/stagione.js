// La Stagione di Vis-à-Vis: un campionato contro il computer, senza grafica. 6 squadre, 5 giornate (tutti contro tutti), poi semifinali e finale.
// Le regole della partita non cambiano: nessun bonus, nessun potenziamento tra una puntata e l'altra. Le rivali hanno solo dei campioni preferiti, che scelgono per primi se sono liberi.
// I risultati delle altre partite sono presi da partite vere tra computer: tools/regole/misura_rivali.mjs → stagione-risultati.js
import { scegli } from './computer.js';
import { RISULTATI } from './stagione-risultati.js';

export const TU = 'tu', GIORNATE = 5, SEMIFINALE = 5, FINALE = 6, VITTORIA = 3, PAREGGIO = 1;
// beniamini: in ordine di preferenza, una squadra regolare (1 solo Bastione, 1 sola Lama, al massimo 2 dello stesso ruolo)
export const RIVALI = {
  fonderia: { nome: 'Fonderia Ovest', motto: 'Prima la porta, poi le domande.', vince: 'Vi avevamo avvisati: la porta era quella.', perde: 'Il ferro si piega. Noi torniamo più duri.', beniamini: ['mastodonte', 'lupo-rovente', 'campana-di-schiuma', 'controcorrente'], sponsor: 'tutelior' },
  nastro: { nome: 'Nastro Rotto', motto: 'Al rallentatore fa ancora più male.', vince: 'Se volete, ve la rimandiamo in onda.', perde: 'Riavvolgiamo e ne riparliamo.', beniamini: ['riavvolgitore', 'occhio-cremisi', 'crisalide', 'lanterna-palude'], sponsor: 'zefirax' },
  giardino: { nome: "Giardino d'Inverno", motto: 'Tutto cresce, anche i guai.', vince: 'Avete messo radici nel posto sbagliato.', perde: 'Appassiti. Fino a primavera.', beniamini: ['serra-viva', 'vedova-di-seta', 'cicala', 'lanterna-palude'], sponsor: 'frizzalume' },
  zucchero: { nome: 'Zucchero e Ruggine', motto: 'Dolci fuori, bulloni dentro.', vince: 'Consegna fatta. Firmate qui.', perde: 'Ci avete sciolti come zollette.', beniamini: ['scia-dolce', 'mastodonte', 'riavvolgitore', 'campana-di-schiuma'], sponsor: 'noctelia' },
  marea: { nome: 'Alta Marea', motto: 'Quando ci vedete, siamo già passati.', vince: 'Eravate controcorrente. Peccato che la corrente siamo noi.', perde: 'La marea scende. Poi risale.', beniamini: ['controcorrente', 'vedova-di-seta', 'lupo-rovente', 'scia-dolce'], sponsor: 'frizzalume' },
};
// come gioca una rivale quando sceglie campioni e sponsor: prima i suoi preferiti; per tutto il resto è il computer di sempre
export function sceltaRivale(p, id, livello) {
  const R = RIVALI[id]; if (p.fase === 'scelta') { const l = p.liberi(), x = R.beniamini.find((c) => l.includes(c)); if (x) return { tipo: 'prendi', id: x }; }
  if (p.fase === 'sponsor' && p.squadre[p.turno === 'A' ? 'B' : 'A'].sponsor !== R.sponsor) return { tipo: 'sponsor', id: R.sponsor }; return scegli(p, livello);
}

const mescola = (l, caso) => { const m = [...l]; for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(caso() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } return m; };
// il luogo di una giornata: Studio Zenit e Mercato dei Canali si alternano, la finale è allo Studio Zenit
export const luogo = (giornata) => giornata % 2;
// n: quante stagioni, contando questa; livello: del computer, uguale per tutta la stagione
export function creaStagione({ nome, livello, n = 1, caso = Math.random }) {
  const l = mescola([TU, ...Object.keys(RIVALI)], caso), calendario = [];
  for (let g = 0; g < GIORNATE; g++) { const giro = [l[0], ...l.slice(1).map((_, i) => l[1 + (i + g) % 5])]; calendario.push([0, 1, 2].map((i) => { const c = [giro[i], giro[5 - i]]; return c[1] === TU ? [TU, c[0]] : c; })); }
  return { v: 1, n, nome, livello, giornata: 0, calendario: mescola(calendario, caso), arene: Array.from({ length: 7 }, (_, g) => luogo(g) * 100000 + 1 + Math.floor(caso() * 99999)), esiti: [], finita: false, campione: null };
}
// le partite della giornata in corso, sempre [squadra, squadra]; la prima è TU se gioca
export const partite = (s) => (s.finita ? [] : s.calendario[s.giornata]);
export const miaPartita = (s) => partite(s).find((x) => x[0] === TU) || null;
export const avversaria = (s) => miaPartita(s)?.[1] || null;

// classifica delle 5 giornate: punti, poi differenza dei punti fatti nelle puntate, poi punti fatti, poi lo scontro diretto, poi l'ordine del calendario
export function classifica(s) {
  const ordine = s.calendario[0].flat(), T = Object.fromEntries(ordine.map((id) => [id, { id, g: 0, v: 0, n: 0, p: 0, fatti: 0, subiti: 0, punti: 0 }])), girone = s.esiti.slice(0, GIORNATE).flat();
  for (const { a, b, pa, pb, vince } of girone) for (const [x, y, io, lui] of [[a, b, pa, pb], [b, a, pb, pa]]) { const t = T[x]; t.g++; t.fatti += io; t.subiti += lui; if (!vince) { t.n++; t.punti += PAREGGIO; } else if (vince === x) { t.v++; t.punti += VITTORIA; } else t.p++; }
  const diretto = (x, y) => { const e = girone.find((z) => (z.a === x && z.b === y) || (z.a === y && z.b === x)); return !e?.vince ? 0 : e.vince === x ? -1 : 1; };
  return Object.values(T).sort((x, y) => y.punti - x.punti || (y.fatti - y.subiti) - (x.fatti - x.subiti) || y.fatti - x.fatti || diretto(x.id, y.id) || ordine.indexOf(x.id) - ordine.indexOf(y.id));
}
// una partita tra due rivali: il risultato di una partita vera tra computer in quel luogo
function simulata(a, b, g, caso) { const giro = a > b, [x, y] = giro ? [b, a] : [a, b], l = RISULTATI[`${x}-${y}`][luogo(g)], [px, py, v] = l[Math.floor(caso() * l.length)]; return { a, b, pa: giro ? py : px, pb: giro ? px : py, vince: v ? (v > 0 ? x : y) : null }; }
// nelle partite a eliminazione, in caso di pareggio passa chi è arrivato più in alto in classifica
const passa = (s, e) => e.vince || classifica(s).find((x) => x.id === e.a || x.id === e.b).id;

// il risultato della mia puntata { pa, pb, vince: 'A' | 'B' | null }: si giocano anche le altre partite, poi si va avanti. Se sono fuori, la stagione finisce da sola
export function registra(s, mio, caso = Math.random) {
  if (s.finita) return s; let io = mio;
  do {
    const g = s.giornata, esiti = partite(s).map(([a, b]) => (a === TU && io ? { a, b, pa: io.pa, pb: io.pb, vince: io.vince === 'A' ? a : io.vince === 'B' ? b : null } : simulata(a, b, g, caso))); io = null;
    if (g >= SEMIFINALE) esiti.forEach((e) => { e.passa = passa(s, e); }); s.esiti.push(esiti); s.giornata++;
    const prima = ([a, b]) => (b === TU ? [b, a] : [a, b]);
    if (s.giornata === SEMIFINALE) { const [a, b, c, d] = classifica(s).map((x) => x.id); s.calendario.push([prima([a, d]), prima([b, c])]); }
    else if (s.giornata === FINALE) s.calendario.push([prima(esiti.map((e) => e.passa))]); else if (s.giornata > FINALE) { s.finita = true; s.campione = esiti[0].passa; }
  } while (!s.finita && !miaPartita(s)); return s;
}
// dove sono arrivato: 1 campione, 2 finalista, 3 o 4 fuori in semifinale (in ordine di classifica), 5 o 6 fuori dopo le giornate
export function posto(s) {
  if (!s.finita) return classifica(s).findIndex((x) => x.id === TU) + 1; if (s.campione === TU) return 1; if (s.esiti[FINALE][0].a === TU) return 2;
  const fuori = s.esiti[SEMIFINALE].map((e) => (e.passa === e.a ? e.b : e.a)), c = classifica(s).map((x) => x.id); return fuori.includes(TU) ? 3 + (c.indexOf(fuori.find((x) => x !== TU)) < c.indexOf(TU)) : c.indexOf(TU) + 1;
}
