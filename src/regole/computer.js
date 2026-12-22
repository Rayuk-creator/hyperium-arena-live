// Avversario: a ogni passo valuta mosse e attacchi possibili con le probabilità esatte dei dadi, le zone, i Nodus, l'altezza e il pericolo.
// Sempre un'azione valida. Ricalcola dopo ogni azione, perché i dadi cambiano la situazione.
import { N, distanza } from './pianta.js';
import { altra, ATTACCHI, AZIONI } from './partita.js';
import { almeno } from './dadi.js';

const VALE = { zona: 10, danno: 1.3, ko: 13, passo: 0.3, caduta: 3, pericolo: 0.45 };
const passi = (g, k) => { const v = g.get(k); return v ? v.mosse * 10 + v.passi : 999; }, rc = (k) => ({ r: Math.floor(k / N), c: k % N });
const zone = (p, sq) => Object.keys(p.zone).reduce((s, z) => { const x = p.controllo(z); return s + (x === sq ? 1 : x ? -1 : 0); }, 0);
const somma = (a, b) => { const v = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { v[i + j] += x * y; })); return v; };

// il posto libero più vicino all'obiettivo del campione, per schieramento e rientro
function piazza(p, i, posti, mete) {
  const q = p.pedine[i], metti = [];
  for (const k of posti) { Object.assign(q, rc(k)); const g = p.arrivi(i, 4); q.r = q.c = -1; metti.push([Math.min(...mete.map((m) => passi(g, m))) + p.caso(), k]); }
  return metti.sort((a, b) => a[0] - b[0])[0][1];
}
export function scegli(p) {
  const sq = p.turno, io = p.daFare(sq), nomi = Object.keys(p.zone);
  if (p.fase === 'regia') return { tipo: 'comincia', sq: altra(sq) }; // chi muove per ultimo ha l'ultima parola sulle zone
  if (p.fase === 'schieramento') {
    // prima chi ha compiti fissi, ognuno nel posto più vicino al suo obiettivo
    const ordine = ['Bastione', 'Cecchino', 'Corridore', 'Lama', 'Arcanista', 'Tecnico'], i = io.sort((a, b) => ordine.indexOf(p.pedine[a].ruolo) - ordine.indexOf(p.pedine[b].ruolo))[0], q = p.pedine[i];
    const mie = p.pedine.filter((x) => x.sq === sq && x.r >= 0).length, zona = q.ruolo === 'Bastione' ? 'centro' : nomi[mie % nomi.length];
    const mete = q.ruolo === 'Cecchino' ? p.pianta.oggetti.filter((o) => o.tipo === 'nodus' && p.pianta.lv[o.r][o.c] === 3).map((o) => o.r * N + o.c) : p.zone[zona];
    return { tipo: 'schiera', i, ...rc(piazza(p, i, p.posti[sq].filter((k) => p.libero(k)), mete)) };
  }
  if (p.fase === 'rientro') { const i = io[0], mete = nomi.filter((z) => p.controllo(z) !== sq); return { tipo: 'rientra', i, ...rc(piazza(p, i, p.postiRientro(sq), (mete.length ? mete : nomi).flatMap((z) => p.zone[z]))) }; }
  if (p.attiva >= 0) {
    if (p.gratis) { const i = p.attiva, k0 = p.cella(i), l = p.passiGratis(i).map((k) => [posto(p, i, k), k]).sort((a, b) => b[0] - a[0]); if (l.length && l[0][0] > posto(p, i, k0) + 0.1) return { tipo: 'passo', ...rc(l[0][1]) }; if (!p.azioni) return { tipo: 'fine' }; }
    return piano(p, p.attiva, p.azioni, ATTACCHI - p.attacchi, p.mosso).a;
  }
  let meglio = null; // si attiva chi migliora di più la situazione
  for (const i of io) { const v = piano(p, i, AZIONI, ATTACCHI, false), g = v.v - v.fermo + p.caso() * 0.8; if (!meglio || g > meglio.g) meglio = { g, i }; }
  return { tipo: 'attiva', i: meglio.i };
}

// La migliore sequenza di mosse e attacchi con le azioni rimaste, e la sua prima azione
function piano(p, i, az, att, mosso) {
  const q = p.pedine[i], k0 = p.cella(i), mete = [[k0, { mosse: 0, danno: 0, tappe: [] }], ...p.arrivi(i, az)], qui = attacchi(p, i, k0, mosso); let m = null, fermo = 0;
  for (const [k, v] of mete) {
    const s = posto(p, i, k) - v.danno * VALE.caduta - v.mosse * VALE.passo, resto = az - v.mosse, tiri = resto && att ? (v.mosse ? attacchi(p, i, k, true) : qui) : null; if (k === k0) fermo = s;
    const n = tiri ? Math.min(att, resto) : 0, val = s + (n ? tiri.v[n] : 0) + (resto > n && !q.inGuardia ? 0.6 : 0);
    if (!m || val > m.v) m = { v: val, a: v.mosse ? { tipo: 'muovi', ...rc(v.tappe[0]) } : n ? { tipo: 'attacca', j: tiri.j[n] } : { tipo: q.inGuardia ? 'fine' : 'guardia' } };
    if (qui && v.mosse) for (let x = 1; x <= Math.min(att, resto); x++) if (s + qui.v[x] > m.v) m = { v: s + qui.v[x], a: { tipo: 'attacca', j: qui.j[x] } }; // prima colpisce, poi si sposta
  }
  return { ...m, fermo };
}
// quanto vale stare in un esagono: zone, Nodus, altezza per il Cecchino, pericolo dai nemici che lo raggiungono
function posto(p, i, k) {
  const q = p.pedine[i], { r: r0, c: c0 } = q, sq = q.sq, nomi = Object.keys(p.zone); q.r = q.c = -1; const senza = zone(p, sq); Object.assign(q, rc(k));
  const inZona = nomi.find((z) => p.zone[z].includes(k)); let s = (zone(p, sq) - senza) * VALE.zona + (inZona ? 2 : 0);
  if (inZona) s -= Math.max(0, p.pedine.filter((x) => x.sq === sq && x !== q && x.r >= 0 && p.zone[inZona].includes(x.r * N + x.c)).length - 1) * 2; // non tutti nella stessa zona
  else { const m = nomi.filter((z) => p.controllo(z) !== sq).flatMap((z) => p.zone[z]); if (m.length) s -= Math.min(12, ...m.map((x) => distanza(k, x))) * 0.5; }
  if (p.pianta.tipi(q.r, q.c).includes('nodus') && q.energia < q.vis) s += 1.5; if (q.ruolo === 'Cecchino') s += p.pianta.lv[q.r][q.c] * 1.6;
  let male = 0; p.pedine.forEach((e, j) => { // chi può colpirlo da dove si trova, o arrivarci in mischia
    if (e.sq === sq || e.r < 0) return; const d = distanza(k, p.cella(j)); if (e.armi[0].gittata === 1 ? d > 1 && d <= p.passo(j) + 1 : false) { male += e.armi[0].dadi * 0.25; return; } if (d > e.armi[0].gittata) return; const t = p.tiro(j, i, true); if (!t.no) male += t.prev.media + t.ko * 5;
  });
  q.r = r0; q.c = c0; return s - male * VALE.pericolo * (q.ruolo === 'Bastione' ? 0.4 : 1) * (q.integrita < q.massimo / 2 ? 1.6 : 1);
}
// il valore di 1 e di 2 attacchi da un esagono, con il bersaglio migliore
function attacchi(p, i, k, mosso) {
  const q = p.pedine[i], { r, c } = q, m = { v: [0, 0, 0], j: [-1, -1, -1] }; Object.assign(q, rc(k));
  p.pedine.forEach((e, j) => {
    if (e.sq === q.sq || e.r < 0) return; const t = p.tiro(i, j, mosso); if (t.no) return; const f = t.arma.effetto, inZona = Object.values(p.zone).some((z) => z.includes(p.cella(j)));
    const extra = f === 'radicato' && !e.radicato ? t.prev.colpisce : f === 'spinta' && inZona ? t.prev.critico * 3 : f === 'trazione' && inZona ? t.prev.colpisce * 3 : 0;
    let danni = [1]; for (const n of [1, 2]) { danni = somma(danni, t.prev.danni); const v = danni.reduce((s, x, d) => s + x * Math.min(d, e.integrita), 0) * VALE.danno + almeno(danni, e.integrita) * VALE.ko + extra; if (v > m.v[n]) { m.v[n] = v; m.j[n] = j; } }
  });
  q.r = r; q.c = c; return m.j[1] >= 0 ? m : null;
}
