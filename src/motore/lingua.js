// La lingua del gioco: italiano (quello scritto nel codice) o inglese. Si sceglie dal menu e la pagina si ricarica.
// T`testo ${x}` traduce i testi scritti qui; D(testo) quelli che arrivano da regole e rete, che restano in italiano: così chi gioca online può avere una lingua diversa.
// Le traduzioni sono in inglese.js, con {0}, {1}… al posto dei valori. Controllo: node tools/lingua/controlla.mjs
import { EN } from './inglese.js';
import { PLURALI } from './plurali.js';

const DOVE = 'hyperium-lingua'; let scelta = null; try { scelta = localStorage.getItem(DOVE); } catch { /* niente memoria: vale la lingua del dispositivo */ }
const chiesta = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('lang');
export const lingua = [chiesta, scelta].find((x) => x === 'it' || x === 'en') || (/^it/i.test(globalThis.navigator?.language || 'it') ? 'it' : 'en');
export function cambiaLingua(l) { try { localStorage.setItem(DOVE, l); } catch { /* come sopra */ } const u = new URL(location.href); u.searchParams.delete('lang'); if (chiesta || !leggibile()) u.searchParams.set('lang', l); if (u.href === location.href) location.reload(); else location.replace(u.href); }
const leggibile = () => { try { return !!localStorage.getItem(DOVE); } catch { return false; } };
const inglese = lingua === 'en', riempi = (s, v) => s.replace(/\{(\d+)\}/g, (_, n) => v[n]);

// Ambrus e Odile sono in due: le frasi su di loro vanno al plurale (plurali.js). soggetto(id): di chi parlano, da qui in poi, le frasi che non lo nominano
export const COPPIA = 'valzer-corazzato', NOME_COPPIA = inglese ? 'Ambrus & Odile' : 'Ambrus e Odile'; let inDue = false; export const soggetto = (id) => { inDue = id === COPPIA; };
const plurale = (chi, v) => (chi === -1 ? inDue : Array.isArray(chi) ? v[chi[0]] === NOME_COPPIA || String(v[chi[0]]).includes(', ') : v[chi] === NOME_COPPIA);

export function T(pezzi, ...v) {
  const s = pezzi.map((x, i) => x + (i < v.length ? `{${i}}` : '')).join(''), p = PLURALI[s], due = p && plurale(p[0], v); return inglese ? riempi(due ? p[2] : EN[s] ?? s, v) : riempi(due ? p[1] : s, v).replace(/(^| )a Ambrus/g, '$1ad Ambrus');
}
export const L = (it, en) => (inglese ? en : it); // due testi affiancati, per il tutorial
export const virgola = (n) => (inglese ? String(n) : String(n).replace('.', ',')); // 1,5 in italiano, 1.5 in inglese
// modelli con valori dentro, dal più lungo: «Reel-9: servono 2 Vis, ne ha 1»
let modelli = null;
const prepara = () => Object.entries(EN).filter(([k]) => /\{\d\}/.test(k) && k.replace(/\{\d\}/g, '').trim().length > 6).sort((a, b) => b[0].length - a[0].length).map(([k, v]) => [new RegExp(`^${k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)')}$`), v, [...k.matchAll(/\{(\d)\}/g)].map((x) => +x[1])]);
export function D(s) {
  if (!inglese && typeof s === 'string' && s.startsWith('Cambio di dama: servono')) return s.replace(', ne ha ', ', ne hanno ');
  if (!inglese || typeof s !== 'string' || !s) return s; if (Object.hasOwn(EN, s)) return EN[s];
  for (const [re, v, n] of modelli ||= prepara()) { const m = re.exec(s); if (m) { const l = []; n.forEach((x, i) => { l[x] = D(m[i + 1]); }); return riempi(v, l); } }
  const i = s.indexOf(': '); return i > 0 ? `${D(s.slice(0, i))}: ${D(s.slice(i + 2))}` : s;
}
// il motivo di un dado in più o in meno, dentro una frase: iniziale minuscola, i nomi dei campioni restano com'erano («dietro Okoro Varr»)
export function motivo(m) { if (m.startsWith('Dietro ')) return T`dietro ${m.slice(7)}`; const giu = (s) => s[0].toLowerCase() + s.slice(1), b = giu(m), s = D(b); return s === b ? giu(D(m)) : s; }
// i testi scritti in index.html
export function traduciPagina() {
  document.documentElement.lang = lingua; if (!inglese) return;
  const g = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, (n) => (/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT));
  while (g.nextNode()) { const n = g.currentNode, s = n.nodeValue.trim(); if (Object.hasOwn(EN, s)) n.nodeValue = n.nodeValue.replace(s, () => EN[s]); }
  for (const a of ['title', 'aria-label']) for (const e of document.querySelectorAll(`[${a}]`)) { const s = e.getAttribute(a); if (Object.hasOwn(EN, s)) e.setAttribute(a, EN[s]); }
}
