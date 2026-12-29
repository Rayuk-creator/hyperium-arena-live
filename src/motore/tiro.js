// Il pannello del tiro: anteprima con probabilità, poi i dadi che rotolano, si annullano e danno il risultato.
import { confronta } from '../regole/dadi.js';
import { suona } from './suoni.js';
import { T, D, virgola } from './lingua.js';
const PUNTI = { 1: [[50, 50]], 2: [[27, 27], [73, 73]], 3: [[24, 24], [50, 50], [76, 76]], 4: [[27, 27], [73, 27], [27, 73], [73, 73]], 5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]], 6: [[27, 22], [73, 22], [27, 50], [73, 50], [27, 78], [73, 78]] };
const faccia = (n) => PUNTI[n].map(([x, y]) => `radial-gradient(circle at ${x}% ${y}%,currentColor 0 10%,transparent 12.5%)`).join(',');
const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; };
const cento = (v) => (v > 0 && v < 0.005 ? '<1%' : v < 1 && v > 0.995 ? '>99%' : Math.round(v * 100) + '%'), altra = (sq) => (sq === 'A' ? 'B' : 'A');
const motivi = (base, l) => `${base}${l.map(([m, n]) => `, ${D(m.toLowerCase())} ${n > 0 ? '+' : '−'}${Math.abs(n)}`).join('')}`;

export function pannelloTiro(casa) {
  let att = [], dif = [], fondo;
  function riga(nome, quanti, sq, perche) {
    const r = el('div', 'riga ' + sq), d = el('div', 'dadi'), l = Array.from({ length: quanti }, () => el('b')); d.append(...(quanti ? l : [el('span', '', T`nessuno`)])); r.append(el('strong', '', nome), d, el('small', '', perche)); return [r, l];
  }
  function anteprima(t, sq, { base, bersaglio }) {
    const [a] = riga(T`Attacco`, t.attacco, sq, motivi(T`${t.arma.dadi} base`, t.piu)), [b] = riga(T`Difesa`, t.difesa, altra(sq), bersaglio ? motivi(T`Guardia ${bersaglio.guardia}`, t.meno) : T`resistenza ${t.resta}`), n = el('div', 'numeri');
    const voci = [[cento(t.prev.colpisce), T`a segno`], [virgola(t.prev.media.toFixed(1)), T`danni medi`], [cento(t.ko), bersaglio ? 'K.O.' : T`si rompe`]]; if (bersaglio && ['spinta', 'trazione'].includes(t.arma.effetto)) voci.push([cento(t.arma.effetto === 'spinta' ? t.prev.critico : t.prev.colpisce), t.arma.effetto === 'spinta' ? T`spinta` : T`trazione`]);
    for (const [v, s] of voci) { const c = el('span'); c.append(el('b', '', v), s); n.append(c); } casa.replaceChildren(a, b, n);
  }
  // sganciarsi con la bandiera: un tiro solo, senza difesa
  const rigaSgancio = (dadi, serve, sq) => riga(T`Sgancio`, dadi, sq, T`Passo ${dadi}, servono ${serve} successi: 4, 5 o 6`);
  function anteprimaSgancio(t, sq) { const [a] = rigaSgancio(t.dadi, t.serve, sq), n = el('div', 'numeri'), c = el('span'); c.append(el('b', '', cento(t.riesce)), T`si sgancia`); n.append(c); casa.replaceChildren(a, n); }
  async function sgancia(e, sq, attesa) {
    const [a, l] = rigaSgancio(e.dadi.length, e.serve, sq); att = l; dif = []; fondo = el('p', 'esito', ' '); casa.replaceChildren(a, fondo); await rotola(l, e.dadi, attesa); casa.setAttribute('aria-label', T`Sgancio: ${e.dadi.join(', ')}`); await attesa(400); l.forEach((x, i) => { x.className = e.dadi[i] > 3 ? 'buono' : 'niente'; });
  }
  // quali dadi contano e quali si annullano: i 6 in difesa fermano prima i critici, poi i successi
  function segna(e) {
    for (const x of [...att, ...dif]) x.className = '';
    const ind = (l, f) => l.map((d, i) => [d, i]).filter(([d]) => f(d)).map(([, i]) => i), seiA = ind(e.A, (d) => d === 6), norA = ind(e.A, (d) => d === 4 || d === 5), via = [...seiA.slice(0, seiA.length - e.critici), ...norA.slice(0, norA.length - e.successi)];
    att.forEach((x, i) => { if (e.A[i] < 4) x.classList.add('niente'); else if (via.includes(i)) x.classList.add('annullato'); else x.classList.add(e.A[i] === 6 ? 'critico' : 'buono'); }); dif.forEach((x, i) => { x.classList.add(e.D[i] < 4 ? 'niente' : 'buono'); });
  }
  async function lancia(e, sq, attesa, guardia) {
    const [a, la] = riga(T`Attacco`, e.A.length, sq, motivi(T`${e.arma.dadi} base`, e.piu)), [b, lb] = riga(T`Difesa`, e.D.length, altra(sq), motivi(guardia, e.meno)); att = la; dif = lb; fondo = el('p', 'esito', ' '); casa.replaceChildren(a, b, fondo);
    await rotola([...att, ...dif], [...e.A, ...e.D], attesa); casa.setAttribute('aria-label', T`Attacco: ${e.A.join(', ')}. Difesa: ${e.D.join(', ') || T`nessun dado`}.`);
    await attesa(450); segna(e); if (e.critici) suona('critico'); await attesa(500);
  }
  // i dadi già tirati, senza farli rotolare: quando si riprende una partita ferma su un ritiro
  function fermi(e, sq, guardia) {
    const [a, la] = riga(T`Attacco`, e.A.length, sq, motivi(T`${e.arma.dadi} base`, e.piu)), [b, lb] = riga(T`Difesa`, e.D.length, altra(sq), motivi(guardia, e.meno)); att = la; dif = lb; fondo = el('p', 'esito', ' '); casa.replaceChildren(a, b, fondo); [...att, ...dif].forEach((x, i) => { x.style.backgroundImage = faccia([...e.A, ...e.D][i]); }); segna({ ...e, ...confronta(e.A, e.D, e.arma.critico) });
  }
  async function rotola(tutti, valori, attesa) {
    let ultimo = tutti.map(() => 0);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) for (let g = 0; g < 9; g++) { tutti.forEach((x, i) => { let n; do n = 1 + Math.floor(Math.random() * 6); while (n === ultimo[i]); ultimo[i] = n; x.style.backgroundImage = faccia(n); x.style.transform = `rotate(${(Math.random() - 0.5) * 50}deg) translateY(${-Math.random() * 7}px)`; }); suona('dado'); await attesa(65); }
    tutti.forEach((x, i) => { x.style.backgroundImage = faccia(valori[i]); x.style.transform = ''; }); if (tutti.length) suona('dadiFermi');
  }
  // ritiro con l'Hype: si toccano i propri dadi, al massimo quanti; scelti: quelli già segnati. cambia(lista) a ogni tocco
  function scegli(lato, scelti, quanti, cambia) {
    const l = lato === 'A' ? att : dif, s = [...scelti], mostra = () => { l.forEach((x, i) => { x.classList.toggle('scelto', s.includes(i)); x.setAttribute('aria-pressed', s.includes(i)); }); cambia([...s]); };
    l.forEach((x, i) => { x.classList.add('tocca'); x.tabIndex = 0; x.setAttribute('role', 'button'); x.setAttribute('aria-label', T`Dado ${i + 1}`); x.onclick = () => { const n = s.indexOf(i); if (n >= 0) s.splice(n, 1); else { if (s.length >= quanti) s.shift(); s.push(i); } mostra(); }; x.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); x.onclick(); } }; }); mostra();
  }
  function lascia() { for (const x of [...att, ...dif]) { x.classList.remove('tocca', 'scelto'); x.onclick = x.onkeydown = null; for (const a of ['tabindex', 'role', 'aria-label', 'aria-pressed']) x.removeAttribute(a); } }
  async function ritira(e, attesa) {
    lascia(); const l = e.lato === 'A' ? att : dif, x = e.dadi.map((i) => l[i]); x.forEach((d) => { d.className = 'rifatto'; }); await rotola(x, e.valori, attesa); await attesa(350); const r = confronta(e.A, e.D, e.critico); segna({ ...e, ...r }); if (r.critici) suona('critico'); await attesa(450); return r.danno;
  }
  function esito(testo, danno) { if (fondo) { fondo.textContent = testo; fondo.classList.toggle('si', danno > 0); } }
  return { anteprima, anteprimaSgancio, sgancia, lancia, fermi, esito, scegli, lascia, ritira };
}
