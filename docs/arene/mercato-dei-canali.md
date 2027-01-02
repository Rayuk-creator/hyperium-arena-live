# Mercato dei Canali – la seconda arena

Un mercato notturno sull'acqua dove lo show Vis-à-Vis va in trasferta: una piazza su un'isola, canali che la circondano, passerelle di legno, due ponti alti, bancarelle con la tenda a righe e la laguna tutto intorno.

**Stato:** PUBBLICATA il 28 dicembre 2026 su richiesta dell'utente («pubblica tutto, anche la mappa nuova»), con grafica ancora **provvisoria** fatta dal codice. Ruba bandiera, mercato e acqua provati da lui: vanno bene. Fluidità sul Lenovo: va bene.

Decisioni dell'utente (28 dicembre 2026):

- **Ambientazione:** Mercato dei Canali, tra Mercato dei Canali, Svincolo Neon e Fonderia Thermacore.
- **Una regola tutta sua:** l'acqua rallenta e si passa dai ponti.
- **Acqua più realistica:** chiesta dopo la prima versione. Rifatta nel motore; vedi «Acqua».

- **Ruba bandiera al posto delle zone** (idea dell'utente, 28 dicembre 2026): una bandiera sola al centro, K.O. sempre 1 punto, oggetto una bandiera futuristica. Il suo timore: «non vorrei che diventasse un mischione e basta».

## Ruba bandiera

Al Mercato non ci sono zone da controllare. Lo Studio Zenit resta com'è.

- La **bandiera olografica** compare in piazza, in uno dei due esagoni al centro: quello dalla parte della squadra che comincia il round.
- **Raccoglierla costa 1 azione**, dal suo esagono. Con questo costo nessuno riesce a prenderla dalla piazza e riportarla partendo da casa nella stessa attivazione (piazza e casa distano di solito 6–7 di movimento, al massimo 10).
- Chi la porta ha **Passo −1**, anche per le abilità di movimento; mai sotto 1. La Muta di Tibor passa quindi da 2 esagoni a 1 (corretto il 1 gennaio 2027: era l'unica a saltare la regola).
- **Circondato: deve sganciarsi** (regola dell'utente, 28 dicembre 2026). Chi porta la bandiera e ha **almeno 2 avversari accanto**, a 1 livello di differenza al massimo, per muoversi deve prima riuscire in un tiro:
  - tira **un dado per ogni punto di Passo del campione** (quello della scheda, senza malus) e gli serve **un successo (4, 5 o 6) per ogni avversario accanto**;
  - se **fallisce** resta lì e perde l'azione; può riprovare con le azioni che restano, oppure colpire, mettersi in Guardia o passare la bandiera;
  - se **riesce** si muove con la stessa azione, ma ha **Passo −4** fino a fine attivazione, oltre al −1 della bandiera: per tutti **1 esagono per azione**. Un solo tiro riuscito basta per tutta l'attivazione;
  - quell'esagono si fa sempre, anche se è acqua, macerie o 1 livello più in alto (non da Radicato): senza, 6 volte su 100 chi era circondato non aveva dove andare;
  - vale anche per le abilità che muovono (Balzo, Filo d'ascesa, Scivolata, Scia di vapore, Carica, Salto, Muta, Consegna espressa): 1 esagono e lo stesso tiro. Se fallisce, Vis e abilità restano. Il passo gratis di Ren non si può usare prima di essersi sganciati;
  - **senza tiro** se ne esce passando la bandiera, mandando K.O. o spingendo via un avversario, facendosi portare via da Dulcie, o con Riavvolgi e il doppione, che però lasciano a terra la bandiera.
- **Consegna: 3 punti**, appena chi la porta si trova nel proprio schieramento, senza spendere azioni. La bandiera ricompare in piazza al round dopo.
- **Passarla costa 1 azione**: a un alleato in vista entro 3 esagoni, senza tiri.
- Se chi la porta va **K.O.** cade lì, e la può raccogliere chiunque. Se non la prende nessuno resta dov'è.
- **Riavvolgi** di Reel-9 e lo scambio di Vesna con il doppione la lasciano a terra: la bandiera non salta da un posto all'altro.
- Spinta e trazione spostano anche la bandiera, insieme a chi la porta.
- Siepi, schiuma, gusci e casse non si possono mettere sulla bandiera a terra né dove compare.
- **K.O.: 1 punto**, come sempre. Traguardo 15 punti e 5 round, come sempre.

Regole nel codice: `BANDIERA`, `circondato`, `puoRaccogliere`, `puoPassare`, `_consegna`, `_lascia`, `_spunta` in `src/regole/partita.js`. Computer: `RUBA` e `bandiera` in `src/regole/computer.js`. Prova: `node tools/regole/prova_bandiera.mjs 60`.

### Misure (28 dicembre 2026, più di 9000 partite tra computer in tutto)

Strumento: `tools/regole/misura_bandiera.mjs`. «Mischione» = attivazioni che finiscono con almeno 5 degli 8 campioni entro 2 esagoni dallo stesso punto.

| A partita | Zone (600) | **Una bandiera (700)** | Due bandiere neutre ai lati (700) | Una bandiera per squadra (300) |
|---|---|---|---|---|
| Mischione | 10% | **10%** | 1% | 8% |
| Esagoni diversi calpestati | 82 | **67** | 90 | 75 |
| Danni | 71,0 | **73,1** | 59,3 | 76,9 |
| K.O. | 6,6 | **6,9** | 5,6 | 7,2 |
| Punti | 17,9 | **14,1** | 18,3 | 9,1 |
| Consegne | – | **2,4** | 4,2 | 0,6 |
| Partite senza consegne | – | **meno di 1 su 100** | 0 | 53 su 100 |

- **Una bandiera (scelta e nel gioco):** non si ammucchiano più che con le zone, però la partita usa meno mappa.
- **Una per squadra** (quella che all'utente piaceva di più): il problema non è l'equilibrio, è che in 5 round più di metà delle partite finisce senza nemmeno una consegna.
- **Due neutre ai lati** (idea di Claude, NON nel gioco): la più lontana dal mischione, con gli stessi punti delle zone. Da proporre se la bandiera unica non convince.
- **Dove compare:** dalla parte di chi gioca per secondo, chi schiera per primo vinceva il 61% delle volte; dalla parte di chi comincia il round il 55% (con le zone il 54%).
- **Passarla serve:** senza il passaggio le consegne scendono da 2,3 a 1,7.
- **Equilibrio dei campioni,** 1000 partite Difficile con squadre a turno (`LUOGO=1 SCELTA=si node tools/regole/torneo.mjs 5001 5501`): da 40% (Tibor) a 54% (Nerine), come con le zone. Danni 73,1, K.O. 6,9: 2 danni in più che con le zone, uguale allo Studio Zenit (72,9).
- **Livelli:** Difficile batte Normale 79 volte su 100, Normale batte Facile 74.
- **Il ponte alto** il computer quasi non lo usa (0,1% dei passi, con le zone 0,6%): passa da passerelle e acqua. Da guardare giocando.

### Sganciarsi: probabilità e misure (28 dicembre 2026)

| Passo | Campioni | 2 avversari | 3 avversari |
|---|---|---|---|
| 3 | Okoro, Ysolde | 50% | 13% |
| 4 | Reel-9, Vesna, Nerine, Ilka, Thessa, Tibor, Ordan-13, Ambrus e Odile | 69% | 31% |
| 5 | Varek, Leander, Dulcie | 81% | 50% |
| 6 | Ren | 89% | 66% |

Partite tra computer Difficile, stessi semi, 1100 per colonna:

| A partita | Senza la regola | **Con la regola** |
|---|---|---|
| Bandiere perse | 1,29 | **1,42** |
| Consegne | 2,36 | **2,20** |
| Danni | 74,3 | **75,4** |
| K.O. | 7,03 | **7,11** |
| Punti | 14,3 | **13,9** |
| Mischione | 12% | **14%** |
| Partite senza consegne | 0,6% | **2%** |

- I punti scendono; danni e K.O. salgono dell'1%, al limite dell'incertezza: niente power creep.
- Il computer conosce la regola: circonda chi porta la bandiera (`RUBA.chiudi`), evita di farsi circondare e conta la probabilità del tiro. Lo circonda più del doppio di prima, ma non ne vince di più: 52% contro quello che non ci prova, differenza dentro l'incertezza.
- Scartato: 1 dado di difesa in meno a chi è circondato, prima idea di Claude. L'utente voleva un malus al movimento.
- Scartato: malus che cambia con la distanza da casa. La bandiera nasce sempre a 6–7 esagoni dallo schieramento (1000 arene su 1000) e con −4 tutti sono già al minimo.

**Errore corretto insieme:** al Mercato, quando la bandiera non era in mano a nessuno, le abilità di movimento di tutti (Balzo, Filo d'ascesa, Scivolata, Scia di vapore, Carica, Salto, Consegna espressa) facevano 1 esagono in meno del dovuto. C'era dalla pubblicazione di Dulcie. Le misure delle altre tabelle sono con l'errore: rifatte senza, i totali non cambiano (danni 73,8 e 73,5, K.O. 6,98 e 6,92).

### Disegno

`assets/arene/mercato-dei-canali/bandiera/`: disegno PixelLab dell'utente, scelto tra due, e animazione di 9 frame usata com'è (dettagli in STATO.md nella stessa cartella). A terra è piantata al centro dell'esagono con un anello bianco; con un campione sopra, o in mano a lui, sale sulla sua schiena. Suoni: `bandieraTorna`, `bandieraPresa`, `bandieraPassa`, `bandieraCade`, `bandieraConsegnata`.

## Regola dell'acqua

- Entrare in un esagono d'acqua costa **1 di movimento in più**, come le macerie. Macerie e acqua insieme non si sommano.
- L'acqua è a livello 0, non ripara, non fa danno e non toglie dadi. Vista e tiri passano sopra.
- Vale per Muovi, Carica, Balzo del lupo, Filo d'ascesa e Muta. La **Scivolata di Ren la ignora**, come già le macerie.
- Un **blocco di schiuma** di Thessa galleggia e fa da passerella: lì l'acqua non conta finché il blocco c'è.
- Una cassa di Zefirax calata in acqua galleggia e ripara come le altre.
- Bandiera, Nodus, schieramenti e coperture di partenza non sono mai in acqua.

Regole nel codice: `acqua` e `fatica` in `src/regole/pianta.js`. Prova: `node tools/regole/prova_acqua.mjs 40`.

## Arene casuali

Generatore: `provaMercato` in `src/arene/generatore.js`. Il **numero dell'arena dice anche il luogo**: da 1 a 99999 Studio Zenit, da 100001 a 199999 Mercato dei Canali. Così online, partite salvate e prove usano un numero solo, e le arene dello Studio Zenit sono rimaste identiche (confrontate 3000 su 3000).

| Elemento | Quanti | Note |
|---|---|---|
| Piazza | 10 esagoni, livello 1 | Isola al centro, con i posti della bandiera: sempre presente |
| Canale | da 26 a 58 esagoni | Gira intorno alla piazza e serpeggia fino ai due bordi, largo 1 o 2; nel 60% delle arene prova ad aggiungere un rio cieco |
| Passerelle di legno | 1–2 per squadra verso la piazza, 1–2 sul canale | Livello 0: si passa senza fatica |
| Ponte alto | 1 per squadra, 3–5 esagoni | Livello 2, scavalca il canale, con una scala per sponda |
| Altana | 1 per squadra, 3 esagoni | Livello 3, al posto dell'insegna gigante |
| Pontili | 2–3 gruppi per squadra | Livello 1 |
| Bandiera | 2 posti in piazza | Uno per lato, ne compare una sola |
| Spiazzi | 2 da 5 esagoni | Sulla riva, senza coperture: erano le zone laterali |
| Nodus | 4 | A terra, come allo Studio Zenit |
| Coperture | gli stessi numeri dello Studio Zenit | Stessi tipi, resistenza e ripari; cambia l'aspetto |

Prova: `node tools/arene/prova_generatore.js 3000 "" 1`. Risultato: 3000 valide su 3000, in media 5 tentativi. Venti ricontrollate con `tools/arene/controlla_pianta.py`, scritto a parte: nessun errore.

## Equilibrio (con le zone, prima del ruba bandiera)

1000 partite per arena tra computer Difficile, squadre scelte a turno (`LUOGO=1 SCELTA=si node tools/regole/torneo.mjs 1 501`, `LUOGO=0` per lo Studio Zenit):

| A partita | Studio Zenit | Mercato dei Canali |
|---|---|---|
| Danni | 72,9 | 71,2 |
| K.O. | 6,79 | 6,62 |
| Punti | 17,8 | 17,9 |
| Vince chi prende il primo campione | 55% | 57% |
| Campioni, dal meno al più vincente | 41% (Tibor) – 54% (Okoro) | 40% (Tibor) – 54% (Okoro) |

Niente power creep. Altre 600 partite per arena con le squadre a caso danno lo stesso quadro: danni 68,1 al Mercato e 68,6 allo Studio Zenit, K.O. 6,2 e 6,3, punti 17,3 e 17,4. Le differenze dei singoli campioni tra le due arene cambiano segno da una prova all'altra, quindi stanno nell'incertezza. Il computer cammina in acqua nel 5,7% dei passi e sulle passerelle nel 9,2%. Il ponte alto lo usa poco (livello 2: 0,6% dei passi, allo Studio Zenit 0,3%).

## Aspetto

Colori: pietra grigia, legno slavato, tegole ardesia, tende verde acqua e bianche. Restano riservati giallo (Vis), viola (Nodus), rosso e arancione (squadra rossa) e il verde acceso delle zone. Il controllo è in `tools/arene/provvisorie_mercato.py`.

| Copertura nelle regole | Allo Studio Zenit | Al Mercato |
|---|---|---|
| `cassa` | baule da tournée | cassa di merce |
| `distributore` | distributore di bibite | bancarella |
| `muretto` | muretto blindato | parapetto di pietra |
| `vetrata`, `maxischermo` | – | gli stessi: è attrezzatura dello show |

Restano in comune anche scala, Nodus, riflettori, tribune e drone-telecamera.

### Dintorni

Case, banchine, lampioni, barche e campanile intorno alla laguna: rifatti il 28 dicembre 2026, vedi «Dintorni delle arene» in [`../design.md`](../design.md).

### Acqua

La disegna il motore (`ACQUA` in `src/motore/materiali.js`), così scorre senza giunture da un esagono all'altro: onde deformate, increspature, luci della città specchiate, ombra e schiuma lungo le rive, filo tenue degli esagoni per contare i passi. Chi ci entra affonda di qualche pixel, con cerchi, spruzzi e un suono (`guado`). In qualità Bassa ha uno strato in meno e niente luci specchiate. Sul Lenovo è fluida (provata dall'utente il 28 dicembre 2026).

## Disegni PixelLab

L'utente li comincia quando vuole; Claude non li propone prima del **14 gennaio 2027** (restano circa 600 crediti). Eccezione: l'acqua, chiesta dall'utente il 28 dicembre 2026.

Ogni disegno approvato si salva in `assets/arene/mercato-dei-canali/pezzi/` **con lo stesso nome** del file in `provvisorie/`; poi `python3 tools/motore/prepara_dati.py texture` lo mette al posto di quello provvisorio. Metodo e impostazioni: [`prompt-pixellab.md`](prompt-pixellab.md).

| Ordine | Pezzo | File | Misura |
|---|---|---|---|
| 1 | Banchina | `m-banchina-1…4` | tassello esagonale 64 × 64 |
| 2 | Bancarella intatta e danneggiata | `m-bancarella-1…4`, `-danneggiata`, `-tetto` | 40 × 60, tetto 40 × 24 |
| 3 | Cassa di merce: lati e sopra | `m-cassa-lato-…`, `m-cassa-coperchio-…` | 32 × 32 |
| 4 | Parapetto | `m-parapetto-…` | 64 × 40 |
| 5 | Ponte alto e arco | `m-ponte-1…2`, `m-arco-1…2` | 64 × 64, 32 × 32 |
| 6 | Passerella e pontile | `m-legno-1…2`, `m-pontile-1…3` | 64 × 64 |
| 7 | Piazza | `m-piazza-1…3` | 64 × 64 |
| 8 | Altana e stendardo | `m-altana-1…2`, `m-stendardo` | 64 × 64, 36 × 93 |
| 9 | Lati di pietra e di legno | `m-lato-pietra-1…4`, `m-lato-legno-1…4` | 32 × 32 |
| 10 | Macerie | `m-macerie-legno-…`, `m-macerie-pietra-…` | 64 × 64 |

Se i crediti non bastano si può fermarsi dopo i primi 4: il resto regge anche provvisorio.

### Palazzi intorno al Mercato (idea dell'utente, 29 dicembre 2026)

I palazzi disegnati dal codice gli piacciono «moltissimo»; si è chiesto se rifarli con PixelLab. **Fatta la prima facciata, nel gioco dal 30 dicembre 2026** (risultato qui sotto).

- **Cosa cambia:** solo le facce, non le forme. In `src/motore/citta.js` un piano è alto 64 pixel e un modulo con una finestra è largo 32; la faccia da 128 × 128 si compone ripetendo la cella qui sotto.
- **Finestre spente nel disegno:** le accende il codice, come oggi, ognuna a caso. Se la luce fosse nel disegno, le stesse finestre accese si ripeterebbero in fila e il blackout di Noctelia non le spegnerebbe. Per trovare il vetro il codice cerca il blu scurissimo: deve essere di un colore solo, senza riflessi.
- **Una tinta sola:** le 4 tinte dell'intonaco le fa il codice.
- **Se piace:** servono altre 3 immagini (piano terra con porta sull'acqua, tegole, pietra della banchina), dopo i primi 4 pezzi della tabella, che stanno sotto i campioni e si vedono da vicino.

#### Facciata dei piani alti: prompt della prova (64 × 64)

| Impostazione | Valore |
|---|---|
| Strumento | **Create S-XL image (Pro)** |
| Misura | **64 × 64** |
| No background | **spento** (la parete riempie tutta l'immagine) |
| Immagine di stile | [`stile-facciata-64x64.png`](../../assets/arene/mercato-dei-canali/riferimenti-stile/stile-facciata-64x64.png), copiando **colori, contorno e ombreggiatura**, non il dettaglio |
| Immagini di riferimento | nessuna |

Uscita attesa: 16 varianti (4 × 4), immagine 256 × 256.

```
Flat square texture of one storey of an old canal-side house wall at night, viewed straight from the front, no perspective, filling the whole image. Exactly two identical tall arched windows side by side, one centered in the left half and one centered in the right half, pale grey stone frames and stone sills, thin dark mullions. All window glass is one flat very dark navy color, lights off, no reflections. Left window has narrow open dark teal wooden shutters, right window has a small flower box with dark green leaves and pale blue flowers. Weathered blue-grey plaster with fine cracks and a few worn patches of grey stone. One thin horizontal stone ledge along the top edge. Plain plaster along the left and right edges so it repeats sideways without visible seams. Flat even lighting, no cast shadows, no sky, no roof, no ground, no door, no lamp, no people, no text, no yellow, no purple, no red, no orange.
```

**Risultato (30 dicembre 2026), approvato dall'utente e pubblicato:** una generazione, 16 celle; foglio in `assets/arene/mercato-dei-canali/pezzi/facciata/sorgenti/`. Finestre centrate e zero colori riservati, ma l'intonaco è uscito **trasparente** in tutte. Non serve rigenerare: l'intonaco lo dipinge il codice, nelle 4 tinte, e dal foglio si prendono i pezzi con `python3 tools/arene/rifinisci_facciata.py` (scrive `dati/facciata.png` e stampa la riga `PEZZI` di `src/motore/citta.js`): 8 finestre con le persiane, 8 con i fiori, 8 gruppi di mattoni scoperti, 8 crepe. Il gioco li mescola a caso, quindi non si ripete sempre la stessa coppia. Luci (almeno una finestra accesa per piano alto), riflessi e cornicione con i dentelli li fa il codice. Al piano terra le finestre sono le stesse; le porte restano disegnate dal codice, almeno una ogni quattro moduli.

### Acqua: prompt (prova facoltativa)

Una sola texture **quadrata che si ripete**, non tasselli esagonali: quelli sarebbero fermi, con le ripetizioni in vista. Il motore la farebbe scorrere in due direzioni e terrebbe riflessi, ombra e schiuma. Non è ancora collegata: si collega quando il disegno è approvato.

- Strumento: **Create S-XL image (Pro)**, 128 × 128, No background **spento**, nessuna immagine di stile.

```
Seamless tileable water texture, top-down view straight from above, dark night canal water, deep teal and blue-black, soft irregular ripples and thin broken light lines, natural realistic water surface, pixel art, low contrast, even brightness across the whole image, edges match so it repeats without visible seams, no shore, no objects, no fish, no foam, no text, no yellow, no purple, no red, no orange
```

Controllo: messa 3 × 3 non si devono vedere giunture né macchie che si ripetono; luminosità media bassa, sotto quella della banchina.

## Cosa manca

1. I disegni PixelLab al posto della grafica provvisoria, nell'ordine di «Disegni PixelLab», dal 14 gennaio 2027.
