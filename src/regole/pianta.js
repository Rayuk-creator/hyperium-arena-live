// L'arena vista dalle regole: griglia, livelli, oggetti, percorsi. Niente grafica: gira anche in Node.
export const N = 16;
export const ALTO = 32; // un livello, in pixel
export const PELO = 5; // il pelo dell'acqua, in pixel sotto la riva
export const DIREZIONI = ['E', 'NE', 'NO', 'O', 'SO', 'SE'];
const VICINI = [
  { E: [0, 1], O: [0, -1], NE: [-1, 0], NO: [-1, -1], SE: [1, 0], SO: [1, -1] },
  { E: [0, 1], O: [0, -1], NE: [-1, 1], NO: [-1, 0], SE: [1, 1], SO: [1, 0] },
];
export const vicino = (r, c, d) => { const v = VICINI[r & 1][d]; return [r + v[0], c + v[1]]; };
export const dentro = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
// coperture: quanti colpi reggono e quanti dadi di difesa danno. Il maxischermo è un muro: niente dadi e non si rompe
// siepe, schiuma e guscio non fanno parte della pianta: li creano Nerine, Thessa e Tibor durante la partita
export const RESISTENZA = { vetrata: 1, cassa: 3, distributore: 3, muretto: 5, siepe: 2, schiuma: 3, guscio: 3 };
export const RIPARO = { vetrata: 1, cassa: 1, distributore: 1, muretto: 2, siepe: 1, schiuma: 1, guscio: 1 };
export const PETTO = 1.5; // altezza, in livelli, a cui passa il colpo: dal petto di chi attacca al petto del bersaglio
export function cubo(k) { const r = Math.floor(k / N), x = (k % N) - (r - (r & 1)) / 2; return [x, r, -x - r]; }
const DISTANZE = new Uint8Array(N ** 4); for (let a = 0; a < N * N; a++) for (let b = 0; b < N * N; b++) { const p = cubo(a), q = cubo(b); DISTANZE[a * N * N + b] = Math.max(...p.map((v, i) => Math.abs(v - q[i]))); }
export const distanza = (a, b) => DISTANZE[a * N * N + b]; // già calcolate: il computer le chiede di continuo
export const BLOCCA = { cassa: 1, muretto: 1, distributore: 1, vetrata: 1, maxischermo: 1 };
// un punto in coordinate cubiche, nell'esagono che lo contiene
const arrotonda = (v) => { const z = v.map(Math.round), d = z.map((x, j) => Math.abs(x - v[j])); if (d[0] > d[1] && d[0] > d[2]) z[0] = -z[1] - z[2]; else if (d[1] > d[2]) z[1] = -z[0] - z[2]; return z; };

export class Pianta {
  constructor(mappa, stato = 'intatte') {
    this.mappa = mappa; this.seme = mappa.seme || 7; this.stato = stato;
    this.lv = mappa.livelli.map((r) => Array.from(r, Number));
    this.oggetti = [...mappa.oggetti]; this.per = new Map(); this.scale = new Map(); this.colpi = new Map(); // colpi: punti di resistenza persi, per esagono
    this.aggiunte = new Map(); this.memoria = new Map(); // aggiunte: esagono -> { tipo: 'siepe' | 'schiuma' | 'guscio', i: chi l'ha creata, colpi }; memoria: viste già calcolate
    for (const o of mappa.oggetti) {
      const k = o.r * N + o.c; if (!this.per.has(k)) this.per.set(k, []);
      this.per.get(k).push(o); if (o.tipo === 'scala') this.scale.set(k, o.verso);
    }
  }
  livello(r, c) { return dentro(r, c) ? this.lv[r][c] : 0; }
  y(r, c) { return this.livello(r, c) * ALTO - (this.acqua(r, c) ? PELO : 0); }
  tipi(r, c) { return (this.per.get(r * N + c) || []).map((o) => o.tipo); }
  coperturaFissa(r, c) { return this.tipi(r, c).find((t) => BLOCCA[t]); }
  copertura(r, c) { return this.aggiunte.get(r * N + c)?.tipo ?? this.coperturaFissa(r, c); }
  // livello del pavimento, senza il blocco di schiuma che ci può stare sopra
  base(r, c) { return this.livello(r, c) - (this.aggiunte.get(r * N + c)?.tipo === 'schiuma' ? 1 : 0); }
  // resistenza rimasta della copertura in un esagono: 0 se rotta o assente
  resta(r, c) { const a = this.aggiunte.get(r * N + c); return a ? RESISTENZA[a.tipo] - a.colpi : this.restaFissa(r, c); }
  restaFissa(r, c) { const t = this.coperturaFissa(r, c); if (!t) return 0; if (t === 'maxischermo') return Infinity; return this.stato === 'macerie' ? 0 : Math.max(0, RESISTENZA[t] - (this.colpi.get(r * N + c) || 0)); }
  rovinata(r, c) { const t = this.coperturaFissa(r, c), x = this.restaFissa(r, c); return x > 0 && (this.stato === 'danneggiate' || x < RESISTENZA[t]); }
  bloccato(r, c) { return this.resta(r, c) > 0 && this.copertura(r, c) !== 'schiuma'; } // sul blocco di schiuma si sale
  // canale del Mercato dei Canali: si guada, ma 1 di movimento in più. Un blocco di schiuma indurita galleggia e fa da passerella
  acqua(r, c) { return this.mappa.terreno?.[r]?.[c] === 'acqua' && this.aggiunte.get(r * N + c)?.tipo !== 'schiuma'; }
  fatica(r, c) { return this.macerie(r, c) || this.acqua(r, c) ? 1 : 0; } // movimento in più per entrarci: macerie o acqua, mai tutte e due
  macerie(r, c) { const t = this.copertura(r, c); return !!t && t !== 'vetrata' && this.resta(r, c) === 0; } // terreno difficile: 1 di movimento in più
  colpisci(k, n = 1) {
    const a = this.aggiunte.get(k); if (a) { a.colpi += n; if (a.colpi < RESISTENZA[a.tipo]) return RESISTENZA[a.tipo] - a.colpi; this.togli(k); return 0; }
    this.colpi.set(k, (this.colpi.get(k) || 0) + n); return this.resta(Math.floor(k / N), k % N);
  }
  ripara(k, n) { const a = this.aggiunte.get(k); if (a) a.colpi = Math.max(0, a.colpi - n); else this.colpi.set(k, Math.max(0, (this.colpi.get(k) || 0) - n)); return this.resta(Math.floor(k / N), k % N); }
  aggiungi(k, tipo, i) { this.aggiunte.set(k, { tipo, i, colpi: 0 }); if (tipo === 'schiuma') this.lv[Math.floor(k / N)][k % N]++; this.memoria.clear(); }
  togli(k) { const a = this.aggiunte.get(k); if (!a) return; this.aggiunte.delete(k); if (a.tipo === 'schiuma') this.lv[Math.floor(k / N)][k % N]--; this.memoria.clear(); }

  // Linea di vista da centro a centro. Se corre proprio sul bordo tra due esagoni si provano tutti e due i lati: basta che uno sia libero.
  // La fermano i maxischermi e gli esagoni più alti della linea (che va da petto a petto). Le coperture non la fermano: proteggono chi ci sta dietro.
  // Restituisce { libera, lati: ultimo esagono prima del bersaglio per ogni lato libero, muro: esagono che ferma la vista }
  vista(a, b) { const m = a * N * N + b; let v = this.memoria.get(m); if (!v) this.memoria.set(m, v = this.#vista(a, b)); return v; }
  #vista(a, b) {
    const n = distanza(a, b), p = cubo(a), q = cubo(b), la = this.lv[Math.floor(a / N)][a % N], lb = this.lv[Math.floor(b / N)][b % N], lati = new Set(); let muro = null, libera = false;
    if (n < 2) return { libera: true, lati: [], muro };
    for (const s of [1, -1]) {
      const e = [1e-4 * s, 2e-4 * s, -3e-4 * s]; let ultimo = -1, ferma = null, fuori = false;
      for (let i = 1; i < n && ferma === null; i++) {
        const z = arrotonda(p.map((x, j) => x + (q[j] - x) * i / n + e[j]));
        const r = z[1], c = z[0] + (r - (r & 1)) / 2; if (!dentro(r, c)) { fuori = true; break; }
        if (this.copertura(r, c) === 'maxischermo' || this.base(r, c) > la + (lb - la) * i / n + PETTO + 1e-9) ferma = r * N + c;
        ultimo = r * N + c;
      }
      if (fuori) continue;
      if (ferma === null) { libera = true; lati.add(ultimo); } else muro ??= ferma;
    }
    return { libera, lati: [...lati], muro: libera ? null : muro };
  }
  // la linea da a a b tocca uno di questi esagoni, compresi i due estremi? Se corre sul bordo tra due esagoni si conta solo se li tocca da tutti e due i lati, come per la vista
  tocca(a, b, celle) {
    if (celle.has(a) || celle.has(b)) return true; const n = distanza(a, b), p = cubo(a), q = cubo(b);
    return [1, -1].every((s) => { for (let i = 1; i < n; i++) { const z = arrotonda(p.map((x, j) => x + (q[j] - x) * i / n + [1e-4, 2e-4, -3e-4][j] * s)), r = z[1], c = z[0] + (r - (r & 1)) / 2; if (dentro(r, c) && celle.has(r * N + c)) return true; } return false; });
  }
  // una cassa calata dai droni di Zefirax: da qui in poi è una cassa come le altre
  consegna(k) { const o = { tipo: 'cassa', r: Math.floor(k / N), c: k % N }; this.oggetti.push(o); if (!this.per.has(k)) this.per.set(k, []); this.per.get(k).push(o); this.memoria.clear(); }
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
        const kk = rr * N + cc, nd = d + 1 + Math.max(su, 0) + this.fatica(rr, cc);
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

