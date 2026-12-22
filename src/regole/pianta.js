// L'arena vista dalle regole: griglia, livelli, oggetti, percorsi. Niente grafica: gira anche in Node.
export const N = 16;
export const ALTO = 32; // un livello, in pixel
export const DIREZIONI = ['E', 'NE', 'NO', 'O', 'SO', 'SE'];
const VICINI = [
  { E: [0, 1], O: [0, -1], NE: [-1, 0], NO: [-1, -1], SE: [1, 0], SO: [1, -1] },
  { E: [0, 1], O: [0, -1], NE: [-1, 1], NO: [-1, 0], SE: [1, 1], SO: [1, 0] },
];
export const vicino = (r, c, d) => { const v = VICINI[r & 1][d]; return [r + v[0], c + v[1]]; };
export const dentro = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
export const BLOCCA = { cassa: 1, muretto: 1, distributore: 1, vetrata: 1, maxischermo: 1 };

export class Pianta {
  constructor(mappa, stato = 'intatte') {
    this.mappa = mappa; this.seme = mappa.seme || 7; this.stato = stato;
    this.lv = mappa.livelli.map((r) => Array.from(r, Number));
    this.oggetti = mappa.oggetti; this.per = new Map(); this.scale = new Map();
    for (const o of mappa.oggetti) {
      const k = o.r * N + o.c; if (!this.per.has(k)) this.per.set(k, []);
      this.per.get(k).push(o); if (o.tipo === 'scala') this.scale.set(k, o.verso);
    }
  }
  livello(r, c) { return dentro(r, c) ? this.lv[r][c] : 0; }
  y(r, c) { return this.livello(r, c) * ALTO; }
  tipi(r, c) { return (this.per.get(r * N + c) || []).map((o) => o.tipo); }
  copertura(r, c) { return this.tipi(r, c).find((t) => BLOCCA[t]); }
  rotta(t) { return this.stato === 'macerie' && t !== 'maxischermo'; }
  bloccato(r, c) { const t = this.copertura(r, c); return !!t && !this.rotta(t); }
  // costo di movimento minimo da un esagono: 1 per passo + 1 per ogni livello salito; 2+ livelli solo con la scala
  percorsi(r0, c0) {
    const costo = new Map([[r0 * N + c0, 0]]), da = new Map(), coda = [[0, r0, c0]];
    while (coda.length) {
      coda.sort((a, b) => a[0] - b[0]);
      const [d, r, c] = coda.shift(), k = r * N + c;
      if (d > costo.get(k)) continue;
      for (const dir of DIREZIONI) {
        const [rr, cc] = vicino(r, c, dir);
        if (!dentro(rr, cc) || this.bloccato(rr, cc)) continue;
        const su = this.lv[rr][cc] - this.lv[r][c];
        if (su >= 2 && this.scale.get(k) !== dir) continue;
        const kk = rr * N + cc, nd = d + 1 + Math.max(su, 0);
        if (nd < (costo.get(kk) ?? 1e9)) { costo.set(kk, nd); da.set(kk, k); coda.push([nd, rr, cc]); }
      }
    }
    return { costo, da };
  }
  // direzione lungo cui sta un pannello: verso il vicino dello stesso tipo, altrimenti est-ovest
  angolo(o) {
    for (const d of DIREZIONI) {
      const [r, c] = vicino(o.r, o.c, d);
      if (dentro(r, c) && this.tipi(r, c).includes(o.tipo)) return (DIREZIONI.indexOf(d) % 3) * Math.PI / 3;
    }
    return 0;
  }
}

