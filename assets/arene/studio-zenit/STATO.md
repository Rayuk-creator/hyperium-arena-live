# Studio Zenit – stato dei pezzi PixelLab

Prompt e impostazioni: [`docs/arene/prompt-pixellab.md`](../../../docs/arene/prompt-pixellab.md).

## Come si controlla uno zip

1. I PNG vanno in una cartella per pezzo, con nomi `pezzo-VOCE-COPIA.png`: per esempio `assets/arene/studio-zenit/terreno/pista-led/pista-led-2-3.png` è la terza copia della voce 2 del prompt (PixelLab ne fa 4 per voce, in righe).
2. Controllo automatico:
   `python3 tools/arene/controlla_tasselli.py assets/arene/studio-zenit/terreno/pista-led --mosaico assets/arene/studio-zenit/terreno/pista-led/anteprima.png`
   Dice grandezza e forma del tassello (esagono con la punta in alto visto da sopra: PixelLab lo fa 64 × 64, cioè l'esagono riempie un quadrato; un esagono regolare sarebbe 64 × 74), se ci sono pixel gialli o viola (devono essere 0), il colore medio e la luminosità; il mosaico mostra i tasselli mescolati in un nido d'api.
3. Controllo a occhio, tassello per tassello: niente lati disegnati, niente ombre o luce da una parte, niente testo, LED tenui, disegno che resta dentro l'esagono.
4. Si scrive qui sotto il risultato (seed compreso, se il tassello è buono).

## Terreno

| Pezzo | Livello | Varianti | Stato |
|---|---|---|---|
| Pista LED | 0 | 4 voci × 4 copie | **OK** (secondo tentativo, vedi sotto) |
| Tetto | 0 | 4 | Da fare (prompt pronto, dopo la pista LED) |
| Palco | 1 | – | Da scrivere |
| Pedana | 1 | – | Da scrivere |
| Passerella a grata | 2 | – | Da scrivere |
| Tetto dell'insegna | 3 | – | Da scrivere |
| Lati dei prismi (metallo e LED) | tutti | – | Da scrivere |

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

## Altre famiglie

Macerie, coperture, maxischermo, scala, insegna gigante, Nodus Resonans e decorazioni: da scrivere, dopo il terreno.
