# Studio Zenit – la prima arena

Il set dello show sul tetto del grattacielo Zenit, nel cuore della città: pista a LED, palco centrale, maxischermi che trasmettono la diretta, tribune olografiche intorno al tetto e un'insegna gigante per squadra su cui si arrampicano i cecchini. È l'arena del tutorial «Prima serata» e la base delle altre.

Decisioni del 21 dicembre 2026:

- **Ambientazione:** Studio Zenit (set televisivo su un tetto), scelta tra Studio Zenit, Mercato dei Canali, Fonderia Thermacore e Svincolo Neon. Il Mercato dei Canali è la seconda arena ([`mercato-dei-canali.md`](mercato-dei-canali.md)); le altre due restano idee.
- **Strutture in 3D:** esagoni, muretti, casse, vetrate, maxischermi, console e portali sono forme 3D semplici rivestite di texture pixel fatte con PixelLab, così restano solide quando la telecamera ruota di 60°. Restano sprite 2D solo i campioni, il Nucleo, i Nodus, i droni e gli effetti.
- **Ordine di lavoro:** prima la pianta (fatta, vedi sotto), poi gli asset PixelLab, una famiglia alla volta.
- **Arene casuali:** la disposizione di blocchi e oggetti è casuale ma simmetrica tra le squadre; la pianta fatta a mano di «Prima serata» resta fissa solo per il tutorial (vedi Arene casuali).
- **Grandezza degli esagoni:** larghi 64 pixel, rispetto agli sprite 80 × 80 dei campioni.

## Colori (confermati il 21 dicembre 2026)

| Uso | Colore | Note |
|---|---|---|
| Pavimento e strutture | blu ardesia, da `#2a3150` (livello 0) a `#6878b4` (livello 3) | Più è alto, più è chiaro: l'altezza si legge a colpo d'occhio. Lo schiarimento lo fa il motore (vedi sotto), le texture PixelLab hanno tutte la stessa luminosità |
| Luci dello studio, LED, maxischermi | ciano `#3ee0d0` | Colore dello show |
| Squadra A | blu `#2f7bff` | Schieramento, console conquistate |
| Squadra B | rosso `#ff4a4a` | Schieramento, console conquistate |
| Vis | giallo | **Riservato:** niente giallo nelle texture dell'arena |
| Nodus Resonans | viola | **Riservato:** niente viola nelle texture dell'arena |

**Schiarimento per livello (deciso il 21 dicembre 2026):** le texture del terreno escono da PixelLab tutte con la stessa luminosità (media circa 55–68 su 255), qualunque sia il livello. Il motore moltiplica il colore della faccia superiore per un fattore che cresce con il livello: valori confermati il 22 dicembre 2026 dopo la prova nel motore: ×1,00 (livello 0), ×1,15 (livello 1), ×1,32 (livello 2), ×1,52 (livello 3). Così la regola «più è alto, più è chiaro» è uguale in tutta l'arena e non dipende da quanto PixelLab rispetta il colore chiesto. I LED ciano si schiariscono insieme al resto: se al livello 3 risultano troppo accesi, il motore li può escludere usando una maschera dei pixel ciano.

Giallo e viola restano fuori dall'arena perché devono saltare all'occhio: un Nodus o un'abilità tecnomagica non si devono confondere con una decorazione.

## Pianta di «Prima serata» (tutorial)

- **File di dati:** [`assets/arene/studio-zenit/prima-serata.json`](../../assets/arene/studio-zenit/prima-serata.json), generato da [`tools/arene/genera_prima_serata.py`](../../tools/arene/genera_prima_serata.py).
- **Controllo automatico:** `python3 tools/arene/controlla_pianta.py assets/arene/studio-zenit/prima-serata.json` (simmetria, sovrapposizioni, scale, esagoni raggiungibili, distanze).
- **Anteprima:** [`docs/arene/anteprima-arene.html`](anteprima-arene.html), rifatta con `python3 tools/arene/anteprima.py assets/arene/studio-zenit/prima-serata.json docs/arene/anteprima-arene.html`. Mostra la pianta del tutorial e le arene casuali (con il seme); si tocca un esagono per leggerne i dati e si gira la vista dal lato della squadra A o B.

### Griglia

- 16 × 16 esagoni con la punta in alto. Coordinate (riga, colonna) «odd-r»: le righe dispari sono spostate di mezzo esagono a destra. Riga 0 in alto, dalla parte della squadra A.
- **Simmetria:** rotazione di 180° intorno al centro, cioè l'esagono (r, c) della squadra A corrisponde all'esagono (15 − r, 15 − c) della squadra B. Lo script mette ogni elemento insieme alla sua copia, quindi la mappa è giusta per costruzione.

### Cosa c'è

| Elemento | Quanti | Dove |
|---|---|---|
| Schieramento | 12 esagoni per squadra | Righe 0–1 (A) e 14–15 (B), colonne 5–10, livello 0 |
| Zona centrale | 6 esagoni | Sul palco centrale (livello 1), protetta da 4 vetrate olografiche |
| Zone laterali | 2 da 5 esagoni | A sinistra vicino alla passerella di A, a destra vicino alla passerella di B (livello 0) |
| Passerella | 4 esagoni per squadra | Livello 2, sopra la zona laterale; si sale con una scala dal livello 0 o dal gradino di livello 1 |
| Insegna gigante | 3 esagoni per squadra | Livello 3, nell'angolo dalla parte della propria squadra; si sale solo con la scala dalla pedana accanto |
| Pedane | 2 coppie per squadra + i gradini | Livello 1 |
| Nodus Resonans | 4 | Tutti a livello 0: due tra le zone laterali e il palco, due accanto alle zone laterali verso il bordo |
| Coperture | 28 | 8 vetrate, 12 casse, 2 distributori, 6 muretti blindati |
| Maxischermi | 8 | Due davanti a ogni schieramento (riparano dal tiro dal centro) e due tra il palco e ogni zona laterale |

### Distanze (costo di movimento minimo dallo schieramento)

| Obiettivo | Squadra A | Squadra B |
|---|---|---|
| Zona centrale | 7 | 7 |
| Zona laterale sinistra | 7 | 7 |
| Zona laterale destra | 7 | 7 |
| Nodus a destra (6, 14) | 7 | 9 |
| Nodus a sinistra (7, 4) | 6 | 8 |

Con Passo 4–5 ogni zona si raggiunge con 2 azioni Muovi: nel primo round si arriva sugli obiettivi e si combatte dal secondo. La Lama e il Corridore ci arrivano in 2 azioni con margine, il Bastione (Passo 3) ne usa 3.

### Regole nuove della pianta

Confermate il 21 dicembre 2026.

- **Maxischermo:** muro indistruttibile. Blocca passaggio e linea di vista, non dà dadi di difesa a chi ci sta dietro (è un muro, non una copertura: non si può sparare da dietro senza uscire). È alto: nel motore 3D supera la testa dei campioni.
- **Scala:** sta su un esagono e punta verso un esagono vicino di almeno 2 livelli più alto. Si sale solo da quella parte; salire costa come al solito 1 esagono in più per ogni livello. Scendere si può sempre (saltando giù valgono le solite regole di caduta).
- **Nodus Resonans:** non blocca il passaggio, un campione ci sta sopra. Con l'esagono libero il cristallo fluttua al centro; quando arriva un campione si alza sopra la sua testa, così il campione resta visibile e si capisce chi prende il Vis (deciso il 22 dicembre 2026).
- **Coperture:** occupano l'esagono e bloccano il passaggio finché non si rompono (poi diventano macerie, o spariscono le vetrate). Danno dadi di difesa a chi è in un esagono vicino, come nel documento di design.

Da verificare con le prime partite: se il palco centrale è troppo esposto (4 vetrate da 1 di resistenza) e se l'insegna gigante è troppo forte per il Cecchino.

## Arene casuali

Decisione del 21 dicembre 2026: fuori dal tutorial la disposizione di blocchi e oggetti è casuale, ma sempre simmetrica, così nessuna squadra parte avvantaggiata.

- **Codice:** [`src/arene/generatore.js`](../../src/arene/generatore.js), già nella forma che userà il gioco nel browser (`HyperiumArene.generaArena(seme)`), e funziona anche in Node.
- **Seme:** ogni arena nasce da un numero. Stesso seme, stessa arena: online chi ospita invia solo il seme.
- **Come funziona:** sceglie a caso una metà dell'arena e la copia ruotata di 180° per l'altra squadra; poi la controlla (`controllaArena`) e, se non passa, la rifà.
- **Sempre presenti:** il palco centrale con la zona centrale (le 2 vetrate sul palco ci sono nel 60% dei casi, ognuna per conto suo) e un'insegna gigante per squadra (3 esagoni a livello 3, pedana con scala).
- **Casuali:** la posizione degli schieramenti lungo il proprio bordo (sempre 12 esagoni nelle ultime 2 righe), dove stanno le insegne, le zone laterali, una passerella (nel 70% delle arene), da 2 a 4 gruppi di pedane, due Nodus a terra per squadra, e le coperture: 1–2 coppie di maxischermi, 1–2 muretti (singoli o doppi), 1–2 distributori, 2–4 vetrate e 4–7 casse per squadra.
- **Regole d'equilibrio controllate:**
  - nessun esagono irraggiungibile, scale giuste, nessuna copertura sopra obiettivi, scale o schieramenti;
  - ogni zona a una distanza di movimento tra 5 e 10 dallo schieramento di ciascuna squadra;
  - ogni zona ha almeno una copertura o un muro entro 2 esagoni;
  - le zone laterali stanno ad almeno 3 esagoni dalla zona centrale e dagli schieramenti;
  - l'insegna sta ad almeno 4 esagoni dalla zona centrale (dall'insegna non si deve dominare il palco) e ad almeno 2 dallo schieramento;
  - nessuna passerella (livello 2) accanto a un'insegna (livello 3): sul tetto si sale solo con la scala.
- **Nodus (25 dicembre 2026):** tutti a terra. L'utente, provando il gioco, ha trovato difficile arrivare a quello in cima all'insegna: costava in media 10 di movimento, fino a 17, contro 5 di quelli a terra. Ora ogni arena ne ha 4: a 4–8 di movimento dalla squadra più vicina e al massimo 11 dall'altra, ad almeno 4 esagoni l'uno dall'altro (prima due potevano nascere attaccati), e mai coperti da un'insegna, un maxischermo o una passerella guardando dal lato di una delle due squadre. Provato su 3000 semi: tutti validi, in media 6,8 tentativi (massimo 53).
- **Prova:** `node tools/arene/prova_generatore.js 2000` genera 2000 arene e controlla che siano tutte valide e che lo stesso seme dia sempre la stessa arena. Risultato del 21 dicembre 2026: 2000 valide su 2000, in media 1,5 tentativi (massimo 8). Le prime 20 sono state ricontrollate anche con lo script Python, che è scritto a parte: nessun errore.
- **In media un'arena ha:** 33 tra coperture e muri (8,4 vetrate, 10,9 casse, 3 distributori, 4,4 muretti, 5,9 maxischermi), 4 Nodus e 36 esagoni rialzati. Distanza media dallo schieramento: 7,1 per la zona centrale, 6,8 e 7,5 per le due zone laterali.

Per ora il generatore fa le arene dello scenario «Prima serata» (3 zone). Per gli altri scenari andranno aggiunti Nucleo, console, portali, campi di forza e piattaforme mobili.

## Pezzi da disegnare con PixelLab

Solo quello che serve per le arene di «Prima serata», fisse e casuali. Le texture vanno sulle facce delle forme 3D (sopra e lati), gli sprite sono girati verso la telecamera come i campioni.

| Famiglia | Pezzi | Stati |
|---|---|---|
| Terreno (texture) | pista LED, tetto, palco, pedana, passerella a grata, tetto dell'insegna; lato dei prismi (metallo e LED) | uno |
| Macerie (texture) | macerie di cassa, di distributore, di muretto | uno |
| Coperture (texture sulle forme 3D) | vetrata olografica, cassa, distributore, muretto blindato | intatto, danneggiato |
| Maxischermo (texture) | cornice e schermo (il logo dello show e la diretta li anima il motore) | uno |
| Scala (texture) | scala a pioli di metallo | uno |
| Insegna gigante (texture) | facciata con le lettere dello show | uno |
| Nodus Resonans (sprite) | cristallo viola che fluttua | animazione di attesa |
| Decorazioni (sprite) | drone-telecamera, riflettore, tribune olografiche | attesa |

Riflettori: fuori dagli esagoni di gioco, lungo il bordo del tetto; il motore mostra solo quelli sui bordi lontani dalla telecamera, specchiati a destra (deciso il 22 dicembre 2026). Tribune olografiche: sospese oltre il bordo del tetto, dietro i riflettori, con la stessa regola; quando una squadra segna il pubblico prende per un attimo il suo colore.

Zone e schieramenti non si disegnano: sono contorni luminosi a terra fatti dal motore (verde per le zone, blu e rosso per gli schieramenti).

### Coperture e macerie: aspetto (confermato il 21 dicembre 2026)

I colori dell'anteprima della pianta (cassa arancione, distributore rosa) servono solo a leggere la mappa: nel gioco l'arancione è troppo vicino al giallo della Vis e il rosa al rosso della squadra B. Le coperture restano quindi su colori neutri (argento, antracite, bianco, grigio canna di fucile) con qualche dettaglio ciano dello show, un po' più chiare del pavimento perché si stacchino; si distinguono tra loro per forma e materiale. Aspetto e materiali sono confermati; le misure delle forme 3D sono una proposta da regolare con le prime prove nel motore (un livello è alto 32 pixel, un campione circa 50–60).

| Copertura | Forma 3D | Aspetto | Macerie |
|---|---|---|---|
| Vetrata olografica | Pannello sottile verticale, largo circa 60 (proposta del 22 dicembre 2026, era 52), alto circa 48, con una base di metallo; il disegno del pannello lo fa PixelLab, trasparenza, bagliore e righe di disturbo il motore (deciso il 21 dicembre 2026) | Pannello ciano semitrasparente che brilla, cornice e base di metallo scuro; alla rottura: faccia incrinata per circa 0,3 secondi (resistenza 1, nessuno stato danneggiato) | Nessuna: sparisce |
| Cassa | Baule da tournée (flight case) quasi cubico, circa 36 × 36 × 32 (era 40: ridotto per non stirare troppo le texture di PixelLab, che escono quadrate) | Pannelli antracite, bordi e angolari di alluminio argento chiaro, chiusure a scatto | Strisce d'alluminio piegate, pannelli antracite rotti, bulloni |
| Distributore | Distributore automatico di bibite, 40 × 24 × 60, vetrina davanti e dietro (deciso il 22 dicembre 2026, era 36 × 24 × 56) | Corpo bianco lucido, vetrina scura con lattine argento, pannello luminoso ciano | Schegge di plastica bianca, vetri scuri, lattine ammaccate |
| Muretto blindato | Muro basso largo quanto l'esagono, 64 × 20 × 40 (singolo o doppio; deciso il 22 dicembre 2026, era 56 × 20 × 32) | Piastre di corazza grigio canna di fucile con rivetti e segni di colpi | Pezzi di corazza, sbarre piegate, briciole di cemento |

Le macerie sono una texture esagonale come il terreno (faccia superiore dell'esagono, al posto del pavimento): si vede il pavimento scuro rotto con sopra i rottami, che devono leggersi subito come terreno difficile. Le coperture stanno solo ai livelli 0 e 1 (generatore), quindi le macerie anche.

## Prossimo passo

La grafica dello Studio Zenit è completa (22 dicembre 2026): prompt in [`prompt-pixellab.md`](prompt-pixellab.md), stato e regole per il motore in [`assets/arene/studio-zenit/STATO.md`](../../assets/arene/studio-zenit/STATO.md). La prima prova nel motore è pronta (`index.html`, sezione «Prova nel motore» di STATO.md): misure, scritta ZENIT e distributore sono decisi, i valori delle luci sono confermati.

## Dintorni

La città intorno al tetto è stata rifatta il 28 dicembre 2026: vedi «Dintorni delle arene» in [`../design.md`](../design.md).
