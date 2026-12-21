# Ripartenza – Hyperium: Arena Live

Frase da incollare in una nuova chat per riprendere il lavoro:

```
Riprendiamo Hyperium: Arena Live. Collega il repository Rayuk-creator/hyperium-arena-live e leggi docs/design.md, docs/arene/studio-zenit.md, le schede in docs/campioni/, i file STATO.md in assets/sprites/ e assets/arene/studio-zenit/, e docs/arene/prompt-pixellab.md.

Dove siamo (21 dicembre 2026):
- Campione 1, Bastione: Okoro Varr «il Mastodonte». Scheda, sprite e animazioni completi.
- Campione 2, Lama: Varek Sund «il Lupo Rovente». Scheda, sprite (due asce a una mano) e animazioni completi.
- Campione 3, Cecchino: Reel-9 «il Riavvolgitore» (robot retro a tema audio e cassette, disegno originale). Scheda, sprite e animazioni completi. La guerriera rossa (Occhio Cremisi) è in riserva per un aggiornamento.
- Campione 4, Arcanista: Vesna Thale «la Vedova di Seta» (dama ragno). Scheda, sprite e animazioni completi (ispirata al ragno pavone).
- Campione 5, Arcanista: Nerine Valk «la Serra Viva» (strega dei fiori, disegno originale). Scheda, sprite e animazioni completi.
- Campione 6, Tecnico: Ilka Moor «la Lanterna della Palude» (guaritrice della palude, disegno originale). Scheda, sprite, animazioni e drone-lanterna completi (alcune direzioni si ricavano specchiando: vedi STATO.md).
- Campione 7, Tecnico: Thessa Mord «la Campana di Schiuma» (medusa pompiere, disegno originale). Scheda, sprite e animazioni completi (casco della corsa verso nord-est ritoccato a mano: vedi STATO.md).
- Campione 8, Corridore: Ren Kasuda «il Controcorrente» (tuta koi, disegno originale). Scheda, sprite e animazioni completi (attacco ritoccato a mano: vedi STATO.md).
- Gli 8 campioni del lancio sono tutti pronti.
- Prima arena: Studio Zenit, il set dello show sul tetto di un grattacielo (docs/arene/studio-zenit.md). Strutture 3D con texture pixel PixelLab; sprite solo campioni, Nucleo, Nodus, droni ed effetti. Esagoni larghi 64 pixel. Disposizione casuale ma simmetrica (generatore con seme in src/arene/generatore.js, sempre presenti palco centrale e insegne giganti); la pianta fatta a mano di «Prima serata» resta fissa per il tutorial (assets/arene/studio-zenit/prima-serata.json, script in tools/arene/, anteprima di tutte e due in docs/arene/anteprima-arene.html). Giallo (Vis) e viola (Nodus) riservati: niente di questi colori nelle texture dell'arena.
- Schieramento dei campioni manuale: a turno un campione per squadra, chi schiera per primo sceglie chi attiva per primo nel round 1; anche il rientro dopo il K.O. è a scelta del giocatore (vedi design.md, Schieramento).
- Arena, pezzi PixelLab: prompt in docs/arene/prompt-pixellab.md, stato e controlli in assets/arene/studio-zenit/STATO.md, script tools/arene/controlla_tasselli.py (forma, colori riservati, luminosità, mosaico). Impostazioni dei tasselli: «Create tiles (Pro)», hex pointy, 64 (escono 64 × 64, il motore li stira in altezza), view angle 90°, thickness 0%, senza outline, style reference pista-led-1-1, 3-1, 4-2. Terreno approvato: pista LED (16), tetto (14), palco (8), pedana (16), passerella a grata (8), tetto dell'insegna (16), lati dei prismi (16 quadrati 32 × 32, style reference quadrate in terreno/riferimenti-lati/). Terreno finito. Tutte le texture del terreno con la stessa luminosità: i livelli alti li schiarisce il motore. Attenzione: le style reference passano a PixelLab anche la forma, quindi vanno scelte della stessa forma del pezzo (per i lati quadrati abbiamo usato ritagli quadrati). Ti mando in chat l'immagine di PixelLab (16 tasselli 4 × 4 separati da 1 pixel trasparente: 259 × 259 per i tasselli da 64, 131 × 131 per quelli da 32): ritagliala, controllala con lo script (con --lati per i pezzi quadrati) e guardala tassello per tassello. Macerie approvate (16 tasselli 64 × 64 in assets/arene/studio-zenit/macerie/, style reference tetto-2-4, 3-3, 4-2; togliere le reference da 32 dei lati, altrimenti il tile size scatta a 32). Aspetto delle coperture confermato in studio-zenit.md (colori neutri argento, antracite, bianco, grigio canna di fucile, dettagli ciano; niente arancione e rosa dell'anteprima). Coperture (Famiglia 3 in prompt-pixellab.md): si fanno con «Create S-XL image (Pro)» (create_image_pro), una faccia alla volta; la misura dell'uscita la decide l'immagine di stile, quindi si usa un'immagine di stile della stessa misura della faccia (assets/arene/studio-zenit/coperture/riferimenti-stile/; per la cassa lato-1-1.png da 32), copiando dettaglio, contorno e ombreggiatura ma non i colori. L'immagine che mi mandi è 160 × 416 con celle 40 × 32 senza separatori. Cassa 36 × 36 × 32: lato intatto approvato (4 in coperture/cassa/, quadrati 32 × 32 ritagliati), coperchio intatto approvato (3, ricostruiti a mano specchiando il quarto in alto a sinistra). Vetrata decisa: PixelLab disegna il pannello, il motore fa trasparenza a puntini, bagliore e righe di disturbo. Prossimo: cassa danneggiata (lato e coperchio, con l'intatto come immagine di riferimento), poi muretto (davanti 64 × 36), distributore (davanti 36 × 54), vetrata; poi maxischermo, scala, insegna gigante, Nodus Resonans, decorazioni.

Regole che usiamo per gli sprite PixelLab:
- 80 × 80, 8 direzioni, vista dall'alto bassa (low top-down); i frame delle animazioni escono tra 104 × 104 e 112 × 112 a seconda della direzione (il primo frame coincide con la rotazione centrata).
- Se una direzione esce sbagliata (di solito l'ovest), nel gioco la ricaviamo specchiando quella opposta (ovest da est, sud-ovest da sud-est e così via).
- Nei testi delle animazioni: effetti piccoli solo all'impatto, "keeps original colors", arma sotto l'altezza della testa.
- K.O. e Vittoria solo verso sud; le altre animazioni in 8 direzioni.
- Frame in PixelLab (solo numeri pari, aggiunge da solo la posa di partenza): attesa 4, corsa 6, attacco 8, colpo subito 4, K.O. 6, vittoria 6.
- Controlla ogni zip frame per frame, salva tutto nel repository e aggiorna STATO.md.
- Le immagini di riferimento di altri artisti si reinterpretano in un disegno originale e non si salvano nel repository.

Continuiamo con lo Studio Zenit: la cassa danneggiata.
```
