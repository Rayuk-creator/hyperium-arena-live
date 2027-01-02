// Il «Consiglio»: la mossa che farebbe il computer Difficile al posto del giocatore, con il motivo. I motivi sono fatti dell'arena, controllati qui uno per uno; al massimo due.
// Senza grafica: gira anche in Node (tools/regole/prova_consiglio.mjs). Non cambia la partita e non tocca i dadi veri.
import { N, distanza } from '../regole/pianta.js';
import { ATTACCHI, BANDIERA, COSTO, altra } from '../regole/partita.js';
import { CAMPIONI } from '../regole/campioni.js';
import { confronta } from '../regole/dadi.js';
import { BUIO, SPONSOR } from '../regole/sponsor.js';
import { forza, pianifica, scegli } from '../regole/computer.js';
import { T, D, motivo, soggetto, virgola } from './lingua.js';

const rc = (k) => [Math.floor(k / N), k % N], cento = (v) => `${Math.round(v * 100)}%`, su100 = (v) => Math.max(1, Math.min(99, Math.round(v * 100))), nomi = (l) => l.join(', ');
// mentre si pensa i numeri a caso sono sempre gli stessi: chiedere due volte dà la stessa risposta, e i dadi veri non avanzano
const pensa = (p, f) => { const caso = p.caso; p.caso = () => 0.5; try { return f(); } finally { p.caso = caso; } };
const spostato = (p, i, k, f) => { const q = p.pedine[i], { r, c } = q; [q.r, q.c] = rc(k); try { return f(); } finally { Object.assign(q, { r, c }); } };
const nemici = (p, i) => p.pedine.map((q, j) => j).filter((j) => p.pedine[j].sq !== p.pedine[i].sq && p.pedine[j].r >= 0), amici = (p, i) => p.pedine.map((q, j) => j).filter((j) => j !== i && p.pedine[j].sq === p.pedine[i].sq && p.pedine[j].r >= 0);
const sottoTiro = (n) => (n === 1 ? T`1 avversario` : T`${n} avversari`);
// quanti avversari possono colpire i da dove sono adesso
const mirano = (p, i) => nemici(p, i).filter((j) => !p.tiro(j, i, true).no).length;
const lontano = (p, k, mete) => Math.min(...mete.map((x) => distanza(k, x)));

// perché conviene un attacco con il tiro t contro j
function perColpo(p, t, j) {
  const q = p.pedine[j], l = []; soggetto(q.id); if (t.scambio) return [T`il colpo va a vuoto, ma fa sparire il doppione`];
  l.push(t.ko >= 0.15 ? T`va a segno ${su100(t.prev.colpisce)} volte su 100, K.O. ${su100(t.ko)} su 100` : T`va a segno ${su100(t.prev.colpisce)} volte su 100, ${virgola(t.prev.media.toFixed(1))} danni in media`);
  if (p.porta(j)) l.push(T`ha la bandiera: se va K.O. la perde`); else { const piu = t.piu.filter(([, n]) => n > 0).map(([m]) => motivo(m)); if (piu.length) l.push(T`dadi in più: ${nomi(piu)}`); } return l;
}
// perché conviene spostare i nell'esagono k; resta: azioni che avanzano dopo
// lascia: la bandiera che porta resta dov'è (Riavvolgi)
function perPosto(p, i, k, resta, { attacchi = p.attiva === i ? p.attacchi : 0, lascia = false } = {}) {
  const q = p.pedine[i], sq = q.sq, k0 = p.cella(i), l = [], qui = (f) => spostato(p, i, k, f); soggetto(q.id);
  if (p.porta(i) && !lascia && p.stretto(i)) l.push(T`deve prima sganciarsi: ci riesce ${su100(p.tiroSgancio(i).riesce)} volte su 100`);
  if (p.porta(i)) { if (lascia) l.push(T`attenzione, la bandiera resta a terra`); else if (p.posti[sq].includes(k)) l.push(T`consegna la bandiera: ${BANDIERA.punti} punti`); else if (lontano(p, k, p.posti[sq]) < lontano(p, k0, p.posti[sq])) l.push(T`porta la bandiera più vicino a casa`); }
  else if (p.aTerra(k)) l.push(resta > 0 ? T`arriva sulla bandiera e può raccoglierla subito` : T`arriva sulla bandiera`);
  for (const z of Object.keys(p.zone)) { const prima = p.controllo(z), dopo = qui(() => p.controllo(z)); if (dopo === sq && prima !== sq) l.push(T`prende una zona: 1 punto a fine round, se la tieni`); else if (prima === altra(sq) && dopo !== prima) l.push(T`toglie una zona agli avversari`); }
  if (p.acceso(k)) l.push(T`assorbe il Nodus: 1 dado in più al prossimo attacco`);
  if (resta > 0 && attacchi < ATTACCHI) {
    const colpi = (mosso) => nemici(p, i).map((j) => ({ j, t: p.tiro(i, j, mosso) })).filter((x) => !x.t.no && !x.t.scambio).sort((a, b) => b.t.ko - a.t.ko || b.t.prev.media - a.t.prev.media), prima = colpi(p.attiva === i && p.mosso)[0], dopo = qui(() => colpi(true))[0];
    if (dopo && (!prima || dopo.t.prev.colpisce > prima.t.prev.colpisce + 0.08 || dopo.t.ko > prima.t.ko + 0.1)) l.push(T`da lì può colpire ${p.pedine[dopo.j].nome} (${cento(dopo.t.prev.colpisce)})`);
  }
  const prima = mirano(p, i), dopo = qui(() => mirano(p, i)); if (dopo < prima) l.push(dopo ? T`lì è sotto tiro di ${sottoTiro(dopo)} invece di ${prima}` : T`lì adesso è fuori tiro da tutti`);
  const lv = (x) => p.pianta.lv[Math.floor(x / N)][x % N]; if (q.ruolo === 'Cecchino' && lv(k) > lv(k0)) l.push(T`da più in alto tira 1 dado in più contro chi sta sotto`);
  if (l.length < 2) for (const b of p.bandiere) {
    if (b.k >= 0 && !p.aTerra(k) && distanza(k, b.k) < distanza(k0, b.k)) l.push(T`si avvicina alla bandiera`);
    else if (b.chi >= 0 && b.chi !== i) { const c = p.cella(b.chi); if (distanza(k, c) < distanza(k0, c)) l.push(p.pedine[b.chi].sq === sq ? T`resta vicino a chi porta la tua bandiera` : T`si avvicina a chi ha la bandiera`); }
  }
  if (!l.length) { const m = Object.keys(p.zone).filter((z) => p.controllo(z) !== sq).flatMap((z) => p.zone[z]); if (m.length && lontano(p, k, m) < lontano(p, k0, m)) l.push(T`si avvicina a una zona da prendere`); }
  if (!l.length && Object.values(p.zone).some((z) => z.includes(k))) l.push(T`resta dentro una zona`);
  return l.length ? l : [T`per il computer Difficile è il posto migliore che può raggiungere`];
}
// perché conviene un'abilità. Esportata per tools/regole/prova_specchio.mjs
export { perAbilita as perche };
function perAbilita(p, i, a) {
  const q = p.pedine[i], x = q[a.quale], o = p.opzioni(i, a.quale), g = o.scelte.get(a.k), v = a.j !== undefined && g.con ? g.con.get(a.j) : g, dentro = (l) => l.filter((j) => v.area?.includes(p.cella(j))), resta = (p.attiva === i ? p.azioni : p.azioniDi(i)) - (x.libera ? 0 : 1), nome = (j) => p.pedine[j].nome, l = [];
  if (v.colpi?.length > 1) return [T`colpisce ${v.colpi.length} nemici sulla stessa linea`, ...perColpo(p, v.t, v.j).slice(0, 1)];
  if (v.t) return perColpo(p, v.t, v.j);
  switch (x.id) {
    case 'muro': { const n = amici(p, i).filter((j) => p.pianta.aPortata(p.cella(i), p.cella(j))); return [n.length ? T`protegge dai colpi da lontano ${nomi(n.map(nome))}` : T`protegge chi gli starà accanto`]; }
    case 'zampe': { const n = nemici(p, i).filter((j) => p.pianta.aPortata(p.cella(i), p.cella(j))); return [T`nessuno potrà spostarlo`, ...(n.length ? [T`e per ${nomi(n.map(nome))} allontanarsi costa di più`] : [])]; }
    case 'contrappunto': return [T`va in Guardia`, T`il primo che lo attacca in mischia riceve subito un colpo`];
    case 'registrazione': return [T`${nome(v.j)} è al riparo: fino a fine round la sua copertura vale 1 dado in meno`];
    case 'siepe': case 'schiuma': return [T`mette un riparo tra i tuoi e chi mira da lontano`];
    case 'gel': if (v.j !== undefined) soggetto(p.pedine[v.j].id); return v.j === undefined ? [T`ridà ${v.ripara} di resistenza al riparo accanto`] : [v.cura && T`${nome(v.j)} recupera ${v.cura} Integrità`, p.pedine[v.j].radicato && (v.cura ? T`e non è più Radicato` : T`${nome(v.j)} non è più Radicato`)].filter(Boolean);
    case 'doppione': return [T`il prossimo attacco contro di lei andrà a vuoto`];
    case 'fioritura': { const n = dentro(nemici(p, i)).filter((j) => !p.pedine[j].radicato); return [n.length ? T`restano Radicati: ${nomi(n.map(nome))}` : T`chi entra lì resta Radicato`]; }
    case 'lanterna': { const n = dentro(amici(p, i).concat(i)).filter((j) => p.pedine[j].integrita < p.pedine[j].massimo); return [n.length ? T`1 Integrità subito a ${nomi(n.map(nome))}` : T`cura chi finisce lì l'attivazione`]; }
    case 'ignifuga': { const n = dentro(amici(p, i).concat(i)).filter((j) => p.pedine[j].radicato || p.pedine[j].registrato), m = dentro(nemici(p, i)); if (n.length) l.push(T`libera ${nomi(n.map(nome))}`); if (p.aree.some((y) => y.tipo !== 'ignifuga' && p.pedine[y.i].sq !== q.sq && (y.tipo === 'vapore' ? y.celle.some((c) => v.area.includes(c)) : v.area.includes(y.k)))) l.push(T`spegne un'area degli avversari`); const e = nemici(p, i).filter((j) => { const z = p.pedine[j]; return v.area.includes(z.doppione) || (v.area.includes(p.cella(j)) && (z.muro || z.zampe || z.contrappunto)); }); if (e.length) l.push(T`spegne gli effetti di ${nomi(e.map(nome))}`); if (m.length) l.push(T`lì dentro ${nomi(m.map(nome))} non può usare le abilità con la Vis`); return l.length ? l.slice(0, 2) : [T`spegne gli effetti degli avversari`]; }
    case 'occhio': return [T`il primo nemico che si muove lì riceve un colpo di fucile`];
    case 'riavvolgi': return [T`torna dove ha cominciato senza spendere azioni`, ...perPosto(p, i, a.k, resta, { lascia: true }).slice(0, 1)];
    case 'impulso': return [T`fa muovere ${nome(v.j)} senza spendere le sue azioni`, ...perPosto(p, v.j, a.k, 0).slice(0, 1)];
    case 'cambio': { // i fatti si contano con tutti e due già scambiati
      const j = v.j, z = p.pedine[j], k0 = p.cella(i), prima = [mirano(p, j), p.stretto(j)], casa = (k) => lontano(p, k, p.posti[q.sq]), gira = () => { [q.r, q.c, z.r, z.c] = [z.r, z.c, q.r, q.c]; }; gira(); const dopo = mirano(p, j); gira();
      if (p.porta(j) && p.posti[q.sq].includes(k0)) l.push(T`${nome(j)} consegna la bandiera: ${BANDIERA.punti} punti`); else if (prima[1]) l.push(T`${nome(j)} esce dall'accerchiamento senza tirare`); else if (p.porta(j) && casa(k0) < casa(a.k)) l.push(T`porta la bandiera più vicino a casa`); else if (dopo < prima[0]) l.push(dopo ? T`${nome(j)} resta sotto tiro di ${sottoTiro(dopo)} invece di ${prima[0]}` : T`${nome(j)} adesso è fuori tiro da tutti`);
      return [T`si scambia di posto con ${nome(j)}`, ...l.slice(0, 1)]; }
    case 'valzer': { const altro = p.attiva !== i || !p.puoSecondo() ? [...new Set([...o.scelte.values()].flatMap((z) => [...z.con.keys()]))].some((j) => j !== v.j) : false; soggetto(q.id); return [T`fa muovere ${nome(v.j)} senza spendere le sue azioni`, ...perPosto(p, v.j, a.k, 0).slice(0, 1), ...(altro ? [T`poi c'è un secondo ordine gratis per un altro alleato`] : [])].slice(0, 2); }
    case 'dama': { // i fatti si contano con tutti e due già scambiati
      const due = [v.x, v.j].map((y) => p.pedine[y]), gira = () => { [due[0].r, due[0].c, due[1].r, due[1].c] = [due[1].r, due[1].c, due[0].r, due[0].c]; }, casa = (k) => lontano(p, k, p.posti[q.sq]), prima = [v.x, v.j].map((y) => ({ y, da: p.cella(y), tiro: mirano(p, y), stretto: p.stretto(y) })); gira(); const dopo = prima.map(({ y }) => mirano(p, y)); gira();
      prima.forEach(({ y, da, tiro, stretto }, n) => { const va = prima[1 - n].da; if (p.porta(y) && p.posti[q.sq].includes(va)) l.push([0, T`${nome(y)} consegna la bandiera: ${BANDIERA.punti} punti`]); else if (stretto) l.push([1, T`${nome(y)} esce dall'accerchiamento senza tirare`]); else if (p.porta(y) && casa(va) < casa(da)) l.push([2, T`${nome(y)} porta la bandiera più vicino a casa`]); else if (dopo[n] < tiro) l.push([3, dopo[n] ? T`${nome(y)} resta sotto tiro di ${sottoTiro(dopo[n])} invece di ${tiro}` : T`${nome(y)} adesso è fuori tiro da tutti`]); });
      return [T`${nome(v.x)} e ${nome(v.j)} si scambiano di posto`, ...(l.length ? l.sort((a, b) => a[0] - b[0]).slice(0, 1).map((y) => y[1]) : [T`in due sono messi meglio così`])]; }
    case 'espressa': return [T`porta con sé ${nome(v.porta)}`, ...perPosto(p, i, a.k, resta).slice(0, 1)];
    case 'scia': return [...perPosto(p, i, a.k, resta).slice(0, 1), T`il vapore disturba i colpi da lontano`];
    case 'muta': return [q.radicato || q.registrato ? T`si libera dagli effetti nemici` : T`lascia dietro di sé un riparo`, ...perPosto(p, i, a.k, resta).slice(0, 1)];
    default: return perPosto(p, i, a.k, resta); // balzo, filo, scivolata, salto
  }
}
// quanti danni farebbe in media l'attacco in sospeso ritirando questi dadi
function mediaRitiro(p, sq, dadi) {
  const S = p.sospeso, mio = sq === p.pedine[S.i].sq, l = [...(mio ? S.A : S.D)], [a, b] = dadi; let s = 0, n = 0;
  for (let x = 1; x < 7; x++) for (let y = 1; y < (b === undefined ? 2 : 7); y++) { l[a] = x; if (b !== undefined) l[b] = y; s += (mio ? confronta(l, S.D, S.t.arma.critico) : confronta(S.A, l, S.t.arma.critico)).danno; n++; } return s / n;
}

// { a: l'azione consigliata, i: il campione (o -1), testo: che cosa fare, motivi: perché }. null se non è il momento
export function consiglia(p) {
  if (p.fase === 'fine') return null; const sq = p.turno, a = pensa(p, () => scegli(p, 'difficile'));
  if (p.fase === 'scelta') {
    const x = CAMPIONI[a.id], miei = p.scelti[sq].map((id) => CAMPIONI[id].ruolo), l = []; if (miei.length && !miei.includes(x.ruolo)) l.push(T`in squadra ti manca un ruolo: ${D(x.ruolo)}`);
    if (forza(a.id) >= 50) l.push(T`nelle prove tra computer vince ${forza(a.id)} partite su 100`); if (!l.length) l.push(T`tra quelli rimasti è il più adatto alla tua squadra`); return { a, i: -1, testo: T`prendi ${x.nome}`, motivi: l };
  }
  if (p.fase === 'sponsor') { // il computer sceglie quasi a caso: qui si consiglia solo quello che si può spiegare
    const tira = (s) => p.pedine.filter((q) => q.sq === s && q.armi[0].gittata > BUIO).length, preso = p.squadre[altra(sq)].sponsor, buio = tira(altra(sq)) - tira(sq) > 0 && preso !== 'noctelia', id = buio ? 'noctelia' : preso === 'frizzalume' ? 'tutelior' : 'frizzalume';
    return { a: { tipo: 'sponsor', id }, i: -1, testo: T`scegli ${SPONSOR[id].nome}`, motivi: [buio ? T`gli avversari che tirano da lontano sono ${tira(altra(sq))}, i tuoi ${tira(sq)}` : id === 'frizzalume' ? T`cura tutti i tuoi in una volta, senza dover scegliere un bersaglio` : T`un K.O. che vale doppio può decidere la partita`] };
  }
  if (p.fase === 'reazione') {
    const i = p.reazione.chi[0], j = p.reazione.i, t = p.tiroReazione(i, j), x = p.pedine[i], y = p.pedine[j]; if (a.si) return { a, i, testo: T`reagisci con ${x.nome}`, motivi: perColpo(p, t, j).slice(0, 1) };
    return { a, i, testo: T`lascia passare ${y.nome}`, motivi: [t.scambio ? T`ha un doppione: il colpo andrebbe a vuoto` : T`il colpo farebbe ${virgola(t.prev.media.toFixed(1))} danni in media: meglio tenere 3 azioni per ${x.nome}`] };
  }
  if (p.fase === 'ritiro') {
    const S = p.sospeso, ora = p.danniOra(), l = a.dadi; if (!l.length) return { a, i: S.i, testo: T`tieni i dadi`, motivi: [T`ritirare cambierebbe poco: l'Hype serve di più dopo`] };
    return { a, i: S.i, testo: l.length === 1 ? T`ritira 1 dado, quello segnato` : T`ritira i ${l.length} dadi segnati`, motivi: [S.k === undefined ? T`i danni passano da ${ora} a ${virgola(mediaRitiro(p, sq, l).toFixed(1))} in media` : T`la resistenza tolta passa da ${ora} a ${virgola(mediaRitiro(p, sq, l).toFixed(1))} in media`] };
  }
  if (p.fase === 'schieramento' || p.fase === 'rientro') {
    soggetto(p.pedine[a.i].id); const x = p.pedine[a.i], alto = p.fase === 'schieramento' && x.ruolo === 'Cecchino'; return { a, i: a.i, testo: p.fase === 'rientro' ? T`fai rientrare ${x.nome} da qui` : T`schiera ${x.nome} qui`, motivi: [alto ? (p.pianta.mappa.luogo === 'mercato-dei-canali' ? T`da qui arriva prima in cima a un'altana, dove tira meglio` : T`da qui arriva prima in cima a un'insegna, dove tira meglio`) : p.bandiere.length ? T`da qui arriva prima alla bandiera` : p.fase === 'schieramento' && x.ruolo === 'Bastione' ? T`da qui arriva prima alla zona centrale` : T`da qui arriva prima a una zona da prendere`] };
  }
  const i = a.tipo === 'attiva' ? a.i : p.attiva, b = a.tipo === 'attiva' ? pensa(p, () => pianifica(p, i)) : a, x = p.pedine[i], azioni = p.attiva === i ? p.azioni : p.azioniDi(i), dai = (testo, motivi) => ({ a: b, i, testo, motivi: motivi.slice(0, 2) }), k = b.k ?? b.r * N + b.c; soggetto(x.id);
  // è fermo su un Nodus acceso: la Vis per l'abilità gli arriva solo quando si attiva
  if (b.tipo === 'abilita' && p.attiva !== i && !p.opzioni(i, b.quale).scelte?.has(b.k)) return { a: { tipo: 'attiva', i }, i, testo: T`attiva ${x.nome}`, motivi: [T`è su un Nodus acceso: lo assorbe e può usare ${D(x[b.quale].nome)}`] };
  switch (b.tipo) {
    case 'muovi': return dai(T`muovi ${x.nome} nell'esagono indicato`, perPosto(p, i, k, azioni - (p.arrivi(i, 1).get(k)?.mosse ?? 1)));
    case 'passo': return dai(T`sposta ${x.nome} di 1 esagono, è gratis`, perPosto(p, i, k, azioni));
    case 'attacca': return dai(T`${x.nome} attacca ${p.pedine[b.j].nome}`, perColpo(p, p.bersagli(i).get(b.j) ?? p.tiro(i, b.j), b.j)); // bersagli: conta anche il Nodus che assorbe attivandosi
    case 'abilita': return dai(T`${x.nome} usa ${D(x[b.quale].nome)}`, perAbilita(p, i, b));
    case 'raccogli': return dai(T`${x.nome} raccoglie la bandiera`, [T`portata nel tuo schieramento vale ${BANDIERA.punti} punti`]);
    case 'passa': soggetto(p.pedine[b.j].id); return dai(T`${x.nome} passa la bandiera a ${p.pedine[b.j].nome}`, [T`è messo meglio per portarla a casa`]);
    case 'guardia': {
      const n = mirano(p, i); return dai(T`metti ${x.nome} in Guardia`, [n ? T`è sotto tiro di ${sottoTiro(n)}: tirerà 1 dado di difesa in più` : T`tirerà 1 dado di difesa in più`]);
    }
    case 'azione': {
      const dopo = pensa(p, () => { p.azioni++; try { return pianifica(p, i, 1); } finally { p.azioni--; } }), t = dopo.tipo === 'attacca' ? p.tiro(i, dopo.j) : null;
      return dai(T`spendi ${COSTO.azione} Hype per un'altra azione di ${x.nome}`, [t && !t.no ? T`può attaccare ancora ${p.pedine[dopo.j].nome} (${cento(t.prev.colpisce)})` : dopo.tipo === 'muovi' ? T`può andare in un posto migliore` : dopo.tipo === 'guardia' ? T`può mettersi in Guardia` : T`può fare ancora una mossa utile`]);
    }
    case 'colpo': {
      const id = p.squadre[sq].sponsor, feriti = p.pedine.filter((q) => q.sq === sq && q.r >= 0 && q.integrita < q.massimo).length;
      return dai(T`chiama lo sponsor: ${D(SPONSOR[id].colpo)}`, [id === 'frizzalume' ? (feriti === 1 ? T`uno dei tuoi recupera Integrità` : feriti ? T`${feriti} dei tuoi recuperano Integrità` : T`i tuoi recuperano Vis`) : id === 'noctelia' ? T`chi tira da lontano adesso è più pericoloso per te che per loro` : id === 'tutelior' ? T`${p.pedine[b.j].nome} rischia il K.O.: varrebbe 2 punti` : T`le casse riparano i tuoi da chi li ha sotto tiro`]);
    }
    default: return dai(T`chiudi l'attivazione di ${x.nome}`, [p.puoAzione() ? T`un'altra azione qui non varrebbe ${COSTO.azione} Hype` : azioni ? T`è già in Guardia e nel posto giusto` : T`ha finito le azioni`]);
  }
}
