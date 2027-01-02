// Avversario: a ogni passo valuta mosse, attacchi e abilità possibili con le probabilità esatte dei dadi, le zone, i Nodus, l'altezza e il pericolo.
// Sempre un'azione valida. Ricalcola dopo ogni azione, perché i dadi cambiano la situazione.
// Tre livelli: Difficile sceglie sempre la mossa che vale di più; gli altri sbagliano le valutazioni e si dimenticano abilità e Hype. I dadi sono uguali per tutti.
import { N, distanza, vicino, dentro, DIREZIONI } from './pianta.js';
import { altra, ALTO, ATTACCHI, BANDIERA, HYPE_MASSIMO, ROUND } from './partita.js';
import { CAMPIONI } from './campioni.js';
import { almeno, previsione } from './dadi.js';
import { ABILITA } from './abilita.js';
import { BUIO, CASSE, SPONSOR, casseValide } from './sponsor.js';

const VALE = { zona: 10, danno: 22, ko: 22, passo: 0.3, caduta: 3, pericolo: 0.5, rischio: 4, reazione: 1.3, vis: 0.6, guardia: 1, hype: 0.8, effetto: 2, ritiro: 3, azione: 5, risuona: 1.5 }; // ritiro e azione: quanto deve rendere almeno una spesa di Hype
// Ruba bandiera. consegna: quanto vale portarla a casa; resta: la parte di quel valore che rimane per ogni attivazione che manca; vicino: ogni passo di distanza da una bandiera a terra;
// caccia: ogni esagono dal nemico che la porta; scorta: ogni esagono da un alleato che la porta; sopra: starci sopra; strappa: mandare K.O. chi la porta; folla: ogni alleato di troppo intorno; taglia: stare sulla strada di chi scappa; chiudi: circondare chi la porta, in parti di quello che perde
export const RUBA = { consegna: 30, resta: 0.6, vicino: 0.5, caccia: 0.6, scorta: 0.25, sopra: 3, strappa: 12, folla: 1.5, taglia: 1.5, rischio: 1, chiudi: 0.5 };
// quante partite su 100 vince ogni campione: media di 5000 partite tra computer del 26 dicembre 2026, con 11 campioni, scelti a turno (con voti diversi) e a caso; Dulcie dalle 1700 del 28 dicembre 2026, Ordan dalle 1500 del 30. La percentuale di chi viene scelto quasi sempre per primo inganna: conta la media. Differenze un po' ristrette, così anche a Difficile si vedono tutti. Da rifare se cambia l'equilibrio
const FORZA = { mastodonte: 54, 'lupo-rovente': 52, 'lanterna-palude': 51, riavvolgitore: 50, 'vedova-di-seta': 50, 'campana-di-schiuma': 47, controcorrente: 47, 'scia-dolce': 49, 'colosso-innestato': 50, 'valzer-corazzato': 48, cicala: 47, 'serra-viva': 46, 'occhio-cremisi': 46, crisalide: 49 };
export const SCENA = { frizzalume: 8, noctelia: 6, tutelior: 5, zefirax: 1.6 }; // quanto deve rendere almeno il colpo di scena di ogni sponsor
// errore: di quanti punti può sbagliare a valutare un posto; mira: di quanto può sbagliare il valore di un bersaglio; pericolo: quanto pesa il pericolo;
// abilita, hype, sponsor: quante volte su 1 si ricorda di usarli; schiera: errore nello schieramento e nel rientro; scelta: errore nella scelta dei campioni
export const LIVELLI = {
  facile: { nome: 'Facile', testo: 'Sbaglia spesso e usa poco Hype e abilità', errore: 22, mira: 1, pericolo: 0, abilita: 0.3, hype: 0.2, sponsor: 0.3, schiera: 10, scelta: 60 },
  normale: { nome: 'Normale', testo: 'Gioca bene, ma non sempre fa la mossa migliore', errore: 8, mira: 0.5, pericolo: 0.6, abilita: 0.7, hype: 0.6, sponsor: 0.7, schiera: 3, scelta: 35 },
  difficile: { nome: 'Difficile', testo: 'Sceglie sempre la mossa che vale di più', errore: 0, mira: 0, pericolo: 1, abilita: 1, hype: 1, sponsor: 1, schiera: 0, scelta: 8 },
};
let L = LIVELLI.difficile, seme = 0; // il livello di chi sta scegliendo; il seme cambia a ogni round
const semi = new WeakMap();
// un numero tra 0 e 1, sempre lo stesso nel round per lo stesso campione e la stessa cosa: così un errore resta un'idea sbagliata e non un andirivieni
const sorte = (i, tipo, k = 0) => { let h = seme ^ Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(tipo + 1, 0x85ebca6b) ^ Math.imul(k + 1, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const POSTO = 0, BERSAGLIO = 1, BASE = 2, TECNO = 3, COLPO = 4, AZIONE = 5, CRISTALLO = 6;
const siRicorda = (i, tipo, quanto) => quanto >= 1 || sorte(i, tipo) < quanto;
const passi = (g, k) => { const v = g.get(k); return v ? v.mosse * 10 + v.passi : 999; }, rc = (k) => ({ r: Math.floor(k / N), c: k % N });
// strada più breve da ogni esagono fino a una delle mete, contando solo l'arena: si ricalcola quando cambia una copertura
const strade = new WeakMap();
function strada(p, nome, mete) {
  const P = p.pianta, firma = [...P.colpi].join() + '/' + [...P.aggiunte.keys()].join() + '/' + P.oggetti.length; let m = strade.get(p); if (!m || m.firma !== firma) strade.set(p, m = { firma, via: new Map() }); const c = nome + mete[0]; if (m.via.has(c)) return m.via.get(c);
  const d = new Float32Array(N * N).fill(99), coda = mete.map((k) => [0, k]); for (const k of mete) d[k] = 0;
  while (coda.length) {
    let x = 0; for (let i = 1; i < coda.length; i++) if (coda[i][0] < coda[x][0]) x = i; const [u, k] = coda.splice(x, 1)[0]; if (u > d[k]) continue; const r = Math.floor(k / N), c = k % N, entra = P.fatica(r, c);
    DIREZIONI.forEach((dir, i) => { const [a, b] = vicino(r, c, dir), kk = a * N + b; if (!dentro(a, b) || P.bloccato(a, b)) return; const su = P.lv[r][c] - P.lv[a][b]; if (su >= 2 && P.scale.get(kk) !== DIREZIONI[(i + 3) % 6]) return; const n = u + 1 + Math.max(0, su) + entra + 1.5 * p.caduta(kk, k); if (n < d[kk]) { d[kk] = n; coda.push([n, kk]); } });
  }
  m.via.set(c, d); return d;
}
const casa = (p, sq) => strada(p, 'casa' + sq, p.posti[sq]);
// quanto vale per la sua squadra che i porti la bandiera e si trovi in k: la consegna, scontata per le attivazioni che mancano. ancora: deve ancora giocare in questo round
// chiuso: in k sarebbe circondato, e l'attivazione dopo servirebbe quasi tutta per sganciarsi
function prospettiva(p, i, k, ancora, chiuso = p.accanto(i, k) >= BANDIERA.intorno) {
  const q = p.pedine[i], d = casa(p, q.sq)[k]; if (!d) return RUBA.consegna; const passo = Math.max(1, q.passo - BANDIERA.passo), n = chiuso ? 1 + Math.ceil(Math.max(0, d - 2) / passo / 3) : Math.ceil(d / passo / 3), restano = ROUND - p.round + (ancora ? 1 : 0); return (n > restano ? 0.1 : 0.9 * RUBA.resta ** (ancora ? n - 0.6 : n)) * RUBA.consegna - d * 0.25;
}
const dovE = (p, b) => (b.chi >= 0 ? p.cella(b.chi) : b.k >= 0 ? b.k : b.nasce[0]);
// gli esagoni che contano, zona per zona; con la bandiera: il suo esagono e i 6 intorno
const calde = (p) => (p.bandiere.length ? p.bandiere.map((b) => { const k = dovE(p, b); return [k, ...DIREZIONI.map((d) => vicino(Math.floor(k / N), k % N, d)).filter(([r, c]) => dentro(r, c)).map(([r, c]) => r * N + c)]; }) : Object.values(p.zone));
const zone = (p, sq) => Object.keys(p.zone).reduce((s, z) => { const x = p.controllo(z); return s + (x === sq ? 1 : x ? -1 : 0); }, 0);
const somma = (a, b) => { const v = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { v[i + j] += x * y; })); return v; };
// quanto vale un colpo: conta la parte dell'Integrità rimasta che toglie, così finisce chi è già ferito
const valore = (danni, vita) => danni.reduce((s, x, d) => s + x * Math.min(d, vita), 0) * VALE.danno / vita + almeno(danni, vita) * VALE.ko;

// il posto libero più vicino all'obiettivo del campione, per schieramento e rientro
function piazza(p, i, posti, mete) {
  const q = p.pedine[i], metti = [];
  for (const k of posti) { Object.assign(q, rc(k)); const g = p.arrivi(i, 4); q.r = q.c = -1; metti.push([Math.min(...mete.map((m) => passi(g, m))) + p.caso() * (1 + L.schiera), k]); }
  return metti.sort((a, b) => a[0] - b[0])[0][1];
}
export function scegli(p, livello = 'difficile') {
  L = LIVELLI[livello]; if (L.errore) { let s = semi.get(p); if (!s || s.round !== p.round) semi.set(p, s = { round: p.round, seme: Math.floor(p.caso() * 4294967296) | 0 }); seme = s.seme; }
  const sq = p.turno, io = p.daFare(sq), nomi = Object.keys(p.zone);
  if (p.fase === 'scelta') { // i più forti, ma con ruoli diversi e un po' di caso
    const miei = p.scelti[sq].map((id) => CAMPIONI[id].ruolo), voto = (id) => (FORZA[id] ?? 50) - (miei.includes(CAMPIONI[id].ruolo) ? 5 : 0) + p.caso() * L.scelta; return { tipo: 'prendi', id: p.liberi().map((id) => [voto(id), id]).sort((a, b) => b[0] - a[0])[0][1] };
  }
  if (p.fase === 'sponsor') { // il blackout conviene se gli avversari tirano da lontano più di noi; per il resto a caso
    const lontani = (s) => p.pedine.filter((q) => q.sq === s && q.armi[0].gittata > BUIO).length, preso = p.squadre[altra(sq)].sponsor;
    return { tipo: 'sponsor', id: Object.keys(SPONSOR).filter((x) => x !== preso).map((x) => [p.caso() * 2 + (x === 'noctelia' ? lontani(altra(sq)) - lontani(sq) : 0), x]).sort((a, b) => b[0] - a[0])[0][1] };
  }
  if (p.fase === 'reazione') { if (L.hype < 1 && p.caso() > L.hype) return { tipo: 'reagisci', si: p.caso() < 0.5 }; // vale la pena se il colpo rende più di un'azione persa
    const i = p.reazione.chi[0], j = p.reazione.i, t = p.tiroReazione(i, j); return { tipo: 'reagisci', si: !t.scambio && valore(t.prev.danni, p.pedine[j].integrita) + (t.arma.effetto === 'spinta' ? t.prev.critico * 2 : 0) > 3 };
  }
  if (p.fase === 'ritiro') { if (L.hype < 1 && p.caso() > L.hype) return { tipo: 'ritira', dadi: [] }; // spende l'Hype se cambia davvero il colpo: danni, K.O. fatto o evitato
    const S = p.sospeso, mio = sq === p.pedine[S.i].sq ? 1 : -1, vita = S.k === undefined ? p.pedine[S.j].integrita : p.pianta.resta(Math.floor(S.k / N), S.k % N);
    const r = p.ritiro(sq, (d) => mio * (S.k === undefined ? Math.min(d, vita) * VALE.danno / vita + (d >= vita ? VALE.ko : 0) : Math.min(d, vita) * 0.4)); return { tipo: 'ritira', dadi: r.v - r.adesso > soglia(p, sq, VALE.ritiro) ? r.dadi : [] };
  }
  if (p.fase === 'schieramento') {
    // prima chi ha compiti fissi, ognuno nel posto più vicino al suo obiettivo
    const ordine = ['Bastione', 'Cecchino', 'Corridore', 'Lama', 'Stratega', 'Arcanista', 'Tecnico'], i = io.sort((a, b) => ordine.indexOf(p.pedine[a].ruolo) - ordine.indexOf(p.pedine[b].ruolo))[0], q = p.pedine[i];
    const mie = p.pedine.filter((x) => x.sq === sq && x.r >= 0).length, zona = q.ruolo === 'Bastione' ? 'centro' : nomi[mie % nomi.length], bandiera = () => { const b = p.bandiere.filter((x) => x.sq !== sq || mie % 2); return [dovE(p, b[mie % b.length])]; };
    const mete = q.ruolo === 'Cecchino' ? [...Array(N * N).keys()].filter((k) => p.pianta.lv[Math.floor(k / N)][k % N] === 3) : p.bandiere.length ? bandiera() : p.zone[zona];
    return { tipo: 'schiera', i, ...rc(piazza(p, i, p.posti[sq].filter((k) => p.libero(k)), mete)) };
  }
  if (p.fase === 'rientro') { const i = io[0], mete = nomi.filter((z) => p.controllo(z) !== sq); return { tipo: 'rientra', i, ...rc(piazza(p, i, p.postiRientro(sq), p.bandiere.length ? p.bandiere.map((b) => dovE(p, b)) : (mete.length ? mete : nomi).flatMap((z) => p.zone[z]))) }; }
  if (p.attiva >= 0) {
    if (!p.colpo().no && siRicorda(p.attiva, COLPO, L.sponsor)) { const s = scena(p, sq); if (s) return s; }
    if (p.gratis) { const i = p.attiva, k0 = p.cella(i), l = p.passiGratis(i).map((k) => [posto(p, i, k), k]).sort((a, b) => b[0] - a[0]); if (l.length && l[0][0] > posto(p, i, k0) + 0.1) return { tipo: 'passo', ...rc(l[0][1]) }; if (!p.azioni && !p.puoAncora()) return { tipo: 'fine' }; }
    const secondo = siRicorda(p.attiva, BASE, L.abilita) && bis(p, p.attiva); if (secondo) return secondo;
    if (!p.azioni) { // finite le azioni: ne compra un'altra se rende abbastanza
      if (p.puoLibera() && siRicorda(p.attiva, TECNO, L.abilita) && posto(p, p.attiva, p.inizio) - spesa(p.pedine[p.attiva], 1.5) > posto(p, p.attiva, p.cella(p.attiva))) return { tipo: 'abilita', quale: 'tecno', k: p.inizio };
      if (!p.puoAzione() || !siRicorda(p.attiva, AZIONE, L.hype)) return { tipo: 'fine' }; p.azioni = 1; const m = piano(p, p.attiva, 1, ATTACCHI - p.attacchi, p.mosso); p.azioni = 0; return { tipo: m.v - m.fermo > soglia(p, sq, VALE.azione) ? 'azione' : 'fine' };
    }
    return piano(p, p.attiva, p.azioni, ATTACCHI - p.attacchi, p.mosso).a;
  }
  let meglio = null; // si attiva chi migliora di più la situazione; il Corridore, fragile, meglio dopo gli altri
  for (const i of io) { const v = piano(p, i, p.azioniDi(i), ATTACCHI, false), g = v.v - v.fermo + p.caso() * 0.8 - (p.pedine[i].ruolo === 'Corridore' ? 2 * (io.length - 1) : 0); if (!meglio || g > meglio.g) meglio = { g, i }; }
  return { tipo: 'attiva', i: meglio.i };
}

// Per il «Consiglio» al giocatore: la prima mossa che farebbe il computer Difficile con i, con az azioni e att attacchi ancora da fare. Non cambia la partita
export function pianifica(p, i, az = p.attiva === i ? p.azioni : p.azioniDi(i), att = p.attiva === i ? ATTACCHI - p.attacchi : ATTACCHI) { L = LIVELLI.difficile; return (p.attiva === i && bis(p, i)) || piano(p, i, az, att, p.attiva === i && p.mosso).a; }
// il secondo ordine del Passo a due, se serve a qualcosa: non costa niente, quindi si dà subito
function bis(p, i) { if (!p.puoSecondo()) return null; const x = ordini(p, p.opzioni(i, 'base').scelte)[0]; return x ? { tipo: 'abilita', quale: 'base', k: x.k, j: x.j } : null; }
export const forza = (id) => FORZA[id] ?? 50;

// Il colpo di scena dello sponsor, se adesso rende abbastanza; se no null
function scena(p, sq) {
  const i = p.attiva, id = p.squadre[sq].sponsor, basta = (v, x) => v > soglia(p, sq, x), finito = !p.azioni || p.attacchi >= ATTACCHI, noi = amici(p, sq), loro = nemici(p, sq);
  if (id === 'frizzalume') return basta(noi.reduce((s, j) => { const q = p.pedine[j]; return s + (q.integrita < q.massimo ? 11 / q.integrita : 0) + (q.energia < q.vis ? VALE.vis : 0) + (q.radicato && !q.fatto ? 2 : 0); }, 0), SCENA.frizzalume) ? { tipo: 'colpo' } : null;
  if (id === 'noctelia') { // danni attesi oltre 3 esagoni, nei due sensi, di chi deve ancora colpire
    if (!finito && p.pedine[i].armi[0].gittata > BUIO) return null; const tira = (da, a) => da.filter((j) => j !== i && !p.pedine[j].fatto && p.pedine[j].armi[0].gittata > BUIO).reduce((s, j) => s + Math.max(0, ...a.filter((e) => distanza(p.cella(j), p.cella(e)) > BUIO).map((e) => { const t = p.tiro(j, e, true); return t.no ? 0 : valore(t.prev.danni, p.pedine[e].integrita) * 1.5; })), 0);
    return basta(tira(loro, noi) - tira(noi, loro), SCENA.noctelia) ? { tipo: 'colpo' } : null;
  }
  if (id === 'tutelior') { // quando sta per colpire qualcuno che ha buone probabilità di andare K.O. entro fine round
    if (finito) return null; const { a } = piano(p, i, p.azioni, ATTACCHI - p.attacchi, p.mosso), v = a.tipo === 'abilita' ? p.opzioni(i, a.quale).scelte?.get(a.k) : null, j = a.tipo === 'attacca' ? a.j : v?.t ? v.j : -1; if (j < 0 || p.pedine[j].doppione >= 0) return null;
    const t = v?.t || p.tiro(i, j); let d = t.prev.danni; const dopo = p.tiro(i, j, true, { piano: true }); // la Risonanza vale solo per il primo colpo
     if (!v?.celle && Math.min(p.azioni, ATTACCHI - p.attacchi) > 1 && !dopo.no) d = somma(d, dopo.prev.danni);
    let manca = 1 - almeno(d, p.pedine[j].integrita); for (const e of noi) if (e !== i && !p.pedine[e].fatto) { const x = p.tiro(e, j, true); if (!x.no) manca = Math.min(manca, 1 - almeno(somma(d, x.prev.danni), p.pedine[j].integrita) * 0.8); }
    return basta((1 - manca) * VALE.zona, SCENA.tutelior) ? { tipo: 'colpo', j } : null;
  }
  if (id === 'zefirax') { // casse davanti a chi è sotto tiro, quando chi gioca ha finito
    if (p.azioni) return null; const v = new Map(); for (const j of noi) for (const e of mirano(p, j)) { if (p.pedine[e].fatto && p.round === ROUND) continue; const t = p.tiro(e, j, true); if (t.no || t.copertura !== null) continue; const { lati } = p.pianta.vista(p.cella(e), p.cella(j)); for (const k of lati) if (p.pianta.lv[Math.floor(k / N)][k % N] >= p.pianta.lv[p.pedine[j].r][p.pedine[j].c]) v.set(k, (v.get(k) || 0) + t.prev.media * (p.pedine[e].fatto ? 0.4 : 1)); }
    const celle = []; let tot = 0; for (const [k, x] of [...v].sort((a, b) => b[1] - a[1])) if (celle.length < CASSE && casseValide(p, [...celle, k])) { celle.push(k); tot += x; }
    return celle.length && basta(tot, SCENA.zefirax) ? { tipo: 'colpo', celle } : null;
  }
  return null;
}

// con l'Hype quasi al massimo, o all'ultimo round, conviene spenderlo: quello nuovo andrebbe perso
const soglia = (p, sq, x) => x * (p.squadre[sq].hype >= HYPE_MASSIMO - 1 ? 0.5 : p.round === ROUND ? 0.6 : 1);

// La migliore sequenza di mosse, attacchi e abilità con le azioni rimaste, e la sua prima azione
// da: se è una prova «dopo il Nodus» o «dopo aver preso la bandiera», l'esagono da cui è partito; fatte: le abilità che in quella prova ha già usato
function piano(p, i, az, att, mosso, da = -1, fatte = {}) {
  const q = p.pedine[i], k0 = p.cella(i); if (da < 0 && p.attiva !== i && p.acceso(k0)) { const { dopo } = conNodus(p, i, k0, () => piano(p, i, az, att, mosso, k0)); return dopo; } // comincia già su un Nodus acceso
  const M = { posti: new Map(), tiri: new Map() }, qui = tiri(p, i, k0, mosso, M);
  const usaTecno = !fatte.tecno && siRicorda(i, TECNO, L.abilita), base = !fatte.base && siRicorda(i, BASE, L.abilita) ? p.opzioni(i, 'base').scelte : undefined, tecno = usaTecno ? p.opzioni(i, 'tecno').scelte : undefined, scatti = ['balzo', 'filo', 'scivolata', 'salto', 'riavvolgi', 'muta', 'scia'], usa = (quale, k) => ({ tipo: 'abilita', quale, k });
  const premioGuscio = () => (q.radicato && !q.fatto ? 0.5 : 0) + (riparo(p, i, new Map([[k0, {}]]))?.v || 0) * VALE.effetto; // la Muta libera e lascia una copertura
  // dove può finire: fermo, con Muovi, con un'abilità di movimento (che costa anche Vis)
  const mete = [[k0, { mosse: 0, danno: 0 }], ...[...p.arrivi(i, az)].map(([k, v]) => [k, { ...v, a: { tipo: 'muovi', ...rc(v.tappe[0]) } }])];
  for (const [l, x, quale] of [[base, q.base, 'base'], [tecno, q.tecno, 'tecno']]) if (l && !x.libera && scatti.includes(x.id)) for (const [k, v] of l) mete.push([k, { mosse: 1, danno: v.danno || 0, extra: (x.costo ? spesa(q, x.costo - 0.5) : 0.1) - (x.id === 'muta' ? premioGuscio() : x.id === 'scia' ? nebbia(p, i, v.celle) * VALE.effetto : 0), reazioni: x.id === 'scia' ? v.reazioni : 0, celle: x.id === 'scia' ? v.celle : null, abile: true, a: usa(quale, k) }]);
  if (tecno && q.tecno.id === 'espressa') for (const x of passaggi(p, i, tecno)) mete.push([x.k, { mosse: 1, danno: x.danno, extra: spesa(q, q.tecno.costo - 0.5) - x.v, abile: true, a: { ...usa('tecno', x.k), j: x.j } }]);
  // passare sotto un Occhio vigile nemico con Muovi o con la Scia di vapore (per la Carica, in EFFETTI); le altre abilità di movimento non lo fanno scattare
  for (const [, v] of mete) if (v.celle && v.mosse) { const male = sorvegliato(p, i, v.celle); if (male) v.extra = (v.extra || 0) + male; }
  // Riavvolgi non costa azioni ma il posto di un attacco: se ne tiene uno da parte può contare di finire dove ha iniziato
  const sua = p.attiva === i, inizio = sua ? p.inizio : da >= 0 ? da : k0, torna = usaTecno && q.tecno.libera && !(sua && p.usate.tecno) && (sua ? q.energia : Math.min(q.vis, q.energia + 1)) >= q.tecno.costo && (inizio === k0 || p.libero(inizio)) ? sta(p, i, inizio, M) - spesa(q, q.tecno.costo - 0.5) : -Infinity;
  const colpo = VALE.reazione * (p.porta(i) ? 2.5 : 1); // una Reazione può far cadere la bandiera
  const scudo = q.inGuardia ? 0 : VALE.guardia;
  // circondato con la bandiera: per muoversi deve prima riuscire a sganciarsi, se no resta dov'è
  const P = p.stretto(i) ? p.tiroSgancio(i).riesce : 1, tenta = (v, val) => (P < 1 && v.mosse ? P * val + (1 - P) * sta(p, i, k0, M) : val);
  const cerca = (az, att, senza = false) => {
    let m = null;
    for (const [k, v] of mete) {
      if (v.mosse > az || (senza && v.a?.tipo === 'abilita')) continue; const qua = sta(p, i, k, M), via = k === inizio ? 0 : Math.max(0, torna - qua), s = qua - v.danno * VALE.caduta - v.mosse * VALE.passo - (v.extra || 0) - (v.reazioni ? colpo : 0), resto = az - v.mosse, t = resto && att ? (v.mosse ? tiri(p, i, k, v.abile ? mosso : true, M) : qui) : null; // solo Muovi conta per Mira ferma e Rincorsa
      for (let n = t ? Math.min(att, resto) : 0; n >= 0; n--) { const val = tenta(v, s + (n < att ? via : 0) + (n ? t.v[n] : q.risuona ? VALE.risuona : 0) + (resto > n ? scudo : 0)); if (!m || val > m.v) m = { v: val, a: v.a || (n ? { tipo: 'attacca', j: t.j[n] } : { tipo: q.inGuardia || !az ? 'fine' : 'guardia' }) }; }
      if (qui && v.mosse) for (let x = 1; x <= Math.min(att, resto); x++) { const val = qui.v[x] + tenta(v, s + (x < att ? via : 0) + (resto > x ? scudo : 0)); if (val > m.v) m = { v: val, a: { tipo: 'attacca', j: qui.j[x] } }; } // prima colpisce, poi si sposta
    }
    return m;
  };
  const m = cerca(az, att);
  if (tecno && q.tecno.libera && az && inizio !== k0) { const n = Math.min(att - 1, az), t = n > 0 ? tiri(p, i, inizio, true, M) : null, v = torna + (t ? t.v[n] : 0); if (v > m.v + 0.05) { m.v = v; m.a = usa('tecno', inizio); } } // torna subito e continua da lì
  m.fermo = sta(p, i, k0, M); if (!az) return m;
  // da dove arriva con v può continuare senza rifare la stessa abilità, con la Vis che gli resta; e solo Muovi conta per Mira ferma e Rincorsa
  const cammina = (v) => (v.mosse && !v.abile ? true : mosso), gia = (v) => (v.abile ? { ...fatte, [v.a.quale]: true } : fatte);
  // la bandiera a terra: ci va, la raccoglie e continua da lì con le azioni rimaste; se la porta, può passarla a chi è messo meglio
  if (p.bandiere.length && !p.porta(i)) for (const [k, v] of mete) {
    const b = p.aTerra(k); if (!b || b.sq === q.sq || v.mosse >= az || v.danno >= q.integrita) continue; const { r, c } = q; Object.assign(q, rc(k)); b.k = -1; b.chi = i; const dopo = conVisSpesa(p, i, v, () => piano(p, i, az - v.mosse - 1, att, cammina(v), inizio, gia(v))); b.k = k; b.chi = -1; Object.assign(q, { r, c });
    const val = dopo.v - v.danno * VALE.caduta - v.mosse * VALE.passo - (v.extra || 0) - (v.reazioni ? colpo : 0); if (val > m.v + 0.05) { m.v = val; m.a = v.a || { tipo: 'raccogli' }; }
  }
  const mia = p.porta(i); if (mia) for (const [k, v] of mete) {
    if (v.mosse >= az || v.danno >= q.integrita || (v.a && v.a.tipo !== 'muovi')) continue; const { r, c } = q; Object.assign(q, rc(k)); const o = sua || p.attiva < 0 ? alleatiVicini(p, i, k) : []; let g = null;
    for (const j of o) { const x = prospettiva(p, j, p.cella(j), !p.pedine[j].fatto) * (1 - rischioDi(p, j)); if (!g || x > g.x) g = { x, j }; }
    if (g) { mia.chi = g.j; const val = tenta(v, posto(p, i, k) + g.x - v.danno * VALE.caduta - v.mosse * VALE.passo - (v.extra || 0) - (v.reazioni ? colpo : 0) - 1); mia.chi = i; if (val > m.v + 0.05) { m.v = val; m.a = v.a || { tipo: 'passa', j: g.j }; } }
    Object.assign(q, { r, c });
  }
  // passare da un Nodus acceso: ci si ferma, si assorbe e si continua da lì con le azioni rimaste
  if (da < 0 && (!q.risuona || p.visNodus(i)) && siRicorda(i, CRISTALLO, L.abilita)) for (const [k, v] of mete) {
    if (!v.a || v.mosse > az || !p.acceso(k) || v.danno >= q.integrita) continue;
    const { vis, dopo } = conVisSpesa(p, i, v, () => conNodus(p, i, k, () => piano(p, i, az - v.mosse, att, cammina(v), inizio, gia(v)))), val = tenta(v, dopo.v + spesa(q, vis) * (q.energia < q.tecno.costo ? 2 : 1) - v.danno * VALE.caduta - v.mosse * VALE.passo - (v.extra || 0) - (v.reazioni ? colpo : 0)); if (val > m.v + 0.05) { m.v = val; m.a = v.a; }
  }
  // Acuto: spostarsi prima, dove la linea prende più nemici
  if (q.tecno.id === 'acuto' && usaTecno && att && az > 1 && !(sua && p.usate.tecno) && (sua ? q.energia : Math.min(q.vis, q.energia + 1)) >= q.tecno.costo) for (const [k, v] of mete) {
    if (!v.a || v.mosse >= az || v.danno >= q.integrita) continue; const { r, c } = q; Object.assign(q, rc(k)); const x = daAcuto(p, i); Object.assign(q, { r, c }); if (!x) continue;
    const poi = az - v.mosse > 1 && att > 1 ? tiri(p, i, k, true, M)?.v[1] || 0 : 0, val = tenta(v, sta(p, i, k, M) + x + poi - spesa(q, q.tecno.costo - 1) - v.danno * VALE.caduta - v.mosse * VALE.passo - (v.extra || 0) - (v.reazioni ? colpo : 0)); if (val > m.v + 0.05) { m.v = val; m.a = v.a; }
  }
  // Cambio della guardia: per ogni alleato, quanto migliora il posto di lui e che cosa può fare Ordan da là con le azioni rimaste
  if (da < 0 && tecno && q.tecno.id === 'cambio') for (const [k, { j }] of tecno) {
    const z = p.pedine[j], prima = posto(p, j, k), scambia = () => { [q.r, q.c, z.r, z.c] = [z.r, z.c, q.r, q.c]; }; scambia(); const g = (posto(p, j, k0) - prima) * (z.fatto ? 1 : 0.5), dopo = conVisSpesa(p, i, { abile: true, a: usa('tecno', k) }, () => piano(p, i, az - 1, att, mosso, inizio, { ...fatte, tecno: true })); scambia();
    const val = dopo.v + g - spesa(q, q.tecno.costo - 0.5) - VALE.passo; if (val > m.v + 0.05) { m.v = val; m.a = usa('tecno', k); }
  }
  // abilità con un effetto dove si trova: quello che valgono, più il meglio che si fa con le azioni rimaste
  const prova = (guadagno, attacchi, a) => { if (guadagno <= 0) return; const v = guadagno + cerca(az - 1, att - attacchi, a.quale === 'tecno' ? false : true).v; if (v > m.v + 0.05) { m.v = v; m.a = a; } };
  const E = EFFETTI[q.base.id], T = EFFETTI[q.tecno.id];
  if (base && E) { const x = E(p, i, base, att && az > 1); if (x) prova(x.v * (x.attacchi ? 1 : VALE.effetto), x.attacchi || 0, x.j === undefined ? usa('base', x.k) : { ...usa('base', x.k), j: x.j }); }
  if (tecno && T) { const x = T(p, i, tecno, att && az > 1, M); if (x) prova(x.v * (x.attacchi ? 1 : VALE.effetto) - spesa(q, q.tecno.costo - 1), x.attacchi || 0, x.j === undefined ? usa('tecno', x.k) : { ...usa('tecno', x.k), j: x.j }); }
  return m;
}
const alleatiVicini = (p, i, k) => amici(p, p.pedine[i].sq).filter((j) => j !== i && !p.porta(j) && distanza(k, p.cella(j)) <= BANDIERA.lancio && p.pianta.vista(k, p.cella(j)).libera);
// la probabilità, a occhio, che i vada K.O. dov'è prima di giocare di nuovo
const rischioDi = (p, i) => { const q = p.pedine[i]; return Math.max(0, Math.min(0.9, minaccia(p, i, p.cella(i)) / q.integrita - 0.35)); };
// il valore dell'Acuto migliore da dove si trova
const daAcuto = (p, i) => EFFETTI.acuto(p, i, ABILITA.acuto.scelte(p, i))?.v || 0;
// che cosa farebbe i dopo aver assorbito il Nodus in k
function conNodus(p, i, k, f) {
  const q = p.pedine[i], { r, c, energia, risuona } = q, vis = p.visNodus(i); Object.assign(q, rc(k), { energia: energia + vis, risuona: true }); p.spenti.add(k); const dopo = f(); p.spenti.delete(k); Object.assign(q, { r, c, energia, risuona }); return { vis, dopo };
}
// f con la Vis che resta a i dopo aver usato l'abilità di v. Chi non è ancora attivo ne prende 1 quando si attiva: si toglie prima, così i conti di dopo tornano
function conVisSpesa(p, i, v, f) {
  const q = p.pedine[i], costo = (v.abile && q[v.a.quale].costo) || 0; if (!costo) return f(); const { energia } = q; q.energia = p.attiva === i ? energia - costo : Math.min(q.vis, energia + 1) - costo - 1; try { return f(); } finally { q.energia = energia; }
}
// quanto fa male a i attraversare queste celle se c'è un Occhio vigile nemico: il colpo che si prende, di sorpresa (1 dado di difesa in meno)
function sorvegliato(p, i, celle) {
  const q = p.pedine[i]; let s = 0; for (const a of p.aree) if (a.tipo === 'occhio' && p.pedine[a.i].sq !== q.sq && celle.some((x, n) => n && a.celle.includes(x))) s += L.pericolo * valore(previsione(p.pedine[a.i].armi[0].dadi + 1, Math.max(0, q.guardia - 1), 1).danni, q.integrita) * 0.6; return s;
}
const spesa = (q, n) => VALE.vis * n * (q.energia >= q.vis ? 0.3 : 1); // con la Vis al massimo conviene usarla: se no si perde quella nuova
const sta = (p, i, k, M) => { let v = M.posti.get(k); if (v === undefined) M.posti.set(k, v = posto(p, i, k) + (L.errore ? sorte(i, POSTO, k) * L.errore : 0)); return v; };
const tiri = (p, i, k, mosso, M) => { const n = k * 2 + (mosso ? 1 : 0); if (!M.tiri.has(n)) M.tiri.set(n, attacchi(p, i, k, mosso)); return M.tiri.get(n); };

// Scia di vapore: quanti colpi da lontano disturba lungo la strada, i nostri contano al contrario. Dulcie si conta dove arriva
function nebbia(p, i, celle) {
  const q = p.pedine[i], { r, c } = q, n = new Set(celle.slice(0, -1)); let s = 0; Object.assign(q, rc(celle.at(-1)));
  for (const j of amici(p, q.sq)) {
    const a = p.cella(j); for (const e of nemici(p, q.sq)) {
      const x = p.pedine[e], b = p.cella(e), d = distanza(a, b); if (d < 2) continue; const w = x.armi[0].gittata, m = p.pedine[j].armi[0].gittata, loro = w > 1 && d <= w + 2, noi = m > 1 && d <= m && !p.pedine[j].fatto; if ((!loro && !noi) || !p.pianta.tocca(a, b, n)) continue;
      s += (loro ? 0.22 * (x.fatto ? 0.5 : 1) : 0) - (noi ? 0.22 : 0);
    }
  }
  Object.assign(q, { r, c }); return Math.min(1.5, s);
}
// Consegna espressa: per ogni arrivo e ogni alleato, quanto migliora il posto di lui. Chi deve ancora giocare potrebbe andarci da solo: conta meno
function passaggi(p, i, scelte) {
  const q = p.pedine[i], { r, c } = q, l = [];
  for (const [k, v] of scelte) for (const [j, x] of v.con) {
    const z = p.pedine[j]; Object.assign(q, rc(k)); const da = { r: z.r, c: z.c }, prima = posto(p, j, p.cella(j)), dopo = posto(p, j, x.dove); Object.assign(z, da); Object.assign(q, { r, c }); const g = (dopo - prima) * (z.fatto ? 1 : 0.5); if (g > 0.5) l.push({ k, j, danno: x.danno, v: g });
  }
  return l;
}

// ---------- quanto vale un effetto adesso ----------
const nemici = (p, sq) => p.pedine.map((q, j) => j).filter((j) => p.pedine[j].sq !== sq && p.pedine[j].r >= 0), amici = (p, sq) => p.pedine.map((q, j) => j).filter((j) => p.pedine[j].sq === sq && p.pedine[j].r >= 0);
const meglioDi = (l, f) => { let m = null; for (const [k, v] of l) { const x = f(k, v); if (x > 0 && (!m || x > m.v)) m = { v: x, k }; } return m; };
// nemici che da lontano possono colpire l'esagono k di un campione, con l'ultimo esagono della linea di tiro
const mirano = (p, j) => nemici(p, p.pedine[j].sq).filter((e) => p.pedine[e].armi[0].gittata > 1 && distanza(p.cella(e), p.cella(j)) > 1 && distanza(p.cella(e), p.cella(j)) <= p.pedine[e].armi[0].gittata + 2);
// una copertura nuova: conta i nemici che mirano a noi con quell'esagono in mezzo; sulle zone dà fastidio
function riparo(p, i, scelte) {
  const sq = p.pedine[i].sq, v = new Map();
  for (const j of amici(p, sq)) for (const e of mirano(p, j)) { const t = p.tiro(e, j, true); if (t.no || t.copertura !== null) continue; const { libera, lati } = p.pianta.vista(p.cella(e), p.cella(j)); if (libera) for (const k of lati) if (scelte.has(k) && p.pianta.lv[Math.floor(k / N)][k % N] >= p.pianta.lv[p.pedine[j].r][p.pedine[j].c]) v.set(k, (v.get(k) || 0) + 0.8 * t.prev.media + (j === i ? 0.1 : 0)); }
  return meglioDi(v, (k, x) => x);
}
const dentroA = (p, celle, j) => celle.includes(p.cella(j));
// Impulso e Passo a due: per ogni alleato, il posto che lo migliora di più, dal migliore. Chi deve ancora giocare potrebbe andarci da solo: conta meno
function ordini(p, l) {
  const m = new Map(), prima = new Map(), riesce = new Map();
  for (const [k, x] of l) for (const [j, v] of x.con) {
    const z = p.pedine[j]; if (!prima.has(j)) { prima.set(j, posto(p, j, p.cella(j))); riesce.set(j, p.stretto(j) ? p.tiroSgancio(j).riesce : 1); }
    const g = ((posto(p, j, k) - prima.get(j)) * (z.fatto ? 1 : 0.5) * riesce.get(j) - v.danno * VALE.caduta - (v.reazioni ? VALE.reazione * (p.porta(j) ? 2.5 : 1) : 0) - sorvegliato(p, j, v.celle)) / VALE.effetto; if (g > 0 && (!m.has(j) || g > m.get(j).v)) m.set(j, { v: g, k, j });
  }
  return [...m.values()].sort((a, b) => b.v - a.v);
}
const EFFETTI = {
  muro: (p, i, l) => { const v = amici(p, p.pedine[i].sq).filter((j) => j !== i && p.pianta.aPortata(p.cella(i), p.cella(j))).reduce((s, j) => s + Math.min(1.2, mirano(p, j).length * 0.5), 0); return { v, k: p.cella(i) }; },
  // trattiene chi deve ancora muoversi, di più se è fuori dalle zone; in una zona serve contro chi spinge o tira
  zampe: (p, i) => {
    const q = p.pedine[i], k = p.cella(i), z = calde(p), inZona = z.some((x) => x.includes(k)); let v = 0;
    for (const e of nemici(p, q.sq)) { const x = p.pedine[e], d = distanza(k, p.cella(e)), f = x.armi[0].effetto; if (p.pianta.aPortata(k, p.cella(e))) v += (x.fatto ? 0.3 : 0.6) + (z.some((y) => y.includes(p.cella(e))) ? 0 : 0.3); if (inZona && !x.fatto && (f === 'spinta' || f === 'trazione') && d <= x.armi[0].gittata + p.passo(e)) v += 0.4; }
    return { v, k };
  },
  // vale una Guardia più la risposta, se qualcuno in mischia può ancora arrivargli addosso
  contrappunto: (p, i) => {
    const q = p.pedine[i], k = p.cella(i); let v = 0;
    for (const e of nemici(p, q.sq)) { const x = p.pedine[e], d = distanza(k, p.cella(e)); if (!x.armi.some((w) => w.gittata === 1) || x.armi[0].lontano || d > p.passo(e) + 1) continue; v = Math.max(v, valore(previsione(q.armi[0].dadi + (q.armi[0].solista ? 1 : 0), x.guardia, q.armi[0].critico || 1).danni, x.integrita) * (x.fatto ? 0.15 : p.pianta.aPortata(k, p.cella(e)) ? 0.45 : 0.3) / VALE.effetto); } return { v: v + (q.inGuardia ? 0 : VALE.guardia / VALE.effetto), k };
  },
  impulso: (p, i, l) => ordini(p, l)[0] || null,
  // il primo ordine migliore contando anche il secondo, a un altro alleato, dopo che il primo si è spostato
  valzer: (p, i, l) => {
    let m = null; for (const x of ordini(p, l)) { const z = p.pedine[x.j], { r, c } = z; Object.assign(z, rc(x.k)); const y = ordini(p, ABILITA.valzer.scelte(p, i, x.j))[0]; Object.assign(z, { r, c }); const v = x.v + (y?.v || 0); if (!m || v > m.v) m = { ...x, v }; } return m;
  },
  // quanto migliorano i posti dei due che si scambiano
  dama: (p, i, l) => {
    let m = null; for (const [k, x] of l) for (const [j] of x.con) {
      if (x.x > j) continue; const a = p.pedine[x.x], b = p.pedine[j], kb = p.cella(j), peso = (z) => (z.fatto ? 1 : 0.5), scambia = () => { [a.r, a.c, b.r, b.c] = [b.r, b.c, a.r, a.c]; }, prima = [posto(p, x.x, k), posto(p, j, kb)]; scambia(); const g = ((posto(p, x.x, kb) - prima[0]) * peso(a) + (posto(p, j, k) - prima[1]) * peso(b)) / VALE.effetto; scambia(); if (g > 0 && (!m || g > m.v)) m = { v: g, k, j };
    } return m;
  },
  acuto: (p, i, l) => { const x = meglioDi(l, (k, v) => v.colpi.reduce((s, c) => s + valore(c.t.prev.danni, p.pedine[c.j].integrita), 0)); return x && { ...x, attacchi: 1 }; },
  rifrazione: (p, i, l) => { const x = meglioDi(l, (k, v) => (v.t.scambio ? 0.7 : valore(v.t.prev.danni, p.pedine[v.j].integrita))); return x && { ...x, attacchi: 1 }; },
  // il colpo atteso su chi può entrare nell'area, di più se copre una zona
  occhio: (p, i, l) => {
    const q = p.pedine[i], z = new Set(calde(p).flat()), w = q.armi[0], n = nemici(p, q.sq).filter((e) => !p.pedine[e].fatto).map((e) => ({ k: p.cella(e), passo: p.passo(e), v: valore(previsione(w.dadi + 1, Math.max(0, p.pedine[e].guardia - 1), 1).danni, p.pedine[e].integrita) }));
    return meglioDi(l, (k, v) => { const inZona = v.area.filter((x) => z.has(x)).length; let resta = 1, s = 0; for (const e of n) { const d = v.area.includes(e.k) ? 0 : distanza(e.k, k) - 1, pr = d > e.passo * 2 ? 0 : (d === 0 ? 0.35 : d <= e.passo ? 0.3 : 0.15) + (inZona ? 0.05 * Math.min(4, inZona) : 0); s += resta * pr * e.v; resta *= 1 - pr; } return s / VALE.effetto; });
  },
  registrazione: (p, i, l, spara) => meglioDi(l, (k, { j }) => { const t = p.tiro(i, j, p.mosso && p.attiva === i); return !t.no && spara && t.meno.some(([m]) => /^(Copertura|Dietro)/.test(m)) ? 1.1 : 0; }),
  siepe: riparo, schiuma: riparo,
  gel: (p, i, l) => meglioDi(l, (k, v) => (v.j === undefined ? 0.2 : v.cura * 1.15 + (p.pedine[v.j].integrita <= 3 ? 1 : 0) + (p.pedine[v.j].radicato && !p.pedine[v.j].fatto ? 1 : 0))),
  carica: (p, i, l) => { const x = meglioDi(l, (k, v) => valore(v.t.prev.danni, p.pedine[v.j].integrita) + v.t.prev.critico + posto(p, i, v.celle.at(-1)) - posto(p, i, p.cella(i)) - v.danno * VALE.caduta - sorvegliato(p, i, v.celle)); return x && { ...x, attacchi: 1 }; },
  fendente: (p, i, l) => { const x = meglioDi(l, (k, v) => valore(v.t.prev.danni, p.pedine[v.j].integrita)); return x && { ...x, attacchi: 1 }; },
  doppione: (p, i, l) => { const q = p.pedine[i], minaccia = nemici(p, q.sq).filter((e) => distanza(p.cella(e), p.cella(i)) <= (p.pedine[e].armi[0].gittata > 1 ? p.pedine[e].armi[0].gittata : p.passo(e) + 1)).length; if (!minaccia) return null; const qui = posto(p, i, p.cella(i)); return meglioDi([...l].filter(([k]) => distanza(k, p.cella(i)) > 1 || l.size < 7), (k) => Math.min(2.8, 1.2 + minaccia * 0.5) + Math.max(-1.2, Math.min(0.6, (posto(p, i, k) - qui) * 0.15))); },
  fioritura: (p, i, l) => { const z = new Set(calde(p).flat()), n = nemici(p, p.pedine[i].sq); return meglioDi(l, (k, v) => { const presi = n.filter((j) => dentroA(p, v.area, j) && !p.pedine[j].radicato); return presi.length ? presi.reduce((s, j) => s + (p.pedine[j].fatto ? 0.9 : 1.6), 0) + v.area.filter((x) => z.has(x)).length * 0.12 : 0; }); },
  lanterna: (p, i, l) => { const n = amici(p, p.pedine[i].sq).filter((j) => p.pedine[j].integrita < p.pedine[j].massimo); return meglioDi(l, (k, v) => n.filter((j) => dentroA(p, v.area, j)).reduce((s, j) => s + 1.1 + (!p.pedine[j].fatto && p.pedine[j].massimo - p.pedine[j].integrita > 1 ? 0.5 : 0), 0)); },
  ignifuga: (p, i, l) => {
    const sq = p.pedine[i].sq, A = amici(p, sq).filter((j) => p.pedine[j].radicato || p.pedine[j].registrato), B = nemici(p, sq), E = p.aree.filter((a) => a.tipo !== 'ignifuga' && p.pedine[a.i].sq !== sq);
    return meglioDi(l, (k, v) => A.filter((j) => dentroA(p, v.area, j)).length * 0.9 + E.reduce((s, a) => s + (a.tipo === 'vapore' ? a.celle.filter((x) => v.area.includes(x)).length * 0.3 : v.area.includes(a.k) ? 2 : 0), 0) + // il vapore si toglie solo dove arriva la schiuma
      B.reduce((s, j) => { const q = p.pedine[j]; return s + (v.area.includes(q.doppione) ? 2 : 0) + (dentroA(p, v.area, j) ? (q.muro || q.zampe || q.contrappunto ? 0.6 : 0) + (!q.fatto && q.energia + 1 >= q.tecno.costo ? 0.7 : 0) : 0); }, 0));
  },
};

// quanti danni può prendere prima di riattivarsi: chi lo colpisce da dove si trova, e chi ci arriva muovendosi. Chi ha già giocato pesa meno
function minaccia(p, i, k) {
  const q = p.pedine[i], sq = q.sq; let male = 0; p.pedine.forEach((e, j) => {
    if (e.sq === sq || e.r < 0) return; const w = e.armi[0], d = distanza(k, p.cella(j)), passo = p.passo(j), peso = e.fatto ? 0.5 : 1, t = d <= w.gittata ? p.tiro(j, i, true) : null; // gittata lunga: poco probabile
    if (t && !t.no) { male += peso * 2 * t.prev.media; return; } const n = d <= passo + w.gittata ? 2 : w.gittata === 1 && d <= passo * 2 + 1 ? 1 : 0;
    if (n) male += peso * 0.4 * n * previsione(w.dadi, q.guardia + (q.inGuardia ? 1 : 0), w.critico || 1).media;
  });
  return male;
}
// quanto conta l'esagono k per la bandiera: averla, prenderla, scortarla o inseguire chi la porta
function bandiera(p, i, k) {
  const q = p.pedine[i], sq = q.sq; let s = 0;
  for (const b of p.bandiere) {
    if (b.chi === i) { s += prospettiva(p, i, k, false); continue; }
    const qui = dovE(p, b), d = distanza(k, qui), folla = () => RUBA.folla * Math.max(0, p.pedine.filter((x) => x.sq === sq && x !== q && x.r >= 0 && distanza(x.r * N + x.c, qui) < 3).length - 1);
    if (b.chi >= 0) {
      const e = p.pedine[b.chi]; if (e.sq === sq) { s -= RUBA.scorta * Math.min(10, Math.max(0, d - 2)); if (d < 3) s -= folla(); continue; }
      s -= RUBA.caccia * Math.min(12, Math.max(0, d - 1)); const via = casa(p, e.sq); if (d < 5 && via[k] < via[qui]) s += RUBA.taglia; if (p.circondato(b.chi)) s += RUBA.chiudi * (prospettiva(p, b.chi, qui, !e.fatto, false) - prospettiva(p, b.chi, qui, !e.fatto, true)); if (d < 3) s -= folla() * 0.5; continue;
    }
    if (b.sq === sq && b.nasce.includes(qui)) { if (d < 4) s += 1.5; continue; } // solo prova «due bandiere»: guardia alla propria
    s -= RUBA.vicino * Math.min(14, strada(p, 'bandiera', [qui])[k]) * (b.k < 0 ? 0.8 : 1); if (!d) s += RUBA.sopra; if (d < 3) s -= folla();
  }
  return s;
}
// quanto vale stare in un esagono: zone, altezza per il Cecchino, pericolo dai nemici che lo raggiungono
function posto(p, i, k) {
  const q = p.pedine[i], { r: r0, c: c0 } = q, sq = q.sq, nomi = Object.keys(p.zone); q.r = q.c = -1; const senza = zone(p, sq); Object.assign(q, rc(k));
  const inZona = nomi.find((z) => p.zone[z].includes(k)); let s = (zone(p, sq) - senza) * VALE.zona + (inZona ? 2 : 0);
  if (inZona) s -= Math.max(0, p.pedine.filter((x) => x.sq === sq && x !== q && x.r >= 0 && p.zone[inZona].includes(x.r * N + x.c)).length - 1) * 2; // non tutti nella stessa zona
  else { const m = nomi.filter((z) => p.controllo(z) !== sq).flatMap((z) => p.zone[z]); if (m.length) s -= Math.min(12, ...m.map((x) => distanza(k, x))) * 0.5; }
  if (q.ruolo === 'Cecchino') s += p.pianta.lv[q.r][q.c] * 1.6;
  if (q.base.id === 'gel' || q.base.id === 'muro') for (const d of DIREZIONI) { const [r, c] = vicino(q.r, q.c, d), j = dentro(r, c) ? p.chi(r, c) : -1; if (j >= 0 && p.pedine[j].sq === sq && p.pianta.aPortata(k, r * N + c)) s += q.base.id === 'muro' ? 0.25 : Math.min(2, p.pedine[j].massimo - p.pedine[j].integrita) * 0.4; } // vicino a chi può aiutare
  for (const a of p.aree) if (a.celle.includes(k)) s += a.tipo === 'fioritura' && p.pedine[a.i].sq !== sq ? -1.2 : a.tipo === 'lanterna' && p.pedine[a.i].sq === sq && q.integrita < q.massimo ? 1.1 : 0;
  s += bandiera(p, i, k); const male = minaccia(p, i, k), ladro = p.porta(i);
  q.r = r0; q.c = c0; const rischio = Math.max(0, Math.min(1, male / q.integrita - 0.4)); if (ladro) s -= Math.max(0, prospettiva(p, i, k, false)) * Math.min(0.9, rischio * RUBA.rischio) * (casa(p, sq)[k] ? 1 : 0); return s - Math.min(male, q.integrita) * VALE.pericolo * L.pericolo - rischio * VALE.rischio * L.pericolo * (q.ruolo === 'Bastione' ? 0.6 : q.ruolo === 'Corridore' ? 2.5 : 1);
}
// il valore di 1 e di 2 attacchi da un esagono, con il bersaglio migliore. Contro il doppione il primo attacco va a vuoto
function attacchi(p, i, k, mosso) {
  const q = p.pedine[i], { r, c } = q, m = { v: [0, 0, 0], j: [-1, -1, -1] }; Object.assign(q, rc(k));
  p.pedine.forEach((e, j) => {
    if (e.sq === q.sq || e.r < 0) return; const t = p.tiro(i, j, mosso); if (t.no) return; const poi = q.risuona ? p.tiro(i, j, mosso, { piano: true }) : t, sbaglio = L.mira ? 1 + (sorte(i, BERSAGLIO, j) * 2 - 1) * L.mira : 1, f = t.arma.effetto, inZona = p.bandiere.length ? !!p.aTerra(p.cella(j)) : Object.values(p.zone).some((z) => z.includes(p.cella(j))), ladro = p.porta(j);
    if (t.scambio) { for (const n of [1, 2]) if (0.7 > m.v[n]) { m.v[n] = 0.7; m.j[n] = j; } return; }
    const extra = f === 'radicato' && !e.radicato ? t.prev.colpisce : f === 'spinta' && inZona ? t.prev.critico * 3 : f === 'trazione' && inZona ? t.prev.colpisce * 3 : 0;
    const alto = p.pianta.lv[q.r][q.c] - p.pianta.lv[e.r][e.c] >= ALTO ? VALE.hype : 0;
    let danno = 0; if (e.contrappunto && t.arma.gittata === 1) { const x = p.tiro(j, i, true); if (!x.no) danno = valore(x.prev.danni, q.integrita) * (1 - almeno(t.prev.danni, e.integrita)); } // la risposta del Contrappunto
    let danni = [1]; for (const n of [1, 2]) { danni = somma(danni, (n === 1 ? t : poi).prev.danni); const v = (valore(danni, e.integrita) + extra * VALE.effetto + alto * n + (ladro ? almeno(danni, e.integrita) * (RUBA.strappa + prospettiva(p, j, p.cella(j), !e.fatto) * 0.6) : 0)) * sbaglio - danno; if (v > m.v[n]) { m.v[n] = v; m.j[n] = j; } }
  });
  q.r = r; q.c = c; return m.j[1] >= 0 ? m : null;
}
