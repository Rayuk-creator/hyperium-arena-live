// La pagella a fine puntata: il campione della puntata, i conti delle due squadre, un consiglio o due per la prossima. I numeri li fa src/regole/pagella.js.
import { CAMPIONI, corto } from '../regole/campioni.js';
import { COSTO } from '../regole/partita.js';
import { SPONSOR } from '../regole/sponsor.js';
import { appunti } from '../regole/pagella.js';
import { T, D, soggetto } from './lingua.js';

const el = (tag, testo, classe) => { const e = document.createElement(tag); if (testo !== undefined && testo !== '') e.textContent = testo; if (classe) e.className = classe; return e; };
const nome = (id) => CAMPIONI[id].nome, breve = (id) => corto(nome(id)), danni = (n) => (n === 1 ? T`1 danno` : T`${n} danni`);
function meriti(x, bandiera) { return [danni(x.danni), x.ko && (x.ko === 1 ? T`1 K.O.` : T`${x.ko} K.O.`), x.consegne && (x.consegne === 1 ? T`1 bandiera a casa` : T`${x.consegne} bandiere a casa`), x.cure && T`${x.cure} di cure`, !bandiera && x.zone && (x.zone === 1 ? T`1 zona tenuta` : T`${x.zone} zone tenute`)].filter(Boolean).join(', '); }
function appunto(a) {
  switch (a.tipo) {
    case 'hype': return T`Ti sono rimasti ${a.n} Hype: ${COSTO.ritiro} bastano per ritirare due dadi, ${COSTO.azione} per un'azione in più.`;
    case 'sponsor': return T`Non hai chiamato lo sponsor, e potevi: ${D(SPONSOR[a.id].colpo)} costa ${COSTO.colpo} Hype.`;
    case 'tecno': return T`Abilità con la Vis mai usate: ${a.chi.map((id) => `${D(CAMPIONI[id].tecno.nome)} (${breve(id)})`).join(', ')}.`;
    case 'bandiera': return T`Bandiere a casa: ${a.loro} a ${a.noi} per loro. Ogni consegna vale 3 K.O.`;
    case 'zone': return T`Zone prese: ${a.loro} a ${a.noi} per loro. Una zona vale 1 punto a ogni fine round.`;
    default: return T`Hai speso ${a.n} Hype senza sprecarne: ottimo uso del pubblico.`;
  }
}
// g: i conti; mia: la squadra di chi gioca da questa pagina, o null in due sullo stesso schermo; foto(id): il ritratto; squadra(sq): il nome
export function riempiPagella(casa, g, { mia, foto, squadra }) {
  soggetto(g.migliore.id); const m = g.migliore, S = g.squadre, testa = el('div', '', 'migliore ' + m.sq), f = el('i'), chi = el('div'); f.style.backgroundImage = `url(${foto(m.id)})`; chi.append(el('small', T`Campione della puntata`), el('strong', nome(m.id)), el('span', `${T`Squadra ${squadra(m.sq)}`}: ${meriti(m, g.bandiera)}`)); testa.append(f, chi);
  const t = el('table', '', 'conti'), riga = (n, k, merito = true) => { const r = el('tr'), [a, b] = [S.A[k], S.B[k]]; r.append(el('td', String(a), merito && a > b ? 'piu A' : 'A'), Object.assign(el('th', n), { scope: 'row' }), el('td', String(b), merito && b > a ? 'piu B' : 'B')); return r; };
  t.append(riga(T`Danni fatti`, 'danni'), riga('K.O.', 'ko'), g.bandiera ? riga(T`Bandiere a casa`, 'consegne') : riga(T`Zone prese`, 'zone'), ...(S.A.cure || S.B.cure ? [riga(T`Integrità curata`, 'cure')] : []), riga(T`Hype guadagnato`, 'guadagnato'), riga(T`Hype rimasto`, 'rimasto', false));
  const note = mia ? appunti(g, mia) : [], altro = el('details'), lista = el('ul'); altro.append(el('summary', T`Tutti i campioni`), lista); altro.ontoggle = () => { if (altro.open) altro.scrollIntoView({ block: 'start' }); };
  for (const x of g.ordine) { const l = el('li', '', x.sq), i = el('i'), d = el('span'); i.style.backgroundImage = `url(${foto(x.id)})`; d.append(el('b', breve(x.id)), ` ${meriti(x, g.bandiera)}${x.subiti ? ` · ${x.subiti === 1 ? T`K.O. 1 volta` : T`K.O. ${x.subiti} volte`}` : ''}`); l.append(i, d); lista.append(l); }
  const colpo = g.colpo && el('p', T`Colpo più forte: ${nome(g.campioni[g.colpo.i].id)} su ${nome(g.campioni[g.colpo.j].id)}, ${danni(g.colpo.danno)} al round ${g.colpo.round}`, 'colpo');
  casa.replaceChildren(testa, t, ...note.map((a) => el('p', appunto(a), 'nota')), ...(colpo ? [colpo] : []), altro);
}
