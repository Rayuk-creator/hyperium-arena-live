# Studio Zenit – la prima arena

Il set dello show sul tetto del grattacielo Zenit, nel cuore della città: pista a LED, palco centrale, maxischermi che trasmettono la diretta, tribune olografiche intorno al tetto e un'insegna gigante per squadra su cui si arrampicano i cecchini. È l'arena del tutorial «Prima serata» e la base delle altre.

Decisioni del 21 dicembre 2026:

- **Ambientazione:** Studio Zenit (set televisivo su un tetto), scelta tra Studio Zenit, Mercato dei Canali, Fonderia Thermacore e Svincolo Neon. Le altre tre restano idee per le arene successive.
- **Strutture in 3D:** esagoni, muretti, casse, vetrate, maxischermi, console e portali sono forme 3D semplici rivestite di texture pixel fatte con PixelLab, così restano solide quando la telecamera ruota di 60°. Restano sprite 2D solo i campioni, il Nucleo, i Nodus, i droni e gli effetti.
- **Ordine di lavoro:** prima la pianta (fatta, vedi sotto), poi gli asset PixelLab, una famiglia alla volta.

## Colori (confermati il 21 dicembre 2026)

| Uso | Colore | Note |
|---|---|---|
| Pavimento e strutture | blu ardesia, da `#2a3150` (livello 0) a `#6878b4` (livello 3) | Più è alto, più è chiaro: l'altezza si legge a colpo d'occhio |
| Luci dello studio, LED, maxischermi | ciano `#3ee0d0` | Colore dello show |
| Squadra A | blu `#2f7bff` | Schieramento, console conquistate |
| Squadra B | rosso `#ff4a4a` | Schieramento, console conquistate |
| Vis | giallo | **Riservato:** niente giallo nelle texture dell'arena |
| Nodus Resonans | viola | **Riservato:** niente viola nelle texture dell'arena |

Giallo e viola restano fuori dall'arena perché devono saltare all'occhio: un Nodus o un'abilità tecnomagica non si devono confondere con una decorazione.

## Pianta di «Prima serata»

- **File di dati:** [`assets/arene/studio-zenit/prima-serata.json`](../../assets/arene/studio-zenit/prima-serata.json), generato da [`tools/arene/genera_prima_serata.py`](../../tools/arene/genera_prima_serata.py).
- **Controllo automatico:** `python3 tools/arene/controlla_pianta.py assets/arene/studio-zenit/prima-serata.json` (simmetria, sovrapposizioni, scale, esagoni raggiungibili, distanze).
- **Anteprima:** [`docs/arene/prima-serata-anteprima.html`](prima-serata-anteprima.html), rifatta con `python3 tools/arene/anteprima.py assets/arene/studio-zenit/prima-serata.json docs/arene/prima-serata-anteprima.html`. Si tocca un esagono per leggerne i dati e si gira la vista dal lato della squadra A o B.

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
| Nodus Resonans | 4 | Uno in cima a ogni insegna, due a livello 0 tra le zone laterali e il palco |
| Coperture | 28 | 8 vetrate, 12 casse, 2 distributori, 6 muretti blindati |
| Maxischermi | 8 | Due davanti a ogni schieramento (riparano dal tiro dal centro) e due tra il palco e ogni zona laterale |

### Distanze (costo di movimento minimo dallo schieramento)

| Obiettivo | Squadra A | Squadra B |
|---|---|---|
| Zona centrale | 7 | 7 |
| Zona laterale sinistra | 7 | 7 |
| Zona laterale destra | 7 | 7 |
| Nodus sull'insegna di A | 9 | 17 |
| Nodus a sinistra (7, 4) | 6 | 8 |

Con Passo 4–5 ogni zona si raggiunge con 2 azioni Muovi: nel primo round si arriva sugli obiettivi e si combatte dal secondo. La Lama e il Corridore ci arrivano in 2 azioni con margine, il Bastione (Passo 3) ne usa 3.

### Regole nuove della pianta

Confermate il 21 dicembre 2026.

- **Maxischermo:** muro indistruttibile. Blocca passaggio e linea di vista, non dà dadi di difesa a chi ci sta dietro (è un muro, non una copertura: non si può sparare da dietro senza uscire). È alto: nel motore 3D supera la testa dei campioni.
- **Scala:** sta su un esagono e punta verso un esagono vicino di almeno 2 livelli più alto. Si sale solo da quella parte; salire costa come al solito 1 esagono in più per ogni livello. Scendere si può sempre (saltando giù valgono le solite regole di caduta).
- **Coperture:** occupano l'esagono e bloccano il passaggio finché non si rompono (poi diventano macerie, o spariscono le vetrate). Danno dadi di difesa a chi è in un esagono vicino, come nel documento di design.

Da verificare con le prime partite: se il palco centrale è troppo esposto (4 vetrate da 1 di resistenza) e se l'insegna gigante è troppo forte per il Cecchino.

## Pezzi da disegnare con PixelLab

Solo quello che serve per «Prima serata». Le texture vanno sulle facce delle forme 3D (sopra e lati), gli sprite sono girati verso la telecamera come i campioni.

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

Zone e schieramenti non si disegnano: sono contorni luminosi a terra fatti dal motore (verde per le zone, blu e rosso per gli schieramenti).

## Prossimo passo

Prompt PixelLab per la prima famiglia, il terreno: decidere la grandezza delle texture rispetto agli sprite 80 × 80 dei campioni (proposta: un esagono largo circa 64 pixel, quanto le spalle di un campione più un po' di spazio), poi pista LED e tetto.
