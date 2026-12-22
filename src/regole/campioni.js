// Statistiche e armi degli 8 campioni del lancio, dalle schede in docs/campioni/
// Armi: critico = danni di un critico passato; fermo = +1 dado se non si è mosso; lontano = non si usa con un nemico adiacente;
// effetto: spinta (se passa un critico), trazione, radicato, passo (se fa almeno 1 danno)
export const CAMPIONI = {
  mastodonte: { nome: 'Okoro Varr', ruolo: 'Bastione', passo: 3, guardia: 3, integrita: 12, vis: 3, armi: [{ nome: "Mazza d'urto", dadi: 4, gittata: 1, effetto: 'spinta' }] },
  'lupo-rovente': { nome: 'Varek Sund', ruolo: 'Lama', passo: 5, guardia: 1, integrita: 9, vis: 3, armi: [{ nome: 'Asce termiche', dadi: 4, gittata: 1, critico: 2 }] },
  riavvolgitore: { nome: 'Reel-9', ruolo: 'Cecchino', passo: 4, guardia: 1, integrita: 7, vis: 3, armi: [{ nome: 'Fucile a bobina', dadi: 4, gittata: 8, fermo: true, lontano: true }, { nome: 'Calcio del fucile', dadi: 3, gittata: 1 }] },
  'vedova-di-seta': { nome: 'Vesna Thale', ruolo: 'Arcanista', passo: 4, guardia: 1, integrita: 8, vis: 3, armi: [{ nome: 'Filo uncinato', dadi: 3, gittata: 6, effetto: 'trazione' }] },
  'serra-viva': { nome: 'Nerine Valk', ruolo: 'Arcanista', passo: 4, guardia: 1, integrita: 8, vis: 4, armi: [{ nome: 'Seme spinato', dadi: 3, gittata: 5, effetto: 'radicato' }] },
  'lanterna-palude': { nome: 'Ilka Moor', ruolo: 'Tecnico', passo: 4, guardia: 2, integrita: 8, vis: 3, armi: [{ nome: 'Lancia a gel', dadi: 3, gittata: 4 }] },
  'campana-di-schiuma': { nome: 'Thessa Mord', ruolo: 'Tecnico', passo: 4, guardia: 2, integrita: 8, vis: 3, armi: [{ nome: 'Getto a pressione', dadi: 3, gittata: 3, effetto: 'spinta' }] },
  controcorrente: { nome: 'Ren Kasuda', ruolo: 'Corridore', passo: 6, guardia: 0, integrita: 6, vis: 3, armi: [{ nome: 'Lame a pinna', dadi: 3, gittata: 1, effetto: 'passo' }] },
};
