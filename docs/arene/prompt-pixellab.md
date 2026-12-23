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

### 1g. Lati dei prismi (tutti i livelli)

Le facce verticali dei prismi esagonali: si vedono dove un esagono è più alto del vicino (palco, pedane, passerella, insegna). Ogni esagono ha 6 lati; ogni lato è un rettangolo largo quanto il lato dell'esagono e alto quanto il dislivello.

**Misure (proposta del 21 dicembre 2026, da regolare con le prime prove nel motore):**

- **Larghezza di un lato:** in un esagono regolare largo 64 pixel il lato è 64 / √3 ≈ **37 pixel**.
- **Altezza di un livello:** **32 pixel**, cioè metà della larghezza dell'esagono. Un prisma di livello 3 ha i lati alti 96 pixel: il motore ci mette 3 tasselli uno sopra l'altro.
- **Tassello PixelLab:** **quadrato 32 × 32**. Il motore lo stira in larghezza da 32 a 37 pixel (+15,5%, lo stesso stiramento della faccia superiore, solo in orizzontale) e lo ripete in verticale, uno per livello.
- Per ripetersi bene il tassello deve avere le **giunture sui bordi**: una giuntura orizzontale sopra e sotto (così tra un livello e l'altro sembra un pannello nuovo) e una verticale a destra e a sinistra (cade sugli spigoli del prisma).
- Ombre e luce sui lati le fa il motore (i lati girati dall'altra parte vengono più scuri): il tassello si chiede **piatto, visto di fronte**, con la solita luminosità (55–68 su 255).

Due famiglie nella stessa richiesta: **metallo** (voci 1 e 2) per pedane, passerella e insegna; **LED** (voci 3 e 4) per il palco, con una striscia ciano orizzontale che corre da bordo a bordo e quindi continua da un lato all'altro e fa il giro del palco.

| Impostazione in PixelLab | Valore | Perché |
|---|---|---|
| Strumento | **Create tiles (Pro)**, scheda **Tiles** | Come gli altri pezzi |
| Shape | **square** (quadrato) | Il lato è un rettangolo, non un esagono |
| Tile size | **32** (se non c'è, 64: lo rimpiccioliamo noi) | Un livello alto 32 pixel |
| View angle | **90°** | Per una texture piatta «tutto dall'alto» e «di fronte» sono la stessa cosa: niente prospettiva |
| Tile thickness | **0%** | Niente spessore disegnato |
| Outline | **senza outline** | Le giunture sono nel disegno |
| Style reference | `tetto-insegna-1-1-quadrato.png`, `tetto-insegna-1-4-quadrato.png`, `tetto-insegna-4-1-quadrato.png` (in `assets/arene/studio-zenit/terreno/riferimenti-lati/`) | Ritagli quadrati 32 × 32 dal centro di tasselli approvati: stesso stile e colori, ma senza la forma a esagono. Con i tasselli esagonali della pista come riferimento PixelLab ha fatto esagoni anche con shape square (primo tentativo, 21 dicembre 2026) |

```
Flat square wall texture, viewed straight from the front, vertical side wall of a raised platform on a futuristic TV game-show stage on a skyscraper rooftop at night. Dark slate-blue matte metal (#2a3150). Thin horizontal seam along the top and bottom edges and thin vertical seam along the left and right edges, so the tiles can be stacked and repeated. Flat even lighting, no cast shadows, no perspective, no floor, no sky, no text, no logos, no yellow, no purple, no red.
1) side wall panel, plain matte metal with small bolts near the four corners
2) side wall panel, matte metal with a narrow recessed horizontal vent slot and light scuffs
3) stage side wall panel, matte metal with one thin dim cyan LED line (#3ee0d0) running horizontally across the middle from the left edge to the right edge
4) stage side wall panel, matte metal with one thin dim cyan LED line (#3ee0d0) running horizontally near the top edge from the left edge to the right edge, small bolts
```

Approvati al secondo tentativo, con le style reference quadrate (16 su 16): vedi STATO.md.

Controllo: `python3 tools/arene/controlla_tasselli.py CARTELLA --lati --mosaico CARTELLA/anteprima.png` (niente pixel trasparenti, bordi che si ripetono, colori riservati, luminosità; l'anteprima è una parete di lati affiancati e impilati per 3 livelli, già stirati come nel motore).

Le facce dell'insegna con le lettere dello show sono una texture a parte (famiglia dell'insegna gigante), come i lati sospesi della passerella se servirà una trave diversa.

## Famiglia 2 – Macerie

Quello che resta quando si rompe una cassa, un distributore o un muretto (la vetrata sparisce e non lascia macerie). È **terreno difficile**: deve leggersi a colpo d'occhio come diverso dal pavimento, ma non come un effetto di gioco (niente fuoco, fumo o scintille). Va sulla faccia superiore dell'esagono al posto del pavimento, ai livelli 0 e 1. Materiali e colori delle coperture: `studio-zenit.md`, «Coperture e macerie: aspetto».

Impostazioni: quelle comuni dei tasselli esagonali (Create tiles (Pro), hex pointy, 64, view angle 90°, thickness 0%, senza outline). **Style reference diverse dal terreno:** `tetto-2-4.png` (lastra sfondata), `tetto-3-3.png` (lastra liscia), `tetto-4-2.png` (crepe), in `assets/arene/studio-zenit/terreno/tetto/`: stessa forma esagonale, stesso colore, e **senza il LED sul bordo** della pista, che sulle macerie non deve esserci.

Voci: due per la cassa (è la copertura più frequente, circa 11 per arena), una per il distributore e una per il muretto.

```
Top-down hexagonal floor tile, viewed straight from above, dark slate-blue metal floor (#2a3150) of a futuristic TV game-show stage on a skyscraper rooftop at night, covered with flat scattered debris lying on the floor after an object was smashed. Only small broken fragments seen from directly above, no intact objects, no boxes, no 3D shapes, no perspective, no LED lines along the edges. Flat even lighting, no cast shadows, no text, no logos, no fire, no smoke, no sparks, no yellow, no purple, no red. The debris stays inside the hexagon and does not connect to neighbouring tiles.
1) scattered fragments: bent bright silver aluminium strips and broken dark charcoal panel pieces, loose bolts
2) scattered fragments: small silver metal corner pieces, charcoal panel shards, a short cut black cable
3) scattered fragments: white plastic shards, dark glass shards, a few flattened silver drink cans
4) scattered fragments: chunks of light grey gunmetal armor plate with rivets, bent steel bars, light grey concrete crumbs
```

Primo tentativo (21 dicembre 2026) scartato, vedi STATO.md: tasselli da 32 invece di 64 (era rimasto il tile size dei lati) e, nominando la cassa e il distributore, PixelLab li ha disegnati interi e in prospettiva. Nel secondo tentativo il testo chiede solo frammenti piatti e non nomina più gli oggetti; il muretto è chiesto più chiaro perché era uscito troppo scuro. **Prima di generare controllare che il tile size sia 64.**

Approvato al secondo tentativo (16 su 16, due cavi ritoccati a mano): vedi STATO.md. Le reference da 32 × 32 dei lati, se restano caricate, fanno scattare il tile size a 32.

Controllo: `python3 tools/arene/controlla_tasselli.py CARTELLA --mosaico CARTELLA/anteprima.png`. Rispetto al terreno la luminosità media può essere un po' più alta (i rottami chiari), indicativamente 60–85 su 255; giallo e viola sempre 0. A occhio: rottami dentro l'esagono, niente LED sul bordo, niente ombre da una parte, il tassello si distingue dal tetto e dalla pista anche rimpicciolito.

## Famiglia 3 – Coperture

Le coperture sono scatole 3D (misure in `studio-zenit.md`, «Coperture e macerie: aspetto»): ogni faccia che si vede ha la sua texture, intatta e danneggiata. Le facce semplici riusano i lati di metallo già approvati (`terreno/lati/`, righe 1 e 2); si disegnano solo le facce che hanno un carattere.

**Strumento:** **Create S-XL image (Pro)** (`create_image_pro`), non i tasselli, perché fa anche immagini rettangolari. Dalla documentazione di PixelLab: tela da 16 × 16 in su; per le tele non quadrate sceglie da solo il rapporto supportato più vicino (5:4, 4:3, 3:2, 16:9, 21:9 e i verticali), quindi le misure qui sotto sono già in quei rapporti. Il numero di varianti dipende dal lato più lungo: fino a 32 pixel 64 varianti (8 × 8), da 33 a 42 ancora 64, da 43 a 64 sono 16 (4 × 4). Accetta fino a 4 immagini di riferimento e una immagine di stile (si sceglie cosa copiare: colori, contorno, dettaglio, ombreggiatura).

| Copertura | Faccia | Misura in PixelLab | Nel motore | Note |
|---|---|---|---|---|
| Cassa | Lato (4 uguali) | 40 × 32 chiesto; PixelLab disegna un quadrato pieno 32 × 32 al centro (più gli angolari che sporgono di 1 pixel), che si ritaglia | 36 × 32 | Stirato in larghezza del 12,5%, come i lati dei prismi |
| Cassa | Coperchio | 32 × 32 | 36 × 36 | Stesso stiramento del lato |
| Muretto | Davanti e dietro | 64 × 40 (16:10) | 64 × 40 | Grandezza vera (deciso il 22 dicembre 2026 dopo la prova nel motore) |
| Muretto | Testate e sopra | – | 20 × 40, 64 × 20 | Riusano i lati di metallo |
| Distributore | Davanti e dietro | 40 × 60 (2:3) | 40 × 60 | Grandezza vera, vetrina sui due lati (deciso il 22 dicembre 2026) |
| Distributore | Fianchi e sopra | – | 24 × 60, 40 × 24 | Riusano i lati di metallo |
| Vetrata | Pannello | 60 × 48 (5:4) | 60 × 48 | Senza ridimensionare (proposta del 22 dicembre 2026, prima 52 × 48). Deciso il 21 dicembre 2026: PixelLab disegna solo il pannello (cornice, trama a esagoni o a griglia; incrinature nello stato danneggiato), il motore lo rende trasparente con retinatura, 3–4 tonalità di ciano, bagliore e righe di disturbo che scorrono a scatti, alla risoluzione vera senza sfumare. Base di metallo dai lati |

**Misura minima: 40 pixel per lato** (in PixelLab non si scende sotto; il muretto chiesto 64 × 36 è uscito in celle 64 × 40). **La misura la decide l'immagine di stile:** PixelLab porta la tela alla grandezza dell'immagine di stile (con `lato-1-1.png`, 32 × 32, il lato della cassa chiesto 40 × 32 è uscito 32 × 32). Per ogni faccia si usa quindi un'immagine di stile **della stessa misura**: in [`assets/arene/studio-zenit/coperture/riferimenti-stile/`](../../assets/arene/studio-zenit/coperture/riferimenti-stile/) ci sono `lato-1-1.png` stirato a 64 × 40 (`stile-muretto-davanti-64x40.png`) e a 40 × 60 (`stile-distributore-davanti-40x60.png`); per la cassa (lato e coperchio 32 × 32) va bene `lato-1-1.png` così com'è.

**Metodo:** prima la faccia intatta; scelta la migliore, la faccia danneggiata si chiede con l'intatta come immagine di riferimento («same panel, dented and cracked»), così resta uguale e cambiano solo i danni. Impostazioni per tutte: senza «No background» (la faccia riempie tutta l'immagine), immagine di stile `terreno/lati/lato-1-1.png` copiando dettaglio, contorno e ombreggiatura ma **non i colori** (le coperture sono più chiare e più neutre del pavimento).

### 3a. Cassa – lato intatto (40 × 32 chiesto, si usa il quadrato 32 × 32 al centro)

```
Flat rectangular texture of one side face of a road flight case for TV show equipment, viewed straight from the front, no perspective. Dark charcoal grey panel filling the whole image, bright silver aluminium edge trim along all four borders, small silver ball corner protectors in the four corners, two silver butterfly latches near the top edge, a small recessed handle in the middle. Flat even lighting, no cast shadows, no background, no floor, no text, no logos, no yellow, no purple, no red, no orange.
```

Approvato al primo tentativo (4 scelti su 49): vedi STATO.md.

### 3b. Cassa – coperchio intatto (32 × 32)

```
Flat square texture of the top lid of a road flight case for TV show equipment, viewed straight from above, no perspective. Dark charcoal grey lid filling the whole image, bright silver aluminium edge trim along all four borders, small silver ball corner protectors in the four corners, a few small rivets along the trim. Flat even lighting, no cast shadows, no background, no floor, no text, no logos, no yellow, no purple, no red, no orange.
```

Approvato (3 coperchi ricostruiti a mano dal quarto in alto a sinistra, perché PixelLab li ha fatti rettangolari): vedi STATO.md. Per i pezzi simmetrici questo metodo (un quarto buono specchiato) è più sicuro che sperare in un'uscita già quadrata.

### 3c. Cassa – lato danneggiato (40 × 32 chiesto, si usa il quadrato 32 × 32 al centro)

Stesse impostazioni del lato intatto (Create S-XL image (Pro), 40 × 32, senza «No background», immagine di stile `terreno/lati/lato-1-1.png` copiando dettaglio, contorno e ombreggiatura, non i colori), più **un'immagine di riferimento**: il lato intatto `coperture/cassa/cassa-lato-2-3.png` (con maniglia e chiusure, il più completo). Una sola reference, così PixelLab non mescola varianti diverse.

```
Flat rectangular texture of one side face of a battered road flight case for TV show equipment, viewed straight from the front, no perspective. The same case as the reference image: dark charcoal grey panel filling the whole image, bright silver aluminium edge trim along all four borders, small silver ball corner protectors in the four corners, two silver butterfly latches near the top edge, a small recessed handle in the middle. Now damaged in a fight: dented and cracked charcoal panel, two or three small solid dark impact holes, bright scratches showing bare silver metal, the aluminium trim bent at one corner, one latch broken open. The damage stays inside the face, the outer shape of the case does not change. Flat even lighting, no cast shadows, no background, no floor, no see-through holes, no text, no logos, no fire, no smoke, no sparks, no rust, no yellow, no purple, no red, no orange.
```

### 3d. Cassa – coperchio danneggiato (32 × 32)

Stesse impostazioni del coperchio intatto, con immagine di riferimento il coperchio intatto ricostruito `coperture/cassa/cassa-coperchio-1-2.png` (quadrato e simmetrico: aiuta PixelLab a non farlo rettangolare).

```
Flat square texture of the top lid of a battered road flight case for TV show equipment, viewed straight from above, no perspective. The same lid as the reference image: square dark charcoal grey lid filling the whole image, bright silver aluminium edge trim along all four borders, small silver ball corner protectors in the four corners, a few small rivets along the trim. Now damaged in a fight: dented and cracked charcoal lid, two or three small solid dark impact holes, bright scratches showing bare silver metal, the aluminium trim bent at one corner. The damage stays inside the lid, the outer shape does not change. Flat even lighting, no cast shadows, no background, no floor, no see-through holes, no text, no logos, no fire, no smoke, no sparks, no rust, no yellow, no purple, no red, no orange.
```

**Se il coperchio esce di nuovo rettangolare** (come l'intatto, circa 38 × 29): i danni non sono simmetrici, quindi il quarto specchiato non basta. Si prende il coperchio intatto ricostruito (bordo e angolari giusti) e ci si incolla sopra la parte interna danneggiata ritagliata dall'uscita (circa 24 × 24 al centro), più a mano l'angolo del bordo piegato.

**Controlli per tutti e due (oltre a quelli del lato intatto):** contorno nella stessa posizione dell'intatto (bordo d'alluminio sui 4 lati, angolari agli angoli), così nel motore il passaggio intatto → danneggiato non fa saltare la forma; luminosità vicina all'intatto (lato 101–107, coperchio 79–80: i danni non devono farla scura come il pavimento, 55–68); zero gialli e viola e niente pixel rossi o arancioni (ruggine, rame dei cavi: vedi i cavi delle macerie); niente pixel trasparenti (i buchi devono essere grigio scuro pieno); danni ben leggibili anche a 32 pixel, ma che non sembrino un effetto di gioco.

**Risultato (21 dicembre 2026):** approvati 4 lati e 4 coperchi, ma **ricostruiti**: il lato è uscito rettangolare (circa 37 × 31) e molti coperchi con il bordo rotto, quindi i danni sono stati trapiantati sulla faccia intatta con `tools/arene/trapianta_danni.py` (vedi STATO.md). Bordo piegato e chiusura rotta non sono usciti: i danni sono buchi, crepe e graffi sul pannello. **Per le prossime coperture danneggiate (muretto, distributore) conviene questo metodo dall'inizio:** si genera il danneggiato, si sceglie dove sono belli i danni e si trapiantano sull'intatto approvato.

### 3e. Muretto – davanti intatto (64 × 40)

Il muretto blindato è un muro basso largo quanto l'esagono (nel motore 64 × 20 × 40): davanti e dietro hanno questa texture (dietro specchiata in orizzontale), testate e sopra riusano i lati di metallo. Resistenza 5, la più alta: deve sembrare **pesante e corazzato**, diverso a colpo d'occhio dalla cassa (antracite e alluminio lucido) e dal distributore (bianco).

| Impostazione | Valore |
|---|---|
| Strumento | **Create S-XL image (Pro)** |
| Misura | **64 × 40** (16:10; 40 è il minimo) |
| No background | **spento** (la faccia riempie tutta l'immagine) |
| Immagine di stile | `coperture/riferimenti-stile/stile-muretto-davanti-64x40.png`, copiando solo **contorno e ombreggiatura** (non il dettaglio, non i colori) |
| Immagini di riferimento | nessuna |

Uscita: 16 varianti (4 × 4), immagine **256 × 160** con celle 64 × 40 senza separatori.

```
Flat rectangular texture of the front face of a low armored barrier wall on a futuristic TV game-show stage, viewed straight from the front, no perspective. Neutral gunmetal grey steel armor filling the whole image: three heavy armor plates bolted side by side with thin dark seams between them, a row of round rivets along the top and bottom edge of each plate, a thicker darker steel frame along all four borders, light scuffs and small scratches. One tiny dim cyan indicator light near the top edge. Solid opaque metal, no transparent areas, no empty panels. Flat even lighting, no cast shadows, no background, no floor, no sky, no text, no logos, no hazard stripes, no yellow, no purple, no red, no orange.
```

**Controlli:** faccia piena 64 × 40 con cornice sui 4 lati (0 pixel trasparenti; se la faccia esce più piccola della cella, come la cassa, si guarda se ritagliarla o ricostruirla); grigio **neutro**, non blu ardesia come il pavimento; luminosità più alta del pavimento (55–68), indicativamente 75–105; zero gialli e viola, niente rosso o arancione (ruggine) e **niente strisce di pericolo**; il led ciano piccolo e tenue (non deve sembrare un obiettivo); piastre e rivetti leggibili anche rimpiccioliti a 56 × 35. Si scelgono 2–4 varianti; se piastre e cornice sono quasi simmetriche, si può ricostruire la variante migliore specchiando la metà sinistra (come i coperchi della cassa), ma il led va rimesso da una parte sola.

**Primo tentativo (21 dicembre 2026, chiesto 64 × 36, con il dettaglio copiato dallo stile):** uscito in celle 64 × 40 (minimo di PixelLab), muretto 61 × 37 nella cella; 11 celle su 16 con le piastre trasparenti, 5 grigie piene (luminosità 95–99, grigio neutro, zero colori riservati) ma lisce come l'immagine di stile: senza file di rivetti né led, sembrano un armadietto più che un muro blindato. Per il secondo tentativo: misura 64 × 40, stile senza dettaglio, testo con «solid opaque metal, no transparent areas, no empty panels». Riserva: cella 1-1 (tre piastre, 9 pixel trasparenti da chiudere).

**Secondo tentativo (21 dicembre 2026): approvato, 4 su 16**, dopo aver riempito con acciaio scuro `#2c3238` cornice e giunture, uscite trasparenti: vedi STATO.md.

### 3f. Muretto – davanti danneggiato (64 × 40)

Metodo deciso con la cassa: si genera il danneggiato con il **muretto intatto approvato come immagine di riferimento** (uno solo: `coperture/muretto/muretto-3-1.png`, il più pulito), si scelgono le celle con i danni migliori e i danni si **trapiantano sull'intatto** (`tools/arene/trapianta_danni.py`, da adattare alle celle 64 × 40), così il contorno resta identico. Stesse impostazioni del 3e (64 × 40, stile `stile-muretto-davanti-64x40.png` con solo contorno e ombreggiatura), più l'immagine di riferimento. Se cornice e giunture escono di nuovo trasparenti, si riempiono con `#2c3238` prima del trapianto.

```
Flat rectangular texture of the front face of a battered low armored barrier wall on a futuristic TV game-show stage, viewed straight from the front, no perspective. The same wall as the reference image: neutral gunmetal grey steel armor filling the whole image, three heavy armor plates bolted side by side, rows of round rivets, a thicker darker steel frame along all four borders. Now damaged in a fight: dented armor plates, several small solid dark bullet impact craters with bright bare-metal rims, a few deep bright scratches, one plate cracked, one or two rivets missing. Solid opaque metal, the dark steel frame and the seams between the plates are solid and opaque, no transparent areas. The damage stays inside the face, the outer shape of the wall does not change. Flat even lighting, no cast shadows, no background, no floor, no see-through holes, no text, no logos, no hazard stripes, no fire, no smoke, no sparks, no rust, no yellow, no purple, no red, no orange.
```

**Controlli:** quelli della cassa danneggiata (contorno identico all'intatto dopo il trapianto, luminosità vicina all'intatto, niente pixel trasparenti, zero gialli, viola, rossi e arancioni), più: danni ben distribuiti sulle tre piastre, perché il muretto resta danneggiato da resistenza 4 a 1 ed è la copertura che si vede di più così.

**Risultato (21 dicembre 2026): approvati 4**, cornice e giunture di nuovo trasparenti, danni trapiantati sull'intatto `muretto-3-1.png` con `tools/arene/trapianta_danni_muretto.py`: vedi STATO.md.

### 3g. Distributore – davanti intatto (40 × 60)

Il distributore automatico di bibite (nel motore 40 × 24 × 60): davanti e dietro hanno la vetrina, fianchi e sopra riusano i lati di metallo. Resistenza 3. Deve distinguersi a colpo d'occhio dalla cassa (antracite e alluminio) e dal muretto (grigio canna di fucile con piastre): **corpo bianco**, vetrina scura con lattine argento, pannello ciano. Niente lattine o marchi colorati: le bibite reali sono spesso rosse, gialle o arancioni.

| Impostazione | Valore |
|---|---|
| Strumento | **Create S-XL image (Pro)** |
| Misura | **40 × 60** (2:3; 40 è il minimo) |
| No background | **spento** |
| Immagine di stile | `coperture/riferimenti-stile/stile-distributore-davanti-40x60.png`, copiando solo **contorno e ombreggiatura** (non il dettaglio, non i colori) |
| Immagini di riferimento | nessuna |

Uscita attesa: lato lungo 60, quindi 16 varianti (4 × 4), probabilmente **160 × 240** con celle 40 × 60.

```
Flat rectangular texture of the front face of a futuristic drink vending machine on a TV game-show stage, viewed straight from the front, no perspective. Glossy white plastic body filling the whole image, a large dark glass window in the upper part showing three rows of plain silver drink cans, a narrow glowing cyan display panel with small buttons on the right side, a dark dispensing slot near the bottom, thin light grey trim along the four borders. Solid opaque, no transparent areas. Flat even lighting, no cast shadows, no background, no floor, no text, no logos, no brand colors, no yellow, no purple, no red, no orange.
```

**Controlli:** faccia piena 40 × 60 (0 pixel trasparenti; se la cornice esce trasparente come nel muretto, si riempie); corpo bianco ma non abbagliante (luminosità media indicativamente 110–150, la più chiara delle coperture va bene ma non deve sembrare una luce); lattine solo argento o grigie; pannello ciano piccolo e tenue; zero gialli e viola, niente rossi e arancioni; leggibile a 36 × 54. Poi il danneggiato con il metodo del trapianto.

**Risultato (22 dicembre 2026): approvati 4 su 16 al primo tentativo** (uscita 256 × 256 con celle 64 × 64, distributore al centro): vedi STATO.md.

### 3h. Distributore – davanti danneggiato (40 × 60)

Stesse impostazioni del 3g, più **immagine di riferimento** `coperture/distributore/distributore-1-2.png` (una sola). Poi i danni si trapiantano sull'intatto 1-2 (script da adattare: i colori di destinazione sono il bianco del corpo e il vetro scuro, non una piastra sola). Resistenza 3: intatto a 3, danneggiato a 2 e 1.

```
Flat rectangular texture of the front face of a battered futuristic drink vending machine on a TV game-show stage, viewed straight from the front, no perspective. The same machine as the reference image: glossy white plastic body filling the whole image, a large dark glass window with three rows of plain silver drink cans, a narrow cyan display panel with small buttons on the right side, a dark dispensing slot near the bottom. Now damaged in a fight: the glass window cracked with white spiderweb cracks and one bullet hole, a few small dark bullet holes and dents in the white body, grey scuffs and scratches, the display panel cracked and dimmer. Solid opaque, no transparent areas. The damage stays inside the face, the outer shape of the machine does not change. Flat even lighting, no cast shadows, no background, no floor, no see-through holes, no text, no logos, no fire, no smoke, no sparks, no spilled drinks, no yellow, no purple, no red, no orange.
```

**Controlli:** quelli del muretto danneggiato; in più crepe del vetro ben visibili a 36 × 54 e danni anche sul corpo bianco, non solo sul vetro.

**Risultato (22 dicembre 2026): approvati 4**, uno per ogni intatto. Il corpo bianco è uscito trasparente e senza danni: fori sul corpo aggiunti dallo script `tools/arene/trapianta_danni_distributore.py`, vedi STATO.md.

### 3i. Vetrata olografica – pannello intatto (60 × 48)

Pannello sottile verticale: la stessa texture va davanti e dietro (dietro specchiata). PixelLab disegna **un pannello opaco**: cornice, fondo scurissimo e trama ciano. La trasparenza la fa il motore leggendo la luminosità: fondo scuro quasi invisibile, linee ciano visibili, cornice piena. Quindi se PixelLab lascia trasparente il fondo **non è un difetto**: si riempie con `#0b2630`.

**Misura: 60 × 48** (5:4, rapporto supportato), usata nel motore **senza ridimensionare**. La trama è fatta di linee da 1 pixel: rimpicciolendola a 52 × 48 a «pixel più vicino» alcune linee sparirebbero. Il pannello passa quindi da 52 a 60 di larghezza (proposta): entra nell'esagono, largo 64.

| Impostazione | Valore |
|---|---|
| Strumento | **Create S-XL image (Pro)** |
| Misura | **60 × 48** |
| No background | **spento** |
| Immagine di stile | `coperture/riferimenti-stile/stile-vetrata-60x48.png`, copiando solo **contorno e ombreggiatura** (non il dettaglio, non i colori) |
| Immagini di riferimento | nessuna (togliere quella del distributore) |

Uscita attesa: lato lungo 60, quindi 16 varianti (4 × 4).

```
Flat rectangular texture of a holographic barrier panel on a futuristic TV game-show stage, viewed straight from the front, no perspective. Thin dark gunmetal metal frame along all four borders with small metal corner brackets, filling the whole image. Inside the frame a very dark teal, almost black screen covered by a regular honeycomb grid of thin cyan lines, a few hexagon cells softly filled with dim cyan, a slightly brighter thin cyan line running just inside the frame. Only a few flat shades of cyan, crisp pixels, no blur, no gradient. Solid opaque, no transparent areas. Flat even lighting, no cast shadows, no glare, no reflections, no background, no floor, no scenery behind the panel, no text, no symbols, no logos, no icons, no white areas, no green, no yellow, no purple, no red, no orange.
```

**Controlli:** cornice intera sui 4 lati, spessa 2–3 pixel e uguale nelle varianti scelte; trama regolare e leggibile a grandezza vera; fondo nettamente più scuro delle linee, altrimenti il motore non può separarli; ciano, non verde (zone) né blu acceso (squadra A); nessun simbolo o testo; zero gialli, viola, rossi e arancioni. Si scelgono 2–4 varianti.

**Risultato (22 dicembre 2026):** colori giusti, ma niente cornice e nido d'ape spezzato: pannello ricostruito con `tools/arene/ricostruisci_vetrata.py`, approvato (4 intatte e una incrinata, vedi STATO.md). Per trame geometriche regolari conviene lo script: PixelLab a questa misura non le tiene dritte.

**Rottura (deciso il 22 dicembre 2026):** resistenza 1, nessuno stato danneggiato; una faccia incrinata come lampo di circa 0,3 secondi, ricavata con lo stesso script.

## Famiglia 4 – Maxischermo

### 4a. Maxischermo – faccia (60 × 80)

Muro indistruttibile che blocca passaggio e vista: deve leggersi come **pesante e pieno**, più alto di un campione (50–60 pixel), e non confondersi con la vetrata, che è bassa e trasparente. Un solo stato, niente danneggiato.

**Misure (proposta del 22 dicembre 2026, da regolare con le prime prove nel motore):** 60 × 16 × 80, texture senza ridimensionare. Stessa faccia davanti e dietro, così lo schermo si vede da tutte e due le squadre; fianchi e sopra riusano i lati di metallo.

**Chi fa cosa:** PixelLab disegna cornice, base e schermo **spento**; logo dello show, diretta e bagliore li anima il motore dentro il rettangolo dello schermo. Scelta la cella migliore, il rettangolo dello schermo si uniforma con uno script a un colore solo e a misura fissa.

| Impostazione | Valore |
|---|---|
| Strumento | **Create S-XL image (Pro)** |
| Misura | **60 × 80** (3:4) |
| No background | **spento** |
| Immagine di stile | `coperture/riferimenti-stile/stile-maxischermo-60x80.png`, copiando solo **contorno e ombreggiatura** (non il dettaglio, non i colori) |
| Immagini di riferimento | nessuna |

```
Flat rectangular texture of the front face of a tall heavy LED video wall on a futuristic TV game-show stage, viewed straight from the front, no perspective. Thick dark gunmetal steel frame along all four borders, filling the whole image, with big round bolts in the four corners. A large plain rectangular screen, switched off, flat very dark navy blue, fills most of the upper part. Below the screen a heavy steel base with a horizontal ventilation grille in the middle and one tiny dim cyan indicator light on each side. A thin dim cyan line around the screen. Solid opaque, no transparent areas. Flat even lighting, no cast shadows, no glare, no reflections, no background, no floor, no picture on the screen, no text, no letters, no logos, no icons, no hazard stripes, no yellow, no purple, no red, no orange.
```

**Controlli:** faccia piena 60 × 80, cornice sui 4 lati; schermo un solo rettangolo, vuoto e il più grande possibile (almeno 46 × 50); metallo neutro e più scuro del muretto; ciano piccolo e tenue; niente testo o immagini; zero gialli, viola, rossi e arancioni; parti trasparenti da riempire.

**Risultato (22 dicembre 2026):** 9 varianti in celle 64 × 80, approvate 2-1 e 1-3, rifinite con `tools/arene/rifinisci_maxischermo.py`: vedi STATO.md.

## Famiglia 5 – Scala

### 5a. Scala a pioli – faccia (40 × 64)

Scala di metallo fissata al lato del prisma. Deve leggersi subito come **«qui si sale»**, quindi pioli e montanti chiari su un fondo quasi nero, staccati dalle pareti blu ardesia. Un solo stato.

**Misure (proposta del 22 dicembre 2026, da regolare con le prime prove nel motore):** 32 × 4 × 64. Tutte le scale salgono di 2 livelli esatti (0→2 passerella, 1→3 insegna; controllato su «Prima serata» e su 2000 arene casuali), quindi basta una faccia alta 2 × 32 = 64 pixel. Il lato dell'esagono è largo 37 pixel: la scala da 32 ci sta con circa 2,5 pixel di parete per parte. PixelLab non scende sotto 40 di larghezza, ma ha disegnato la scala larga 24 (30 con le staffe): si ritagliano le 32 colonne centrali e la texture si usa a grandezza vera.

**Chi fa cosa:** PixelLab disegna montanti, pioli, staffe e colori; il passo dei pioli lo regolarizza uno script (8 pioli, uno ogni 8 pixel). Il fondo tra i pioli è un pannello pieno e scuro, non un buco: così le feritoie della parete dietro non confondono il disegno.

| Impostazione | Valore |
|---|---|
| Strumento | **Create S-XL image (Pro)** |
| Misura | **40 × 64** |
| No background | **spento** |
| Immagine di stile | `coperture/riferimenti-stile/stile-scala-40x64.png`, copiando solo **contorno e ombreggiatura** (non il dettaglio, non i colori) |
| Immagini di riferimento | nessuna |

```
Flat rectangular texture of a straight vertical metal ladder mounted on a wall panel, viewed straight from the front, no perspective, filling the whole image from the top edge to the bottom edge. Two thick vertical side rails in light brushed steel, one along the left border and one along the right border, perfectly straight and parallel. Eight thick horizontal rungs in light brushed steel, evenly spaced, perfectly straight, joined to both rails with small bolts. Behind the rungs a plain solid very dark charcoal steel panel. Light neutral gray metal with a brighter top edge on every rung, a few light scuffs. Solid opaque, no transparent areas. Flat even lighting, no cast shadows, no glare, no background, no floor, no people, no hooks, no ropes, no lights, no text, no letters, no logos, no hazard stripes, no yellow, no purple, no red, no orange.
```

**Controlli:** montanti dritti sui due bordi, dall'alto in basso; pioli orizzontali spessi 2–3 pixel che arrivano ai montanti; fondo scuro e uniforme (se esce trasparente si riempie); metallo grigio neutro, molto più chiaro delle pareti (luminosità 55–68); zero gialli, viola, rossi e arancioni.

**Risultato (22 dicembre 2026):** 16 varianti, approvate 1-2 e 3-1, rifinite con `tools/arene/rifinisci_scala.py`: vedi STATO.md.

## Famiglia 6 – Insegna gigante

### 6a. Insegna – faccia verticale (40 × 96)

L'insegna è un gruppo di 3 esagoni a triangolo, alto 3 livelli (96 pixel). Il contorno è a zigzag, con facce larghe 37 pixel: una scritta orizzontale non ci sta. La scritta **ZENIT** va quindi **in verticale**, una lettera sopra l'altra, su una faccia intera.

**Misure (proposta del 22 dicembre 2026, da regolare con le prime prove nel motore):** 36 × 4 × 96. Dalla cella larga 40 si tolgono 4 colonne al centro (faccia simmetrica), poi grandezza vera.

**Dove va:** solo su facce alte 3 livelli interi, senza pedana o copertura alta davanti. Il motore ne mette 3 in direzioni alternate (una ogni 120°), così ogni vista della telecamera ne ha una girata verso il giocatore. Su 4000 insegne casuali la terna libera c'è nel 94% dei casi e in «Prima serata» sempre; negli altri casi il motore usa le facce libere che restano.

**Chi fa cosa:** PixelLab disegna la struttura di metallo con **5 riquadri vuoti e spenti**; le lettere le disegna uno script (PixelLab sbaglia spesso le scritte), con un colore usato solo lì, che è la maschera per accensione, sfarfallio e bagliore del motore. Colore ciano `#3ee0d0`, quello dello show.

| Impostazione | Valore |
|---|---|
| Strumento | **Create S-XL image (Pro)** |
| Misura | **40 × 96** |
| No background | **spento** |
| Immagine di stile | `coperture/riferimenti-stile/stile-insegna-40x96.png`, copiando solo **contorno e ombreggiatura** (non il dettaglio, non i colori) |
| Immagini di riferimento | nessuna |

```
Flat rectangular texture of the front face of a tall narrow vertical sign box on a futuristic TV game-show stage, viewed straight from the front, no perspective, filling the whole image from edge to edge. Heavy gunmetal steel frame along all four borders with small round bolts in the corners. Inside the frame, a single vertical column of exactly five identical empty rectangular light boxes, stacked one above the other, evenly spaced, all the same size, separated by thin steel crossbars. Every light box is switched off, plain flat very dark navy blue, completely empty. Neutral gray steel, a few light scuffs. Symmetrical. Solid opaque, no transparent areas. Flat even lighting, no cast shadows, no glare, no reflections, no background, no floor, no text, no letters, no numbers, no symbols, no logos, no icons, no hazard stripes, no yellow, no purple, no red, no orange.
```

**Controlli:** faccia piena 40 × 96, cornice sui 4 lati; 5 riquadri uguali e vuoti, larghi almeno 26 e alti almeno 14 (se numero o passo sono sbagliati li regolarizza lo script); metallo neutro; niente scritte; zero gialli, viola, rossi e arancioni; parti trasparenti da riempire.

**Risultato (22 dicembre 2026):** 4 varianti, approvata la 2-1 (36 × 93 dopo la rifinitura con `tools/arene/rifinisci_insegna.py`): vedi STATO.md.

## Famiglia 7 – Nodus Resonans

Sprite girato verso la telecamera, come i campioni. È l'unica cosa viola dell'arena: deve saltare all'occhio. Il cristallo è quasi uguale da ogni lato, quindi basta **una direzione**, come il drone-lanterna.

**Campione e cristallo nello stesso esagono:** il Vis in più si prende finendo l'attivazione sul Nodus, quindi il campione ci sta sopra. Deciso il 22 dicembre 2026: con l'esagono libero il cristallo fluttua al centro; quando arriva un campione il motore lo alza sopra la sua testa.

**Chi fa cosa:** PixelLab disegna il cristallo e il battito della luce; il motore aggiunge il su e giù, l'anello viola a terra, il bagliore e l'effetto quando dà il Vis. Niente ombra e niente base nel disegno.

### 7a. Cristallo fermo (48 × 48)

| Impostazione | Valore |
|---|---|
| Strumento | **oggetto a una direzione**, come il drone-lanterna |
| Misura | **48 × 48** |
| Vista | **low top-down** |
| Contorno, ombreggiatura, dettaglio | scuro, media, alto (come i campioni) |
| Sfondo | **trasparente** |

```
single tall floating crystal, elongated hexagonal gem pointed at the top and at the bottom, sharp clean facets, deep violet body with bright lilac edges and a glowing pale lilac core, three tiny violet crystal shards floating close around its lower half, floating in the air, no base, no stand, no ground, no shadow, HD-2D pixel art
```

**Controlli:** cristallo intero, centrato, dritto, alto circa 36–44 pixel e largo 16–24, con un margine vuoto intorno; sfondo trasparente senza alone; solo viola e lilla (riferimenti `#a23bff`, `#c77dff`, `#f0dcff`), niente rosa acceso, blu, ciano o giallo; niente base né ombra; si riconosce anche a grandezza vera sopra tetto dell'insegna e pista.

**Risultato (22 dicembre 2026):** primo tentativo buono, 4 schegge invece di 3; approvato, vedi STATO.md.

### 7b. Attesa (6 frame), dopo l'approvazione del cristallo

```
the crystal floats in place, its inner light slowly pulses brighter and then dimmer, the four small shards drift slightly in place, the crystal does not rotate, does not move and does not change shape, seamless loop, keeps original colors
```

**Controlli:** stessa forma e stessa posizione in ogni frame (il su e giù lo fa il motore); ultimo frame vicino al primo, così il ciclo non scatta; nessun colore nuovo.

**Risultato (22 dicembre 2026):** 7 frame, approvati dopo una piccola rifinitura con `tools/arene/rifinisci_nodus.py`: vedi STATO.md.

## Famiglia 8 – Decorazioni

Sprite senza effetto sul gioco: non devono sembrare obiettivi né campioni, quindi colori spenti e poche luci.

### 8a. Drone-telecamera (32 × 32)

Vola intorno all'arena e riprende lo show. **Una sola direzione**, con l'obiettivo sempre verso chi guarda: il giocatore è il pubblico della diretta. Deve distinguersi dal drone-lanterna di Ilka Moor, che è un globo verde menta su base d'ottone: questo è largo e piatto, scuro, con un solo obiettivo ciano. Niente lucina rossa di registrazione (il rosso è della squadra B). Volo e ondeggiamento li fa il motore; nessuna animazione delle eliche (deciso il 22 dicembre 2026).

| Impostazione | Valore |
|---|---|
| Strumento | **oggetto a una direzione**, come il Nodus |
| Misura | **32 × 32** |
| Vista | **low top-down** |
| Contorno, ombreggiatura, dettaglio | scuro, media, alto |
| Sfondo | **trasparente** |

```
small flying broadcast camera drone seen from the front, wide flat dark gunmetal body, one big round camera lens in the center glowing cyan, two short arms with a flat gray propeller ring on the left and on the right, symmetrical, hovering in the air, no legs, no ground, no shadow, no text, no red, no yellow, no purple, HD-2D pixel art
```

**Risultato (22 dicembre 2026):** primo tentativo scartato (palla con due ali verticali, troppo simile a un'astronave famosa); il secondo, con lo stesso prompt, è approvato: vedi STATO.md. Prompt di riserva, non usato:

```
small flying television camera drone seen from the front, boxy rectangular dark gunmetal camera body wider than tall, big square lens hood around one large round glowing cyan lens, two thin flat horizontal propeller discs above the body, one at the top left and one at the top right, on short vertical posts, small antenna on top, symmetrical, hovering in the air, no ball shape, no side wings, no side panels, no legs, no ground, no shadow, no text, no red, no yellow, no purple, HD-2D pixel art
```

**Controlli:** eliche riconoscibili, niente palla né ali ai lati; più largo che alto, simmetrico, intero e centrato; l'obiettivo si riconosce a grandezza vera; grigio scuro e un solo punto ciano; zero gialli, viola, rossi e arancioni; niente base né ombra; non somiglia a un insetto né al drone-lanterna.

### 8b. Riflettore (64 × 64)

Faro da studio su treppiede, **fuori dagli esagoni di gioco**, lungo il bordo del tetto: non blocca niente e non è una copertura. **Una sola direzione**, girato di tre quarti verso il basso a destra: così si vede il corpo a tamburo e non solo un cerchio, che somiglierebbe all'obiettivo del drone-telecamera. Specchiato punta a sinistra.

**Dove va (deciso il 22 dicembre 2026):** il motore mostra solo i riflettori sui bordi lontani dalla telecamera: quelli a sinistra com'è il disegno, quelli a destra specchiati, così puntano sempre verso il centro. Quelli sul bordo vicino si nascondono: si vedrebbero da dietro e coprirebbero la vista.

**Chi fa cosa:** PixelLab disegna il faro con la lente ciano tenue; fascio di luce, bagliore, accensione e ombra li fa il motore. Nessuna animazione prevista.

| Impostazione | Valore |
|---|---|
| Strumento | **oggetto a una direzione**, come il drone-telecamera |
| Misura | **64 × 64** |
| Vista | **low top-down** |
| Contorno, ombreggiatura, dettaglio | scuro, media, alto |
| Sfondo | **trasparente** |

```
single professional stage spotlight on a tripod stand, large short cylindrical dark gunmetal lamp housing with cooling fins on the back, tilted slightly downward and turned three-quarter toward the lower right, one big round glass lens with a soft pale cyan tint, four flat black metal flaps around the lens, U-shaped steel bracket holding the lamp, one straight central pole, three thin spread tripod legs, neutral gray metal, full object visible, no light beam, no glow, no rays, no cables, no person, no robot, no weapon, no ground, no shadow, no text, no red, no orange, no yellow, no purple, HD-2D pixel art
```

**Controlli:** si riconosce subito come faro da studio, anche a grandezza vera; intero, alto circa 54–62 pixel, con i tre piedi appoggiati e non tagliati; lente verso chi guarda, in basso a destra; grigio scuro neutro, ciano solo nella lente; niente fascio di luce, base, pavimento o ombra; zero gialli, viola, rossi e arancioni; sfondo trasparente anche tra le gambe, senza alone; non sembra un robot, un'arma o una telecamera.

**Risultato (22 dicembre 2026):** due generazioni, approvata quella con la lente a destra, rifinita con `tools/arene/rifinisci_riflettore.py`: vedi STATO.md.

### 8c. Tribune olografiche (96 × 96)

Un **modulo** di tribuna sospesa con il pubblico olografico, da ripetere intorno al tetto, **fuori dagli esagoni di gioco**. Il metallo è vero e scuro, gli spettatori sono ologrammi: sagome ciano spento, senza volto e molto più piccole dei campioni, così restano sfondo. **Una sola direzione**, di fronte.

**Dove va (deciso il 22 dicembre 2026):** come i riflettori, solo sui bordi lontani dalla telecamera, sospese appena oltre il bordo del tetto e dietro i riflettori. Moduli affiancati con un piccolo spazio, uno sì e uno no specchiati, per non far notare la ripetizione.

**Chi fa cosa:** PixelLab disegna metallo e sagome piene. Il ciano sta **solo negli spettatori** ed è la maschera su cui il motore applica trasparenza, righe di disturbo, sfarfallio e l'esultanza (piccoli salti). Quando una squadra segna, per un attimo il pubblico prende il suo colore (deciso il 22 dicembre 2026). Nessuna animazione PixelLab prevista.

| Impostazione | Valore |
|---|---|
| Strumento | **oggetto a una direzione**, come il riflettore |
| Misura | **96 × 96** |
| Vista | **low top-down** |
| Contorno, ombreggiatura, dettaglio | scuro, media, alto |
| Sfondo | **trasparente** |

```
one wide section of a floating futuristic spectator grandstand seen from the front, three stepped rows of dark gunmetal steel bleachers, wider than tall, each row filled with a crowd of small holographic spectators, simple faceless human silhouettes in flat muted teal cyan with slightly lighter cyan edges, some with arms raised cheering, thin dark steel railing in front of the lowest row, flat dark steel underside, left and right ends cut straight and vertical, symmetrical structure, neutral gray metal, full object visible, no screens, no banners, no flags, no lamps, no light beams, no glow, no faces, no legs, no pillars, no ground, no shadow, no text, no red, no orange, no yellow, no purple, HD-2D pixel art
```

**Controlli:** si legge subito come tribuna con pubblico, anche a grandezza vera; più larga che alta (circa 88–94 × 50–75), intera, estremità dritte; tre file riconoscibili; sagome semplici, senza volto, alte circa 10–18 pixel; ciano spento e solo negli spettatori, metallo grigio scuro neutro; niente schermi, scritte, base o ombra; zero gialli, viola, rossi e arancioni; sfondo trasparente senza alone; non si confonde con vetrate e maxischermi.

**Risultato (22 dicembre 2026):** due generazioni; approvata la struttura di quella con i propulsori, pubblico ridisegnato con `tools/arene/ricostruisci_tribuna.py`: vedi STATO.md.

## Famiglia 9 – Siepe e schiuma delle abilità (prompt del 23 dicembre 2026)

Finita il 23 dicembre 2026: 9a, 9b, 9c e 9d sono nel gioco.

### 9a. Siepe di neon intatta (64 × 64)

Abilità di Nerine: copertura leggera, larga quasi un esagono, si vede da tutti i lati con lo stesso disegno.

| Impostazione | Valore |
|---|---|
| Strumento | **oggetto a una direzione**, come il riflettore |
| Misura | **64 × 64** |
| Vista | **low top-down** |
| Contorno, ombreggiatura, dettaglio | scuro, media, alto |
| Sfondo | **trasparente** |

```
single dense low hedge bush of dark teal-green leaves, wide oval shape much wider than tall, covered with about ten small glowing cyan and white flowers with pale white centers, a few thin curling vines at the base, symmetrical, full object visible, no pot, no planter, no fence, no thorns, no ground, no grass, no shadow, no text, no red, no orange, no yellow, no purple, HD-2D pixel art
```

**Controlli:** largo 52–60 pixel e alto 36–46, intero, base dritta; fiori riconoscibili a grandezza vera; zero gialli (Vis), viola (Nodus), rossi e arancioni; niente vaso, terra o ombra; sfondo trasparente senza alone.

### 9b. Siepe di neon rovinata (64 × 64), dopo l'approvazione della 9a

Stesse impostazioni, con la siepe approvata come immagine di riferimento.

```
the same hedge bush as the reference image, now battered in a fight: about half of the leaves torn off, broken dark twigs showing, only three or four cyan and white flowers left, lower and thinner but with the same width, symmetrical, full object visible, no fire, no smoke, no ground, no loose leaves on the floor, no shadow, no text, no red, no orange, no yellow, no purple, HD-2D pixel art
```

### 9c. Schiuma indurita, faccia intatta (64 × 64)

Abilità di Thessa: un blocco esagonale 3D su cui si sale. Serve solo la **trama**, che il motore ripete su tutte le facce.

**Strumento:** Create S-XL image (Pro), 64 × 64, senza «No background».

```
Flat square texture of hardened white fire-fighting foam, viewed straight from the front, no perspective, filling the whole image. Tightly packed rounded bubbles of different sizes, soft white and pale icy blue, slightly darker blue-grey gaps between the bubbles, matte solid surface. Even pattern with no focal point, same density up to all four borders. Flat even lighting, no cast shadows, no background, no floor, no text, no yellow, no purple, no red, no orange, no pink.
```

**Controlli:** nessun pixel trasparente; nessuna bolla molto più grande delle altre (ripetendola si noterebbe); bordi che si possono ripetere (li sistema uno script).

### 9d. Schiuma indurita, faccia rovinata (64 × 64), dopo l'approvazione della 9c

Stesse impostazioni, con la 9c approvata come immagine di riferimento.

```
Flat square texture, the same hardened white foam as the reference image, now damaged: several dark blue-grey cracks and a few solid dark holes where bubbles have broken off. Damage spread evenly, same density up to all four borders. Flat even lighting, no cast shadows, no background, no see-through holes, no text, no yellow, no purple, no red, no orange, no pink.
```

## Famiglia 10 – Marchi degli sponsor (prompt del 23 dicembre 2026)

Stato e regole in `assets/sponsor/STATO.md`. Famiglia finita il 23 dicembre 2026: i quattro PNG sono nel gioco e i disegni provvisori sono stati tolti dal codice. Si vedono nella scelta dello sponsor e quando parte il colpo di scena, su fondo blu notte `#0b1120`.

Impostazioni per tutti: **oggetto a una direzione**, **32 × 32**, vista **di lato** (side: con low top-down si vedrebbe il coperchio e non sarebbe più un marchio piatto; negli zip di 10a, 10b e 10c risulta però low top-down e i marchi sono usciti piatti lo stesso, quindi vanno bene tutte e due), contorno scuro, ombreggiatura semplice, dettaglio basso, sfondo **trasparente**. Un colore principale a testa, così si riconoscono al volo. Non devono somigliare a marchi veri.

**10a. Zefirax**, consegne con i droni, azzurro `#7fb4ff` (**fatto**, 23 dicembre 2026):

```
simple flat emblem icon seen from the front, a square parcel box carried by two small propellers above it, light sky blue with white highlights, bold clean shapes, centered, symmetrical, readable at tiny size, no text, no letters, no arrow, no smile, no background, no shadow, no red, no yellow, no purple, pixel art
```

**10b. Noctelia**, energia elettrica, verde acqua `#5ee0c8` (**fatto**, 23 dicembre 2026):

```
simple flat emblem icon seen from the front, one big round light bulb with light teal green glass, a bold white crescent moon inside the glass, short gray screw base at the bottom, teal green with white highlights, bold clean shapes, centered, symmetrical bulb, readable at tiny size, no text, no letters, no face, no light rays, no glow, no filament, no lightning bolt, no background, no shadow, no red, no yellow, no purple, pixel art
```

**10c. Fizzalume** (prima Frizzalume), bibite luminose, verde lime `#b8f55e` (**fatto**, 23 dicembre 2026):

```
simple flat emblem icon seen from the front, one big wide tapered drinking glass full of bright lime green soda, a white foam line at the top of the drink, three big round lime green bubbles of different sizes rising above the rim, lime green with white highlights, bold clean shapes, centered, readable at tiny size, no text, no letters, no face, no glow, no light rays, no small dots, no ice cubes, no fruit slice, no straw, no bottle, no can, no background, no shadow, no red, no yellow, no purple, pixel art
```

**10d. Tutelior**, polizze per campioni, rosa `#ff9ecb` (**fatto**, 23 dicembre 2026; è uscito dentro una medaglia: per altri marchi scrivere «icon» al posto di «emblem icon» e aggiungere «no coin, no medal, no round badge, no frame»; stella dentro la cupola e non sotto: lì c'è il manico, e a 32 pixel si confonderebbero):

```
simple flat emblem icon seen from the front, one big wide open umbrella with a soft pink rounded canopy and a scalloped lower edge, one bold white five-pointed star in the middle of the canopy, short thick gray handle with a small curved hook at the bottom, soft pink with white highlights, bold clean shapes, centered, symmetrical canopy, readable at tiny size, no text, no letters, no face, no shield, no rain, no glow, no light rays, no small dots, no stripes, no second star, no background, no shadow, no red, no yellow, no purple, pixel art
```

**Controlli:** si capisce cos'è a 32 × 32; un solo colore principale più bianco e contorno scuro; centrato, con almeno 1 pixel libero sui bordi; niente lettere; i quattro si distinguono anche in grigio.
