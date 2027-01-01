// Il gioco mantiene quello che mostra? Partite tra computer e a caso, nelle due arene; a ogni decisione, su copie della partita:
//  1) ogni mossa proposta dalle regole (Muovi, attacchi, abilità con tutti gli alleati possibili, bandiera, passo gratis) si può fare davvero, senza errori;
//  2) quello che si vede prima di attivare un campione vale anche dopo averlo attivato: il gioco lo attiva solo con la prima azione, quindi pulsanti, mete, dadi devono essere gli stessi;
//  3) un'azione rifiutata non cambia niente, e nessuna partita resta bloccata;
//  4) succede quello che era annunciato: arrivo, danni da caduta, Reazioni, dadi.
// Uso: node tools/regole/prova_promesse.mjs [partite, 40] [seme]. Da lanciare dopo ogni modifica alle regole o a un'abilità
import { createRequire } from 'node:module';
import { N, Pianta } from '../../src/regole/pianta.js'; import { Partita, squadreACaso } from '../../src/regole/partita.js'; import { scegli } from '../../src/regole/computer.js'; import { impronta } from '../../src/rete/incontro.js'; import { CAMPIONI } from '../../src/regole/campioni.js';
const { generaArena, casuale } = createRequire(import.meta.url)('../../src/arene/generatore.js');
const quante = +process.argv[2] || 40, seme = +process.argv[3] || 0, err = new Map(), conta = { azioni: 0, mosse: 0, prima: 0, esiti: 0 }, rc = (k) => ({ r: Math.floor(k / N), c: k % N });
const errore = (che, dove) => { const e = err.get(che) || { n: 0, es: [] }; e.n++; if (e.es.length < 3) e.es.push(dove); err.set(che, e); };

// una copia della partita, indipendente: la pianta tiene la sua mappa, che non cambia mai
const copiaValore = (x) => (x instanceof Map ? new Map([...x].map(([k, v]) => [k, copiaValore(v)])) : x instanceof Set ? new Set(x) : Array.isArray(x) ? x.map(copiaValore) : x && Object.getPrototypeOf(x) === Object.prototype ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, copiaValore(v)])) : x);
export function copia(p, caso) {
  const P = Object.assign(Object.create(Pianta.prototype), p.pianta); // i metodi privati non si copiano: si rifà la pianta e le si danno i valori
  const pianta = new Pianta(p.pianta.mappa, p.pianta.stato); for (const c of ['lv', 'oggetti', 'per', 'scale', 'colpi', 'schermi', 'aggiunte']) pianta[c] = copiaValore(P[c]);
  const q = new Partita(pianta, { A: [...p.scelti.A], B: [...p.scelti.B] }, caso); for (const [k, v] of Object.entries(p)) if (k !== 'pianta' && k !== 'caso') q[k] = copiaValore(v); return q;
}
// tutte le mosse che il gioco propone per i, adesso
function proposte(p, i) {
  const l = []; if (p.attiva !== i || p.azioni > 0) for (const k of p.arrivi(i, 1).keys()) l.push({ tipo: 'muovi', ...rc(k) });
  for (const j of p.bersagli(i).keys()) l.push({ tipo: 'attacca', j }); for (const quale of ['base', 'tecno']) { const o = p.opzioni(i, quale); if (!o.no) for (const [k, v] of o.scelte) for (const j of v.con ? v.con.keys() : [undefined]) l.push({ tipo: 'abilita', quale, k, ...(j === undefined ? {} : { j }) }); }
  if (!p.puoRaccogliere(i).no) l.push({ tipo: 'raccogli' }); const a = p.puoPassare(i); if (!a.no) for (const j of a.a) l.push({ tipo: 'passa', j }); if (p.attiva === i && p.gratis) for (const k of p.passiGratis(i)) l.push({ tipo: 'passo', ...rc(k) }); return l;
}
const nome = (p, i, a) => `${p.pedine[i].id} ${a.tipo}${a.quale ? ' ' + p.pedine[i][a.quale].id : ''}`, chiave = (a) => JSON.stringify([a.tipo, a.quale, a.r, a.c, a.k, a.j]);
// 4) succede quello che era annunciato: arrivo, danni da caduta, chi può reagire, dadi del primo colpo, alleato portato o scambiato
function promessa(p, a, ev, dopo, dove) {
  const i = p.attiva, no = (che, x = '') => errore(`${che}: ${nome(p, i, a)}`, `${dove} ${JSON.stringify(a)} ${x}`), tipi = new Set(ev.map((e) => e.tipo)); if (tipi.has('sgancio') && !ev.find((e) => e.tipo === 'sgancio').riuscito) return; conta.esiti++;
  let v = null, t = null; if (a.tipo === 'muovi') v = p.arrivi(i, 1).get(a.r * N + a.c); if (a.tipo === 'attacca') t = p.bersagli(i).get(a.j); if (a.tipo === 'abilita') { v = p.opzioni(i, a.quale).scelte.get(a.k); if (a.j !== undefined) v = v.con.get(a.j); t = v.t; }
  const x = a.tipo === 'abilita' ? p.pedine[i][a.quale].id : '', chi = x === 'impulso' || x === 'valzer' ? a.j : i, fermato = tipi.has('chiede') || tipi.has('vigile');
  if (v?.celle) {
    const caduta = ev.filter((e) => e.tipo === 'mosso' && e.i === chi).reduce((s, e) => s + e.danno, 0), sono = ev.filter((e) => e.tipo === 'mosso' && e.i === chi).at(-1)?.celle.at(-1); if (!fermato && sono !== v.celle.at(-1)) no('arriva in un altro posto', `${sono}`); if (!fermato && caduta !== (v.danno || 0)) no('danno da caduta diverso', `${caduta}`);
    const annunciati = p.reazioniSu(chi, v.celle); for (const e of ev) if (e.tipo === 'chiede' && !annunciati.includes(e.i)) no('Reazione non annunciata', `${e.i}`); if (!fermato && annunciati.length && (a.tipo === 'muovi' || ['scia', 'carica', 'impulso', 'valzer'].includes(x))) no('Reazione annunciata che non arriva');
  }
  if (v?.dove !== undefined && dopo.cella(v.porta) !== v.dove) no('alleato portato altrove'); if (x === 'cambio' && (dopo.cella(i) !== a.k || dopo.cella(v.j) !== p.cella(i))) no('scambio sbagliato'); if (x === 'dama' && (dopo.cella(v.x) !== p.cella(v.j) || dopo.cella(v.j) !== p.cella(v.x))) no('scambio sbagliato');
  if (t && !fermato) { const e = ev.find((y) => (y.tipo === 'attacco' || y.tipo === 'tirato') && y.i === i); if (p.pedine[v?.colpi ? v.colpi[0].j : a.j ?? v.j].doppione >= 0) { if (!tipi.has('scambio')) no('il doppione non si scambia'); } else if (!e) no('il colpo non parte'); else { const atteso = v?.colpi ? v.colpi[0].t : t; if (e.A.length !== atteso.attacco || e.D.length !== atteso.difesa) no('dadi diversi da quelli annunciati', `${atteso.attacco}/${atteso.difesa}, poi ${e.A.length}/${e.D.length}`); } }
}
const dadi = (p, i) => new Map([...p.bersagli(i)].map(([j, t]) => [j, `${t.attacco}/${t.difesa}`]));

for (let n = 1; n <= quante; n++) {
  const caso = casuale(seme + n * 31), p = new Partita(new Pianta(generaArena((n % 2) * 100000 + n + seme)), squadreACaso(caso), caso); let g = 0; const altro = casuale(seme + n * 97);
  while (p.fase !== 'fine') {
    if (++g > 1500) { errore('partita che non finisce', `${n}`); break; } const dove = `partita ${n}, azione ${g}`;
    if (p.fase === 'attivazioni') {
      if (p.attiva >= 0) { // tutte le mosse del campione attivo, una per copia
        for (const a of proposte(p, p.attiva)) { conta.mosse++; if (altro() > 0.35) continue; const q = copia(p, casuale(g)); try { promessa(p, a, q.fai(a), q, dove); } catch (e) { errore(`proposta ma rifiutata: ${nome(p, p.attiva, a)}`, `${dove}: ${e.message} ${JSON.stringify(a)}`); } }
        const q = copia(p, casuale(g)), h = impronta(q); for (const a of [{ tipo: 'muovi', r: 0, c: 99 }, { tipo: 'abilita', quale: 'base', k: -1 }, { tipo: 'abilita', quale: 'tecno', k: 999 }, { tipo: 'attacca', j: 99 }, { tipo: 'passa', j: -1 }, { tipo: 'reagisci', si: true }]) { let no = false; try { q.fai(a); } catch { no = true; } if (!no) errore('azione impossibile accettata', `${dove} ${JSON.stringify(a)}`); else if (impronta(q) !== h) errore('azione rifiutata che cambia la partita', `${dove} ${JSON.stringify(a)}`); }
      } else if (altro() < 0.5) for (const i of p.daFare(p.turno)) { // prima e dopo l'attivazione
        const q = copia(p, casuale(g)), visto = proposte(p, i), dadiPrima = dadi(p, i); q.fai({ tipo: 'attiva', i }); const poi = proposte(q, i), a = new Set(visto.map(chiave)), b = new Set(poi.map(chiave)), dopo = dadi(q, i); conta.prima++;
        for (const x of visto) if (!b.has(chiave(x))) errore(`si vede prima di attivarlo, poi non c'è: ${nome(p, i, x)}`, `${dove} ${JSON.stringify(x)}`);
        for (const x of poi) if (!a.has(chiave(x))) errore(`c'è solo dopo averlo attivato: ${nome(p, i, x)}`, `${dove} ${JSON.stringify(x)}`);
        for (const [j, t] of dopo) if (dadiPrima.has(j) && dadiPrima.get(j) !== t) errore(`dadi diversi prima e dopo l'attivazione: ${p.pedine[i].id}`, `${dove}: ${dadiPrima.get(j)}, poi ${t}`);
      }
    }
    const a = p.fase === 'attivazioni' && p.attiva >= 0 && n % 3 === 0 && altro() < 0.5 ? (() => { const l = proposte(p, p.attiva); return l.length ? l[Math.floor(altro() * l.length)] : scegli(p, 'difficile'); })() : scegli(p, n % 2 ? 'difficile' : 'normale'); p.fai(a); conta.azioni++;
  }
}
console.log(`${quante} partite, ${conta.azioni} azioni, ${conta.mosse} mosse proposte, ${conta.esiti} provate, ${conta.prima} campioni guardati prima e dopo l'attivazione, ${Object.keys(CAMPIONI).length} campioni: ${err.size ? 'ERRORI' : 'nessun errore'}`);
for (const [k, v] of err) console.log(`*** ${k}: ${v.n}\n    ${v.es.join('\n    ')}`); process.exitCode = err.size ? 1 : 0;
