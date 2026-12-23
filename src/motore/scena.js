// Quello che le abilità lasciano in arena: siepi, blocchi di schiuma, aree a terra, drone-lanterna, doppione.
// Segue lo stato della partita: aggiorna(p) mostra quello che c'è e toglie quello che non c'è più.
// La siepe intatta è di PixelLab (E.siepe); siepe rovinata, fiori e schiuma sono disegnati qui, a pixel, finché non ci sono i pezzi PixelLab.
import * as THREE from 'three';
import * as G from './geometria.js';
import * as M from './materiali.js';

const PALETTE = { siepe: ['#0d2a26', '#15403a', '#1f5c4c', '#2f7d5e'], fiori: ['#9fe6ff', '#ffffff', '#6fc4ec'], schiuma: ['#7fa3bd', '#a9c9dc', '#d3e8f3', '#f6fcff'] };
function tela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, (x, y, l, k, a = l) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), l, a); }); const t = M.textura(c); t.magFilter = t.minFilter = THREE.NearestFilter; return t; }
// disco a pixel, con luce dall'alto a sinistra
function palla(q, cx, cy, r, colori) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + 0.3) continue; const l = (-x - y) / (r * 1.5 || 1); q(cx + x, cy + y, 1, d > r - 0.7 ? colori[0] : l > 0.45 ? colori[3] : l > -0.25 ? colori[2] : colori[1]); } }
function fiore(q, x, y, i) { const k = PALETTE.fiori[i % 3]; q(x - 2, y - 1, 5, k, 3); q(x - 1, y - 2, 3, k, 5); q(x - 1, y + 2, 3, '#4b93b8', 1); q(x - 1, y - 1, 2, '#ffe27a'); }
const disegnaSiepe = (rovinata) => tela(56, 44, (g, q) => {
  for (let i = 0; i < 46; i++) { const a = G.caso(i, 1) * Math.PI * 2, d = Math.sqrt(G.caso(i, 2)); palla(q, 28 + Math.cos(a) * d * 21, 27 + Math.sin(a) * d * (rovinata ? 9 : 11) + (rovinata ? 4 : 0), 4 + Math.floor(G.caso(i, 3) * 3), PALETTE.siepe); }
  for (let i = 0; i < (rovinata ? 5 : 13); i++) { const a = G.caso(i, 5) * Math.PI * 2, d = Math.sqrt(G.caso(i, 6)); fiore(q, 28 + Math.round(Math.cos(a) * d * 21), 26 + Math.round(Math.sin(a) * d * 11) + (rovinata ? 4 : 0), i); }
  // contorno scuro
  const im = g.getImageData(0, 0, 56, 44), s = im.data.slice(), pieno = (x, y) => x >= 0 && y >= 0 && x < 56 && y < 44 && s[(y * 56 + x) * 4 + 3] > 0;
  for (let y = 0; y < 44; y++) for (let x = 0; x < 56; x++) if (!pieno(x, y) && (pieno(x - 1, y) || pieno(x + 1, y) || pieno(x, y - 1) || pieno(x, y + 1))) im.data.set([6, 18, 20, 255], (y * 56 + x) * 4); g.putImageData(im, 0, 0);
});
const dentroEsagono = (x, y, m) => { const a = Math.abs(x - 32), b = Math.abs(y - 37); return a < 32 - m && b < 37 - m - a * 0.577; };
const disegnaFiori = (v) => tela(64, 74, (g, q) => { for (let i = 0; i < 46; i++) { const x = Math.floor(G.caso(i, v, 1) * 60) + 2, y = Math.floor(G.caso(i, v, 2) * 70) + 2; if (!dentroEsagono(x, y, 6)) continue; if (i < 30) { q(x - 3, y, 6, PALETTE.siepe[2], 2); q(x - 1, y - 2, 3, PALETTE.siepe[3], 3); } else fiore(q, x, y, i); } });
const disegnaSchiumaTerra = (v) => tela(64, 74, (g, q) => { for (let i = 0; i < 130; i++) { const x = Math.floor(G.caso(i, v, 3) * 64), y = Math.floor(G.caso(i, v, 4) * 74), r = 1 + Math.floor(G.caso(i, v, 5) * 4); if (dentroEsagono(x, y, 5 + r)) palla(q, x, y, r, PALETTE.schiuma); } });
const disegnaBolle = (rovinata) => tela(64, 64, (g, q) => { q(0, 0, 64, PALETTE.schiuma[1]); for (let i = 0; i < 90; i++) { const x = Math.floor(G.caso(i, 7) * 64), y = Math.floor(G.caso(i, 8) * 64), r = 2 + Math.floor(G.caso(i, 9) * 6); for (const dx of [0, 64, -64]) for (const dy of [0, 64, -64]) palla(q, x + dx, y + dy, r, PALETTE.schiuma); } if (rovinata) for (let i = 0; i < 16; i++) { const x = Math.floor(G.caso(i, 11) * 64), y = Math.floor(G.caso(i, 12) * 64); q(x, y, 5, '#54758c', 2); q(x + 2, y + 1, 2, '#3f5c72', 5); } });

export function creaScena(E) { // E: scena, uni, fx(), pianta(), pedine(), creaSprite, togliSprite, fotogramma, foglio, info, colori, drone
  const cose = new Map(), t = { siepeRotta: disegnaSiepe(true), fiori: [1, 2, 3].map(disegnaFiori), schiuma: [1, 2, 3].map(disegnaSchiumaTerra), bolle: disegnaBolle(false), bolleRotte: disegnaBolle(true) };
  for (const x of [t.bolle, t.bolleRotte]) x.wrapS = x.wrapT = THREE.RepeatWrapping;
  const mSiepe = { si: M.materialeSprite(E.siepe, 64, 64), rotta: M.materialeSprite(t.siepeRotta, 56, 44) }; mSiepe.si.uniforms.luce.value.setScalar(1.1);
  const mBolle = { si: new THREE.MeshLambertMaterial({ map: t.bolle, emissive: 0xffffff, emissiveMap: t.bolle, emissiveIntensity: 0.22 }), rotta: new THREE.MeshLambertMaterial({ map: t.bolleRotte }) }, terra = (x) => new THREE.MeshBasicMaterial({ map: x, transparent: true, alphaTest: 0.5, depthWrite: false, side: THREE.DoubleSide, color: 0xd8dde6 });
  const mTerra = { fioritura: t.fiori.map(terra), ignifuga: t.schiuma.map(terra) }, piano = new THREE.PlaneGeometry(G.LARGO, 74).rotateX(-Math.PI / 2);
  const blocco = new THREE.CylinderGeometry(G.RAGGIO - 2.5, G.RAGGIO - 1, G.ALTO, 6, 1); { const u = blocco.attributes.uv; for (let i = 0; i < 14; i++) u.setXY(i, u.getX(i) * 4, u.getY(i) * 0.5); }
  const mDrone = M.materialeSprite(E.drone, 32, 32), rc = (k) => [Math.floor(k / 16), k % 16];
  const punto = (k, su = 0) => { const [r, c] = rc(k), [x, z] = G.centro(r, c); return new THREE.Vector3(x, E.pianta().y(r, c) + su, z); };

  function crea(nome, d) {
    const o = { d, pezzi: [], sprite: [], nasce: 0 };
    if (d.tipo === 'siepe') { const s = E.creaSprite(mSiepe.si, 64, 64, 54, 2); s.gruppo.position.copy(punto(d.k)); o.sprite.push(s); o.corpo = s.m; }
    else if (d.tipo === 'schiuma') { const m = new THREE.Mesh(blocco, mBolle.si), p = punto(d.k); m.position.set(p.x, p.y - G.ALTO / 2, p.z); m.castShadow = m.receiveShadow = true; m.userData.cella = d.k; m.userData.condiviso = true; o.y = m.position.y; o.pezzi.push(m); o.corpo = m; }
    else if (d.tipo === 'doppione') { const f = E.info(d.id), s = E.creaSprite(M.materialeOlogramma(f.t, f.W, f.H, { uTempo: E.uni.uTempo }), f.L, f.L, f.piede); s.gruppo.position.copy(punto(d.k)); s.m.renderOrder = 4; o.sprite.push(s); o.foglio = f; anello(o, d.k, d.sq); }
    else { // aree
      const l = d.celle.map(rc), col = E.colori[d.sq], c = new THREE.Mesh(G.contorno(E.pianta(), l, 3, 2), M.materialeLuce(col, 0.95)), f = new THREE.Mesh(G.riempimento(E.pianta(), l, 2), M.materialeLuce(d.tipo === 'lanterna' ? 0x7dffc4 : d.tipo === 'fioritura' ? 0x7ed28a : 0xd3f1ff, 0.13));
      for (const m of [c, f]) { m.renderOrder = 2; m.position.y = 0.5; o.pezzi.push(m); }
      if (mTerra[d.tipo]) d.celle.forEach((k) => { const m = new THREE.Mesh(piano, mTerra[d.tipo][k % 3]); m.userData.condiviso = true; m.position.copy(punto(k, 1.1)); m.renderOrder = 2; o.pezzi.push(m); });
      if (d.tipo === 'lanterna') { const s = E.creaSprite(mDrone, 32, 32, 16, 0); o.base = punto(d.k, 96); s.gruppo.position.copy(o.base); o.sprite.push(s); }
    }
    o.pezzi.forEach((m) => E.scena.add(m)); cose.set(nome, o); return o;
  }
  function anello(o, k, sq) { const a = new THREE.Mesh(new THREE.RingGeometry(20, 22, 6, 1, Math.PI / 6), M.materialeLuce(E.colori[sq], 0.6)); a.rotation.x = -Math.PI / 2; a.position.copy(punto(k, 1)); a.renderOrder = 2; o.pezzi.push(a); }
  function togli(nome) { const o = cose.get(nome); cose.delete(nome); o.sprite.forEach(E.togliSprite); o.pezzi.forEach((m) => { E.scena.remove(m); if (!m.userData.condiviso) { m.geometry.dispose(); m.material.dispose(); } }); }
  const SCINTILLE = { siepe: [0x2f7d5e, 0x9fe6ff, 0xffffff], schiuma: [0xffffff, 0xd3e8f3], doppione: [0x3ee0d0, 0xffffff], fioritura: [0x9fe6ff, 0xffffff, 0x7ed28a], lanterna: [0x7dffc4, 0xd8ffee], ignifuga: [0xffffff, 0xd3f1ff] };
  function voci(p) {
    const l = new Map(); for (const [k, a] of p.pianta.aggiunte) l.set(`${a.tipo}/${k}/${a.i}`, { tipo: a.tipo, k, rotta: a.colpi > 0 });
    p.pedine.forEach((q, i) => { if (q.doppione >= 0) l.set(`doppione/${q.doppione}`, { tipo: 'doppione', k: q.doppione, sq: q.sq, id: q.id, i }); });
    for (const a of p.aree) l.set(`${a.tipo}/${a.k}/${a.i}`, { tipo: a.tipo, k: a.k, celle: a.celle, sq: p.pedine[a.i].sq }); return l;
  }
  // porta l'arena allo stato della partita; restituisce vero se è cambiato qualcosa
  function aggiorna(p) {
    const l = p ? voci(p) : new Map(), P = E.pianta(); let cambia = false;
    for (const n of [...cose.keys()]) if (!l.has(n)) { const d = cose.get(n).d; if (p) for (const k of d.celle || [d.k]) E.fx().scintille(punto(k, d.celle ? 6 : 24), SCINTILLE[d.tipo], d.celle ? 5 : 26, 70, 3); togli(n); if (P.aggiunte.has(d.k) && (d.tipo === 'siepe' || d.tipo === 'schiuma')) P.togli(d.k); cambia = true; }
    for (const [n, d] of l) {
      let o = cose.get(n); if (!o) { if (d.tipo === 'siepe' || d.tipo === 'schiuma') P.aggiungi(d.k, d.tipo, p.pianta.aggiunte.get(d.k).i); o = crea(n, d); for (const k of d.celle || [d.k]) E.fx().scintille(punto(k, 8), SCINTILLE[d.tipo], d.celle ? 6 : 18, 60, 3); cambia = true; }
      if (o.corpo) { P.aggiunte.get(d.k).colpi = p.pianta.aggiunte.get(d.k).colpi; const m = (d.tipo === 'siepe' ? mSiepe : mBolle)[d.rotta ? 'rotta' : 'si']; if (o.corpo.material !== m) { o.corpo.material = m; cambia = true; } }
    }
    return cambia;
  }
  let conto = 0;
  function passo(dt, tempo) {
    conto += dt; const sbuffo = conto > 0.12; if (sbuffo) conto = 0;
    for (const o of cose.values()) {
      o.nasce = Math.min(1, o.nasce + dt * 3.2); const c = 1 - (1 - o.nasce) ** 3;
      if (o.d.tipo === 'schiuma') { o.corpo.scale.y = Math.max(0.02, c); o.corpo.position.y = o.y - G.ALTO / 2 * (1 - c); }
      else if (o.d.tipo === 'siepe') o.corpo.scale.set(c, c, 1);
      else if (o.d.tipo === 'doppione') { const l = o.foglio.attesa; E.fotogramma(o.sprite[0], l[Math.floor(tempo * 5) % l.length], 0, o.foglio.colonne, o.foglio.righe); }
      else if (o.d.tipo === 'lanterna') { o.sprite[0].gruppo.position.y = o.base.y + Math.sin(tempo * 2.2) * 5; if (sbuffo) { const k = o.d.celle[Math.floor(Math.random() * o.d.celle.length)], p = punto(k, 4); p.x += (Math.random() - 0.5) * 44; p.z += (Math.random() - 0.5) * 44; E.fx().sbuffo(p, Math.random() < 0.5 ? 0x7dffc4 : 0xd8ffee); } }
    }
  }
  return { aggiorna, passo, svuota: () => { for (const n of [...cose.keys()]) togli(n); }, blocchi: () => [...cose.values()].filter((o) => o.d.tipo === 'schiuma').map((o) => o.corpo), get quante() { return cose.size; }, nomi: () => [...cose.keys()] };
}
