// Quello che le abilità lasciano in arena: siepi, blocchi di schiuma, aree a terra, drone-lanterna, doppione.
// Segue lo stato della partita: aggiorna(p) mostra quello che c'è e toglie quello che non c'è più.
// Il guscio vuoto di Tibor (E.guscio, E.guscioRotto) è ricavato dal suo sprite. Siepe (E.siepe, E.siepeRotta) e trama del blocco di schiuma (E.schiuma, E.schiumaRotta) sono di PixelLab; fiori e schiuma a terra sono disegnati qui, a pixel, finché non ci sono i pezzi PixelLab. L'occhio che sorveglia, di Ysolde, è in lente.js.
import * as THREE from 'three';
import * as G from './geometria.js';
import * as M from './materiali.js';
import { LENTE, OCCHIO, occhio, tela } from './lente.js';

const PALETTE = { siepe: ['#0d2a26', '#15403a', '#1f5c4c', '#2f7d5e'], fiori: ['#9fe6ff', '#ffffff', '#6fc4ec'], schiuma: ['#7fa3bd', '#a9c9dc', '#d3e8f3', '#f6fcff'], vapore: ['#c9aab8', '#e3cbd6', '#f4e4ea', '#ffffff'] };
// disco a pixel, con luce dall'alto a sinistra
function palla(q, cx, cy, r, colori) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + 0.3) continue; const l = (-x - y) / (r * 1.5 || 1); q(cx + x, cy + y, 1, d > r - 0.7 ? colori[0] : l > 0.45 ? colori[3] : l > -0.25 ? colori[2] : colori[1]); } }
function fiore(q, x, y, i) { const k = PALETTE.fiori[i % 3]; q(x - 2, y - 1, 5, k, 3); q(x - 1, y - 2, 3, k, 5); q(x - 1, y + 2, 3, '#4b93b8', 1); q(x - 1, y - 1, 2, '#ffe27a'); }
const OPERE = new Set(['siepe', 'schiuma', 'guscio']); // coperture create dai campioni
const dentroEsagono = (x, y, m) => { const a = Math.abs(x - 32), b = Math.abs(y - 37); return a < 32 - m && b < 37 - m - a * 0.577; };
const disegnaFiori = (v) => tela(64, 74, (g, q) => { for (let i = 0; i < 46; i++) { const x = Math.floor(G.caso(i, v, 1) * 60) + 2, y = Math.floor(G.caso(i, v, 2) * 70) + 2; if (!dentroEsagono(x, y, 6)) continue; if (i < 30) { q(x - 3, y, 6, PALETTE.siepe[2], 2); q(x - 1, y - 2, 3, PALETTE.siepe[3], 3); } else fiore(q, x, y, i); } });
const disegnaSchiumaTerra = (v) => tela(64, 74, (g, q) => { for (let i = 0; i < 130; i++) { const x = Math.floor(G.caso(i, v, 3) * 64), y = Math.floor(G.caso(i, v, 4) * 74), r = 1 + Math.floor(G.caso(i, v, 5) * 4); if (dentroEsagono(x, y, 5 + r)) palla(q, x, y, r, PALETTE.schiuma); } });
// le nuvole di Dulcie: prima tutte le ombre, poi il corpo, poi la luce, così si fondono in una sola
const disegnaVapore = (v) => tela(64, 74, (g, q) => {
  const l = []; for (let i = 0; i < 60 && l.length < 13; i++) { const x = 6 + Math.floor(G.caso(i, v, 6) * 52), y = 8 + Math.floor(G.caso(i, v, 7) * 58), r = 7 + Math.floor(G.caso(i, v, 8) * 6); if (dentroEsagono(x, y, r)) l.push([x, y, r]); }
  const disco = (cx, cy, r, k) => { for (let y = -r; y <= r; y++) { const m = Math.floor(Math.sqrt(r * r - y * y)); q(cx - m, cy + y, 2 * m + 1, k, 1); } };
  for (const [x, y, r] of l) disco(x + 1, y + 2, r, PALETTE.vapore[1]); for (const [x, y, r] of l) disco(x, y, r - 1, PALETTE.vapore[2]); for (const [x, y, r] of l) disco(x - 2, y - 3, Math.max(2, r - 5), PALETTE.vapore[3]);
});
// segni di mira a terra: una croce al centro e gli angoli di un riquadro; nell'esagono sorvegliato, un cerchio con le tacche
const disegnaMira = (centro) => tela(64, 74, (g, q) => {
  const k = '#eef3fa', s = '#8fa3b8'; if (!centro) { q(30, 36, 5, k, 1); q(32, 34, 1, k, 5); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { q(x < 0 ? 18 : 41, 37 + y * 13, 5, s, 1); q(x < 0 ? 18 : 45, y < 0 ? 24 : 46, 1, s, 5); } return; }
  for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2, m = i % 40; if (m > 4 && m < 36) q(32 + Math.cos(a) * 21, 37 + Math.sin(a) * 21, 1, k); if (i % 2) q(32 + Math.cos(a) * 12, 37 + Math.sin(a) * 12, 1, s); }
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 16; i < 26; i++) q(32 + x * i, 37 + y * i, 1, k);
});
// trama del blocco di schiuma, intatta o rovinata (PixelLab, 64 × 64, si ripete)
const tramaBolle = (img) => tela(64, 64, (g) => g.drawImage(img, 0, 0));

export function creaScena(E) { // E: scena, uni, fx(), pianta(), pedine(), creaSprite, togliSprite, fotogramma, foglio, info, colori, drone
  const cose = new Map(), ologrammi = new Map(), t = { fiori: [1, 2, 3].map(disegnaFiori), schiuma: [1, 2, 3].map(disegnaSchiumaTerra), vapore: [1, 2, 3].map(disegnaVapore), bolle: tramaBolle(E.schiuma), bolleRotte: tramaBolle(E.schiumaRotta) };
  for (const x of [t.bolle, t.bolleRotte]) x.wrapS = x.wrapT = THREE.RepeatWrapping;
  const mSiepe = { si: M.materialeSprite(E.siepe, 64, 64), rotta: M.materialeSprite(E.siepeRotta, 64, 64) }, mGuscio = { si: M.materialeSprite(E.guscio, 64, 64), rotta: M.materialeSprite(E.guscioRotto, 64, 64) }; for (const x of [mSiepe.si, mSiepe.rotta, mGuscio.si, mGuscio.rotta]) x.uniforms.luce.value.setScalar(1.1);
  const bolle = (x) => { const m = new THREE.MeshLambertMaterial({ map: x, emissive: 0xffffff, emissiveMap: x, emissiveIntensity: 0.1 }); m.color.setScalar(0.74); return m; }; // più scura del vero: con le luci dell'arena il bianco si brucia e le bolle spariscono
  const mBolle = { si: bolle(t.bolle), rotta: bolle(t.bolleRotte) }, terra = (x) => new THREE.MeshBasicMaterial({ map: x, transparent: true, alphaTest: 0.5, depthWrite: false, side: THREE.DoubleSide, color: 0xd8dde6 });
  const mTerra = { fioritura: t.fiori.map(terra), ignifuga: t.schiuma.map(terra), vapore: t.vapore.map(terra) }, mMira = [false, true].map((x) => terra(disegnaMira(x))), mOcchio = M.materialeSprite(occhio(), LENTE * OCCHIO, LENTE), piano = new THREE.PlaneGeometry(G.LARGO, 74).rotateX(-Math.PI / 2); for (const m of mTerra.vapore) m.opacity = 0.62; // si vede il pavimento sotto
  const blocco = new THREE.CylinderGeometry(G.RAGGIO - 2.5, G.RAGGIO - 1, G.ALTO, 6, 1); { // trama a grandezza vera: 36 pixel per lato (la giunta cade su uno spigolo), 32 in altezza, sopra 1 a 1
    const u = blocco.attributes.uv, p = blocco.attributes.position; for (let i = 0; i < u.count; i++) if (i < 14) u.setXY(i, (i % 7) * 36 / 64, i < 7 ? 0.5 : 0); else u.setXY(i, p.getX(i) / 64 + 0.5, 0.5 - p.getZ(i) / 64); }
  const mDrone = M.materialeSprite(E.drone, 32, 32), rc = (k) => [Math.floor(k / 16), k % 16];
  const punto = (k, su = 0) => { const [r, c] = rc(k), [x, z] = G.centro(r, c); return new THREE.Vector3(x, E.pianta().y(r, c) + su, z); };

  const quota = (d) => (OPERE.has(d.tipo) ? '' : (d.celle || [d.k]).map((k) => E.pianta().y(...rc(k))).join()); // l'altezza del pavimento sotto un'area o un doppione
  function crea(nome, d) {
    const o = { d, pezzi: [], sprite: [], nasce: 0 };
    if (d.tipo === 'siepe') { const s = E.creaSprite(mSiepe.si, 64, 64, 54, 2); s.gruppo.position.copy(punto(d.k)); o.sprite.push(s); o.corpo = s.m; }
    else if (d.tipo === 'guscio') { const s = E.creaSprite(mGuscio.si, 64, 64, 60, 2); s.gruppo.position.copy(punto(d.k)); o.sprite.push(s); o.corpo = s.m; }
    else if (d.tipo === 'schiuma') { const m = new THREE.Mesh(blocco, mBolle.si), p = punto(d.k); m.position.set(p.x, p.y - G.ALTO / 2, p.z); m.castShadow = m.receiveShadow = true; m.userData.cella = d.k; m.userData.condiviso = true; o.y = m.position.y; o.pezzi.push(m); o.corpo = m; }
    else if (d.tipo === 'doppione') { const f = E.info(d.id); if (!ologrammi.has(d.id)) ologrammi.set(d.id, M.materialeOlogramma(f.t, f.W, f.H, { uTempo: E.uni.uTempo })); const s = E.creaSprite(ologrammi.get(d.id), f.L, f.L, f.piede); s.gruppo.position.copy(punto(d.k)); s.m.renderOrder = 4; o.sprite.push(s); o.foglio = f; anello(o, d.k, d.sq); }
    else { // aree
      const l = d.celle.map(rc), col = E.colori[d.sq], c = new THREE.Mesh(G.contorno(E.pianta(), l, 3, 2), M.materialeLuce(col, 0.95)), f = new THREE.Mesh(G.riempimento(E.pianta(), l, 2), M.materialeLuce(d.tipo === 'lanterna' ? 0x7dffc4 : d.tipo === 'fioritura' ? 0x7ed28a : d.tipo === 'vapore' ? 0xffd9e6 : 0xd3f1ff, 0.13));
      for (const m of [c, f]) { m.renderOrder = 2; m.position.y = 0.5; o.pezzi.push(m); }
      if (mTerra[d.tipo]) d.celle.forEach((k) => { const m = new THREE.Mesh(piano, mTerra[d.tipo][k % 3]); m.userData.condiviso = true; m.position.copy(punto(k, 1.1)); m.renderOrder = 2; o.pezzi.push(m); });
      if (d.tipo === 'occhio') { // l'occhio sospeso sopra l'area, i segni di mira a terra e la linea che la spazza
        d.celle.forEach((k) => { const m = new THREE.Mesh(piano, mMira[+(k === d.k)]); m.userData.condiviso = true; m.position.copy(punto(k, 1.1)); m.renderOrder = 2; o.pezzi.push(m); });
        const v = new THREE.Mesh(new THREE.PlaneGeometry(70, 3).rotateX(-Math.PI / 2).translate(35, 0, 0), M.materialeLuce(0xffffff, 0.75)); v.position.copy(punto(d.k, 2)); v.renderOrder = 3; o.pezzi.push(v); o.spazza = v;
        const s = E.creaSprite(mOcchio, LENTE, LENTE, 16, 0); E.fotogramma(s, 5, 0, OCCHIO, 1); o.base = punto(d.k, 98); s.gruppo.position.copy(o.base); o.sprite.push(s);
      }
      if (d.tipo === 'lanterna') { const s = E.creaSprite(mDrone, 32, 32, 16, 0); o.base = punto(d.k, 96); s.gruppo.position.copy(o.base); o.sprite.push(s); }
    }
    o.quota = quota(d); o.pezzi.forEach((m) => E.scena.add(m)); cose.set(nome, o); return o;
  }
  function anello(o, k, sq) { const a = new THREE.Mesh(new THREE.RingGeometry(20, 22, 6, 1, Math.PI / 6), M.materialeLuce(E.colori[sq], 0.6)); a.rotation.x = -Math.PI / 2; a.position.copy(punto(k, 1)); a.renderOrder = 2; o.pezzi.push(a); }
  function togli(nome) { const o = cose.get(nome); cose.delete(nome); o.sprite.forEach(E.togliSprite); o.pezzi.forEach((m) => { E.scena.remove(m); if (!m.userData.condiviso) { m.geometry.dispose(); m.material.dispose(); } }); }
  const SCINTILLE = { siepe: [0x2f7d5e, 0x9fe6ff, 0xffffff], schiuma: [0xffffff, 0xd3e8f3], guscio: [0x7f9c74, 0xc6d8b8, 0x3f5a4a], doppione: [0x3ee0d0, 0xffffff], fioritura: [0x9fe6ff, 0xffffff, 0x7ed28a], lanterna: [0x7dffc4, 0xd8ffee], ignifuga: [0xffffff, 0xd3f1ff], occhio: [0xffffff, 0xc9d6e4, 0xc93a48], vapore: [0xffd9e6, 0xffffff] };
  function voci(p) {
    const l = new Map(); for (const [k, a] of p.pianta.aggiunte) l.set(`${a.tipo}/${k}/${a.i}`, { tipo: a.tipo, k, rotta: a.colpi > 0 });
    p.pedine.forEach((q, i) => { if (q.doppione >= 0) l.set(`doppione/${q.doppione}`, { tipo: 'doppione', k: q.doppione, sq: q.sq, id: q.id, i }); });
    for (const a of p.aree) l.set(`${a.tipo}/${a.k}/${a.i}${a.tipo === 'vapore' ? '/' + a.celle.join('.') : ''}`, // il vapore si allunga mentre Dulcie corre
      { tipo: a.tipo, k: a.k, celle: a.celle, sq: p.pedine[a.i].sq }); return l;
  }
  // porta l'arena allo stato della partita; restituisce vero se è cambiato qualcosa
  function aggiorna(p) {
    const l = p ? voci(p) : new Map(), P = E.pianta(); let cambia = false;
    for (const n of [...cose.keys()]) if (!l.has(n)) { const d = cose.get(n).d; if (p) for (const k of d.celle || [d.k]) E.fx().scintille(punto(k, d.celle ? 6 : 24), SCINTILLE[d.tipo], d.celle ? 5 : 26, 70, 3); togli(n); if (P.aggiunte.has(d.k) && OPERE.has(d.tipo)) P.togli(d.k); cambia = true; }
    for (const [n, d] of l) {
      let o = cose.get(n); if (!o) { if (OPERE.has(d.tipo)) P.aggiungi(d.k, d.tipo, p.pianta.aggiunte.get(d.k).i); o = crea(n, d); for (const k of d.celle || [d.k]) E.fx().scintille(punto(k, 8), SCINTILLE[d.tipo], d.celle ? 6 : 18, 60, 3); cambia = true; }
      if (o.corpo) { P.aggiunte.get(d.k).colpi = p.pianta.aggiunte.get(d.k).colpi; const m = ({ siepe: mSiepe, guscio: mGuscio }[d.tipo] || mBolle)[d.rotta ? 'rotta' : 'si']; if (o.corpo.material !== m) { o.corpo.material = m; cambia = true; } }
    }
    // il pavimento sotto è cambiato (un blocco di schiuma nato o rotto): area e doppione lo seguono, senza ricominciare da capo
    for (const [n, o] of [...cose]) if (o.quota !== quota(o.d)) { const { vive } = o, d = o.d; togli(n); Object.assign(crea(n, d), { vive, nasce: 1 }); cambia = true; }
    return cambia;
  }
  const SGUARDI = [0, 0, 1, 1, 0, 3, 2, 2, 0, 4, 5, 4]; // dove guarda l'occhio, mezzo secondo alla volta; poi batte la palpebra
  let conto = 0;
  function passo(dt, tempo) {
    conto += dt; const sbuffo = conto > 0.12; if (sbuffo) conto = 0;
    for (const o of cose.values()) {
      o.nasce = Math.min(1, o.nasce + dt * 3.2); const c = 1 - (1 - o.nasce) ** 3;
      if (o.d.tipo === 'schiuma') { o.corpo.scale.y = Math.max(0.02, c); o.corpo.position.y = o.y - G.ALTO / 2 * (1 - c); }
      else if (o.d.tipo === 'siepe') o.corpo.scale.set(c, c, 1); else if (o.d.tipo === 'guscio') o.corpo.scale.set(1.25 - 0.25 * c, 0.75 + 0.25 * c, 1); // si apre e si assesta
      else if (o.d.tipo === 'doppione') { const l = o.foglio.attesa; E.fotogramma(o.sprite[0], l[Math.floor(tempo * 5) % l.length], 0, o.foglio.colonne, o.foglio.righe); }
      else if (o.d.tipo === 'occhio') { o.sprite[0].gruppo.position.y = o.base.y + Math.sin(tempo * 1.8) * 4; o.vive = (o.vive || 0) + dt; const g = o.vive < 0.24 ? 5 - Math.floor(o.vive / 0.12) : SGUARDI[passoOcchio(o.vive)]; E.fotogramma(o.sprite[0], g, 0, OCCHIO, 1); o.spazza.rotation.y = -tempo * 1.5; }
      else if (o.d.tipo === 'vapore') { if (sbuffo) { const p = punto(o.d.celle[Math.floor(Math.random() * o.d.celle.length)], 6); p.x += (Math.random() - 0.5) * 40; p.z += (Math.random() - 0.5) * 40; E.fx().sbuffo(p, Math.random() < 0.4 ? 0xffd9e6 : 0xffffff); } }
      else if (o.d.tipo === 'lanterna') { o.sprite[0].gruppo.position.y = o.base.y + Math.sin(tempo * 2.2) * 5; if (sbuffo) { const k = o.d.celle[Math.floor(Math.random() * o.d.celle.length)], p = punto(k, 4); p.x += (Math.random() - 0.5) * 44; p.z += (Math.random() - 0.5) * 44; E.fx().sbuffo(p, Math.random() < 0.5 ? 0x7dffc4 : 0xd8ffee); } }
    }
  }
  function passoOcchio(t) { const g = (t - 0.24) % 4.8; return g < 4.5 ? Math.floor(g / 0.5) : 9 + Math.min(2, Math.floor((g - 4.5) / 0.1)); }
  return { aggiorna, passo, svuota: () => { for (const n of [...cose.keys()]) togli(n); }, blocchi: () => [...cose.values()].filter((o) => o.d.tipo === 'schiuma').map((o) => o.corpo), get quante() { return cose.size; }, nomi: () => [...cose.keys()] };
}
