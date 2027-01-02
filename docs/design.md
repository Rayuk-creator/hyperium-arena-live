# Hyperium: Arena Live — Documento di design

Copia del documento di design su Claude (versione del 20 dicembre 2026):
https://claude.ai/artifact/4rW8Q1oMdFjj5DbpBfwRLP

## Visione

Un torneo-spettacolo televisivo del futuro: due squadre di 4 campioni si sfidano in arene a più piani per fare punti con gli obiettivi, davanti a un pubblico che premia le giocate spettacolari. Il gioco si chiama Hyperium: Arena Live.

- **Genere:** tattico a turni a squadre in arene verticali, dove il pubblico in sala cambia l'andamento della partita.
- **Mondo:** città quasi cyberpunk (neon, ologrammi, megacorporazioni sponsor) con un pizzico di scienza e magia: la Vis, una forza tecnomagica che alimenta portali, campi di forza e alcune abilità.
- **Stile:** HD-2D pixel art, con personaggi sprite 2D in un'arena 3D illuminata (neon, bloom, ombre, profondità di campo).
- **Modalità:** contro l'IA e online contro un altro giocatore.
- **Piattaforme:** browser e app installabile, giocabile su smartphone e tablet.
- **Durata di una partita:** 5 round, circa 20–30 minuti.
- **Gioco nuovo**, non legato a Smokestack Symphony.

## L'arena

L'arena è una griglia di esagoni su 4 livelli d'altezza, con coperture che si rompono ed elementi tecnomagici che cambiano il campo durante la partita. Dimensione di partenza: 16 × 16 esagoni, da verificare con le prime partite di prova.

La disposizione di blocchi e oggetti è **casuale ma simmetrica** tra le squadre: ogni arena nasce da un seme, e online chi ospita invia solo quello. Fa eccezione il tutorial, che usa sempre la stessa pianta.

La prima arena è lo **Studio Zenit**, il set dello show sul tetto di un grattacielo: ambientazione, colori, pianta di «Prima serata» e pezzi da disegnare sono in [`arene/studio-zenit.md`](arene/studio-zenit.md). Le strutture (esagoni, coperture, maxischermi, console, portali) sono forme 3D con texture pixel; sono sprite solo campioni, Nucleo, Nodus, droni ed effetti.

La seconda arena è il **Mercato dei Canali** ([`arene/mercato-dei-canali.md`](arene/mercato-dei-canali.md)), in preparazione: entrare in acqua costa 1 di movimento in più, e al posto delle zone si gioca a **ruba bandiera**.

### Livelli

| Livello | Esempi | Note |
|---|---|---|
| 0 – Terra | Pavimento, strada | Zone di schieramento qui |
| 1 – Rialzo | Pedane, casse grandi | Si sale direttamente |
| 2 – Passerella | Ponti sospesi, balconi | Scale o rampe |
| 3 – Tetto | Torri, insegne giganti | Solo scale o ascensori |

- Salire di 1 livello costa 1 esagono di movimento in più. Più di 1 livello in un colpo solo richiede scale, rampe o ascensori.
- Scendere di 1 livello è gratis. Saltare giù di 2 o più livelli è possibile, ma il personaggio subisce 1 danno per ogni livello oltre il primo.
- Chi è più in alto del bersaglio di almeno 1 livello tira 1 dado d'attacco in più.

### Linea di vista

Si traccia dal centro dell'esagono di chi attacca al centro di quello del bersaglio. La bloccano muri, campi di forza attivi e i bordi dei livelli più alti; le coperture non la bloccano, proteggono chi ci sta dietro (vedi «Attacchi: precisazioni»). I personaggi non bloccano la vista ma possono dare copertura leggera.

### Coperture distruttibili

| Copertura | Bonus a chi si ripara | Resistenza | Quando si rompe |
|---|---|---|---|
| Vetrata, pannello olografico | +1 dado difesa | 1 | Sparisce |
| Cassa, distributore | +1 dado difesa | 3 | Diventa macerie (terreno difficile) |
| Muretto blindato | +2 dadi difesa | 5 | Diventa macerie |
| Maxischermo | Nessuno: è un muro | Indistruttibile | Non si rompe; blocca passaggio e vista |

Un attacco che manca il bersaglio dietro copertura toglie comunque 1 punto di resistenza alla copertura, se almeno un dado è un 6.

### Elementi tecnomagici

- **Portali:** coppie collegate. Entrare costa 1 esagono di movimento e si esce dall'altro portale.
- **Campi di forza:** muri di luce che bloccano passaggio e vista. Si accendono nei round pari e si spengono in quelli dispari.
- **Piattaforme mobili:** a fine round si spostano lungo un percorso fisso e portano con sé chi ci sta sopra.
- **Ascensori:** collegano livello 0 e livello 3 al costo di 2 esagoni di movimento.

## Sistema di dadi

Chi attacca e chi difende tirano un pool di d6: ogni successo d'attacco non annullato è 1 danno. Il gioco mostra sempre i dadi tirati e la probabilità prima di confermare un attacco.

### Risultati di ogni dado

| Faccia | In attacco | In difesa |
|---|---|---|
| 1–3 | Mancato | Niente |
| 4–5 | Successo | Annulla 1 successo normale |
| 6 | Critico | Annulla 1 critico, oppure 1 successo normale |

Un critico si annulla solo con un 6 in difesa. I 6 in difesa annullano prima i critici, poi i successi normali rimasti.

### Modificatori

- Altezza: +1 dado d'attacco a chi è più in alto di almeno 1 livello.
- Copertura: +1 o +2 dadi di difesa (vedi L'arena).
- Accerchiamento in mischia: +1 dado d'attacco per ogni altro alleato adiacente al bersaglio, massimo +2.
- «Adiacente» o «accanto», in tutte le regole: nell'esagono vicino e a 1 livello di differenza al massimo (`aPortata` in `src/regole/pianta.js`).
- Gittata lunga (oltre la gittata dell'arma, fino al doppio): −1 dado d'attacco.
- Guardia: +1 dado di difesa fino alla prossima attivazione del personaggio.
- Di sorpresa (Rifrazione e Occhio vigile di Ysolde): −1 dado di difesa.
- Limiti: i modificatori sommati valgono al massimo ±3 dadi; si tira sempre almeno 1 dado d'attacco.

### Danno atteso

Danno medio per attacco e probabilità di fare almeno 1 danno, calcolati con le regole sopra.

| Dadi attacco | Difesa 0 | Difesa 1 | Difesa 2 | Difesa 3 | Difesa 4 |
|---|---|---|---|---|---|
| 2 | 1,00 (75%) | 0,69 (56%) | 0,48 (41%) | 0,34 (30%) | 0,25 (22%) |
| 3 | 1,50 (88%) | 1,12 (73%) | 0,83 (58%) | 0,61 (46%) | 0,46 (36%) |
| 4 | 2,00 (94%) | 1,58 (84%) | 1,22 (72%) | 0,94 (60%) | 0,72 (49%) |
| 5 | 2,50 (97%) | 2,05 (91%) | 1,65 (82%) | 1,31 (72%) | 1,03 (61%) |
| 6 | 3,00 (98%) | 2,53 (95%) | 2,10 (89%) | 1,72 (81%) | 1,39 (71%) |

Con vite tra 6 e 12, servono in media 3–5 attacchi per mettere K.O. un personaggio: abbastanza da far contare le scelte tattiche.

## Statistiche e ruoli

Ogni campione ha 4 statistiche, 1 o 2 attacchi e 2 abilità: una base e una che consuma Vis, l'energia tecnomagica di colore giallo.

### Statistiche

| Statistica | Cosa misura | Valori tipici |
|---|---|---|
| Passo | Esagoni di movimento per azione | 3–6 |
| Guardia | Dadi di difesa | 0–3 |
| Integrità | Punti vita | 6–12 |
| Vis | Energia massima per le abilità tecnomagiche | 2–5 |

Ogni attacco ha i propri dadi (2–6) e una gittata in esagoni (1 = mischia).

### Vis

- Ogni campione inizia la partita con 1 Vis.
- Guadagna 1 Vis all'inizio di ogni sua attivazione, senza superare il massimo.
- **Nodus Resonans** (regola nuova del 23 dicembre 2026, sera, chiesta dall'utente: «rendiamo più utile il Nodus, non l'ho mai usato»): i cristalli viola, 4 per arena, tutti a terra (dal 25 dicembre 2026; prima 2 erano in cima alle insegne e non ci arrivava quasi nessuno). Chi durante la propria attivazione **si ferma** su un Nodus acceso lo assorbe subito, senza spendere azioni: **1 Vis** e la **Risonanza**, 1 dado in più al suo prossimo attacco. Poi il cristallo resta **spento fino al round dopo**.
  - Passarci sopra senza fermarsi non basta; ci si può fermare e ripartire con un'altra azione. Chi comincia l'attivazione su un Nodus acceso lo assorbe in quel momento.
  - La Risonanza resta finché non si usa, anche nei round dopo; vale anche in Reazione, con le abilità che attaccano e contro le coperture. Non si somma, e si perde con il K.O. Con la Vis al massimo resta solo il dado.
  - Prima dava 1 Vis a chi ci finiva l'attivazione: il computer ci andava 0,1 volte a partita. Provati anche 2 Vis e 2 dadi: usati quasi uguale, quindi resta la versione più semplice.
  - In 2400 partite tra computer, con i Nodus tutti a terra (25 dicembre 2026): Okoro 58%, Varek 57%, Ilka 50%, Reel-9 48%, Vesna 47%, Ren 47%, Thessa 44%, Nerine 41% (prima dei Nodus nuovi: Okoro 54, Varek 56, Ilka 50, Reel-9 48, Vesna 49, Ren 47, Thessa 47, Nerine 45). Nodus assorbiti a partita: circa 6 a Normale e 7 a Difficile. Poi corretto con il ritocco del 25 dicembre 2026 (sotto «Ruoli»). Misure: `tools/regole/misura_risorse.mjs`; valori in `NODUS`, `src/regole/partita.js`.

### Ruoli

| Ruolo | Compito | Profilo |
|---|---|---|
| Bastione | Tiene le zone e protegge gli alleati | Passo 3, Guardia 3, Integrità 12 (Tibor: Passo 4, Guardia 2) |
| Lama | Assalto in mischia, mette K.O. | Passo 5, Guardia 1, Integrità 8 |
| Cecchino | Colpisce da lontano, meglio se in alto | Passo 4, Guardia 1, Integrità 7 |
| Arcanista | Controlla il campo: spinte, barriere, portali | Passo 4, Guardia 1, Integrità 9 |
| Tecnico | Cura, hackera console, ripara coperture | Passo 4, Guardia 2, Integrità 8 |
| Corridore | Porta l'oggetto, raggiunge i tetti | Passo 6, Guardia 1, Integrità 8 |
| Stratega | Muove i compagni: Ordan prende il loro posto, Ambrus e Odile li dirigono da lontano (dal 30 dicembre 2026) | Passo 4, Guardia 2, Integrità 10 |

I profili sono punti di partenza, da ritoccare con le partite di prova. Ritocchi del 22 dicembre 2026, misurati su partite tra computer: Lama Integrità da 9 a 8, Arcanisti Integrità da 8 a 9, Corridore Guardia da 0 a 1 e Integrità da 6 a 8; armi e costi nelle schede. Una squadra può avere al massimo 2 campioni dello stesso ruolo, 1 solo Bastione, 1 sola Lama e 1 solo Stratega (25 dicembre 2026: Okoro e Tibor insieme vincevano il 60%; valore in `quantiRuolo`, `src/regole/campioni.js`).

**Ritocco del 25 dicembre 2026.** Principio dell'utente: è giusto che tra i campioni ci siano differenze, ma niente power creep. Quindi un ritocco compensa: quello che si dà a chi è indietro si toglie a chi è troppo forte, e il totale di danni, K.O. e punti a partita non deve salire.

- Okoro: Mazza d'urto da 4 a 3 dadi; la Carica del Mastodonte ne tira 1 in più, quindi resta a 4.
- Nerine: Integrità da 9 a 10. Thessa: Integrità da 8 a 9. Valgono solo per loro, non per il ruolo.
- Vittorie in 2200 partite tra computer: Varek 55%, Okoro 53%, Ilka 50%, Thessa 48%, Reel-9 47%, Vesna 47%, Ren 47%, Nerine 44% (prima da 41 a 58%).
- Controllo del power creep, 240 partite prima e dopo: danni 72,4 e 71,5, K.O. 6,8 e 6,4, punti 17,4 e 17,3 a partita.
- Provati e scartati: meno Integrità a Okoro (non cambia niente, va K.O. una volta ogni 100 partite), Guardia 2 a Okoro (resta al 57%), Integrità 7 a Varek (scende al 50%: superfluo).

**Con Tibor Hask (25 dicembre 2026).** 900 partite tra computer, al massimo 1 Bastione per squadra: Varek 56%, Okoro 54%, Ilka 52%, Vesna 49%, Reel-9 47%, Thessa 46%, Ren 46%, Tibor 46%, Nerine 45%. A partita danni 68,7, K.O. 6,0, punti 17,0: meno di prima, niente power creep. Chi prende il primo campione vince il 52%.

**Con Leander Sisk (25 dicembre 2026).** Al massimo 1 Bastione e 1 Lama per squadra (Varek e Leander insieme vincevano il 61%). Squadre scelte a turno, 1000 partite tra computer: Okoro 54%, Reel-9 53%, Ilka 52%, Varek 51%, Leander 49%, Thessa 48%, Vesna 48%, Tibor 47%, Nerine 47%, Ren 46%. A partita danni 70,6, K.O. 6,4, punti 17,4 (con 9 campioni, stessa misura: 71,1, 6,4, 17,5). Con le squadre a caso le differenze sono più larghe: numeri nella scheda di Leander.

**Con Ysolde Kray (26 dicembre 2026).** 1000 partite a turno con i voti finali: Varek 55%, Okoro 52%, Thessa 51%, Ren 50%, Nerine 49%, Reel-9 48%, Ilka 48%, Tibor 48%, Vesna 46%, Leander 43%, Ysolde 41%. A partita danni 71,9, K.O. 6,7, punti 17,7. Le percentuali cambiano anche di 10 punti secondo come si formano le squadre: tutte le misure nella scheda di Ysolde. Con Integrità 8 invece di 7 (deciso dall'utente, applicato): 46% a turno e 47% con le squadre a caso, danni, K.O. e punti a partita invariati. Poi Rifrazione e Occhio vigile «di sorpresa» (1 dado di difesa in meno, chiesto dall'utente): 49% a turno, 44% a caso, danni 72,1 e 67,2, K.O. 6,7 e 6,0: niente power creep.

### Campioni del lancio

Gli 8 campioni del lancio sono reinterpretazioni originali di concept di riferimento, adattati al mondo di Hyperium. Le schede complete sono in [`campioni/`](campioni/).

| Campione (provvisorio) | Ruolo | Idea | Scheda |
|---|---|---|---|
| Guerriero delle zanne | Bastione | Piastre di bio-ceramica da creature di laboratorio, mazza con generatore d'urto | [Okoro Varr, «il Mastodonte»](campioni/01-bastione-mastodonte.md) |
| Barbaro dell'ascia | Lama | Ascia a lama termica, pelliccia sintetica, elmo-lupo con visore; più magro e agile del riferimento | [Varek Sund, «il Lupo Rovente»](campioni/02-lama-lupo-rovente.md) |
| Robot retro-audio | Cecchino | Automa da studio di registrazione, fucile a bobina, riavvolge la propria attivazione | [Reel-9, «il Riavvolgitore»](campioni/03-cecchino-riavvolgitore.md) |
| Dama ragno | Arcanista | Diva ispirata al ragno pavone, fili che tirano i nemici, salti sui livelli alti, doppione olografico | [Vesna Thale, «la Vedova di Seta»](campioni/04-arcanista-vedova-di-seta.md) |
| Strega dei fiori | Arcanista | Botanica con serra portatile, lanciasemi che rallenta, siepi di fiori come coperture | [Nerine Valk, «la Serra Viva»](campioni/05-arcanista-serra-viva.md) |
| Guaritrice della palude | Tecnico | Serbatoio di gel curativo, lancia a gel, drone-lanterna di vapore medico, ripara coperture | [Ilka Moor, «la Lanterna della Palude»](campioni/06-tecnico-lanterna-palude.md) |
| Medusa pompiere | Tecnico | Lancia di schiuma che crea coperture e spegne effetti nemici | [Thessa Mord, «la Campana di Schiuma»](campioni/07-tecnico-campana-di-schiuma.md) |
| Tuta koi | Corridore | Tuta fluida bianca e rossa, casco a testa di carpa, scivola tra gli avversari, salta sui tetti, porta il Nucleo nei portali | [Ren Kasuda, «il Controcorrente»](campioni/08-corridore-controcorrente.md) |

Primo campione aggiunto dopo il lancio: il **vecchio spadaccino in armatura da bruco**, secondo Bastione, [Tibor Hask, «la Crisalide»](campioni/09-bastione-crisalide.md).

Secondo: la **cicala d'argento**, seconda Lama, [Leander Sisk, «la Cicala d'Argento»](campioni/10-lama-cicala.md).

Terza: la **guerriera rossa**, secondo Cecchino, [Ysolde Kray, «l'Occhio Cremisi»](campioni/11-cecchino-occhio-cremisi.md).

**Con Ordan-13 (30 dicembre 2026).** Tredicesimo campione e primo Stratega, [Ordan-13, «il Colosso Innestato»](campioni/13-stratega-colosso-innestato.md): in 1000 partite vince il 52%; danni −2%, K.O. −3%, punti uguali.

**Con Ambrus e Odile (1 gennaio 2027, pubblicati il 2 gennaio).** Quattordicesimo campione e secondo Stratega, [Ambrus e Odile Fenn, «il Valzer Corazzato»](campioni/14-stratega-valzer-corazzato.md): due figure, un campione solo. Vincono il 46-47%; danni −1%, K.O. −3%, punti −2%.

Campioni per gli aggiornamenti: il **samurai-armatura** (sprite PixelLab 96 × 96 già fatto, con camminata in 8 direzioni) e il **mietitore d'ossa** (come Bastione).

## Scelta della squadra

Decisa dall'utente il 22 dicembre 2026: a turno, finché ogni squadra ha 4 campioni. Nessun campione sta in tutte e due le squadre; al massimo 2 dello stesso ruolo, e 1 solo Bastione, 1 sola Lama e 1 solo Stratega.

- **Un campione a testa (deciso dall'utente dopo la prova, 22 dicembre 2026):** comincia la squadra estratta a sorte, poi si alternano. Sostituisce l'ordine 1-2-2-2-1, provato per un po'. La squadra estratta schiera anche per prima; l'altra sceglie per prima lo sponsor e apre il round 1.
- **Ultimo campione:** con 14 campioni se ne scelgono 8 e 6 restano fuori (con 8 l'ultimo andava da solo a chi mancava).
- **A caso:** dal menu si possono ancora avere le squadre a caso, per partite veloci.
- **Computer:** preferisce i campioni che vincono di più e ruoli diversi, con un po' di caso.
- **Equilibrio:** a parità di semi, 720 partite tra computer Difficile, chi prende il primo campione vince il 57% con un campione a testa e il 55% con 1-2-2-2-1: differenza dentro l'incertezza (circa ±4 punti). Resta un vantaggio per chi comincia.

## Schieramento

Lo schieramento è manuale: ogni giocatore sceglie dove mettere i propri campioni, dentro gli esagoni di schieramento della sua squadra (12 nella pianta «Prima serata»).

1. **Chi comincia:** si tira a sorte la squadra che schiera per prima.
2. **A turno:** le squadre piazzano un campione alla volta (A, B, A, B…), così ognuna può rispondere alle scelte dell'altra: un Cecchino davanti alla propria insegna, un Bastione verso la zona che l'avversario sembra voler prendere.
3. **Compenso:** il round 1 lo apre la squadra che ha schierato per seconda (vedi «Struttura del round»).
4. **Comandi:** si tocca un campione, poi un esagono di schieramento libero; finché non si conferma si può spostare. Online si invia solo la scelta, come per le altre azioni.
5. **IA:** schiera in base ai ruoli e alla pianta, per esempio il Cecchino vicino alla scala dell'insegna, il Corridore verso il Nucleo, il Bastione verso la zona più contesa, e risponde ai campioni già piazzati dall'avversario. Ai livelli di difficoltà più bassi sceglie in modo più semplice.

### Rientro dopo il K.O.

- A fine round ogni giocatore rimette i propri campioni K.O. in un esagono libero del proprio schieramento, a scelta.
- Se entrambe le squadre hanno campioni da far rientrare, piazza prima la squadra con più punti (in parità, quella con più Hype; poi a caso): l'altra, che è in svantaggio, vede la mossa e risponde.
- Se nello schieramento non ci sono esagoni liberi (per esempio perché ci sono entrati gli avversari), il campione rientra nell'esagono libero più vicino allo schieramento, a scelta del giocatore.

## Struttura del round

Una partita è una puntata dello show divisa in 5 round. In ogni round ogni campione si attiva una volta, alternando le squadre.

1. **Chi comincia:** automatico, nessuno lo sceglie (deciso dall'utente il 22 dicembre 2026). Il round 1 lo apre la squadra che ha schierato per seconda, poi le squadre si alternano a ogni round.
2. **Attivazioni:** le squadre si alternano e attivano un campione a testa. Ogni campione attivato ha 3 azioni.
3. **Fine round:** si contano i punti delle zone, l'arena cambia (campi di forza, piattaforme mobili) e rientrano i campioni K.O.

### Hype

L'Hype è il favore del pubblico. Ogni squadra ne accumula fino a 10, partendo da 0.

| Come si guadagna | Hype |
|---|---|
| Critico non annullato | +1 |
| Attacco dall'alto di 2 o più livelli | +1 |
| Mettere K.O. un avversario | +2 |
| Conquistare una console o consegnare l'oggetto | +2 |
| Rompere una copertura con un avversario dietro | +1 |

| Come si spende | Costo |
|---|---|
| Ritirare fino a 2 dadi propri (attacco o difesa) | 2 |
| Un'azione in più per il campione attivo | 3 |
| Colpo di scena dello sponsor | 4 |

#### Hype: precisazioni (22 dicembre 2026, provate dall'utente: la richiesta di ritiro e l'azione in più vanno bene così)

Regole nel gioco: `src/regole/partita.js`. Dove questa pagina non diceva abbastanza ho scelto così:

- **Critici:** ogni critico che passa vale 1, anche in Reazione. Non contano i critici contro una copertura.
- **Dall'alto:** conta l'attacco, anche se va a vuoto. Contro una copertura e contro il doppione no.
- **Copertura con un avversario dietro:** l'avversario è in un esagono accanto alla copertura, più lontano di lei da chi colpisce. Vale anche se la sfonda la Carica.
- **Ritiro:** si decide dopo aver visto i dadi e prima del colpo. Decide prima chi attacca, poi chi difende, una volta a testa per attacco. Vale per attacchi, Reazioni e colpi alle coperture. Si tiene il nuovo risultato. Il gioco lo chiede solo se si hanno 2 Hype e il ritiro può cambiare i danni.
- **Azione in più:** una volta per attivazione, anche dopo aver finito le 3 azioni: in quel caso l'attivazione resta aperta finché non si sceglie. Gli attacchi restano al massimo 2.
- **Oltre 10** l'Hype si perde. Quello avanzato decide le parità, come già scritto.
- **Mancano** console e Nucleo (non ci sono in «Prima serata»).

### Sponsor e colpi di scena

Gli sponsor sono megacorporazioni del mondo di gioco, tutte inventate. Confermati dall'utente il 22 dicembre 2026: i quattro sponsor qui sotto, e le due squadre non possono avere lo stesso. Regole nel gioco: `src/regole/sponsor.js`.

- **Scelta:** prima dello schieramento, uno a squadra. Sceglie per prima la squadra che schiera per seconda.
- **Uso:** una volta a partita, 4 Hype, durante l'attivazione di un proprio campione (anche dopo l'ultima azione), senza spendere azioni.

| Sponsor | Settore | Colpo di scena | Effetto |
|---|---|---|---|
| Zefirax | Consegne con i droni | Pioggia di pacchi | Fino a 3 casse normali (+1 dado di difesa, resistenza 3) in esagoni liberi, entro 2 esagoni da un punto a scelta |
| Noctelia | Energia elettrica | Blackout in sala | Fino a fine round nessuno, nemmeno chi lo usa, colpisce oltre 3 esagoni |
| Fizzalume | Bibite luminose | Pausa pubblicitaria | I propri campioni in campo recuperano 1 Integrità e 1 Vis e non sono più Radicati |
| Tutelior | Polizze per campioni | Premio assicurato | Si sceglie un avversario: se va K.O. entro fine round vale 2 punti invece di 1 |

#### Sponsor: precisazioni (provate dall'utente il 22 dicembre 2026: li userebbe tutti e quattro)

- **Casse:** se ne possono calare anche 1 o 2. Mai su campioni, Nodus, scale, coperture o macerie; sulle zone sì. Non possono chiudere un passaggio se non resta un'altra strada, contando anche l'arena senza siepi, gusci e blocchi di schiuma, che prima o poi spariscono. Rotte, diventano macerie.
- **Blackout:** vale anche per i colpi alle coperture; non tocca le abilità che non attaccano. La mischia e la Carica restano possibili.
- **Premio:** vale comunque l'avversario vada K.O., anche per una caduta. I 2 Hype del K.O. restano 2.
- **Equilibrio:** in 720 partite tra computer, con tutte le coppie di sponsor, vincono Fizzalume 53%, Tutelior 52%, Noctelia 48%, Zefirax 48% (incertezza ±5 punti). Il computer usa le casse solo per ripararsi, non per sbarrare la strada.
- **Altri sponsor:** uno sponsor nuovo si aggiunge in `sponsor.js`, con il suo marchio (regole in `assets/sponsor/STATO.md`).

## Azioni

Ogni campione attivato spende 3 azioni, in qualsiasi ordine. La stessa azione si può ripetere, tranne l'attacco, che si fa al massimo 2 volte per attivazione.

| Azione | Costo | Effetto |
|---|---|---|
| Muovi | 1 | Fino a Passo esagoni |
| Attacca | 1 | Un attacco con un'arma; massimo 2 per attivazione |
| Abilità base | 1 | Effetto dell'abilità; una volta per attivazione |
| Abilità tecnomagica | 1 + Vis | Spende la Vis indicata; una volta per attivazione |
| Interagisci | 1 | Raccogliere o passare l'oggetto, hackerare una console, usare un ascensore |
| Guardia | 1 | +1 dado di difesa fino alla prossima attivazione |

### Movimento: precisazioni per il primo turno giocabile (confermate il 22 dicembre 2026)

- Si passa attraverso gli alleati, non attraverso i nemici; ci si ferma solo su un esagono libero.
- Scendere dalla scala non fa danni; saltare giù sì, come da regole di caduta. A parità di azioni il gioco propone il percorso con meno danno.
- I salti che manderebbero K.O. il campione non vengono proposti.
- Chi comincia il round è automatico: vedi «Struttura del round».
- Il campione scelto si può cambiare finché non fa la prima azione.
- Squadre: vedi «Scelta della squadra».

### Attacchi: precisazioni (22 dicembre 2026)

Confermate dall'utente il 22 dicembre 2026: colpire apposta una copertura, il muretto che non ferma la vista, la mischia fino a 1 livello di differenza, le macerie che costano 1 di movimento in più. Le altre sono scelte fatte dove questo documento non diceva abbastanza, da rivedere giocando.

- **Vista:** il colpo passa all'altezza del petto (1,5 livelli sopra il pavimento) di chi attacca e del bersaglio. Lo fermano i maxischermi e gli esagoni più alti della linea: un rialzo di 1 livello non copre, uno di 2 sì. Dal 28 dicembre 2026 conta la **linea vera** (vedi «Fisica di ostacoli e movimenti»): tutti gli esagoni che attraversa davvero, e il pannello del maxischermo, non tutto il suo esagono. Se la linea corre sul bordo tra due esagoni, basta che un lato sia libero. Chi vede è sempre visto.
- **Coperture:** nessuna ferma la vista, nemmeno il muretto (altrimenti i suoi +2 dadi non servirebbero mai). Proteggono solo se stanno nell'esagono subito prima del bersaglio, non più in basso di lui. Vale la migliore, non si sommano. Un campione in mezzo vale come copertura leggera (+1). Per il blocco di schiuma conta il piano su cui poggia, come per una cassa (corretto il 23 dicembre 2026: prima riparava anche chi stava 1 livello più in alto e dal piano di sotto non si poteva colpire in mischia).
- **Colpire apposta una copertura (regola nuova):** costa un attacco, nessun dado di difesa, ogni danno toglie 1 punto di resistenza; gli effetti dell'arma non valgono. Serve perché con la sola regola del 6 le coperture quasi non si rompono: 4 in 400 partite di prova. La regola del 6 resta.
- **Macerie:** entrarci costa 1 di movimento in più.
- **Mischia:** si arriva a 1 livello di differenza, non di più; niente gittata lunga. L'accerchiamento conta solo in mischia.
- **Modificatori:** il massimo di ±3 vale separato per attacco e difesa.
- **Spinta e trazione:** per tutti come nella scheda di Thessa: mai in salita, ci si ferma davanti a un esagono occupato o bloccato, giù da un bordo valgono le cadute. Una caduta che manda K.O. dà il punto.
- **K.O.:** 1 punto e 2 Hype subito; chi arriva a 15 punti vince in quel momento. L'Hype completo è descritto in «Hype: precisazioni».
- **Rientro:** piazza prima la squadra in vantaggio. Dopo l'ultimo round non si rientra.

### Reazione

Una volta per round, quando un nemico entra in un esagono adiacente, un campione non ancora attivato può fare un attacco in mischia gratuito con 1 dado in meno. Dopo la reazione, quel campione si attiva con 2 azioni invece di 3.

#### Reazione e abilità: precisazioni (22 dicembre 2026, da confermare)

Regole nel gioco: `src/regole/partita.js` e `src/regole/abilita.js`. Confermati dall'utente il 22 dicembre 2026: chi reagisce e lo scambio automatico del doppione. Per il resto, dove le schede non dicevano abbastanza, ho scelto così:

- **Chi reagisce (confermato):** solo chi ha un'arma da mischia (Okoro, Tibor, Varek, Leander, Reel-9 con il calcio, Ren, Dulcie, Ordan-13), non ancora attivato, a 1 livello di differenza al massimo.
- **Quando:** a ogni passo di un Muovi o della Carica che entra in un esagono accanto, anche arrivando da un altro esagono accanto. Non la provocano spinte, trazioni e lo spostamento gratis di Ren. Balzo, Filo d'ascesa, Scivolata, Salto e Riavvolgi non la provocano, come da scheda.
- **Come va:** il movimento si ferma e decide la squadra di chi può reagire. Se il bersaglio viene spostato, il suo movimento finisce lì; se no riprende. Chi lascia passare non viene più interpellato per quel movimento.
- **Lame a pinna in Reazione:** niente spostamento gratis di Ren.
- **Percorsi:** a parità di azioni e di danno il gioco propone quello senza Reazioni, e avvisa se qualcuno può reagire.
- **Radicato:** se lo si diventa durante la propria attivazione (entrando in una Fioritura) dura fino alla fine di quella dopo.
- **Balzo del lupo:** 1 livello di differenza al massimo, a ogni passo e tra partenza e arrivo. **Filo d'ascesa:** al massimo 2 livelli sopra la partenza.
- **Muro di zanne:** vale per i colpi da più di 1 esagono; Okoro non protegge sé stesso.
- **Registrazione:** toglie il dado anche al campione in mezzo che fa da copertura leggera.
- **Siepi e blocchi di schiuma:** non si creano su Nodus e scale; sulle macerie sì. Il blocco è sia gradino sia copertura e non ferma mai la vista.
- **Doppione:** gli alleati ci passano attraverso ma non si fermano; i nemici no. Lo scambio è automatico al primo attacco (confermato), anche se è una Reazione.
- **Carica:** si sceglie il nemico; il gioco propone l'arrivo con più dadi, poi il più vicino. Muove almeno di 1 esagono. Se finisce su un Nodus acceso lo assorbe alla fine dell'azione, dopo il colpo: la Risonanza vale per l'attacco dopo (deciso dall'utente il 29 dicembre 2026).
- **Carica e Fendente (deciso dall'utente il 22 dicembre 2026):** in mischia non c'è mai una copertura in mezzo, quindi le vecchie frasi non avevano effetto. Ora la Carica sfonda le coperture sulla linea, tranne muretti e maxischermi, e il Fendente ignora il dado in più dell'azione Guardia.

### K.O. e rientro

- A Integrità 0 il campione va K.O.: lascia l'arena e l'oggetto che portava cade nel suo esagono.
- L'avversario guadagna 1 punto e 2 Hype.
- A fine round il campione rientra in un esagono dello schieramento della sua squadra, scelto dal giocatore (vedi Schieramento), con Integrità piena e Vis 1.
- Un campione andato K.O. prima di attivarsi perde l'attivazione di quel round.

## Punti e obiettivi

Vince chi ha più punti dopo 5 round; chi arriva a 15 punti vince subito. In caso di parità vince chi ha più Hype, poi è pareggio.

| Obiettivo | Come si fanno punti | Punti |
|---|---|---|
| Zona | A fine round, per ogni zona controllata | 1 |
| Console | Quando la si hackera con successo | 2 |
| Nucleo | Quando lo si consegna alla porta di trasmissione avversaria | 3 |
| K.O. | Per ogni avversario messo K.O. | 1 |

### Zone

Una zona è un gruppo di 3–7 esagoni segnato a terra. La controlla la squadra con più campioni dentro: ogni campione conta 1, Bastioni compresi. In parità (1 contro 1, 2 contro 2) è **contesa** e resta tale finché una squadra non ha più campioni dell'altra: a fine round non dà punti a nessuno.

**Deciso dall'utente il 30 dicembre 2026** («Se c'è un 1-1 nessuno prende punto, altrimenti non si vince mai»). Prima un Bastione in Guardia contava 2 (deciso il 22 dicembre 2026) e quindi in 1 contro 1 il punto lo prendeva lui: era l'unico caso, circa 3 volte ogni 4 partite. Allo Studio Zenit, 1200 partite per regola tra computer Difficile, squadre a caso, stessi semi:

| A partita | Bastione in Guardia vale 2 | Ognuno vale 1 |
|---|---|---|
| Zone pari a fine round (su 15) | 3,95 | 4,13 |
| Punti dati in parità | 0,77 | 0 |
| Punti | 16,8 | 16,4 |
| Danni | 67,7 | 70,0 |
| K.O. | 6,04 | 6,18 |

Vittorie: Okoro da 58% a 56%, Tibor da 46% a 41%, Ordan da 45% a 46%; gli altri si spostano al massimo di 3–4 punti, dentro l'incertezza. I danni salgono del 3%, probabilmente perché i Bastioni attaccano invece di mettersi in Guardia per prendere la zona. Provata anche la via di mezzo, in cui il 2 serve a non perdere la zona ma non a prenderla: non aiuta Tibor (39% in 400 partite), scartata. Al Mercato dei Canali non ci sono zone: non cambia niente. Strumento: `node tools/regole/misura_zone.mjs 1 201`.

Tibor, il più penalizzato, ha avuto Passo 4 al posto di 3 lo stesso giorno (deciso dall'utente): torna al 50%. Con tutti e due i cambi, rispetto a prima: danni 67,7 → 70,5 (+4%), K.O. 6,04 → 6,28 (+4%), punti 16,8 → 16,5 (−2%). Se serve un altro ritocco, deve togliere danni, non aggiungerne.

### Console

- Hackerare costa 1 azione da un esagono adiacente: si tirano 3 dadi e servono almeno 2 successi (probabilità 50%).
- Il Tecnico tira 4 dadi (probabilità 69%).
- Una console hackerata passa al colore della squadra e dà i punti una volta sola. L'avversario può riprenderla, e prende i punti a sua volta.

### Ruba bandiera (solo Mercato dei Canali)

Una bandiera in piazza da riportare nel proprio schieramento: 3 punti. Raccoglierla o passarla costa 1 azione, chi la porta ha Passo −1 e, con almeno 2 avversari accanto, deve sganciarsi con un tiro per muoversi; se va K.O. cade. Regole complete e misure in [`arene/mercato-dei-canali.md`](arene/mercato-dei-canali.md), «Ruba bandiera». Prende il posto del Nucleo, che non è stato costruito.

### Nucleo

- Il Nucleo è un cristallo tecnomagico che compare al centro dell'arena.
- Chi lo porta ha Passo −1 e non può usare portali.
- Si può passare a un alleato entro 3 esagoni con un'azione Interagisci.
- Dopo la consegna, ricompare al centro alla fine del round.

## Primi scenari

Quattro scenari di partenza, dal più semplice al più completo. Ogni puntata ne sorteggia uno, o lo sceglie il giocatore.

| Scenario | Obiettivi | Elementi dell'arena | Ruolo |
|---|---|---|---|
| Prima serata | 3 zone + K.O. | Solo livelli e coperture | Tutorial, impara movimento e dadi |
| Furto in diretta | Nucleo + K.O. | Portali | Corsa e intercettazioni |
| Segnale disturbato | 4 console + 1 zona centrale | Campi di forza | Controllo e hackeraggio |
| Gran finale | 2 zone + Nucleo + 2 console | Portali, campi di forza, piattaforme mobili | Tutto insieme |

In ogni scenario i Nodus Resonans sono 2–4, sempre in posizioni simmetriche per le due squadre.

## Livelli di difficoltà del computer

Confermati dall'utente il 22 dicembre 2026; Facile e Normale provati e giudicati equilibrati il 23 dicembre 2026. Si scelgono dal menu e il gioco ricorda l'ultimo. Regole nel gioco: `LIVELLI` in `src/regole/computer.js`. I dadi sono uguali per tutti: il computer non bara mai, né per vincere né per perdere.

| Livello | Come gioca | Contro Difficile | Contro Normale |
|---|---|---|---|
| Facile | Sbaglia spesso posto e bersaglio, non guarda il pericolo, si ricorda di abilità e Hype circa 1 volta su 4 | vince 11% | vince 17% |
| Normale | Valuta bene ma con qualche errore, usa abilità, Hype e sponsor circa 2 volte su 3 | vince 37% | – |
| Difficile | Sceglie sempre la mossa che per lui vale di più | – | vince 61% |

Percentuali su 300 partite tra computer per coppia; il resto fino a 100 sono pareggi. Gli errori restano gli stessi per tutto il round: il campione segue un'idea sbagliata, non va avanti e indietro.

**Come il computer sceglie i campioni (23 dicembre 2026, deciso dall'utente):** ogni campione ha un voto (`FORZA`, quante partite su 100 vince tra computer), 5 punti in meno se in squadra c'è già quel ruolo, più un numero a caso (fino a 60 a Facile, 35 a Normale, 8 a Difficile). Voti rifatti su 2400 partite e caso a Normale da 20 a 35, perché le scelte erano troppo prevedibili. Se comincia il computer, a Normale prende per primo Varek nel 32% dei casi (prima 58%), Okoro 24%, Reel-9 7%; a Difficile Varek 71%, Okoro 28%. Contro la versione di prima, scegliendo le squadre: Normale vince 47% e perde 53% (1200 partite, pareggi esclusi), Difficile 51% e 49% (1120 partite).

### Che cosa costa le partite (28 dicembre 2026)

L'utente ha detto, ridendo, di perdere sempre. Misurato con il computer Normale contro se stesso, cambiando una sola abitudine: 400 partite per riga e per arena, pareggi esclusi, incertezza ±5 punti (`tools/regole/misura_abitudini.mjs`). È una prova tra computer: indica le abitudini che pesano, non come gioca una persona.

| Abitudine | Studio Zenit | Mercato dei Canali |
|---|---|---|
| Uguale (controllo) | 50% | 50% |
| Non spende mai Hype né colpo di scena | 36% | 38% |
| Non usa mai le abilità | 39% | 42% |
| Posti e bersagli scelti male | 29% | 23% |
| Non guarda mai il pericolo | 50% | 54% |
| Sempre prudente | 51% | 49% |

Al Mercato chi fa più consegne vince il 91–97% delle volte, chi fa la prima il 73–82%, chi fa più K.O. solo il 63–69%. Allo Studio Zenit chi fa più K.O. vince l'84–91%. La difficoltà non è stata toccata.

### Livello in mezzo (28 dicembre 2026, SCARTATO dall'utente: «va bene così»)

A Normale l'utente perde ancora sempre. Misurati due livelli possibili tra Facile e Normale: 400 partite tra computer per casella, pareggi esclusi, incertezza circa ±5 punti.

| Livello provato | Contro Facile, Zenit | Contro Facile, Mercato | Contro Normale, Zenit | Contro Normale, Mercato |
|---|---|---|---|---|
| A (consigliato) | vince 70% | vince 68% | vince 33% | vince 33% |
| B | vince 72% | vince 70% | vince 42% | vince 36% |
| Normale (confronto) | vince 82% | vince 80% | – | – |

A sta quasi esattamente a metà. Valori per `LIVELLI`: A `errore: 15, mira: 0.75, pericolo: 0.3, abilita: 0.5, hype: 0.4, sponsor: 0.5, schiera: 6, scelta: 45`; B `errore: 12, mira: 0.7, pericolo: 0.4, abilita: 0.5, hype: 0.4, sponsor: 0.5, schiera: 5, scelta: 45`. È una prova tra computer: non dice quante partite vincerà una persona.

## Stagione, consiglio, pagella e telecronaca (29 dicembre 2026)

Chiesti dall'utente («Fai tutti i punti… Non voglio powercreep ma neanche downcreep»). **Nessuna regola, statistica o probabilità è cambiata:** i file di `src/regole/` che decidono la partita sono gli stessi, l'impronta delle regole (`src/rete/versione.js`) anche, e le partite tra computer con gli stessi semi danno numeri identici a prima.

### Stagione di Vis-à-Vis

- **Forma:** 6 squadre, 5 giornate (tutti contro tutti, una volta), semifinali (prima contro quarta, seconda contro terza) e finale: al massimo 7 puntate. Studio Zenit e Mercato dei Canali si alternano, la finale è allo Studio Zenit. Vittoria 3 punti, pareggio 1; a pari punti contano differenza punti, punti fatti, scontro diretto. Se in semifinale o in finale è pari passa chi era più in alto in classifica.
- **Niente potenziamenti** tra una puntata e l'altra, per nessuno. Il livello del computer si sceglie all'inizio e vale per tutta la stagione.
- **Rivali** (`RIVALI` in `src/regole/stagione.js`; nomi e motti proposti da Claude, l'utente può cambiarli): Fonderia Ovest, Nastro Rotto, Giardino d'Inverno, Zucchero e Ruggine, Alta Marea. Ognuna ha 4 campioni preferiti e uno sponsor: li prende se sono liberi, quindi glieli si può soffiare. Per il resto gioca come il computer di sempre.
- **Partite degli altri:** non si inventano. `tools/regole/misura_rivali.mjs` ha fatto giocare 800 partite vere tra le rivali, a Normale, 40 per coppia e per arena; la Stagione pesca da lì. Vittorie, rifatte il 30 dicembre 2026 con Ordan, le zone contese e Tibor a Passo 4: Fonderia 53%, Zucchero 53%, Marea 52%, Nastro 49%, Giardino 41%. Da rifare se cambiano regole o campioni.
- **Salvata sul dispositivo,** con l'albo delle ultime 20 stagioni. Il risultato si scrive appena la partita finisce, una volta sola.

### Riprendere la partita

Ogni partita sullo stesso schermo (contro il computer, in due, Stagione) si salva dopo ogni azione, dadi compresi (`src/regole/registro.js`, `src/motore/salvataggio.js`): chiudere e riaprire non serve a ritirare un dado. Nel menu compare «Riprendi la partita»; una partita libera nuova prende il posto di quella salvata, la puntata della Stagione è a parte. Se cambiano le regole la partita vecchia non si può rifare, e il menu lo dice. Pesa al massimo 20 kB. Corretto insieme un difetto dell'online: riprendendo mentre si decideva un ritiro i dadi non si vedevano.

### Consiglio

Solo contro il computer, a ogni decisione (`src/motore/consiglio.js`): la mossa che farebbe il computer Difficile, già indicata sull'arena, con uno o due motivi. I motivi sono fatti controllati (zona presa, chi si può colpire e quante volte su 100, quanti avversari lo hanno sotto tiro…), non frasi generiche. Si gioca con il solito pulsante. Non consuma dadi e non cambia niente. In 40 partite tra computer, chi lo segue sempre batte il Normale 24 volte e perde 15.

### Pagella di fine puntata

Campione della puntata, conti delle due squadre, al massimo due appunti per la prossima volta, colpo più forte, tutti i campioni (`src/regole/pagella.js`, `src/motore/fine.js`). Il voto sono i punti portati alla squadra (K.O., bandiere, parte delle zone tenute) più danni e cure divisi per 9, cioè l'Integrità media di un campione. In 120 partite il migliore viene da tutti i ruoli, tra 11 e 29 volte.

### Telecronaca

98 frasi del presentatore, in italiano e inglese, legate a quello che succede (K.O. con frasi proprie per ogni campione, sorpassi, bandiera, dadi andati male…): circa 28 a partita, senza ripetersi finché non sono uscite tutte. Stanno sotto l'avviso in alto, non allungano i tempi e si spengono da «Regola». Nella lezione non c'è.

**Quantità giusta, riquadro ridotto** (utente, 29 dicembre 2026, pomeriggio: «al momento è giusta», ma «sullo smartphone riempie la parte in alto»). Le frasi non cambiano. Avviso e telecronaca insieme, nel caso più lungo:

| Schermo | Prima | Ora |
|---|---|---|
| Telefono in verticale, 360 × 740 | alto 119, finiva a 241 pixel dall'alto | alto 76, finisce a 174 |
| Telefono in verticale, 393 × 851 | 99, a 221 | 76, a 174 |
| Telefono in orizzontale, 851 × 393 | 72 | 62 |
| Tablet e PC | 80 | 70 |

In verticale il riquadro sta subito sotto il tabellone, e la scritta dell'applauso («+1 Hype, critico») è passata a destra, sotto «Regola», dove non c'era niente. Sugli schermi larghi 320 i pulsanti della vista uscivano dal bordo e spostavano il riquadro in basso: corretto.

### Scelta dei campioni più leggera e più piccola

- **Ritratti a parte** (`dati/ritratti/`, 0,1 MB): prima ogni riquadro da 40 pixel apriva il foglio intero del campione, circa 180 MB in tutto. Stessi pixel di prima (80 confronti su 80).
- **Finestra ridotta** su richiesta dell'utente: sul tablet da 560 × 433 a 520 × 358, con tutte le informazioni; più bassa anche sul telefono in verticale.

**Prove:** `node tools/regole/prova_registro.mjs`, `prova_consiglio.mjs`, `prova_pagella.mjs`, `prova_stagione.mjs`, `prova_telecronaca.mjs`; nel gioco vero `python3 tools/motore/prova_riprendi.py`.

## Controllo a specchio (29 dicembre 2026, pomeriggio)

L'utente ha dato a un'altra IA il codice del gioco e ha portato i due elenchi di errori trovati: ogni segnalazione è stata controllata sul codice vero e riprodotta prima di correggere. Prove: `node tools/regole/prova_specchio.mjs` (16 casi: fallivano tutti sulla versione prima) e `python3 tools/motore/prova_specchio_schermo.py` (12 controlli nel gioco vero, 10 fallivano). Tutti e due accettano la cartella di un'altra copia del gioco, per confronto.

### Regole corrette (cambia l'impronta: b518dda286)

- **«Accanto» vuol dire a 1 livello di differenza al massimo, dappertutto.** Mischia, Reazioni, Zampe a terra, Consegna espressa e bandiera lo facevano già; mancava nel Fucile a bobina di Reel-9 (un nemico ai piedi della torre gli impediva di sparare), in Accerchiato, Solista, Muro di zanne e Gel curativo.
- **Schiuma ignifuga:** spegne anche Zampe a terra e la risposta del Contrappunto. La Guardia presa con il Contrappunto resta (scelta di Claude: è uguale a quella dell'azione, che la schiuma non tocca).
- **Rifrazione:** il vapore di Dulcie conta anche tra Ysolde e la piega. Trovato insieme, non segnalato: piegando accanto al bersaglio il raggio saltava sempre il Muro di zanne, come se fosse un colpo da vicino.
- **Casse di Zefirax:** si controlla anche l'arena senza siepi, gusci e schiuma. Prima una cassa poteva chiudere per sempre la scala di una torre, se in quel momento un blocco di schiuma faceva da seconda salita (o se la scala era già chiusa da una siepe: caso non segnalato).

### Computer, Consiglio, pagella, telecronaca

- **Computer:** dopo un'abilità di movimento non conta più di rifarla né la Vis già spesa (Nodus e bandiera); tiene conto dell'Occhio vigile anche con Scia e Carica; con Tutelior conta la Risonanza una volta sola; per l'Ignifuga guarda dove sta davvero il vapore. Non segnalato: in quelle stesse prove dava per usato Muovi anche dopo un'abilità, o stando fermo (Mira ferma, Rincorsa).
- **Consiglio:** l'Ignifuga avversaria non è più «un'area da spegnere»; al Mercato dice «altana» e non «insegna»; nello schieramento e nel rientro inquadra l'esagono giusto.
- **Pagella:** ogni cura dice chi l'ha fatta (`da` nell'evento `curato`): la Lanterna va sempre a Ilka.
- **Telecronaca:** «due K.O. nella stessa attivazione» solo per chi sta giocando. La correzione proposta (guardare `p.attiva`) non bastava: se il secondo K.O. chiude l'attivazione, è già vuota.

### Schermo, rete, memoria

- **Inglese:** tradotti «rincorsa», «vapore», «dietro …» (non segnalato: in italiano scriveva anche il nome minuscolo, «dietro okoro varr») e l'errore che ferma una partita online. `controlla.mjs` ora guarda anche questi. «Danneggiato parapetto».
- **Senza rete:** la scelta «uso la copia» resta scritta nella copia, perché il browser spegne `sw.js` dopo poco e la dimenticava: con la rete bloccata un file aspettava più di 12 secondi, ora meno di 1.
- **Online:** l'impronta comprende Risonanza, Nodus spenti, punto di ritorno di Riavvolgi e centro delle aree; i numeri a caso chiesti fuori da una mossa non sporcano il registro; pacchetti rovinati scartati; l'avviso «avversario assente» sparisce subito; un indirizzo rovinato dopo `#` non blocca il salotto.
- **Memoria video:** campioni usciti, ologrammi, linea di mira ed eco della musica si liberano. Gli ultimi 8 campioni usciti restano apposta (`usciti` in `prova.js`): liberandoli subito la scheda grafica rifarebbe i programmi a ogni partita.
- **Bagliore:** l'alone stretto era 1,8 volte più largo che alto; ora è tondo, grande in tutto come prima, con un passaggio in meno per fotogramma.
- **Schiuma rotta:** doppione e aree a terra scendono con il pavimento. Barra di caricamento: conta da sola i file.

### Segnalazioni che non erano errori

- **`waitUntil` dopo un'attesa in `sw.js`:** nei browser di oggi è permesso finché la risposta è in corso; provato, il file finisce nella copia. Messa lo stesso una protezione per quelli vecchi.
- **Testi fissi al caricamento (`NOME`, `TESTI`…):** cambiare lingua ricarica sempre la pagina.
- **«Riprendi» che resta spento dopo un salvataggio rovinato:** `segnaMenu()` lo riaccende.
- **Consegna espressa su un alleato circondato con la bandiera:** è voluto, sta scritto nelle regole del Mercato tra i modi per uscirne senza tiro.
- **Carica che finisce su un Nodus:** lasciata com'è, DECISO dall'utente il 29 dicembre 2026 («Lascia così»): il cristallo si assorbe a fine azione e il dado in più vale per l'attacco dopo. Contarlo subito darebbe un dado in più a Okoro, già tra i più forti.

### Equilibrio

2000 partite per arena prima e 2000 dopo, stessi semi, squadre scelte a turno, computer Difficile. Niente power creep né downcreep:

| A partita | Studio Zenit, prima | dopo | Mercato, prima | dopo |
|---|---|---|---|---|
| Danni | 74,2 | 74,3 | 74,2 | 74,3 |
| K.O. | 6,93 | 6,93 | 7,02 | 7,03 |
| Punti | 17,8 | 17,8 | 14,0 | 14,0 |

Nessun campione si sposta di più di 2 punti di vittorie (Tibor allo Studio Zenit, da 36% a 34%; tutti gli altri al massimo 1), dentro l'incertezza. Rifatte le 800 partite delle rivali della Stagione: Fonderia 57%, Zucchero 57%, Marea 51%, Giardino 43%, Nastro 39%.

## Controllo di codice, meccanica e regole (1 gennaio 2027, sera)

Chiesto dall'utente («Voglio che sia tutto a posto»), con Ambrus e Odile nel gioco. Fatto sul ramo `coppia` (regole 34dd0ad1b1). Gli errori qui sotto c'erano anche nel gioco pubblicato: corretti lì il 2 gennaio 2027, con la pubblicazione.

| Che cosa non andava | Adesso |
|---|---|
| Muta di Tibor con la bandiera: 2 esagoni, mentre ogni abilità di movimento ne perde 1 | 1 esagono |
| Chi comincia l'attivazione su un Nodus acceso: il gioco mostrava 1 dado in meno di quelli tirati davvero, dava per spente abilità con la Vis che erano possibili, e il Nodus si assorbiva senza farlo vedere | Dadi e Vis mostrati sono quelli veri (`#daAttivo` in `partita.js`), e l'assorbimento si vede |
| Vesna non poteva scegliere con Muovi l'esagono del suo vecchio doppione, che sparisce quando si attiva | Può |
| Online: un invitato con una pagina modificata poteva muovere i campioni di chi ospita, mettendo più azioni in una richiesta sola | Ogni azione vale solo se tocca ancora a lui (`esegui` in `incontro.js`) |
| Online: lo stesso invitato poteva schierare fuori dall'arena | Rifiutato, dalla rete e dalle regole |
| Guida PDF: tra chi può reagire mancava Ordan-13 | L'elenco si fa da solo dalle armi |

- **Equilibrio uguale:** 500 partite per arena prima e 500 dopo, stessi semi. Studio Zenit: danni 71,3 e 71,3, K.O. 6,25 e 6,25, punti 16,3 e 16,3. Mercato: 72,0 e 71,9, 6,41 e 6,41, 13,7 e 13,7. Per questo i risultati delle rivali non sono stati rifatti.
- **Dadi ricontati** con un modello scritto a parte dalle schede: 414.038 tiri, nessuna differenza.
- **Prove nuove,** da rilanciare dopo ogni modifica a regole, abilità o comandi:
  - `node tools/regole/prova_promesse.mjs 40`: ogni mossa proposta si può fare, succede quello che era annunciato (arrivo, cadute, Reazioni, dadi), e quello che si vede prima di attivare un campione vale anche dopo;
  - `python3 tools/motore/prova_comandi.py 6`: partite giocate solo con pulsanti e tocchi, metà a caso e metà seguendo il Consiglio (aggiungere `1 en` per l'inglese).

## Tecnica

Il gioco gira nel browser con Three.js, come app installabile, e riusa le soluzioni già collaudate in Smokestack Symphony.

- **Arena:** esagoni come prismi 3D generati dal codice, con texture pixel disegnate con PixelLab; i livelli sono prismi più alti.
- **Personaggi:** sprite 2D PixelLab sempre rivolti alla telecamera, con animazioni di attesa, corsa, attacco, colpo subito, K.O. e vittoria.
- **Effetto HD-2D:** luci colorate dei neon, ombre, bloom, profondità di campo e particelle (scintille, ologrammi, energia tecnomagica).
- **Telecamera:** vista dall'alto a 3/4, rotazione a scatti di 60° e zoom; il tocco su un esagono mostra percorso e probabilità.
- **IA:** valuta ogni azione possibile con le probabilità dei dadi già calcolate, i punti attesi e il rischio di K.O.; tre livelli di difficoltà (vedi «Livelli di difficoltà del computer»).
- **Online:** PeerJS come in Smokestack. Essendo a turni basta inviare le azioni; i dadi li tira chi ospita la partita e li invia all'altro, così i risultati sono uguali per entrambi (vedi «Partita online»).
- **Qualità Bassa** per i tablet più vecchi: senza profondità di campo, meno particelle, ombre semplici.
- **Repository:** nuovo, separato dagli altri giochi (questo).

### Partita online (22 dicembre 2026, provata su due dispositivi veri)

- **Per cominciare:** dal menu «Online» uno crea la partita e riceve un codice di 5 lettere (senza I e O) o un link; l'altro entra con il codice. La partita parte da sola. Chi crea sceglie arena e squadre dal menu ed è la squadra blu; l'amico è la rossa e vede l'arena dal suo lato. Chi comincia resta a sorte.
- **Chi decide:** la pagina di chi ospita controlla ogni azione, tira i dadi e invia azione e numeri usciti; l'altra li ripete. L'invitato non può truccare i dadi né muovere i campioni altrui; di chi ospita ci si fida.
- **Controllo:** dopo ogni azione si confronta un'impronta dello stato. Se non coincide si rimanda tutta la partita, una volta.
- **Collegamento perso:** nessuno può muovere, si riprova da soli e si ricevono le azioni mancanti. Chi chiude o ricarica la pagina riprende con «Riprendi la partita» entro 24 ore; vale per tutti e due.
- **Avversario assente (23 dicembre 2026):** ogni pagina dice ogni 2,5 secondi se il giocatore è nel gioco, è fuori (pagina aperta ma non visibile: altra app, schermo spento, riquadro di itch.io chiuso) o sta chiudendo; dopo 10 secondi di silenzio è scollegato. L'altro vede un avviso fisso con il tempo passato. Se tocca a lui e il collegamento c'è, può continuare. Se deve aspettare può mettere la partita da parte o chiuderla; dopo 5 minuti si mette da parte da sola (`PAZIENZA` in `src/motore/online.js`) e tutti e due la riprendono dal menu entro 24 ore. Tempi misurati con `tools/rete/prova_assenza.py`: circa 2 secondi per l'uscita in un'altra app, 6 per il riquadro nascosto, 10 per la pagina bloccata.
- **Fine:** la rivincita parte quando la chiedono tutti e due. «Lascia la partita» la chiude per entrambi, dopo una conferma.
- **Versioni:** si gioca solo tra pagine con le stesse regole (`src/rete/versione.js`).
- **Provata dall'utente (22 dicembre 2026):** tablet Lenovo e smartphone, funziona. Non provati dal vero: chiamata in arrivo e internet che si stacca.
- **Interruzioni simulate (23 dicembre 2026):** due browser sullo stesso computer con un server locale. Internet giù 25 secondi, prima per l'invitato e poi per chi ospita: collegamento ripreso da solo in 2–3 secondi dal ritorno della rete, stesso codice. Pagina messa in pausa 40 secondi (come durante una chiamata), per tutti e due: collegamento ancora buono al ritorno. Un telefono vero può comportarsi diversamente, per esempio passando dal Wi-Fi alla rete mobile.
- **Limiti:** niente tempo massimo per turno. Serve il gioco aperto da un sito: la pagina su Claude blocca i collegamenti esterni. Alcune reti molto chiuse (scuole, aziende) possono impedire il collegamento diretto.

### Suoni (22 dicembre 2026, da ascoltare insieme)

- **Tutti creati dal codice** (`src/motore/suoni.js`, 103 suoni, Web Audio): nessun file, nessuna licenza. La musica è a parte (vedi «Musica»).
- **Dove:** passi (pesanti per Okoro, metallici per Reel-9), dadi e critici, un colpo diverso per ogni arma, colpito, parato, mancato, coperture per materiale (metallo, pietra, vetro, foglie, schiuma), abilità, stati, K.O., Vis e Nodus, Hype, sponsor, sigla di round, pubblico, vittoria e sconfitta. Contro il computer e online un segnale avvisa quando tocca a te.
- **Volume:** Alti, Medi (di partenza), Bassi, Spenti, nel menu e in cima a «Regola»; ogni dispositivo lo ricorda. Da PC il tasto M spegne e riaccende suoni e musica insieme. Partono dal primo tocco (regola dei browser) e si fermano con la pagina nascosta.
- **Audio interrotto dal dispositivo (2 gennaio 2027):** l'utente non sentiva i suoni sulla pagina privata. I 103 suoni e la musica escono tutti, al volume giusto. Trovato però un difetto che c'era da sempre: se il dispositivo chiudeva l'audio o lo lasciava fermo (chiamata, un'altra app, cuffie), il gioco restava muto fino alla ricarica, anche con «Medi». Lo stesso se il programma che mostra la pagina la dichiara nascosta mentre la si tocca. Ora al primo tocco il gioco se ne accorge, apre un audio nuovo e ci riporta anche la musica. Causa sul dispositivo dell'utente: la più probabile, non verificata. Prova, dopo ogni modifica a `suoni.js` o `musica.js`: `python3 tools/motore/prova_suoni.py`.
- **Applausi rifatti (l'utente: «sembrano popcorn»):** ora 260 persone col proprio ritmo e il riverbero della sala; prima i battiti erano pochi e staccati.
- **Volumi pareggiati** per categoria con `tools/motore/misura_suoni.mjs --scrivi` (da rilanciare dopo ogni modifica a un suono): misura il pezzo più forte sopra i 250 Hz, quello che si sente dal telefono, e controlla che niente distorca. Il timbro non si può controllare così: lo giudica l'utente.

### Musica (25 dicembre 2026, approvata dall'utente: stile da cabinato degli anni 80)

- **Composta e suonata dal codice** (`src/motore/musica.js`): nessun file, nessuna licenza. Do maggiore e la minore, la tonalità della sigla di round. La melodia nasce dalle tre note della sigla («sol sol do»); in partita diventa «la la mi» e la risposta la rovescia, due che si guardano in faccia: vis-à-vis.
- **Temi:** menu (104 battute al minuto), partita (114), vittoria (120), calma per sconfitta e pareggio (80). In due sullo stesso schermo a fine partita suona sempre la vittoria, tranne in parità.
- **La partita cresce,** da 0 a 3, sempre a inizio battuta: 0 scelta, sponsor e schieramento (tappeto e poche note); 1 round 1 e 2, e tutta la lezione; 2 round 3 e 4 (rullante, arpeggi fitti); 3 round 5, o quando a una squadra mancano 3 punti al traguardo di 15 (melodia, basso di corsa, fino a 126 battute). Un giro sì e uno no una parte si svuota, per non stancare.
- **Con il resto:** durante il blackout di Noctelia si sente come da dietro una porta; scende da sola sotto sigla, K.O., boati, sponsor e fine partita.
- **Volume** separato dai suoni: Alta, Media (di partenza), Bassa, Spenta, nel menu e in «Regola»; ogni dispositivo lo ricorda. Con pagina nascosta si ferma e poi riprende.
- **Leggera:** ogni strumento si prepara una volta sola (0,5 secondi sul computer di prova), poi al massimo 30 note al secondo; 2 secondi sono sempre scritti in anticipo, così un blocco breve della pagina non la interrompe.
- **Misure** (volume Media, LUFS): menu −26, partita da −32 a −24,5, vittoria −25, calma −31. Prove: `node tools/motore/misura_musica.mjs CARTELLA` (volumi, picchi, buchi, WAV da ascoltare) e `python3 tools/motore/prova_musica.py` (tema giusto in ogni fase, volumi, tasto M).

### Effetti visivi (23 dicembre 2026, da valutare insieme)

- **Scossa della telecamera:** breve (0,3 secondi) e di pochi pixel su critici, cadute, coperture rotte, Carica, Fendente e Salto; più forte sul K.O. Spenta se il dispositivo chiede meno movimento.
- **Lampo sul campione:** bianco quando è colpito, verde quando è curato, giallo quando si carica di Vis.
- **Vis:** prima di ogni abilità tecnomagica un esagono giallo si stringe intorno al campione.
- **Le 8 abilità tecnomagiche:** Carica (copie che restano indietro e onda all'arrivo), Fendente (falce di fuoco), Riavvolgi (cerchi che si stringono dove parte e si allargano dove arriva), Doppione (filo e colonna ciano), Fioritura (sboccia dal centro verso fuori), Lanterna (luce e vapore verdi), Schiuma ignifuga (getto e onda bianca), Salto della cascata (colonna d'acqua e schizzo all'arrivo).
- **Tecnica:** `fx.anello`, `fx.fascio`, `fx.falce`, `fx.pioggia` in `src/motore/effetti.js`; `lampo`, `scossa` e copie in `src/motore/prova.js`; quando partono, in `src/motore/gioco.js`. In qualità Bassa le copie sono la metà.

### Colpi e ostacoli sullo schermo (23 dicembre 2026)

- **I colpi non attraversano più le coperture:** se sulla linea c'è una copertura o uno spigolo più alto del colpo, il colpo (raggio, seme o getto) e la linea di mira ci passano sopra (`arco` in `src/motore/prova.js`, `curva` in `src/motore/effetti.js`).
- **Colpo a vuoto contro chi è al riparo:** si ferma sulla faccia della copertura rivolta a chi attacca, con le schegge del suo materiale (`facciata`); le regole lo dicono con `riparo` nell'evento `attacco`.
- **Forma vera (corretto il 23 dicembre 2026):** l'arco conta la forma e il verso veri di coperture ed esagoni. Prima, poco più del 2% dei tiri possibili tagliava ancora il bordo di una copertura (soprattutto vetrate) o lo spigolo di un gradino. Prova: `python3 tools/motore/prova_colpi.py` (874.750 tiri su 41 arene, nessuno dentro una copertura o il pavimento).
- **Prova:** `node tools/regole/prova_ostacoli.mjs`. Confronta la vista con le forme vere in 3D, la schiuma con la cassa (96 casi), spinte e trazioni (circa 20.000 casi). Numeri nella parte qui sotto.

### Fisica di ostacoli e movimenti (28 dicembre 2026, sera)

Controllo totale chiesto dall'utente, nelle due arene. Le regole di movimento erano giuste; gli errori erano nella vista e soprattutto in quello che si vedeva sullo schermo.

| Che cosa non andava | Quanto | Adesso |
|---|---|---|
| Colpi che passavano dentro lo spigolo di torri, passerelle e ponti | 1,4% delle linee libere, fino a 40 pixel | Nessuno |
| Colpi fermati da un maxischermo che la linea non toccava | circa il 5% delle linee chiuse | Nessuno: conta il pannello vero, con 3 pixel d'aria; ci si può tirare accanto e, dall'alto, sopra |
| Salti giù, spinte, Scivolata, Muta e Scia di vapore: i piedi entravano nello spigolo del piano | fino a 49 pixel | Si arriva al bordo e poi si cade, sempre più in fretta (`quota`) |
| Scia di vapore sulle scale: attraversava la parete | sempre | Sale e scende dalla scala come con Muovi |
| Salto della cascata e Riavvolgi: passavano dentro coperture e torri | fino a 60 e 120 pixel | L'arco si alza quanto serve (`volo`, `cima`) |
| L'alleato portato da Dulcie tagliava dritto attraverso le casse | quando c'erano | Segue la strada di Dulcie (`celle` nell'evento `portato`) |
| Colpi oltre gli 8 esagoni (gittata lunga) o con un riparo proprio davanti all'arma: entravano nelle coperture | 306 su 291.380 | Nessuno: l'arco è più ripido ai due capi, e con un ostacolo davanti il colpo parte dal corpo (`uscita`) |
| Colpo mirato a un blocco di schiuma: arrivava 20 pixel sopra | sempre | Colpisce il fianco del blocco |
| Drone-telecamera: passava dentro chi sta sulle torri | quando capitava | Sopra torri e passerelle vola più alto |

- **Linea di vista:** `strada`, `dentroForma` e `vista` in `src/regole/pianta.js`. Anche il vapore di Dulcie (`tocca`) conta gli esagoni attraversati davvero. In tutto cambia circa il 3% delle coppie di esagoni.
- **Equilibrio:** 2000 partite prima e 2000 dopo, stessi semi. Studio Zenit: danni da 74,4 a 74,2, K.O. da 6,92 a 6,93, punti 17,8 e 17,8. Mercato: 73,7 e 73,8, 6,94 e 6,95, 14,0 e 14,1. I campioni si spostano al massimo di 4 punti, dentro l'incertezza: niente power creep.
- **Prove, da rilanciare dopo ogni modifica a movimento, vista, coperture o abilità:**
  - `node tools/regole/prova_fisica.mjs`: partite con mosse a caso e del computer, controllate da un modello scritto a parte (160.000 azioni, nessun errore);
  - `node tools/regole/prova_ostacoli.mjs`: ogni vista libera è davvero libera, ogni vista chiusa ha davvero qualcosa davanti (964.360 coppie);
  - `python3 tools/motore/prova_movimenti.py`: i piedi non entrano mai in pavimenti e coperture, in tutti i modi di muoversi (più di 200.000 tratti);
  - `python3 tools/motore/prova_colpi.py`: le traiettorie come sono disegnate, fino a 16 esagoni, nelle due arene (937.116 tiri).

### Dintorni delle arene (28 dicembre 2026, sera)

L'utente: «non mi piacciono i palazzi intorno, sono troppo finti». Erano parallelepipedi scuri con puntini a caso. Rifatti in `src/motore/citta.js`, tutto disegnato dal codice (niente PixelLab), **a grandezza vera rispetto ai campioni**: 38 pixel sono un metro, un piano è alto 3,4 metri.

- **Studio Zenit:** l'arena ora sta davvero in cima al suo grattacielo, con cornicione, facciata e una terrazza più in basso. Intorno, palazzi di vetro, cemento, balconi e lamelle, a gradoni o a due torri con il ponte; sui tetti condizionatori, serbatoi, antenne, lucernari, giardini, eliporti e insegne degli sponsor. La strada è 150 metri più giù, con lampioni, strisce e auto che passano; qualche aeromobile vola tra i palazzi.
- **Mercato dei Canali:** isole di case con finestre ad arco, tetti di tegole, comignoli e altane, banchine con lampioni che si riflettono verso chi guarda, pali, barche ormeggiate e un campanile. Dal 30 dicembre 2026 finestre, persiane, fiori, mattoni e crepe delle case sono di PixelLab (`dati/facciata.png`).
- **Colori:** luci fredde, verde acqua o avorio spento; restano riservati giallo, viola, rosso e arancione. Il blackout di Noctelia abbassa anche le luci della città.
- **Peso:** facce dipinte una volta sola all'avvio (50 millesimi di secondo sul computer di prova). Senza scheda grafica un fotogramma dello Studio Zenit costa circa il 30% in più di prima, il Mercato come prima. Provato dall'utente sul Lenovo (29 dicembre 2026, qualità Bassa): fluido, tranne qualche scatto nella scelta dei campioni, causa più probabile i ritratti, non i palazzi (vedi RIPARTENZA.md). I palazzi gli piacciono «moltissimo», quelli dello Studio Zenit e quelli del Mercato.

### Lezione guidata, app e lingua (23 dicembre 2026, da provare insieme)

- **Lezione «Impara a giocare»:** 30 passi brevi su «Prima serata», due contro due (Okoro e Reel-9 contro Ren e Ilka), con mosse e dadi già decisi. Insegna punti, schieramento, movimento, zone e Guardia, abilità, Nodus e Vis, tiro e altezza, Hype e ritiro, Reazione, Carica, sponsor. I passi sono in `src/motore/lezione.js`, i comandi in `src/motore/gioco.js` (`maestro`). Finché non è stata finita una volta, è il pulsante in evidenza del menu.
- **App installabile:** `manifest.webmanifest`, `icone/` (fatte da `tools/motore/fai_icone.py`), `sw.js` e `src/motore/app.js`. Si prova sempre prima la rete, quindi un push arriva subito; senza rete si gioca con la copia sul dispositivo (contro il computer, in due, lezione). Funziona solo dal sito, non dentro itch.io né dalla pagina su Claude. I caratteri ora sono nel repository (`lib/chakra-petch/`, licenza OFL).
- **Inglese:** scelta nel menu; la prima volta vale la lingua del dispositivo. Nel codice i testi restano in italiano: ``T`testo ${x}` `` per quelli scritti nella grafica, `D(testo)` per quelli che arrivano da regole e rete, traduzioni in `src/motore/inglese.js`. Le regole non cambiano con la lingua, quindi online un italiano e un inglese possono giocare insieme.
- **Nodus Resonans:** onde viola a terra e scintille che salgono, più veloci con un campione sopra; quando lo si assorbe il viola si stringe sul campione e diventa giallo (Vis). Fino al round dopo il cristallo è scuro e fermo, senza anello né luce. Sotto il campione c'è scritto «Risonanza» finché ha il dado, e il gioco avvisa prima di muoversi su un Nodus acceso.

### Mouse e dita sull'arena (28 dicembre 2026)

L'utente gioca con il mouse sul tablet e ogni tanto il comando non partiva. Riprodotto nel gioco vero, sei casi, tutti corretti in `src/motore/prova.js` (`topo`, `segui`, `FERMO`):

- **Mano in movimento:** contava la strada fatta (8 pixel in tutto), così un clic con un tremolio diventava un trascinamento. Ora conta la distanza dal punto premuto: 14 pixel col mouse, 12 col dito, 22 se dura meno di un quarto di secondo. Vale il punto in cui si preme, cioè l'esagono illuminato.
- **Palmo o dito appoggiato, o un tocco mai finito:** il clic valeva come secondo dito e apriva lo zoom. Ora il mouse è a parte dalle dita.
- **Tasto destro e sinistro insieme:** il clic si perdeva e gli esagoni non si illuminavano più. Ora si guarda quali tasti sono giù a ogni evento.

- **Visuale che scivola** (segnalata dopo la prima correzione: «sembra che il mouse sposti in automatico la visuale, o il punto ove schiaccio»): l'arena è centrata sopra il riquadro in basso, che cresce di 84 pixel quando si passa su un nemico e compaiono i dadi. L'arena scivolava di 42 pixel, più di un esagono, sotto il puntatore fermo. Ora col mouse conta l'altezza del riquadro a riposo (`altoBasso` in `src/motore/prova.js`), che durante la partita può solo crescere. Col dito resta come prima.

Durante le animazioni e il turno dell'avversario i clic restano senza effetto, come prima. Prova, dopo ogni modifica a mouse e tocchi: `python3 tools/motore/prova_mouse.py`.

### Pannello «Regola» (23 dicembre 2026)

In vista: suoni, qualità, comandi della partita, «Come funziona l'Hype» e tasti. I nove cursori di luci e telecamera, con «Copia i valori» e «Valori di partenza», stanno nella parte chiusa «Luci e telecamera» (deciso dall'utente).

### Telefono in orizzontale (23 dicembre 2026)

Vale con lo schermo alto fino a 480 e largo almeno 600, da quando comincia lo schieramento; scelta di campioni e sponsor e lezione tengono il riquadro largo. Classe `disteso`, messa da `mettiCam()` in `src/motore/prova.js`, regole in `index.html`.

- **Colonna a sinistra** (460, o il 53% della larghezza): tabellone in alto, avvisi sotto, riquadro dei comandi in basso. A destra c'è solo l'arena, con «Regola» e i pulsanti della vista.
- **Telecamera** centrata tra il riquadro e i pulsanti della vista, zoom di partenza secondo l'altezza (0,8 invece di 1,3 sul telefono dell'utente).
- **Stato dei campioni** (su tutti gli schermi): sta sotto la barra; se coprirebbe la barra o lo stato di un altro, va sopra la testa. Sotto lo zoom 0,65 le barre si stringono, da 40 fino a 30.
- **Tacca della fotocamera:** pulsanti e riquadri le lasciano posto quando il gioco usa tutto lo schermo.

### itch.io (23 dicembre 2026)

- **Zip:** `python3 tools/itch/fai_zip.py USCITA.zip`. Parte da `index.html`, segue gli import e i percorsi nominati nel codice, aggiunge le licenze delle librerie; si ferma se manca un file o si superano i limiti di itch.io (1000 file, 500 MB, 200 MB per file, nomi di 240 caratteri). Restano fuori `sw.js`, manifest e icone, che servono solo all'app installata dal sito.
- **Prova:** `python3 tools/itch/prova_itch.py USCITA.zip [CARTELLA_FOTO]`. Riquadro su un altro sito con gli stessi permessi di itch.io; italiano e inglese, PC (1100 × 640), telefono in verticale e in orizzontale, memoria del browser bloccata; dal menu alla prima attivazione, con clic e tocchi veri. L'online non è compreso.
- **Pagina:** Kind of project HTML; «This file will be played in the browser»; Embed in page, 1100 × 640; Mobile friendly acceso, orientamento libero; Fullscreen button spento (c'è quello del gioco, e il suo coprirebbe i comandi della vista in basso a destra); Automatically start on page load spento; Enable scrollbars spento; SharedArrayBuffer spento.
- **Materiale della pagina:** approvato dall'utente il 23 dicembre 2026, in [`itch/pagina.md`](itch/pagina.md): copertina, immagini, testo in inglese, tag, colori e dichiarazione sull'IA. `python3 tools/itch/immagini.py` rifà copertina e immagini dal gioco.
- **Limiti dentro itch.io:** niente permesso per gli appunti (il link si copia da una casella di testo) né per tenere acceso lo schermo mentre si aspetta l'avversario. Il link per l'amico porta al sito su GitHub Pages: i due giochi devono avere la stessa versione delle regole.

## Domande aperte

- [x] Nome dello show: **Vis-à-Vis** (deciso dall'utente il 23 dicembre 2026); il gioco resta Hyperium: Arena Live. Sui maxischermi si alterna al logo del gioco, è nel menu e nel benvenuto della lezione.
- [x] Regola dei Nodus Resonans: cambiata il 23 dicembre 2026, sera, su richiesta dell'utente: 1 Vis e 1 dado in più al prossimo attacco a chi ci si ferma, uno per round (vedi «Vis»). Provata dall'utente il 25 dicembre 2026: funziona; spostati a terra i due che stavano in cima alle insegne.
- [x] Effetti visivi dei Nodus Resonans (viola): fatti (23 dicembre 2026), da valutare insieme.
- [ ] Nomi, valori, abilità e disegni PixelLab degli 8 campioni del lancio (8 di 8 proposti: il Mastodonte, il Lupo Rovente, il Riavvolgitore, la Vedova di Seta, la Serra Viva, la Lanterna della Palude, la Campana di Schiuma e il Controcorrente); grandezza degli sprite (proposta 80 × 80).
- [x] Schieramento dei campioni: manuale, a turno un campione per squadra (21 dicembre 2026).
- [x] Scelta della squadra: a turno, un campione a testa (22 dicembre 2026).
- [x] Ambientazione della prima arena: Studio Zenit, il set dello show su un tetto (21 dicembre 2026).
- [x] Nomi e colpi di scena dei primi 4 sponsor: Zefirax, Noctelia, Fizzalume, Tutelior (22 dicembre 2026). Fizzalume si chiamava Frizzalume: nome in inglese in tutte e due le lingue, chiesto dall'utente il 23 dicembre 2026.
- [ ] Dimensione dell'arena: confermare 16 × 16 dopo le prime prove.
- [x] Disposizione dell'arena: casuale ma simmetrica, con palco centrale e insegne giganti sempre presenti; tutorial con pianta fissa (21 dicembre 2026).

## Prossimo passo

Gli 8 campioni del lancio sono tutti pronti (schede, sprite e animazioni: vedi [`campioni/`](campioni/) e gli STATO.md in `assets/sprites/`).

La grafica della prima arena, lo Studio Zenit ([`arene/studio-zenit.md`](arene/studio-zenit.md)), è completa: pianta del tutorial, generatore di arene casuali e tutti i pezzi PixelLab. Proposta per il prossimo passo: la prima prova nel motore, con l'arena montata in 3D e un campione sopra.
