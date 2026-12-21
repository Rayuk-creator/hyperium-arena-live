# Prompt PixelLab – Studio Zenit

Prompt per i pezzi dell'arena, una famiglia alla volta (elenco in [`studio-zenit.md`](studio-zenit.md), sezione «Pezzi da disegnare con PixelLab»). Lo stato dei pezzi fatti e i controlli degli zip sono in [`assets/arene/studio-zenit/STATO.md`](../../assets/arene/studio-zenit/STATO.md).

## Regole comuni per le texture del terreno

Le texture del terreno vanno sulla **faccia superiore** dei prismi esagonali 3D. Prospettiva, altezza dei livelli e ombre le fa il motore 3D, quindi il tassello deve essere **piatto, visto esattamente dall'alto**: se PixelLab disegna anche i lati o la luce da una parte, rotando la telecamera di 60° si vedrebbe un lato «dipinto» nel posto sbagliato. I lati dei prismi sono una texture a parte (famiglia successiva).

| Impostazione in PixelLab | Valore | Perché |
|---|---|---|
| Strumento | **Create tiles (Pro)**, scheda **Tiles** (variazioni) | Tasselli singoli, non un set di transizioni |
| Shape | **hex pointy** | Esagoni con la punta in alto, come la griglia del gioco |
| Tile size | **64** | Esagoni larghi 64 pixel. PixelLab li fa 64 × 64 (l'esagono riempie un quadrato); il motore li stira in altezza fino all'esagono regolare 64 × 74 |
| View angle | **90°** (scala da 0° a 90°: 90° è la vista tutta dall'alto; se l'anteprima esce più schiacciata, è il contrario e va messo 0°) | La prospettiva la dà la telecamera 3D |
| Tile thickness | **0%** (scala da 0% a 100%) | Niente lati disegnati: i lati sono un'altra texture |
| Outline | **senza outline** | Il bordo dell'esagono lo fanno i LED del tassello e il motore |
| Style reference | nessuno per la pista LED; poi 2–4 tasselli della pista LED approvati per tutti gli altri pezzi | Stesso stile in tutta l'arena |
| Seed | quello proposto, non si annota | Nei tileset di PixelLab il seed non si vede (controllato il 21 dicembre 2026); i tasselli buoni sono comunque salvati nel repository |

Nel testo:

- Un **elenco numerato** dà un tassello per voce: chiediamo 4 varianti per pezzo, così la pista (188 esagoni su 256 nella pianta del tutorial) non sembra un timbro ripetuto.
- Sempre: `flat even lighting, no cast shadows, no text`. Mai giallo e viola (Vis e Nodus) e niente rosso o blu acceso (colori delle squadre): `no yellow, no purple, no red`.
- Il disegno deve restare **dentro** l'esagono e non deve collegarsi ai vicini (`pattern stays inside the hexagon`): le varianti si mescolano a caso.
- **Stessa luminosità per tutti i livelli:** ogni texture del terreno si chiede con il colore del livello 0, blu ardesia scuro `#2a3150`, e LED ciano `#3ee0d0`; lo schiarimento dei livelli alti lo fa il motore (deciso il 21 dicembre 2026, vedi `studio-zenit.md`, Colori). Lo script deve dare una luminosità media tra circa 55 e 68 su 255, come pista, tetto e palco. I LED devono essere **tenui**: sopra la pista il motore disegna i contorni delle zone (verde) e degli schieramenti (blu e rosso), che devono restare i più luminosi.

Costo: 10–15 generazioni a richiesta (con i tasselli di riferimento fino a 25).

## Famiglia 1 – Terreno

### 1a. Pista LED (livello 0)

Il pavimento della pista dello show: è quasi tutta l'arena.

Impostazioni: quelle comuni, senza style reference. Il primo tentativo (view angle e spessore lasciati di default, con outline) è uscito inclinato e con i lati disegnati: vedi STATO.md.

```
Top-down hexagonal floor tile, viewed straight from above, for a futuristic TV game-show stage on a skyscraper rooftop at night. Dark slate-blue glossy floor panel (#2a3150) with dim cyan LED strips (#3ee0d0). Flat even lighting, no cast shadows, no text, no yellow, no purple, no red. The pattern stays inside the hexagon and does not connect to neighbouring tiles.
1) LED floor panel, thin dim cyan LED line inset along all six edges, faint metal panel seams
2) LED floor panel, thin dim cyan LED line along the edges, small round cyan light in the center
3) LED floor panel, dashed dim cyan LED line along the edges, fine metal seams
4) LED floor panel, thin dim cyan LED line along the edges, light scuffs and scratches
```

Approvata al secondo tentativo (view angle 90°, spessore 0%): i 16 tasselli sono in `assets/arene/studio-zenit/terreno/pista-led/`. Come style reference per il tetto e per i pezzi successivi si usano `pista-led-1-1.png`, `pista-led-3-1.png` e `pista-led-4-2.png` (pannelli, LED e graffi; la luce centrale della voce 2 no, per non farla ricopiare ovunque).

### 1b. Tetto (livello 0)

Il bordo del tetto del grattacielo, ai lati sinistro e destro dell'arena (32 esagoni nella pianta del tutorial): cemento e metallo tecnici, senza LED della pista, così si capisce dove finisce il set.

Impostazioni: quelle comuni, con **style reference** 2–4 tasselli della pista LED approvati.

```
Top-down hexagonal floor tile, viewed straight from above, skyscraper rooftop next to a futuristic TV game-show stage at night. Dark slate-blue concrete and metal (#2a3150), slightly rougher and duller than the stage floor, no LED lines. Flat even lighting, no cast shadows, no text, no yellow, no purple, no red. The pattern stays inside the hexagon and does not connect to neighbouring tiles.
1) plain rooftop concrete slab, faint cracks and small bolts
2) rooftop concrete slab with a small square metal drain grate
3) rooftop concrete slab with a closed metal maintenance hatch
4) rooftop concrete slab with a thin cable conduit and a tiny dim cyan status light
```

Approvato (14 tasselli su 16): vedi STATO.md.

### 1c. Palco (livello 1)

Il palco centrale dello show, dove sta la zona centrale (10 esagoni nella pianta del tutorial). È il pezzo «da prima serata»: più curato e lucido della pista, con LED ciano un po' più presenti, ma sempre senza giallo e viola. Colore del livello 1: la tabella dei colori va da `#2a3150` (livello 0) a `#6878b4` (livello 3); a un terzo della scala il livello 1 è circa `#3f4971`, il livello 2 circa `#536093`.

Impostazioni: quelle comuni, style reference `pista-led-1-1.png`, `pista-led-3-1.png`, `pista-led-4-2.png`.

```
Top-down hexagonal floor tile, viewed straight from above, main stage deck of a futuristic TV game-show on a skyscraper rooftop at night. Polished slate-blue stage floor (#3f4971), slightly lighter than the dance floor, with dim cyan LED trim (#3ee0d0). Flat even lighting, no cast shadows, no text, no logos, no yellow, no purple, no red. The pattern stays inside the hexagon and does not connect to neighbouring tiles.
1) polished stage deck, thin cyan LED line along all six edges, a second thinner inset LED line
2) polished stage deck, cyan LED edge line, six thin lines from the corners to a small round metal plate in the center
3) polished stage deck, cyan LED edge line, fine brushed-metal panels in a chevron pattern
4) polished stage deck, cyan LED edge line, small tape marks and light scuffs
```

Risultato: righe 1 e 2 buone e salvate, righe 3 e 4 scartate; luminosità da decidere (vedi STATO.md).

### 1d. Pedana (livello 1)

Le pedane rialzate sparse per l'arena e i gradini per salire su palco e passerella (12 esagoni nella pianta del tutorial). Più semplici e «da cantiere di scena» del palco: devono distinguersi dal palco a colpo d'occhio, perché il palco ha la zona centrale e le pedane no. Niente strisce di pericolo gialle: gli angoli si segnano con piccoli segni ciano.

Impostazioni: quelle comuni, style reference `pista-led-1-1.png`, `pista-led-3-1.png`, `pista-led-4-2.png`.

```
Top-down hexagonal floor tile, viewed straight from above, raised stage riser platform for a futuristic TV game-show on a skyscraper rooftop at night. Dark slate-blue painted metal (#2a3150), matte, simpler than the main stage, no LED line along the edges. Flat even lighting, no cast shadows, no text, no logos, no yellow, no purple, no red. The pattern stays inside the hexagon and does not connect to neighbouring tiles.
1) riser platform top, plain matte metal plate with a thin raised rim and small bolts in the six corners
2) riser platform top, fine anti-slip diamond plate pattern, small bolts in the corners
3) riser platform top, matte metal plate with six small dim cyan corner markers
4) riser platform top, matte metal plate with two parallel seams and a few light scuffs
```

Approvata (16 tasselli su 16): vedi STATO.md.

### 1e. Passerella a grata (livello 2)

La passerella sopraelevata sopra le zone laterali (8 esagoni nella pianta del tutorial, 4 per squadra), dove si sale con le scale. È l'unico pavimento a grata dell'arena: si deve capire subito che è una struttura sospesa e leggera. Sotto la grata si vede solo buio (niente terreno disegnato sotto, lo darebbe il motore 3D). Niente strisce di pericolo gialle.

Impostazioni: quelle comuni, style reference `pista-led-1-1.png`, `pista-led-3-1.png`, `pista-led-4-2.png`.

```
Top-down hexagonal floor tile, viewed straight from above, elevated metal catwalk of a futuristic TV game-show stage on a skyscraper rooftop at night. Dark slate-blue steel (#2a3150) open grating with deep dark gaps between the bars, solid metal frame along the six edges. Flat even lighting, no cast shadows, no text, no logos, no yellow, no purple, no red. The pattern stays inside the hexagon and does not connect to neighbouring tiles.
1) catwalk floor, fine square steel grating inside a solid edge frame with small bolts
2) catwalk floor, parallel steel bars grating inside a solid edge frame
3) catwalk floor, square steel grating with a thin dim cyan LED strip along the frame
4) catwalk floor, square steel grating with light scuffs and a few worn bars
```

Approvata (8 tasselli su 16, righe 1 e 4; righe 2 e 3 scartate): vedi STATO.md. Se in futuro servono altre varianti, rigenerare solo le voci 1 e 4.

### 1f. Tetto dell'insegna (livello 3)

Il tetto dell'insegna gigante di ogni squadra (3 esagoni per squadra, nell'angolo dalla propria parte), dove salgono i cecchini con la scala e dove sta un Nodus Resonans. È il punto più alto dell'arena: un tetto di servizio in lamiera, liscio e pulito, che dall'alto deve leggersi come «la cima di una struttura» e non come pavimento dello show. Il motore lo schiarisce di più di tutti (×1,52 circa), quindi la texture si chiede con il solito colore del livello 0 e con LED quasi spenti.

Cosa evitare, imparato dai pezzi precedenti: botole con maniglia (sembrano la valigetta, tetto 2-2), chiaroscuro e rilievi (sembrano casse, palco riga 3), pezzetti chiari sparsi (sembrano detriti, palco riga 4), sbarre o strisce in una sola direzione (spezzano il mosaico, passerella riga 2), un LED acceso lungo tutto il bordo (sembra un esagono selezionato, passerella riga 3). Le lettere dell'insegna stanno sulla facciata (texture a parte), non sul tetto.

Impostazioni: quelle comuni, style reference `pista-led-1-1.png`, `pista-led-3-1.png`, `pista-led-4-2.png`.

```
Top-down hexagonal floor tile, viewed straight from above, flat service roof on top of a giant illuminated billboard sign of a futuristic TV game-show on a skyscraper rooftop at night. Dark slate-blue sheet metal (#2a3150), matte and clean, thin raised metal rim along the six edges. Flat even lighting, no cast shadows, no relief, no text, no letters, no logos, no loose objects, no yellow, no purple, no red. The pattern stays inside the hexagon and does not connect to neighbouring tiles.
1) sign roof, plain sheet metal with a few straight riveted seams
2) sign roof, sheet metal with a small round flush access hatch in the center, no handle
3) sign roof, sheet metal with a small square perforated vent panel and a tiny barely visible cyan status light
4) sign roof, sheet metal with faint water stains and light scuffs
```

Approvato al primo tentativo (16 tasselli su 16): vedi STATO.md.

### Prossimi pezzi del terreno

I lati dei prismi (metallo e LED): da scrivere dopo aver controllato il tetto dell'insegna.
