// Statistiche e armi dei campioni, dalle schede in docs/campioni/: gli 8 del lancio, Tibor Hask, Leander Sisk, Ysolde Kray, Dulcie Marr, Ordan-13, Ambrus e Odile
// Armi: critico = danni di un critico passato; fermo = +1 dado se non si è mosso; lontano = non si usa con un nemico adiacente;
// fuoco = +1 dado se il bersaglio è almeno a quella distanza; reazione = in Reazione non perde il dado; rincorsa = +1 dado se ha già usato Muovi (non in Reazione); solista = +1 dado se accanto al bersaglio non c'è nessun altro campione; abilità: base (1 azione) e tecno (1 azione + costo in Vis; libera: solo Vis, nessuna azione), gli effetti sono in abilita.js
// effetto: spinta (se passa un critico), trazione, radicato, passo (se fa almeno 1 danno)
export const CAMPIONI = {
  mastodonte: { nome: 'Okoro Varr', ruolo: 'Bastione', passo: 3, guardia: 3, integrita: 12, vis: 3, armi: [{ nome: "Mazza d'urto", dadi: 3, gittata: 1, effetto: 'spinta' }],
    base: { id: 'muro', nome: 'Muro di zanne' }, tecno: { id: 'carica', nome: 'Carica del Mastodonte', costo: 2 } },
  'lupo-rovente': { nome: 'Varek Sund', ruolo: 'Lama', passo: 5, guardia: 1, integrita: 8, vis: 3, armi: [{ nome: 'Asce termiche', dadi: 3, gittata: 1, critico: 2 }],
    base: { id: 'balzo', nome: 'Balzo del lupo' }, tecno: { id: 'fendente', nome: 'Fendente rovente', costo: 2 } },
  riavvolgitore: { nome: 'Reel-9', ruolo: 'Cecchino', passo: 4, guardia: 1, integrita: 7, vis: 3, armi: [{ nome: 'Fucile a bobina', dadi: 4, gittata: 8, fermo: true, lontano: true }, { nome: 'Calcio del fucile', dadi: 3, gittata: 1, reazione: true }],
    base: { id: 'registrazione', nome: 'Registrazione' }, tecno: { id: 'riavvolgi', nome: 'Riavvolgi', costo: 2, libera: true } },
  'vedova-di-seta': { nome: 'Vesna Thale', ruolo: 'Arcanista', passo: 4, guardia: 1, integrita: 9, vis: 3, armi: [{ nome: 'Filo uncinato', dadi: 3, gittata: 6, effetto: 'trazione' }],
    base: { id: 'filo', nome: "Filo d'ascesa" }, tecno: { id: 'doppione', nome: 'Doppione in scena', costo: 2 } },
  'serra-viva': { nome: 'Nerine Valk', ruolo: 'Arcanista', passo: 4, guardia: 1, integrita: 10, vis: 4, armi: [{ nome: 'Seme spinato', dadi: 3, gittata: 5, effetto: 'radicato' }],
    base: { id: 'siepe', nome: 'Siepe di neon' }, tecno: { id: 'fioritura', nome: 'Fioritura in diretta', costo: 2 } },
  'lanterna-palude': { nome: 'Ilka Moor', ruolo: 'Tecnico', passo: 4, guardia: 2, integrita: 8, vis: 3, armi: [{ nome: 'Lancia a gel', dadi: 3, gittata: 4 }],
    base: { id: 'gel', nome: 'Gel curativo' }, tecno: { id: 'lanterna', nome: 'Lanterna di vapore', costo: 2 } },
  'campana-di-schiuma': { nome: 'Thessa Mord', ruolo: 'Tecnico', passo: 4, guardia: 2, integrita: 9, vis: 3, armi: [{ nome: 'Getto a pressione', dadi: 3, gittata: 3, effetto: 'spinta' }],
    base: { id: 'schiuma', nome: 'Schiuma indurente' }, tecno: { id: 'ignifuga', nome: 'Schiuma ignifuga', costo: 2 } },
  controcorrente: { nome: 'Ren Kasuda', ruolo: 'Corridore', passo: 6, guardia: 1, integrita: 8, vis: 3, armi: [{ nome: 'Lame a pinna', dadi: 4, gittata: 1, effetto: 'passo' }],
    base: { id: 'scivolata', nome: 'Scivolata' }, tecno: { id: 'salto', nome: 'Salto della cascata', costo: 2 } },
  crisalide: { nome: 'Tibor Hask', ruolo: 'Bastione', passo: 4, guardia: 2, integrita: 12, vis: 3, armi: [{ nome: 'Spadone', dadi: 3, gittata: 1, reazione: true }],
    base: { id: 'zampe', nome: 'Zampe a terra' }, tecno: { id: 'muta', nome: 'Muta', costo: 2 } },
  cicala: { nome: 'Leander Sisk', ruolo: 'Lama', passo: 5, guardia: 2, integrita: 8, vis: 3, armi: [{ nome: 'Lama cantante', dadi: 3, gittata: 1, solista: true }],
    base: { id: 'contrappunto', nome: 'Contrappunto' }, tecno: { id: 'acuto', nome: 'Acuto', costo: 2 } },
  'occhio-cremisi': { nome: 'Ysolde Kray', ruolo: 'Cecchino', passo: 3, guardia: 2, integrita: 8, vis: 3, armi: [{ nome: 'Fucile ottico', dadi: 3, gittata: 8, fuoco: 5 }],
    base: { id: 'rifrazione', nome: 'Rifrazione' }, tecno: { id: 'occhio', nome: 'Occhio vigile', costo: 2 } },
  'scia-dolce': { nome: 'Dulcie Marr', ruolo: 'Corridore', passo: 5, guardia: 2, integrita: 8, vis: 3, armi: [{ nome: 'Stivalata', dadi: 3, gittata: 1, rincorsa: true }],
    base: { id: 'scia', nome: 'Scia di vapore' }, tecno: { id: 'espressa', nome: 'Consegna espressa', costo: 2 } },
  'colosso-innestato': { nome: 'Ordan-13', ruolo: 'Stratega', passo: 4, guardia: 2, integrita: 10, vis: 3, armi: [{ nome: 'Pugno a pistone', dadi: 3, gittata: 1 }],
    base: { id: 'impulso', nome: 'Impulso' }, tecno: { id: 'cambio', nome: 'Cambio della guardia', costo: 2 } },
  // una coppia, ma un campione solo: due figure sullo stesso esagono, una Integrità, un'attivazione
  'valzer-corazzato': { nome: 'Ambrus e Odile', ruolo: 'Stratega', passo: 4, guardia: 2, integrita: 10, vis: 3, armi: [{ nome: 'Presa volante', dadi: 3, gittata: 2 }],
    base: { id: 'valzer', nome: 'Passo a due' }, tecno: { id: 'dama', nome: 'Cambio di dama', costo: 2 } },
};
// il nome corto, per riquadri ed elenchi: «Okoro». Ambrus e Odile restano in due
export const corto = (nome) => (/ (e|&) /.test(nome) ? nome : nome.split(' ')[0]);
// quanti campioni dello stesso ruolo può avere una squadra: 2, ma 1 solo Bastione, 1 sola Lama e 1 solo Stratega (tra computer, Okoro e Tibor insieme vincevano il 60% delle partite, Varek e Leander il 61%)
export const quantiRuolo = (ruolo) => (['Bastione', 'Lama', 'Stratega'].includes(ruolo) ? 1 : 2);
// Campioni in preparazione, dalle schede in docs/campioni/nuovi/: le regole li conoscono, ma nel gioco non si vedono. Quando hanno gli sprite passano in CAMPIONI
export const NUOVI = {};
