// Avversario semplice: sceglie la prossima azione guardando zone, Nodus, altezza e distanze. Sempre un'azione valida.
import { N } from './pianta.js';
import { altra } from './partita.js';

const passi = (g, k) => { const v = g.get(k); return v ? v.mosse * 10 + v.passi : 999; };
export function scegli(p) {
  const sq = p.turno, io = p.daFare(sq);
  if (p.fase === 'regia') return { tipo: 'comincia', sq: altra(sq) }; // chi muove per ultimo ha l'ultima parola sulle zone
  if (p.fase === 'schieramento') {
    // prima chi ha compiti fissi, ognuno nel posto più vicino al suo obiettivo
    const ordine = ['Bastione', 'Cecchino', 'Corridore', 'Lama', 'Arcanista', 'Tecnico'], i = io.sort((a, b) => ordine.indexOf(p.pedine[a].ruolo) - ordine.indexOf(p.pedine[b].ruolo))[0], q = p.pedine[i];
    const nomi = Object.keys(p.zone), mie = p.pedine.filter((x) => x.sq === sq && x.r >= 0).length, zona = q.ruolo === 'Bastione' ? 'centro' : nomi[mie % nomi.length], metti = [];
    for (const k of p.posti[sq]) if (p.libero(k)) {
      q.r = Math.floor(k / N); q.c = k % N; const g = p.arrivi(i, 4); q.r = q.c = -1;
      const mete = q.ruolo === 'Cecchino' ? p.pianta.oggetti.filter((o) => o.tipo === 'nodus' && p.pianta.lv[o.r][o.c] === 3).map((o) => o.r * N + o.c) : p.zone[zona];
      metti.push([Math.min(...mete.map((m) => passi(g, m))) + p.caso(), k]);
    }
    const k = metti.sort((a, b) => a[0] - b[0])[0][1]; return { tipo: 'schiera', i, r: Math.floor(k / N), c: k % N };
  }
  if (p.attiva >= 0) {
    if (p.piano?.i === p.attiva && p.piano.tappe.length) { const k = p.piano.tappe.shift(); return { tipo: 'muovi', r: Math.floor(k / N), c: k % N }; }
    return p.pedine[p.attiva].inGuardia ? { tipo: 'fine' } : { tipo: 'guardia' };
  }
  const nomi = Object.keys(p.zone), valore = { [sq]: 1, [altra(sq)]: -1 };
  const zoneOra = () => nomi.reduce((s, z) => s + (valore[p.controllo(z)] || 0), 0);
  let meglio = null;
  for (const i of io) {
    const q = p.pedine[i], r0 = q.r, c0 = q.c, k0 = r0 * N + c0, prima = zoneOra(), mete = [[k0, { mosse: 0, danno: 0, tappe: [] }], ...p.arrivi(i, 3)], conto = [];
    for (const [k, v] of mete) {
      q.r = Math.floor(k / N); q.c = k % N; const lv = p.pianta.lv[q.r][q.c], inZona = nomi.find((z) => p.zone[z].includes(k));
      let s = (zoneOra() - prima) * 10 + (inZona ? 2 : 0) - v.danno * 3 - v.mosse * 0.3 + p.caso() * 0.8;
      if (inZona && nomi.indexOf(inZona) >= 0) s -= Math.max(0, p.pedine.filter((x) => x.sq === sq && x !== q && p.zone[inZona].includes(x.r * N + x.c)).length - 1) * 2; // non tutti nella stessa zona
      if (p.pianta.tipi(q.r, q.c).includes('nodus') && q.energia < q.vis) s += 1.5; if (q.ruolo === 'Cecchino') s += lv * 1.6;
      if (!inZona) s -= Math.min(...nomi.filter((z) => p.controllo(z) !== sq).flatMap((z) => p.zone[z]).map((m) => distanza(k, m)), 12) * 0.5;
      conto.push([s, v]);
    }
    q.r = r0; q.c = c0; const base = conto[0][0], [s, v] = conto.reduce((a, b) => (b[0] > a[0] ? b : a)); // quanto migliora muovendolo adesso
    if (!meglio || s - base > meglio.g) meglio = { g: s - base, i, tappe: v.tappe.slice() };
  }
  p.piano = meglio; return { tipo: 'attiva', i: meglio.i };
}
function distanza(a, b) {
  const cubo = (k) => { const r = Math.floor(k / N), x = (k % N) - (r - (r & 1)) / 2; return [x, r, -x - r]; }, p = cubo(a), q = cubo(b);
  return Math.max(...p.map((v, i) => Math.abs(v - q[i])));
}
