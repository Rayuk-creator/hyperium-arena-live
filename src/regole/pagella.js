// I conti di una puntata finita, senza grafica: rifà la partita dal registro e segna chi ha fatto cosa. Va bene anche per le partite riprese e per quelle online.
// Non cambia niente delle regole: legge gli eventi.
import { N } from './pianta.js';
import { altra } from './partita.js';
import { rifai } from './registro.js';

// quanta Integrità tolta vale 1 punto: quella media dei 12 campioni è 8,9, cioè un K.O.
export const INTEGRITA_PUNTO = 9;

export function pagella(salvata, mappa) {
  let vita = [], colpa = [], C = null; const S = Object.fromEntries(['A', 'B'].map((sq) => [sq, { punti: 0, danni: 0, ko: 0, cure: 0, zone: 0, consegne: 0, guadagnato: 0, speso: 0, rimasto: 0, sponsor: null, chiamato: false, poteva: false }])); let colpo = null, round = 0;
  const { partita: p } = rifai(salvata, mappa, { su(ev, p) {
    if (!C && p.pedine.length) { C = p.pedine.map((q, i) => ({ i, id: q.id, sq: q.sq, danni: 0, ko: 0, punti: 0, cure: 0, consegne: 0, zone: 0, subiti: 0, tecno: 0, base: 0 })); vita = p.pedine.map((q) => q.massimo); colpa = p.pedine.map(() => -1); }
    let fonte = -2; // chi sta curando: un campione, -1 lo sponsor, -2 la Lanterna di chi ha finito l'attivazione al suo interno
    // ferita: quanta Integrità ha davvero perso, senza contare i danni di troppo
    const ferita = (j, n) => { const x = Math.min(n, vita[j]); vita[j] -= x; return x; }, merito = (i, n) => { C[i].danni += n; S[C[i].sq].danni += n; };
    for (const e of ev) {
      if (e.tipo === 'round') round = e.n;
      else if (e.tipo === 'rientrato') { vita[e.i] = p.pedine[e.i].massimo; colpa[e.i] = -1; }
      else if (e.tipo === 'abilita') { C[e.i][e.quale]++; fonte = e.i; }
      else if (e.tipo === 'attacco' && e.j !== undefined && e.danno) { const x = ferita(e.j, e.danno); merito(e.i, x); colpa[e.j] = e.i; if (!colpo || x > colpo.danno) colpo = { i: e.i, j: e.j, danno: x, round, arma: e.arma.nome }; }
      else if (e.tipo === 'spinto' && e.danno) { const x = ferita(e.i, e.danno); if (colpa[e.i] >= 0) merito(colpa[e.i], x); } // spinto o tirato giù da un bordo: è merito di chi lo ha colpito
      else if (e.tipo === 'mosso' && e.danno) { ferita(e.i, e.danno); colpa[e.i] = -1; } // è saltato giù da solo
      else if (e.tipo === 'curato') { vita[e.i] += e.n; const a = p.aree.find((x) => x.tipo === 'lanterna' && p.pedine[x.i].sq === p.pedine[e.i].sq), da = fonte === -2 ? a?.i ?? -1 : fonte; if (da >= 0) { C[da].cure += e.n; S[C[da].sq].cure += e.n; } }
      else if (e.tipo === 'ko') { C[e.i].subiti++; S[e.sq].ko++; if (colpa[e.i] >= 0) { C[colpa[e.i]].ko++; C[colpa[e.i]].punti += e.punti; } vita[e.i] = 0; }
      else if (e.tipo === 'bandiera' && e.cosa === 'consegnata') { C[e.i].consegne++; C[e.i].punti += e.punti; S[e.sq].consegne++; }
      else if (e.tipo === 'hype') S[e.sq].guadagnato += e.n;
      else if (e.tipo === 'ritirato' || e.tipo === 'azione' || e.tipo === 'colpo') { S[e.sq].speso += e.costo; if (e.tipo === 'colpo') { S[e.sq].chiamato = true; fonte = -1; } }
      else if (e.tipo === 'fineRound') for (const [z, sq] of Object.entries(e.zone)) if (sq) { S[sq].zone++; const dentro = C.filter((x) => x.sq === sq && p.pedine[x.i].r >= 0 && p.zone[z].includes(p.pedine[x.i].r * N + p.pedine[x.i].c)); for (const x of dentro) { x.zone++; x.punti += 1 / dentro.length; } }
    }
    for (const sq of 'AB') if (p.fase === 'attivazioni' && p.turno === sq && p.attiva >= 0 && !p.colpo().no) S[sq].poteva = true;
  } });
  if (!C || p.fase !== 'fine') return null;
  for (const sq of 'AB') Object.assign(S[sq], { punti: p.squadre[sq].punti, rimasto: p.squadre[sq].hype, sponsor: p.squadre[sq].sponsor });
  // il voto: i punti portati alla squadra, più danni e cure contati come parti di un K.O. A pari voto conta chi ha vinto
  for (const x of C) x.voto = x.punti + (x.danni + x.cure) / INTEGRITA_PUNTO;
  const ordine = [...C].sort((a, b) => b.voto - a.voto || (b.sq === p.vince) - (a.sq === p.vince) || b.danni - a.danni || a.i - b.i);
  return { campioni: C, squadre: S, ordine, migliore: ordine[0], colpo, vince: p.vince, bandiera: p.bandiere.length > 0 };
}

// Che cosa si poteva fare meglio, solo con fatti della puntata: al massimo due, i più utili. { tipo, … }
export function appunti(g, sq) {
  const S = g.squadre[sq], L = g.squadre[altra(sq)], miei = g.campioni.filter((x) => x.sq === sq), l = [], perso = g.vince === altra(sq);
  if (S.sponsor && !S.chiamato && S.poteva) l.push({ tipo: 'sponsor', id: S.sponsor });
  if (S.rimasto >= 4) l.push({ tipo: 'hype', n: S.rimasto });
  const mai = miei.filter((x) => !x.tecno); if (mai.length > 1) l.push({ tipo: 'tecno', chi: mai.map((x) => x.id) });
  if (perso && g.bandiera && L.consegne > S.consegne) l.push({ tipo: 'bandiera', loro: L.consegne, noi: S.consegne });
  if (perso && !g.bandiera && L.zone > S.zone + 1) l.push({ tipo: 'zone', loro: L.zone, noi: S.zone });
  if (!l.length && S.guadagnato > 7 && S.rimasto < 2) l.push({ tipo: 'bravo', n: S.speso });
  return l.slice(0, 2);
}
