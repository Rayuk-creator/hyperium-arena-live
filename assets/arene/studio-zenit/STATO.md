# Studio Zenit – stato dei pezzi PixelLab

Prompt e impostazioni: [`docs/arene/prompt-pixellab.md`](../../../docs/arene/prompt-pixellab.md).

## Come si controlla uno zip

1. PixelLab dà un'immagine 259 × 259 con 16 tasselli 64 × 64 in una griglia 4 × 4, separati da 1 pixel trasparente. Si ritagliano e si salvano in una cartella per pezzo con nomi `pezzo-RIGA-COLONNA.png` (posizione nell'immagine): per esempio `terreno/pista-led/pista-led-2-3.png` è il terzo tassello della seconda riga. Nella pista LED ogni riga era una voce del prompt; nel tetto le voci erano mescolate. I tasselli scartati non si salvano.
2. Controllo automatico:
   `python3 tools/arene/controlla_tasselli.py assets/arene/studio-zenit/terreno/pista-led --mosaico assets/arene/studio-zenit/terreno/pista-led/anteprima.png`
   Dice grandezza e forma del tassello (esagono con la punta in alto visto da sopra: PixelLab lo fa 64 × 64, cioè l'esagono riempie un quadrato; un esagono regolare sarebbe 64 × 74), se ci sono pixel gialli o viola (devono essere 0), il colore medio e la luminosità; il mosaico mostra i tasselli mescolati in un nido d'api.
3. Controllo a occhio, tassello per tassello: niente lati disegnati, niente ombre o luce da una parte, niente testo, LED tenui, disegno che resta dentro l'esagono.
4. Si scrive qui sotto il risultato.

## Terreno

| Pezzo | Livello | Varianti | Stato |
|---|---|---|---|
| Pista LED | 0 | 4 voci × 4 copie | **OK** (secondo tentativo, vedi sotto) |
| Tetto | 0 | 14 tasselli | **OK** (vedi sotto) |
| Palco | 1 | 8 tasselli | **OK** (vedi sotto) |
| Pedana | 1 | 16 tasselli | **OK** (vedi sotto) |
| Passerella a grata | 2 | 8 tasselli | **OK** (vedi sotto) |
| Tetto dell'insegna | 3 | 16 tasselli | **OK** (vedi sotto) |
| Lati dei prismi (metallo e LED) | tutti | 16 quadrati 32 × 32 | **OK** (secondo tentativo, vedi sotto) |

### Pista LED – primo tentativo (21 dicembre 2026, scartato)

PixelLab ha dato 16 tasselli (4 per ogni voce del prompt), ognuno 64 × 50. Colori giusti (colore medio circa `#2a394d`, niente giallo né viola), LED ciano tenui lungo il bordo, varianti della voce 2 con luci centrali diverse (rombo pieno, rombo piccolo, rombo vuoto, anello), voce 3 tratteggiata: lo stile va bene.

Scartato per la forma: vista inclinata (la faccia superiore è schiacciata, circa 64 × 36 invece di 64 × 74), lati del prisma disegnati (circa 14 pixel) e contorno scuro. Così non si può mettere sulla faccia superiore del prisma 3D. Nella quarta voce c'è anche un riflesso in diagonale (luce da una parte). I PNG non sono salvati.

### Pista LED – secondo tentativo (21 dicembre 2026, approvato)

Impostazioni: view angle 90°, tile thickness 0%, senza outline; prompt di `prompt-pixellab.md` senza «on the glossy surface» nella voce 4. PixelLab ha dato un'immagine 259 × 259 con 16 tasselli in 4 righe (una riga per voce), separati da 1 pixel trasparente; ritagliati e salvati come `pista-led-VOCE-COPIA.png`. Mosaico: [`terreno/pista-led/anteprima.png`](terreno/pista-led/anteprima.png).

Controllo automatico: 16 su 16 OK. Ogni tassello è 64 × 64, vista tutta dall'alto, niente lati e niente ombre, forma esagonale piena (nessun pixel vuoto dentro); zero pixel gialli e viola; colore medio da `#323d51` a `#354255`, luminosità media 60–65 su 255 (tutti uguali tra loro, nessuna variante più chiara delle altre).

**Formato:** l'esagono di PixelLab riempie un quadrato 64 × 64, non è regolare (sarebbe 64 × 74). Nel motore la texture si mette sulla faccia superiore del prisma stirandola in altezza del 15,5%: con la telecamera 3D inclinata e girevole non si nota. Vale per tutti i tasselli «hex pointy» di PixelLab.

Controllo a occhio, voce per voce:

| Voce | Cosa si vede | Nota |
|---|---|---|
| 1 – bordo LED e giunture | LED ciano continuo vicino al bordo, 4 pannelli di metallo con rivetti | Le 4 copie sono quasi uguali |
| 2 – luce al centro | LED continuo e una luce tonda ciano al centro, piuttosto luminosa | Nel mosaico salta all'occhio: nel motore usarla di rado (circa 1 esagono su 10) per non fare un effetto a pois |
| 3 – bordo tratteggiato | LED ciano a trattini, pannelli con una giuntura in diagonale | Le 4 copie sono quasi uguali |
| 4 – graffi | LED continuo, graffi chiari diversi in ogni copia | Ai vertici in alto e in basso la forma è un po' più tonda: 34–46 pixel fuori dall'esagono ideale, che il motore taglia via sulla faccia del prisma |

Tutti hanno un bordino scuro di 1–2 pixel fuori dal LED (non è l'outline di PixelLab, fa parte del pannello): sulla pista disegna la griglia, va bene per leggere gli esagoni. Il primo tentativo (inclinato e con i lati) è descritto sopra ed è scartato.

### Tetto (21 dicembre 2026, approvato con 2 scarti)

Impostazioni: quelle della pista LED (view angle 90°, tile thickness 0%, senza outline), style reference `pista-led-1-1.png`, `pista-led-3-1.png`, `pista-led-4-2.png`; prompt di `prompt-pixellab.md`. Al primo tentativo: 16 tasselli, voci mescolate nelle righe. Mosaico: [`terreno/tetto/anteprima.png`](terreno/tetto/anteprima.png).

Controllo automatico: 16 su 16 OK. Tutti 64 × 64, vista dall'alto, niente lati né ombre, zero pixel gialli e viola, colore medio da `#2e3545` a `#394354`, luminosità 53–66 su 255: un po' più scuro e più grigio della pista (60–65), senza LED sul bordo, quindi si distingue dalla pista come volevamo. Alcuni tasselli hanno 12–31 pixel fuori dall'esagono ideale ai vertici: li taglia il motore.

| Tassello | Cosa si vede | Esito |
|---|---|---|
| 1-1 | Lastra con crepe e 4 bulloni | OK |
| 1-2 | Griglia di scolo piccola | OK |
| 1-3 | Botola grande chiara con rivetti | OK; è il più chiaro (66), usarlo di rado |
| 1-4 | Canalina dal vertice in alto a una scatola con luce ciano | OK; la canalina finisce sul bordo e non continua nel vicino: usarlo di rado |
| 2-1 | Griglia con macchia scura | OK |
| 2-2 | Botola con maniglia e ruggine | **Scartato:** sembra una valigetta, si confonde con l'oggetto da portare |
| 2-3 | Tubo dal bordo sinistro a una scatola con luce ciano | OK; tubo che esce dal bordo: usarlo di rado |
| 2-4 | Lastra sfondata a raggiera | OK; sembra il segno di un impatto: usarlo di rado per non confonderlo con un effetto di gioco |
| 3-1 | Botola scura con colature | OK |
| 3-2 | Canalina in diagonale dal bordo a una scatola con luce ciano | OK; usarlo di rado (come 1-4) |
| 3-3 | Lastra quasi liscia | OK, buona come base |
| 3-4 | Griglia con colature | OK |
| 4-1 | Scatola con tubi verso il basso e verso destra | OK; tubi che escono dal bordo: usarlo di rado |
| 4-2 | Lastra con crepe e macchie | OK |
| 4-3 | Griglia quadrata con crepe | OK |
| 4-4 | Pannello storto con cerniere | **Scartato:** sembra un cartello o un oggetto appoggiato, non il pavimento |

### Palco (21 dicembre 2026, approvato: 8 tasselli su 16)

Impostazioni: quelle del tetto, prompt di `prompt-pixellab.md` (colore chiesto `#3f4971`). PixelLab ha dato una riga per voce. Mosaico: [`terreno/palco/anteprima.png`](terreno/palco/anteprima.png).

Controllo automatico: 16 su 16 OK per forma (64 × 64, vista dall'alto) e colori riservati (zero gialli e viola). Luminosità media: righe 1, 2 e 4 tra 63 e 68 su 255, riga 3 tra 82 e 83. Per confronto la pista LED è 60–65; il colore chiesto `#3f4971` vale 74 e `#2a3150` vale 50, quindi PixelLab non segue il codice del colore alla lettera (la pista è uscita più chiara del chiesto, il palco più scuro).

| Riga (voce) | Cosa si vede | Esito |
|---|---|---|
| 1 – doppio LED | Due linee LED ciano lungo il bordo; in 1-3 qualche graffio, in 1-4 centro un po' più scuro | OK (salvati) |
| 2 – raggi e piastra | Sei linee dagli angoli a una piastra tonda al centro (in 2-2 grigia, nelle altre blu) | OK (salvati) |
| 3 – pannelli a spina di pesce | Pannelli chiari con la spina di pesce in ombra e luce | **Scartati:** il chiaroscuro fa sembrare il tassello un cubo in rilievo (si confonde con una cassa); in 3-3 c'è anche un pixel arancione |
| 4 – nastri e graffi | Pezzi di nastro bianchi, azzurri e ciano sparsi | **Scartati:** sembrano coriandoli o detriti, si confondono con le macerie e con gli effetti |

**Luminosità (decisa il 21 dicembre 2026):** i tasselli salvati sono solo 2–7 punti più chiari della pista. Scelta la strada A: tutte le texture del terreno con la stessa luminosità, i livelli alti li schiarisce il motore (vedi `docs/arene/studio-zenit.md`, Colori). Il palco quindi va bene così.

### Pedana (21 dicembre 2026, approvata: 16 tasselli su 16)

Impostazioni: quelle comuni con le solite style reference; prompt di `prompt-pixellab.md`. Questa volta PixelLab ha messo una voce per **colonna**. Mosaico: [`terreno/pedana/anteprima.png`](terreno/pedana/anteprima.png).

Controllo automatico: 16 su 16 OK, 64 × 64, vista dall'alto, zero gialli e viola, luminosità 57–60 su 255 (in linea con pista, tetto e palco, come deciso). Alcuni tasselli hanno 33–36 pixel fuori dall'esagono ideale ai vertici: li taglia il motore.

| Colonna (voce) | Cosa si vede | Esito |
|---|---|---|
| 1 – lastra con bordino | Lastra liscia opaca con bordino rialzato e bulloni agli angoli | OK |
| 2 – lamiera antiscivolo | Trama fitta a rombi con bordino e bulloni, qualche segno chiaro sul bordo | OK |
| 3 – segni ciano agli angoli | Piccoli quadratini ciano agli angoli (in 3-3 e 4-3 quasi spenti), in 2-3 pannelli con giunture | OK |
| 4 – giunture e graffi | Pannelli con giunture dritte o in diagonale e graffi chiari, senza bordino | OK |

Si distingue bene dal palco: niente LED sul bordo, superficie opaca.

### Passerella a grata (21 dicembre 2026, approvata: 8 tasselli su 16)

Impostazioni: quelle comuni con le solite style reference; prompt di `prompt-pixellab.md`. Una voce per riga. Mosaico (solo i tasselli salvati): [`terreno/passerella/anteprima.png`](terreno/passerella/anteprima.png).

Controllo automatico: 16 su 16 OK per forma (64 × 64, vista dall'alto) e colori riservati (zero gialli e viola). Gli spazi della grata sono scuri e non trasparenti: solo in 1-3 e 1-4 c'è 1 pixel vuoto dentro l'esagono, trascurabile. Alcuni tasselli hanno fino a 35 pixel fuori dall'esagono ideale ai vertici: li taglia il motore.

| Riga (voce) | Cosa si vede | Luminosità | Esito |
|---|---|---|---|
| 1 – grata fine con cornice e bulloni | Grata a quadretti fitta, cornice piena con bulloni; in 1-3 e 1-4 la cornice è più chiara, in 1-2 e 1-4 qualche macchia di ruggine (in 1-4 13 pixel marroni, non rosso squadra) | 58–67 | OK (salvati) |
| 2 – sbarre parallele | Sbarre orizzontali (2-1), diagonali (2-2), verticali (2-3, 2-4 con sbarre rotte) | 39–44 | **Scartati:** molto più scuri degli altri pezzi, e le sbarre in direzioni diverse nel mosaico spezzano la passerella |
| 3 – LED ciano sulla cornice | Grata con LED ciano lungo tutta la cornice (3-3 tratteggiato, 3-4 quasi spento) | 44–55 | **Scartati:** LED molto più accesi della pista (circa 100–165 pixel ciano vivi contro 21–76): il bordo luminoso sembra un esagono selezionato o il contorno di una zona |
| 4 – graffi e sbarre consumate | Grata con segni chiari di usura, in 4-4 macchie scure | 59–69 | OK (salvati) |

Si distingue bene da pista, palco e pedana: grata a quadretti con il buio sotto, cornice piena senza LED.

### Tetto dell'insegna (21 dicembre 2026, approvato: 16 tasselli su 16)

Impostazioni: quelle comuni con le solite style reference; prompt di `prompt-pixellab.md` (1f). Una voce per riga. Mosaico: [`terreno/tetto-insegna/anteprima.png`](terreno/tetto-insegna/anteprima.png).

Controllo automatico: 16 su 16 OK, 64 × 64, vista dall'alto, zero gialli e viola, luminosità 58–62 su 255 (la più uniforme finora, in linea con gli altri pezzi). Alcuni tasselli hanno 11–29 pixel fuori dall'esagono ideale ai vertici (li taglia il motore); in 3-4 c'è 1 pixel vuoto dentro, trascurabile.

| Riga (voce) | Cosa si vede | Esito |
|---|---|---|
| 1 – lamiera con giunture | Lamiera liscia con bordino rialzato, giunture dritte o diagonali e rivetti | OK |
| 2 – botola tonda | Botola tonda a filo al centro, senza maniglia (in 2-3 un po' più scura) | OK; l'anello ha un filo di luce a destra, lieve. Al centro del tassello può finire sotto il Nodus: se si confonde con la sua base, usare righe 1 e 4 sotto il Nodus |
| 3 – griglia di aerazione | Griglietta quadrata e, in 3-1, 3-2 e 3-4, una lucina ciano di pochi pixel (in 3-3 assente) | OK; la lucina è minuscola, giusta per il livello 3 |
| 4 – macchie e graffi | Lamiera con macchie d'acqua scure e qualche graffio chiaro (più marcati in 4-3 e 4-4) | OK |

Si distingue bene dagli altri pezzi: lamiera liscia e pulita, senza LED sul bordo e senza grata. Con 3 esagoni per squadra bastano poche varianti: le 16 servono per variare tra un'arena e l'altra.

### Lati dei prismi – primo tentativo (21 dicembre 2026, scartato)

Shape square, ma con style reference i tasselli esagonali della pista: PixelLab ha fatto 16 esagoni 64 × 64 invece di quadrati. Lo stile andava bene (LED ciano dritti da bordo a bordo nelle voci 3 e 4, zero gialli e viola), la forma no: ritagliando il rettangolo centrale si perdono le giunture e la feritoia della voce 2 viene tagliata. Non salvati. Per il secondo tentativo le style reference sono ritagli quadrati 32 × 32 di tasselli approvati, in [`terreno/riferimenti-lati/`](terreno/riferimenti-lati/).

### Lati dei prismi – secondo tentativo (21 dicembre 2026, approvato: 16 su 16)

Impostazioni: shape square, 32, view angle 90°, thickness 0%, senza outline, style reference i ritagli quadrati di [`terreno/riferimenti-lati/`](terreno/riferimenti-lati/). PixelLab ha dato un'immagine 131 × 131 con 16 quadrati 32 × 32 separati da 1 pixel trasparente, una voce per riga; ritagliati come `lato-RIGA-COLONNA.png`. Anteprima: [`terreno/lati/anteprima.png`](terreno/lati/anteprima.png), tre pareti (metallo, LED al centro, LED in alto) di 6 lati × 3 livelli, già stirati a 37 pixel come nel motore.

Controllo automatico (`--lati`): 16 su 16 OK, quadrati pieni, zero gialli e viola, luminosità 56–64 su 255. Bordi sinistro e destro quasi uguali (differenza 0–4): affiancati non si vedono salti e i LED continuano da un lato all'altro. Sopra e sotto la differenza è alta (45–65) perché c'è la giuntura voluta: filo chiaro in alto, riga scura in basso, così tra un livello e l'altro si vede un pannello nuovo.

| Riga (voce) | Cosa si vede | Uso |
|---|---|---|
| 1 – metallo con bulloni | Pannello liscio, bulloni agli angoli, qualche graffio leggero | Pedane, passerella, insegna |
| 2 – metallo con feritoia | Pannelli con feritoie di aerazione (in 2-3 doppia, più in basso) e graffi | Pedane, passerella, insegna; un po' più movimentati, mescolarli con la riga 1 |
| 3 – LED al centro | Striscia ciano a metà altezza (riga di pixel 15, contando da 0), giunture dei pannelli; in 3-1 e 3-2 un segno scuro a griglia appena visibile, va bene | Palco |
| 4 – LED in alto | Striscia ciano vicino al bordo alto (riga di pixel 7, contando da 0), bulloni | Palco (in alternativa alla riga 3) |

**Regola per il motore:** sui lati di uno stesso prisma usare una sola riga LED (tutta 3 o tutta 4), perché la striscia è a un'altezza diversa e cambiando riga non continuerebbe. I tasselli di metallo (righe 1 e 2) si possono mescolare liberamente.

## Macerie

| Pezzo | Voci | Stato |
|---|---|---|
| Macerie di cassa | righe 1 e 2 | **OK** (secondo tentativo, 8 tasselli) |
| Macerie di distributore | riga 3 | **OK** (4 tasselli) |
| Macerie di muretto | riga 4 | **OK** (4 tasselli) |

### Macerie – primo tentativo (21 dicembre 2026, scartato)

PixelLab ha dato un'immagine 131 × 131: 16 tasselli da **32 × 32** invece di 64 (era rimasto il tile size dei lati dei prismi). A quella grandezza l'esagono esce quasi tondo (lo script segnala 78–93 pixel fuori dall'esagono ideale e 34–37 vuoti dentro). Zero gialli e viola, luminosità 51–52 su 255. Una voce per riga.

| Riga (voce) | Cosa si vede | Esito |
|---|---|---|
| 1 – cassa | Un baule intero con bordi argento, in prospettiva, e qualche pezzo accanto | **Scartato:** sembra una cassa intatta, non macerie; la prospettiva disegnata gira male con la telecamera |
| 2 – cassa | Due metà di baule in piedi, in prospettiva | **Scartato:** come la riga 1 |
| 3 – distributore | Il distributore intero sdraiato, con schegge bianche e luce ciano | **Scartato:** si legge come un oggetto, non come rottami |
| 4 – muretto | Lastre scure e sbarre sparse | Idea giusta ma troppo scuro, si confonde col pavimento; scartato con il resto |

Non salvati. Secondo tentativo: tile size 64 e testo con soli frammenti piatti (`prompt-pixellab.md`, Famiglia 2).

### Macerie – secondo tentativo (21 dicembre 2026, approvato: 16 su 16)

Impostazioni: Create tiles (Pro), hex pointy, **64**, view angle 90°, thickness 0%, senza outline, style reference `tetto-2-4`, `tetto-3-3`, `tetto-4-2` (64 × 64). Attenzione: con le reference quadrate 32 × 32 dei lati ancora caricate, PixelLab mette da solo il tile size a 32; vanno tolte. Una voce per riga; ritagliati come `macerie/macerie-RIGA-COLONNA.png`. Mosaico: [`macerie/anteprima.png`](macerie/anteprima.png).

Controllo automatico: 16 su 16 OK, 64 × 64, esagono pieno (0 pixel fuori dall'esagono ideale, 1 in 4-4), zero gialli e viola, luminosità 51–69 su 255. Hanno il bordino rialzato con i bulloni del tetto e niente LED: dove si rompe una copertura sulla pista, l'esagono perde il LED e si capisce che è rovinato.

| Riga (voce) | Cosa si vede | Esito |
|---|---|---|
| 1 – cassa | Strisce d'alluminio argento piegate, pannelli antracite rotti, bulloni | OK |
| 2 – cassa | Angolari argento, schegge antracite; in 2-2 e 2-4 due cavi neri | OK; i cavi avevano la punta di rame rosso-arancio (2 pixel ciascuno, in 2-4 `#ea553d`, troppo vicino al rosso della squadra B): **ritoccati a mano** in grigio chiaro `#b0b6c2` |
| 3 – distributore | 3-1 schegge bianche e una lattina, 3-4 due lattine e schegge; 3-2 e 3-3 solo vetri scuri | OK; 3-2 e 3-3 sono i più scuri (51–52) e si leggono meno come rottami: nel motore mescolarli con 3-1 e 3-4 |
| 4 – muretto | Lastre di corazza grigie, sbarre piegate, briciole | OK |

Nel mosaico i rottami si distinguono bene dal pavimento, i più leggibili sono righe 1 e 4.

## Coperture

Strumento: **Create S-XL image (Pro)**, immagine di stile `terreno/lati/lato-1-1.png` (dettaglio, contorno, ombreggiatura; non i colori). Prompt e misure: `prompt-pixellab.md`, Famiglia 3.

| Pezzo | Stato |
|---|---|
| Cassa, lato intatto | **OK** (4 scelti) |
| Cassa, coperchio intatto | **OK** (3, ricostruiti a mano a 32 × 32) |
| Cassa, lato e coperchio danneggiati | **OK** (4 lati e 4 coperchi, danni trapiantati sull'intatto) |
| Muretto, davanti intatto | **OK** (secondo tentativo, 4 scelti, cornice e giunture riempite) |
| Muretto, davanti danneggiato | **OK** (4, danni trapiantati sull'intatto 3-1) |
| Distributore, davanti intatto | **OK** (4 su 16, primo tentativo) |
| Distributore, davanti danneggiato | **OK** (4, uno per ogni intatto) |
| Vetrata | Deciso: pannello disegnato con PixelLab, trasparenza ed effetto olografico del motore; **OK** (4 intatte e una incrinata, 60 × 48, ricostruite) |
| Maxischermo | **OK** (2 facce, 60 × 80, rifinite; vedi sotto) |

### Cassa, lato intatto (21 dicembre 2026, approvato: 4 su 49)

Chiesto 40 × 32. PixelLab ha dato un'immagine 160 × 416: 49 celle 40 × 32 in 4 colonne × 13 righe (l'ultima riga ha solo la prima cella), senza pixel di separazione. In ogni cella il baule è un **quadrato pieno 32 × 32** (colonne di pixel 4–35) e gli angolari sporgono di 1 pixel ai lati: la faccia non riempie i 40 pixel. Il motivo: PixelLab porta la tela alla misura dell'immagine di stile (`lato-1-1.png`, 32 × 32); per il muretto e il distributore ci sono immagini di stile già della misura giusta in `coperture/riferimenti-stile/`. Si ritaglia il quadrato 32 × 32 e il motore lo stira a 36 × 32 (cassa ridotta a 36 × 36 × 32). Zero gialli e viola, luminosità 101–107 su 255 (la cassa si stacca bene dal pavimento, 55–68).

Quasi tutte le celle sono uguali: pannello antracite, bordo d'alluminio argento, due chiusure in alto, maniglia al centro. Scartate: con pannello a righe diagonali (4-4, 7-4, 10-3: sembrano danneggiate o segnaletica; in 7-4 c’è anche un buco trasparente), con pannello grigio chiaro (6-3, 10-1, 13-1), con buchi trasparenti dentro (1-4, 3-4, 9-2, 12-4), senza bordo in alto (6-4), con la maniglia vuota (12-1).

Salvati in `coperture/cassa/` come `cassa-lato-RIGA-COLONNA.png` (32 × 32, già ritagliati): 1-2 (senza maniglia), 2-3, 5-1, 11-3. Nel motore mescolarli sui 4 lati della stessa cassa.

### Cassa, coperchio intatto (21 dicembre 2026, approvato: 3, ricostruiti)

Stessa griglia del lato: immagine 160 × 416, 49 celle 40 × 32. I coperchi sono usciti **rettangolari** (circa 38 × 29, non quadrati), con le righe in basso tagliate dalla cella (bordo sotto di 2 pixel invece di 3) e in molte celle il disegno che sconfina nella vicina. Zero gialli e viola. Varianti: lisci, con rivetti, divisi in due pannelli, con graffi chiari, con un pannellino in un angolo.

Scelti i tre lisci più puliti (1-2, 3-1, 3-2) e **ricostruiti a mano** a 32 × 32: preso il quarto in alto a sinistra (16 × 16, con angolare, bordo sopra e bordo a sinistra) e specchiato nei quattro quarti. Il coperchio viene perfettamente simmetrico, quadrato e pieno (0 pixel trasparenti); la luce di PixelLab (un po' più chiara in alto a sinistra) va persa, ma tanto la luce la fa il motore. Salvati come `coperture/cassa/cassa-coperchio-RIGA-COLONNA.png`.

Luminosità 79–80 su 255, più scuri dei lati (101–106): nel motore la faccia sopra di solito è la più illuminata, quindi va schiarita lì; da regolare con le prime prove.

### Cassa, lato e coperchio danneggiati (21 dicembre 2026, approvati: 4 + 4, ricostruiti)

Prompt 3c e 3d di `prompt-pixellab.md`, con l'intatto come immagine di riferimento. Tutte e due le uscite 160 × 416, 49 celle 40 × 32. Zero gialli e niente rosso o arancione in tutte le celle; qualche pixel viola nei coperchi 11-4, 12-1, 12-3, 13-1 (spariscono col trapianto).

- **Lati:** questa volta la cassa è uscita **rettangolare**, circa 37 × 31 (colonne 1–38), non il quadrato 32 × 32 dell'intatto. Danni presenti ma piccoli: buchi scuri, crepe a raggiera, graffi chiari; il bordo piegato e la chiusura rotta chiesti nel prompt non ci sono. Alcune celle quasi senza danni (4-1, 4-4, 9-2, 9-3, 13-1); in 1-2, 6-4, 9-4, 12-3 buchi trasparenti o bordo rotto.
- **Coperchi:** circa 33 × 32, molte varianti buone (buchi, crepe a raggiera, graffi, ammaccature tonde), ma spesso con il bordo d'alluminio interrotto o spostato e alcune celle rimpicciolite (2-3, 3-4) o vuote (1-3).

**Ricostruzione (`tools/arene/trapianta_danni.py`):** per avere il contorno identico all'intatto (niente salto di forma quando la cassa si danneggia) i danni sono stati **trapiantati sulla faccia intatta**: lo script allinea l'uscita sull'intatto (sulla maniglia per il lato, sul centro per il coperchio), prende solo i pixel che si staccano dal pannello e li copia solo dove l'intatto ha il colore del pannello. Bordo, angolari, chiusure e maniglia restano quelli approvati. Base: lato `cassa-lato-2-3.png`, coperchio `cassa-coperchio-1-2.png`.

Salvati in `coperture/cassa/` (32 × 32, 0 pixel trasparenti, zero gialli, viola, rossi):

| File | Danno | Luminosità |
|---|---|---|
| `cassa-lato-danneggiato-2-4.png` | Buco grande con crepe a destra della maniglia | 105 |
| `cassa-lato-danneggiato-5-3.png` | Buco grande con crepe in basso a sinistra, buco piccolo in alto a destra | 105 |
| `cassa-lato-danneggiato-8-2.png` | Due buchi (in alto a destra, in basso a sinistra) | 106 |
| `cassa-lato-danneggiato-12-2.png` | Graffi chiari e un buco in alto a destra | 110 |
| `cassa-coperchio-danneggiato-2-2.png` | Sei buchi | 77 |
| `cassa-coperchio-danneggiato-6-2.png` | Crepa a stella chiara | 85 |
| `cassa-coperchio-danneggiato-7-4.png` | Tre graffi chiari | 84 |
| `cassa-coperchio-danneggiato-12-1.png` | Buco scuro con crepe a raggiera | 75 |

Luminosità come gli intatti (lati 101–106, coperchi 78–79). Anteprima: [`coperture/cassa/anteprima.png`](coperture/cassa/anteprima.png) (righe: lati intatti, lati danneggiati, coperchi intatti, coperchi danneggiati, già stirati a 36 come nel motore).

**Regola per il motore (confermata il 21 dicembre 2026):** cassa con resistenza 3 → facce intatte; con resistenza 2 o 1 → facce danneggiate; a 0 diventa macerie. Sui 4 lati di una cassa danneggiata mescolare i 4 lati danneggiati. Vale per tutte le coperture: intatta a resistenza piena, danneggiata sotto (il muretto, resistenza 5, è danneggiato da 4 a 1).

### Muretto, davanti intatto (21 dicembre 2026, approvato: 4 su 16, secondo tentativo)

Primo tentativo (64 × 36 chiesto, dettaglio copiato dallo stile) scartato: vedi `prompt-pixellab.md`, 3e. Secondo tentativo: 64 × 40 (40 è il minimo di PixelLab), immagine di stile `stile-muretto-davanti-64x40.png` copiando solo contorno e ombreggiatura, prompt 3e. Uscita 256 × 160, 16 celle 64 × 40 senza separatori. Zero gialli, viola, rossi e arancioni in tutte le celle; led ciano minuscolo (0–11 pixel); luminosità 99–102 (sopra il pavimento, 55–68, vicina ai lati della cassa).

**Difetto e correzione:** PixelLab ha lasciato **trasparenti** la cornice scura e le giunture tra le piastre (le parti scure chieste nel prompt): piastre «sospese» e file di rivetti sul vuoto. I pixel trasparenti e semitrasparenti sono stati riempiti (fusi, per i semitrasparenti) con l'acciaio scuro neutro `#2c3238`: cornice e giunture diventano linee scure, la faccia è piena 64 × 40 (0 pixel trasparenti). Scartate 1-2, 1-3, 1-4, 4-4 (quasi vuote: solo cornice e rivetti) e 2-2 (led di 11 pixel, troppo grande).

Salvati in `coperture/muretto/` come `muretto-RIGA-COLONNA.png` (64 × 40):

| File | Cosa si vede | Luminosità | Ciano |
|---|---|---|---|
| `muretto-3-1.png` | Tre piastre uguali, la più pulita, senza led | 102 | 0 |
| `muretto-2-1.png` | Tre piastre più una stretta, led | 99 | 1 |
| `muretto-4-2.png` | Quattro piastre, led | 102 | 7 |
| `muretto-2-3.png` | Tre piastre, quella a destra divisa in due, led | 100 | 1 |

Anteprima: [`coperture/muretto/anteprima.png`](coperture/muretto/anteprima.png) (sopra 64 × 40 come nel motore, sotto 56 × 35 come nella prima proposta). Rimpicciolendo a «pixel più vicino» le file di rivetti perdono qualche pixel: nel motore provare anche il filtro a media. Davanti e dietro dello stesso muretto: due varianti diverse, oppure la stessa specchiata.

### Muretto, davanti danneggiato (21 dicembre 2026, approvato: 4, ricostruiti)

Prompt 3f di `prompt-pixellab.md`, riferimento `muretto-3-1.png`. Uscita 256 × 160, 16 celle 64 × 40: tre piastre come l'intatto, cornice e giunture di nuovo trasparenti, zero gialli, viola, rossi, arancioni. Danni vari: buchi di proiettile con bordo chiaro, crepe a stella, crepe a X, graffi, ammaccature.

**Trapianto** con `tools/arene/trapianta_danni_muretto.py` (nuovo, per le celle 64 × 40): allinea la sagoma delle piastre dell'uscita su quella della cella intatta com'era uscita da PixelLab (`coperture/muretto/sorgenti/muretto-3-1-pixellab.png`, con cornice e giunture trasparenti), copia solo i pixel di danno e solo sul colore della piastra dell'intatto approvato `muretto-3-1.png`: cornice, giunture, rivetti e filo chiaro restano identici. Comando:

`python3 tools/arene/trapianta_danni_muretto.py FOGLIO.png assets/arene/studio-zenit/coperture/muretto/muretto-3-1.png assets/arene/studio-zenit/coperture/muretto/sorgenti/muretto-3-1-pixellab.png assets/arene/studio-zenit/coperture/muretto/muretto-danneggiato 1-4 2-4 3-3 4-2`

Scelte le celle con danni su tutte e tre le piastre; scartate 2-1 e 4-3 (una o due piastre intatte); 2-2 e 3-1 buone ma più leggere, non salvate.

| File | Danno | Luminosità |
|---|---|---|
| `muretto-danneggiato-1-4.png` | Buchi a sinistra e a destra, crepa a X al centro | 101 |
| `muretto-danneggiato-2-4.png` | Buchi con bordo chiaro su tutte le piastre | 102 |
| `muretto-danneggiato-3-3.png` | Ammaccatura a sinistra, crepa a stella al centro, fila di buchi a destra | 97 |
| `muretto-danneggiato-4-2.png` | Buchi, crepa a stella al centro, due buchi grandi a destra | 99 |

0 pixel trasparenti, zero gialli, viola, rossi. Anteprima: [`coperture/muretto/anteprima.png`](coperture/muretto/anteprima.png) (righe: intatti, danneggiati; ognuna a 64 × 40 e a 56 × 35). **Regola per il motore:** resistenza 5 → facce intatte; da 4 a 1 → danneggiate; a 0 macerie (riga 4).

### Distributore, davanti intatto (22 dicembre 2026, approvato: 4 su 16, primo tentativo)

Prompt 3g di `prompt-pixellab.md`, 40 × 60, stile `stile-distributore-davanti-40x60.png` con solo contorno e ombreggiatura. Uscita **256 × 256 con celle 64 × 64**: il distributore (40 × 60) sta al centro di ogni cella, da x 12 a 51 e da y 2 a 61; ritagliato così. Facce piene tranne i 2 angoli in alto arrotondati (riempiti con il colore dei pixel vicini, così la faccia è un rettangolo come il lato della scatola); scartata 1-4 (cornice trasparente). Zero gialli, viola, rossi e arancioni; lattine argento, ciano solo su schermo e mensole; luminosità media 115–132. Scartati gli schermi grandi e accesissimi (1-1, 2-1, 4-2), riserva la 3-2 (quasi uguale alla 4-4).

| File | Cosa si vede |
|---|---|
| `distributore-1-2.png` | Il più semplice, schermo ciano medio |
| `distributore-2-3.png` | Led ciano sotto le mensole, schermo piccolo |
| `distributore-3-3.png` | Led sotto le mensole, schermo a righe |
| `distributore-4-4.png` | Pannello con fessure in più, linea di divisione sul corpo, schermo tenue |

Cella 1-2 com'era uscita (per il trapianto dei danni): `coperture/distributore/sorgenti/distributore-1-2-pixellab.png`. Anteprima: [`coperture/distributore/anteprima.png`](coperture/distributore/anteprima.png) (ogni faccia a 40 × 60 e a 36 × 54).

### Distributore, davanti danneggiato (22 dicembre 2026, approvato: 4, ricostruiti)

Prompt 3h, riferimento `distributore-1-2.png`. Uscita **160 × 256 con celle 40 × 64**, salvata in `coperture/distributore/sorgenti/distributore-danneggiato-foglio-pixellab.png`. PixelLab ha lasciato **trasparente tutto il corpo bianco** (nessun danno sul corpo) e ha disegnato vetrina e fessura più grandi che nell'intatto (vetrina 29 × 44 invece di 27 × 39). Danni sul vetro buoni: crepe a ragnatela, fori, crepe a stella; graffi sulla fessura; schermo non danneggiato.

Trapianto con `tools/arene/trapianta_danni_distributore.py` (senza argomenti rifà tutti e 4): riferimento pulito = mediana delle 16 celle, danno = differenza dalla mediana, copiato dentro vetrina e fessura dell'intatto; 2–3 fori di proiettile 3 × 3 sul corpo bianco in posti scelti a mano. **Un danneggiato per ogni intatto** (deciso il 22 dicembre 2026): quando si danneggia, schermo, vetrina e led restano dove sono.

| Intatto | Danneggiato | Danno (cella del foglio) |
|---|---|---|
| `distributore-1-2.png` | `distributore-1-2-danneggiato.png` | 1-1: stella media |
| `distributore-2-3.png` | `distributore-2-3-danneggiato.png` | 2-3: ragnatela su tutto il vetro |
| `distributore-3-3.png` | `distributore-3-3-danneggiato.png` | 3-4: stella in alto a destra |
| `distributore-4-4.png` | `distributore-4-4-danneggiato.png` | 4-3: due fori con crepe |

0 pixel trasparenti, zero gialli, viola, rossi; bordo e schermo identici all'intatto. **Regola per il motore:** resistenza 3 → intatto; 2 o 1 → il danneggiato con lo stesso nome; a 0 macerie (riga 3).

### Vetrata, pannello (22 dicembre 2026, approvato: 4 + 1 incrinata, ricostruiti)

Prompt 3i. Uscita 256 × 192, celle 64 × 48, pannello 58 × 42 nella cella; foglio in `coperture/vetrata/sorgenti/vetrata-foglio-pixellab.png`. Colori giusti (fondo quasi nero, 3–4 ciano, zero gialli, viola, rossi), ma **nessuna delle 16 celle è usabile così**: manca la cornice di metallo (solo la 2-4 ha un filo ciano), il nido d'ape è spezzato o irregolare, 1-1 e 2-1 hanno una griglia, 3-4 e 4-2 hanno molte linee trasparenti.

**Ricostruzione** con `tools/arene/ricostruisci_vetrata.py`: dal foglio vengono i colori, il filo ciano (2-4) e la posizione degli esagoni accesi; cornice di metallo di 3 pixel con staffe e nido d'ape regolare (passo 18 × 10) li disegna lo script. Salvati in `coperture/vetrata/`: 4-1 (nessun esagono acceso), 2-2 e 3-1 (due), 3-3 (uno). Luminosità 51–54.

**Rottura (deciso il 22 dicembre 2026):** la resistenza resta 1; non c'è uno stato danneggiato, ma una faccia `vetrata-incrinata.png` mostrata per circa 0,3 secondi prima che la vetrata sparisca. La ragnatela è quella della cella 2-3 del distributore danneggiato, girata e colorata di ciano chiarissimo: niente nuova generazione.

Anteprima (con prova di trasparenza): [`coperture/vetrata/anteprima.png`](coperture/vetrata/anteprima.png). Trasparenza provata, dalla luminosità dentro la cornice: fondo 27%, esagoni accesi deboli 51%, linee e accesi forti 65–88%, filo 88–100%; cornice piena. Comando usato:

`python3 tools/arene/ricostruisci_vetrata.py assets/arene/studio-zenit/coperture/vetrata/sorgenti/vetrata-foglio-pixellab.png assets/arene/studio-zenit/coperture/vetrata/vetrata 4-1 2-2 3-1 3-3 --crepa assets/arene/studio-zenit/coperture/distributore/sorgenti/distributore-danneggiato-foglio-pixellab.png`

## Maxischermo

### Maxischermo, faccia (22 dicembre 2026, approvato: 2 su 9, rifinite)

Prompt 4a, primo tentativo. Uscita 256 × 240 con celle **64 × 80** (4 per riga, 9 varianti); foglio in `maxischermo/sorgenti/maxischermo-foglio-pixellab.png`. Zero gialli, viola, rossi; ciano solo nelle spie.

| Cella | Esito |
|---|---|
| 2-1 | **Approvata**, `maxischermo-2-1.png`: cornice piena con angolari e bulloni, base con griglia; manca solo lo schermo (trasparente) |
| 1-3 | **Approvata**, `maxischermo-1-3.png`: cornice piena a pannelli, base con tre griglie e spie; schermo trasparente e qualche fessura nella cornice |
| 1-2 | Scartata: cornice buona ma bucata, filo intorno allo schermo irregolare |
| 1-1, 1-4, 2-2, 2-3, 2-4, 3-1 | Scartate: manca la cornice di metallo (trasparente) |

**Rifinitura** con `tools/arene/rifinisci_maxischermo.py`: metà destra specchiata (faccia simmetrica, larga 60 togliendo le colonne centrali), schermo riempito, filo ciano tenue di 1 pixel, fessure riempite con acciaio scuro. 0 pixel trasparenti; luminosità della cornice 51–57.

**Regola per il motore:** il colore `#10172a` c'è solo nello schermo ed è la maschera su cui animare logo e diretta (2-1: x 6–53, y 5–60 con gli angoli coperti dagli angolari; 1-3: x 6–53, y 6–60).

Anteprima: [`maxischermo/anteprima.png`](maxischermo/anteprima.png). Comando usato:

`python3 tools/arene/rifinisci_maxischermo.py assets/arene/studio-zenit/maxischermo/sorgenti/maxischermo-foglio-pixellab.png assets/arene/studio-zenit/maxischermo/maxischermo 2-1 1-3`

## Scala

### Scala, faccia (22 dicembre 2026, approvato: 2 su 16, rifinite)

Prompt 5a, primo tentativo. Uscita 160 × 256, 16 celle 40 × 64; foglio in `scala/sorgenti/scala-foglio-pixellab.png`. Scala larga 24 (30 con le staffe), montanti dritti e pieni; zero gialli e viola, un po' di ruggine. Due differenze dal prompt: pannello di fondo trasparente (previsto) e **7 pioli ogni 9 pixel** invece di 8 ogni 8.

| Cella | Esito |
|---|---|
| 1-2 | **Approvata**, `scala-1-2.png`: la più pulita, con 4 staffe |
| 3-1 | **Approvata**, `scala-3-1.png`: senza staffe |
| 3-2 | Riserva: tolto il contorno scuro è quasi uguale alla 3-1, pioli più chiari |
| 1-1, 1-3, 2-1, 2-2, 2-3 | Come la 1-2, ma con ruggine, graffi o pioli rovinati |
| 1-4 | Pioli scuri, si legge peggio |
| 4-2 | Come la 3-1, ma primo piolo più sottile |
| 2-4, 3-3, 3-4, 4-1, 4-3, 4-4 | Scartate: montanti bucati o sottili, ruggine, resti scuri |

**Rifinitura** con `tools/arene/rifinisci_scala.py`: 32 colonne centrali della cella (nessuna colonna tolta, nessun ridimensionamento), pioli di PixelLab rimessi a passo regolare (8, uno ogni 8 pixel: 4 per livello), pannello scuro pieno con bordo, ombra di contatto sotto i pioli, ruggine in grigio. 0 pixel trasparenti.

Anteprima: [`scala/anteprima.png`](scala/anteprima.png). Comando usato:

`python3 tools/arene/rifinisci_scala.py assets/arene/studio-zenit/scala/sorgenti/scala-foglio-pixellab.png assets/arene/studio-zenit/scala/scala 1-2 3-1`

## Insegna gigante

### Insegna, faccia con ZENIT in verticale (22 dicembre 2026, approvato: 1 su 4, rifinita)

Prompt 6a, primo tentativo. Uscita 80 × 192, 4 celle 40 × 96; foglio in `insegna/sorgenti/insegna-foglio-pixellab.png`. In tutte e 4 i 5 riquadri sono giusti: vuoti, uguali, passo 17. Zero gialli, viola, rossi.

| Cella | Esito |
|---|---|
| 2-1 | **Approvata**, `insegna-2-1.png`: cornice intera, 37 × 93, nessun buco |
| 1-2 | Riserva: pulita ma più piccola (31 × 88), cornice sottile, 1 pixel bucato |
| 1-1 | Scartata: traverse in parte trasparenti |
| 2-2 | Scartata: cornice spezzata e trasparente |

**Rifinitura** con `tools/arene/rifinisci_insegna.py`: tolta la colonna centrale (da 37 a 36, così le lettere sono centrate), lettere disegnate dallo script nei 5 riquadri (prima 18 × 11, dal 22 dicembre 2026 8 × 11 dopo la prova nel motore). Nessun pixel di cornice inventato.

**Regola per il motore:** faccia **36 × 93** a grandezza vera (non 96: PixelLab ha lasciato un margine), appesa a 1 pixel dal bordo alto della parete. Il colore `#3ee0d0` c'è solo nelle lettere ed è la maschera per accensione, sfarfallio e bagliore. Basta una faccia: le 3 scritte di un'insegna sono uguali.

Anteprima: [`insegna/anteprima.png`](insegna/anteprima.png). Comando usato:

`python3 tools/arene/rifinisci_insegna.py assets/arene/studio-zenit/insegna/sorgenti/insegna-foglio-pixellab.png assets/arene/studio-zenit/insegna/insegna 2-1`

## Nodus Resonans

| Pezzo | Stato |
|---|---|
| Cristallo fermo (7a) | **OK** |
| Attesa (7b), 7 frame | **OK** |

### Cristallo fermo (22 dicembre 2026, approvato)

Primo tentativo, oggetto 48 × 48, una direzione; in `nodus/` (`metadata.json` e `rotations/single_tall_floating_crystal.png`), com'è uscito da PixelLab. Cristallo intero, centrato e dritto, largo 22 e alto 43 (x 13–34, y 3–45), contorno scuro chiuso, sfondo trasparente senza alone (0 pixel semitrasparenti). Solo viola, lilla e scuri; niente base né ombra. Si stacca bene dalla pista LED e dal tetto dell'insegna, anche a grandezza vera.

Differenze dal prompt: le schegge sono **4** invece di 3 (due per parte, simmetriche: vanno bene) e il cuore è viola medio, non luminoso: la luce la danno l'animazione 7b e il bagliore del motore.

Anteprima: [`nodus/anteprima.png`](nodus/anteprima.png) (terreno schiacciato a occhio, la prospettiva vera la dà il motore).

### Attesa (22 dicembre 2026, approvata: 7 frame)

Prompt 7b, primo tentativo; 6 frame chiesti, 7 usciti (il primo è la posa di partenza). Zip originale in `nodus/sorgenti/nodus-attesa-pixellab.zip`, frame da usare in `nodus/animations/`.

| Frame | Cosa si vede |
|---|---|
| 0 | Posa di partenza, identica al cristallo approvato |
| 1–2 | La luce si accende: prima la faccia sinistra, poi tutti gli spigoli |
| 3–4 | Massimo: quasi tutto lilla chiaro |
| 5–6 | Si spegne; il 6 è il più scuro, poi torna allo 0 |

Solo viola e lilla in ogni frame, nessun pixel semitrasparente. Il cristallo resta dritto e fermo; nei frame 5 e 6 è 1–2 pixel più corto e le 4 schegge cambiano un po' forma: a grandezza vera sembra uno scintillio, va bene.

**Rifinitura** con `tools/arene/rifinisci_nodus.py`: tolti 2 pixel grigi isolati (frame 2 e 3), abbassati di 1 pixel i frame 2, 3 e 4, che erano più in alto degli altri.

**Regola per il motore (da regolare con le prime prove):** ciclo 0–6, circa 150 millisecondi a frame; su e giù di circa 2 pixel, più lento del battito (un giro ogni 2 cicli), a pixel interi.

Anteprime: [`nodus/anteprima-attesa.gif`](nodus/anteprima-attesa.gif) e [`nodus/anteprima-attesa-frame.png`](nodus/anteprima-attesa-frame.png).

## Decorazioni

| Pezzo | Stato |
|---|---|
| Drone-telecamera (8a) | **OK** (secondo tentativo, senza animazione) |
| Riflettore (8b), 64 × 64 | **OK** (rifinito, senza animazione) |
| Tribune olografiche (8c), 96 × 96 | **OK** (struttura PixelLab, pubblico ridisegnato) |

### Drone-telecamera – primo tentativo (22 dicembre 2026, scartato)

Pulito (32 × 32, sfondo trasparente senza alone, zero gialli, viola e rossi, ciano solo nell'obiettivo), ma la forma non va: una palla con due pannelli verticali ai lati, troppo simile a un'astronave di Guerre Stellari, e non si legge come telecamera. Le eliche viste di fronte sono diventate ali. Non salvato.

### Drone-telecamera – secondo tentativo (22 dicembre 2026, approvato)

Fatto con lo stesso prompt del primo (il prompt di riserva, a scatola, non è servito). In `decorazioni/drone-telecamera/`, com'è uscito da PixelLab: 32 × 32, largo 32 e alto 19 (x 0–31, y 7–25), quindi tocca i bordi a destra e a sinistra: nel gioco va usato senza ritagliarlo. Corpo grigio-azzurro scuro, due eliche grigio chiaro in alto ai lati, obiettivo ciano sotto, due piccoli pattini (non chiesti, vanno bene). Sagoma simmetrica tranne 2 pixel, sfondo trasparente senza alone, zero gialli, viola, rossi e arancioni. Si distingue subito dal drone-lanterna. **Nessuna animazione delle eliche** (deciso il 22 dicembre 2026): a questa grandezza non si vedrebbe; volo e ondeggiamento li fa il motore.

Anteprima: [`decorazioni/drone-telecamera/anteprima.png`](decorazioni/drone-telecamera/anteprima.png).

### Riflettore (22 dicembre 2026, approvato: 1 su 2, rifinito)

Prompt 8b, due generazioni 64 × 64. In `decorazioni/riflettore/`: `riflettore.png` (da usare) e `sorgenti/riflettore-pixellab.zip` (com'è uscito).

| Generazione | Esito |
|---|---|
| Lente a destra | **Approvata**: faro da studio pulito, grigio neutro, ciano solo nella lente, 0 pixel semitrasparenti, zero gialli, viola, rossi e arancioni |
| Lente a sinistra | Scartata, non salvata: corpo confuso, metallo tendente al marrone, gambe sottili e palo sospeso |

Largo 50 e alto 62 (x 14–63, y 1–62). Si vedono due piedi e il palo centrale invece di tre gambe: va bene.

**Rifinitura** con `tools/arene/rifinisci_riflettore.py`: l'aletta destra toccava il bordo senza contorno; faro spostato di 1 pixel a sinistra e 18 pixel di contorno nero aggiunti. Il disegno tocca il bordo destro: nel gioco va usato senza ritagliarlo.

**Regola per il motore (decisa il 22 dicembre 2026):** fuori dagli esagoni, lungo il bordo del tetto, solo sui bordi lontani dalla telecamera; a sinistra com'è, a destra specchiato, così puntano al centro. Punto d'appoggio: x 32, y 62. Fascio, bagliore, accensione e ombra li fa il motore.

Anteprima: [`decorazioni/riflettore/anteprima.png`](decorazioni/riflettore/anteprima.png).

### Tribune olografiche (22 dicembre 2026, approvate: 1 su 2, ricostruite)

Prompt 8c, due generazioni 96 × 96. In `decorazioni/tribune/`; uscita originale in `sorgenti/tribuna-pixellab.zip`.

| Generazione | Esito |
|---|---|
| Fianchi a traliccio e tre propulsori sotto | **Approvata la struttura**: volume, metallo grigio neutro, si capisce che è sospesa |
| Montanti chiari ai lati | Scartata, non salvata: piatta, sembra un vagone |

In tutte e due il pubblico era un intreccio di puntini ciano: da vicino sembrava erba e non si poteva animare.

**Ricostruzione** con `tools/arene/ricostruisci_tribuna.py`: tolto il pubblico, righe dello schienale prolungate e scurite (× 0,6), 23 sagome senza volto in 6 pose con i ciano di PixelLab, più scure nelle file dietro. Fianchi, ringhiera e propulsori sono quelli di PixelLab. Zero gialli, viola, rossi e arancioni, 0 pixel semitrasparenti.

| File (tutti 96 × 96, stessa origine) | Cosa contiene |
|---|---|
| `tribuna-struttura.png` | Solo metallo, senza pubblico |
| `tribuna-pubblico-1.png`, `-2`, `-3` | Le tre file, 1 in alto e 3 dietro la ringhiera |
| `tribuna.png` | Tutto insieme, solo per confronto |

**Regola per il motore (decisa il 22 dicembre 2026):**

- Fuori dagli esagoni, sospese appena oltre il tetto e dietro i riflettori, solo sui bordi lontani dalla telecamera. Riquadro 89 × 76 (x 4–92, y 15–90); moduli affiancati ogni 92 pixel circa, uno sì e uno no specchiati.
- Struttura piena; trasparenza, righe di disturbo e sfarfallio solo sulle tre file. Esultanza: ogni fila salta per conto suo, 1–2 pixel; la fila 3 finisce alla riga y 63, quindi saltando può solo salire e il motore deve coprire il vuoto sotto (o tagliare alla ringhiera).
- Quando una squadra segna, per un attimo il pubblico prende il suo colore (blu `#2f7bff` o rosso `#ff4a4a`).

Anteprima (la trasparenza è solo una prova): [`decorazioni/tribune/anteprima.png`](decorazioni/tribune/anteprima.png).

## Siepe di neon (abilità di Nerine)

| Pezzo | Stato |
|---|---|
| Siepe intatta (9a), 64 × 64 | **OK** (rifinita) |
| Siepe rovinata (9b), 64 × 64 | **OK** (com'è uscita) |

### Siepe intatta (23 dicembre 2026, approvata: 1 su 1, rifinita)

Prompt 9a, una generazione. In `siepe/`: `siepe.png` (da usare) e `sorgenti/siepe-pixellab.zip` (com'è uscita). Sfondo trasparente senza alone, 0 pixel semitrasparenti, zero gialli, viola, rossi e arancioni. Uscita larga 62 e alta 49, più dei 52–60 × 36–46 chiesti: accettata, sta nell'esagono (64). Fiori 7 invece di una decina, leggibili anche alla distanza di gioco.

**Rifinitura** con `tools/arene/rifinisci_siepe.py`: tolti il viticcio staccato a sinistra della base e i ciuffi sotto la base (41 pixel); fiori da bianco-grigi a ciano con centro bianco, filo di luce sulle foglie vicine. Finale: 62 × 46 (x 1–62, y 9–54).

**Regola per il motore:** punto d'appoggio x 32, y 54; sempre rivolta alla telecamera, stesso disegno da tutti i lati.

Anteprima: [`siepe/anteprima.png`](siepe/anteprima.png).

### Siepe rovinata (23 dicembre 2026, approvata: 1 su 1, senza ritocchi)

Prompt 9b, una generazione, con `siepe.png` (rifinita) come riferimento. In `siepe/`: `siepe-rovinata.png` (da usare) e `sorgenti/siepe-rovinata-pixellab.zip`. Larga 62 e alta 45 (x 1–62, y 10–54): stessa larghezza e stessa base dell'intatta, quindi quando viene colpita non si sposta. Non è più bassa come chiesto: accettato, il danno si legge dal bordo alto strappato, dal buio dentro, dal ramo spezzato e dai fiori (3 invece di 7). Sfondo trasparente senza alone, zero gialli, viola, rossi e arancioni; ramo grigio scuro.

**Regola per il motore:** resistenza 2 → intatta; 1 → rovinata; a 0 sparisce senza macerie. Stesso punto d'appoggio dell'intatta (x 32, y 54).

Anteprima: [`siepe/anteprima-rovinata.png`](siepe/anteprima-rovinata.png).

## Schiuma indurita (abilità di Thessa)

| Pezzo | Stato |
|---|---|
| Trama intatta (9c), 64 × 64 | **OK** (ricomposta) |
| Trama rovinata (9d), 64 × 64 | **OK** (scelta la C) |

### Trama intatta (23 dicembre 2026, approvata: cella 1-3 su 16, ricomposta)

Prompt 9c, una generazione: foglio 256 × 256, 16 celle 64 × 64 con 60 × 60 pixel utili (bordo trasparente di 2). In `schiuma/`: `schiuma.png` (da usare) e `sorgenti/schiuma-foglio-pixellab.png`. Buone 1-3 e 1-4; 2-2 e 2-3 con bolle troppo grandi, 2-1 e 3-1 troppo fitte; le altre con pixel trasparenti.

**Ricomposizione** con `tools/arene/ripeti_schiuma.py`: tenute le 22 bolle intere, tolte quelle tagliate dal bordo, aggiunte 14 bolle intere della stessa cella infilate dietro alle altre. Si ripete senza bordi; 0 pixel trasparenti, zero gialli, viola e rossi. Fessure schiarite a metà verso `#a5cce2`: scure facevano sembrare il blocco di sassi. Comando:

`python3 tools/arene/ripeti_schiuma.py assets/arene/studio-zenit/schiuma/sorgenti/schiuma-foglio-pixellab.png 1-3 assets/arene/studio-zenit/schiuma/schiuma.png 3a5c7d 0.5`

**Regola per il motore:** stessa trama su tutte le facce, a grandezza vera (36 pixel per lato, 32 in altezza); colore × 0,74 ed emissione 0,1, altrimenti con le luci dell'arena il bianco si brucia. Resistenza 3 → intatta; 2 o 1 → rovinata (`schiuma-rovinata.png`); a 0 sparisce.

Anteprima: [`schiuma/anteprima.png`](schiuma/anteprima.png) (scelta la B).

### Trama rovinata (23 dicembre 2026, approvata: scelta la C)

Prompt 9d, una generazione, da non rifare: foglio 256 × 256, 16 celle 64 × 64, in `schiuma/sorgenti/schiuma-rovinata-foglio-pixellab.png`. Zero gialli, viola e rossi. Le bolle sono negli stessi posti dell'intatta, ma le fessure sono trasparenti: con `tools/arene/trapianta_danni_schiuma.py` si copiano solo crepe e buchi sulla trama approvata, così quando il blocco viene colpito cambiano solo i danni.

Scelta dell'utente: **C** = `3-3+1-2` (scartate A = `1-4` e B = `2-4`). 311 pixel di danno (8%), 170 nella metà bassa, l'unica che si vede sui lati del blocco; 0 pixel trasparenti. Comando:

`python3 tools/arene/trapianta_danni_schiuma.py assets/arene/studio-zenit/schiuma/sorgenti/schiuma-rovinata-foglio-pixellab.png 3-3+1-2 assets/arene/studio-zenit/schiuma/schiuma.png assets/arene/studio-zenit/schiuma/schiuma-rovinata.png`

**Provata nel gioco:** blocco creato da Thessa e colpito tre volte (3 → 2 → 1 → sparisce), in Alta, in Bassa e nel file unico, senza errori; crepe e buchi leggibili sopra e sui lati anche con zoom 1.

Anteprime: [`schiuma/anteprima-rovinata.png`](schiuma/anteprima-rovinata.png) (le tre proposte), [`schiuma/anteprima-nel-gioco.png`](schiuma/anteprima-nel-gioco.png) (rovinata a sinistra, intatta a destra).

## Prova nel motore

### Prima prova (22 dicembre 2026, da valutare insieme)

Pagina: `index.html` nella radice del repository (Three.js 0.188, copiato in `lib/three/`). Per provarla in locale serve un piccolo server: `python3 -m http.server` nella radice, poi `http://localhost:8000`.

| File | Cosa fa |
|---|---|
| `tools/motore/prepara_dati.py` | Impacchetta texture, Nodus e campioni in `dati/`. **Va rilanciato dopo ogni modifica agli asset** |
| `src/motore/geometria.js` | Dalla pianta JSON ai prismi, coperture, scale, insegne, contorni; percorsi e costi di movimento |
| `src/motore/materiali.js` | Pixel nitidi a ogni zoom, LED, vetrate, schermi, pubblico, città |
| `src/motore/prova.js` | Luci, telecamera, campioni, effetti, pannello «Regola» |
| `src/motore/gioco.js` | La partita sullo schermo: menu, tabellone, schede, esagoni raggiungibili |
| `src/motore/tiro.js` | Pannello del tiro: anteprima con probabilità, dadi, risultato |
| `src/motore/effetti.js` | Colpi a distanza, scintille, schegge, linea di mira |
| `src/motore/scena.js` | Quello che le abilità lasciano in arena: siepi, blocchi di schiuma, aree, drone-lanterna, doppione |
| `src/regole/` | Le regole senza grafica: pianta, vista e percorsi, dadi, campioni e armi, abilità, partita, computer |

Regole di questo file già applicate: fattori di luminosità per livello senza toccare i LED ciano, varianti «di rado» con peso basso, lati del palco con una sola riga LED, niente botola sotto il Nodus, insegne in 3 direzioni alternate, maxischermi con logo e diretta sulla maschera `#10172a`, trasparenza delle vetrate dalla luminosità, riflettori e tribune solo sui bordi lontani e specchiati, pubblico con il colore della squadra, Nodus che sale sopra il campione, ovest specchiati e frame da saltare dei campioni (attesa e corsa).

Scelte nuove, da confermare: pannelli e muri a coppie orientati lungo la coppia, quelli singoli est-ovest; vetrina del distributore verso il centro dell'arena; un anello di tetto non giocabile intorno alla griglia per i riflettori; sagoma azzurra del campione dietro gli ostacoli; telecamera inclinata di 40°; città notturna sotto il tetto.

**Controlli fatti** (browser senza scheda grafica): distanze dallo schieramento uguali alla tabella di `docs/arene/studio-zenit.md` (zone 7/7, Nodus 9/17 e 6/8), 36 tra coperture e maxischermi, 6 viste, scala 1→3 percorsa, coperture intatte, danneggiate e macerie, 41 arene casuali montate senza errori, pagina a misura di telefono. Luminosità media sullo schermo senza effetti: pista 68, pedana 76, passerella 91 su 255. **Non misurata:** la fluidità sui dispositivi veri.

**Osservazioni della prima prova, decise il 22 dicembre 2026 (approvate e applicate):**

1. I campioni sono alti 74–78 pixel, non 50–60 come previsto: muretto e distributore passano a grandezza vera, **64 × 20 × 40** e **40 × 24 × 60**, senza più rimpicciolire le texture. La cassa resta 36 × 36 × 32.
2. La scritta ZENIT a lettere larghe (18 × 11) sembrava «NWZHT», perché le facce si vedono sempre girate di almeno 30°: ora le lettere sono **8 × 11**, stessa cornice e stesso colore maschera.
3. Il distributore da dietro era un blocco scuro: ora ha la **vetrina su tutti e due i lati**.

**Da PC:** mouse (clic muove, trascina sposta, tasto destro gira, rotella zoom verso il puntatore, esagono evidenziato con dati e costo) e tastiera (elenco nel pannello «Regola»). `python3 tools/motore/file_unico.py USCITA.html` fa la prova in un solo file, che si apre con un doppio clic senza internet; non si salva nel repository, si rigenera.

**Valori di partenza nel motore (confermati il 22 dicembre 2026):** livello 1 ×1,15, livello 2 ×1,32, livello 3 ×1,52, coperchio delle casse ×1,25, luce nelle ombre 0,5, LED del pavimento 0,6, bagliore 0,7, sfocatura 0,45, telecamera inclinata di 40°. L'utente ha solo provato altri valori, non li ha scelti.

**Valori riprovati su smartphone e tablet Lenovo (22 dicembre 2026):** l'utente conferma quelli di partenza per tutti, telecamera a 40° e LED 0,6 compresi. I 50° mandati dallo smartphone erano probabilmente un tocco per sbaglio; lo 0,55 dei LED resta solo sul suo Lenovo.

**Cursori controllati (22 dicembre 2026):** ognuno mosso in 5 punti dal minimo al massimo e misurato sullo schermo, in qualità alta e bassa: l'effetto cresce sempre nella direzione giusta e tornando al valore di partenza l'immagine è identica. Bagliore e sfocatura esistono solo in qualità alta: in bassa i loro cursori sono spenti e lo dicono.

**Fluidità (detto dall'utente):** ottima su smartphone; sul tablet Lenovo fluido, con qualche piccolo scatto ogni tanto, «cosa da poco» (22 dicembre 2026; in qualità Bassa). Dal 22 dicembre 2026 il gioco ricorda quando è passato da solo alla Bassa e riparte da lì: prima ricominciava ogni volta in Alta, con scatti all'inizio; chi sceglie Alta da «Regola» resta in Alta. Galaxy Tab S2 da provare.

### Dadi e attacchi (22 dicembre 2026)

- **Coperture in partita:** ogni copertura ha la sua resistenza; il motore rifà le facce (danneggiata, macerie) appena cambia. La vetrata mostra la faccia incrinata per 0,3 secondi e sparisce.
- **Fogli dei campioni** (`dati/campioni/`): 26 colonne × 9 righe da 112 pixel (33 dal passo «Reazione e abilità»). Righe 0–7: attesa, corsa, attacco, colpo subito nelle 8 direzioni; riga 8: K.O. e vittoria verso sud. Direzioni specchiate e frame da saltare seguono gli STATO.md dei campioni. Attesa e corsa sono identiche a prima, pixel per pixel. In tutto circa 6,3 MB invece di 2,7.
- **Calcio del fucile** di Reel-9: usa l'animazione del fucile, come deciso nel suo STATO.md, senza il raggio.
- **Controlli:** una partita intera nel browser, due squadre mosse dal programma, con posizioni, Integrità, coperture e punti sullo schermo confrontati con le regole a ogni azione: nessuna differenza. Tocchi veri a misura di telefono: anteprima, conferma, cassa rotta, K.O. Provate qualità alta e bassa. **Non misurata** la fluidità su telefono e tablet veri con le animazioni nuove.

### Reazione e abilità (22 dicembre 2026)

- **Disegni provvisori, fatti dal codice** in `src/motore/scena.js`: fiori, schiuma a terra e crepe del blocco di schiuma rovinato (siepe di neon e trama del blocco sono di PixelLab dal 23 dicembre 2026). Le schede di Nerine e Thessa hanno già i prompt PixelLab per siepe e blocco. Drone-lanterna e doppione usano gli sprite veri.
- **Fogli dei campioni:** 7 colonne in più (26–32) con l'animazione dell'abilità base di Okoro, Vesna, Nerine, Ilka, Thessa e Ren; direzioni specchiate e frame saltati come nei loro STATO.md. Il resto è identico, pixel per pixel. `dati/` pesa circa 7,4 MB.
- **Colori:** pulsanti e scelte ciano per le abilità base, gialli per quelle tecnomagiche (Vis); il bordo delle aree ha il colore della squadra.
- **Controlli:** prove delle regole per la Reazione e per ognuna delle 16 abilità (`tools/regole/prova_partite.mjs`), 400 partite tra computer, 6 partite intere nel browser con abilità a caso confrontando schermo e regole a ogni azione: nessuna differenza. Toccati i pulsanti a misura di telefono. **Non misurata** la fluidità su telefono e tablet veri.

### Hype (22 dicembre 2026)

- **Tabellone:** sotto i punti di ogni squadra una barra da 0 a 10 con il numero; sotto compare perché si è guadagnato. Spiegazione nel pannello «Regola».
- **Ritiro:** i dadi già tirati si toccano (al massimo 2, i migliori sono già segnati), poi «Ritira» o «Tieni i dadi». Il colpo parte solo dopo.
- **Corretto:** nella pagina non si poteva colpire apposta una copertura (un commento disattivava il codice); nelle regole funzionava.
- **Controlli:** prove delle regole per guadagno, ritiro e azione in più, 400 partite tra computer, 6 partite intere nel browser usando i pulsanti veri e confrontando schermo e regole a ogni azione. Guardato a misura di telefono e di PC. **Non misurata** la fluidità su tablet veri.
