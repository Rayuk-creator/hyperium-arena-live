# Marchi degli sponsor – stato dei pezzi PixelLab

Prompt in `docs/arene/prompt-pixellab.md`, Famiglia 10. Oggetti 32 × 32 a una direzione, sfondo trasparente.

| Marchio | Stato |
|---|---|
| Zefirax (10a) | **OK**, nel gioco |
| Noctelia (10b) | **OK**, nel gioco (la C, approvata dall'utente il 23 dicembre 2026) |
| Fizzalume (10c) | **OK**, nel gioco (la D, approvata dall'utente il 23 dicembre 2026) |
| Tutelior (10d) | **OK**, nel gioco (la D, approvata dall'utente il 23 dicembre 2026) |

## Zefirax (23 dicembre 2026, approvato: seconda generazione, rifinita)

File: `zefirax.png` (da usare), `sorgenti/zefirax-pixellab.zip` (com'è uscito). Prima generazione scartata: un'elica sottile e una scatola che sembrava una cassaforte. La seconda ha pale bianche ben visibili sul fondo scuro.

**Rifinitura** con `tools/arene/rifinisci_zefirax.py`: metà sinistra specchiata, angolari di metallo tolti, nastro da pacco aggiunto; pale, perno e colori sono di PixelLab. Occupa x 2–29, y 3–29; 0 pixel semitrasparenti. Il perno è uno solo, al centro: accettato, le pale si leggono come due eliche.

Anteprima: [`anteprime/zefirax.png`](anteprime/zefirax.png) (scelta la F).

## Noctelia (23 dicembre 2026, approvato: prima di due generazioni, rifinita)

File: `noctelia.png` (da usare), `sorgenti/noctelia-pixellab.zip` (com'è uscita). Due generazioni senza difetti; scartata la seconda: le stelline nel vetro a 32 pixel sembrano sporco.

**Rifinitura** con `tools/arene/rifinisci_noctelia.py`: solo il colore del vetro, dal verde menta `#93e9c4` al verde acqua `#5ee0c8`, così la luna bianca si stacca. Forma, luna, attacco e contorno sono di PixelLab. Occupa x 4–27, y 2–30; 0 pixel semitrasparenti.

Anteprima: [`anteprime/noctelia.png`](anteprime/noctelia.png) (montata la C).

## Fizzalume (23 dicembre 2026, approvato: prima di tre generazioni, rifinita)

Prima si chiamava Frizzalume: nome in inglese chiesto dall'utente. File, script e sigla nel codice restano `frizzalume`; nell'anteprima si legge ancora il nome di prima.

File: `frizzalume.png` (da usare), `sorgenti/frizzalume-pixellab.zip` (com'è uscita). Tre generazioni senza semitrasparenze; scartate la seconda (sfaccettature confuse a 32 pixel, una bollicina tagliata dal bordo) e la terza (schiuma alta, sembra una birra, niente bollicine).

**Rifinitura** con `tools/arene/rifinisci_frizzalume.py`: bibita dal verde acceso `#6ef504` al verde lime `#b8f55e`, contorno dal nero al verde scuro come negli altri marchi, schiuma alta 2 pixel, terza bollicina piccola a sinistra. Bicchiere, riflesso e due bollicine sono di PixelLab. Occupa x 6–25, y 1–30; 0 pixel semitrasparenti.

Anteprima: [`anteprime/frizzalume.png`](anteprime/frizzalume.png) (montata la D).

## Tutelior (23 dicembre 2026, approvato: ridisegnato sul modello di PixelLab)

File: `tutelior.png` (da usare), `sorgenti/tutelior-pixellab.zip` (la prima di quattro generazioni). In tutte e quattro PixelLab ha messo l'ombrello dentro una medaglia (acciaio, bronzo o oro, colpa della parola «emblem»), alto solo 20 pixel: medaglia fuori stile, oro riservato alla Vis, ombrello più piccolo degli altri marchi.

**Rifinitura** con `tools/arene/rifinisci_tutelior.py`: ombrello ridisegnato dallo script a misura piena sul modello di PixelLab (tre spicchi, puntale, festoni, stella bianca, manico grigio), con il gancio, nel rosa `#ff9ecb`. Occupa x 2–29, y 1–29; 0 pixel semitrasparenti. Con `ritaglio` lo script dà l'ombrello com'è uscito, solo senza medaglia (la C).

Anteprima: [`anteprime/tutelior.png`](anteprime/tutelior.png) (montata la D).

## Regole per il motore

- Sempre a grandezza vera (32 × 32) nelle carte e nel riquadro del colpo di scena (48 × 48 con 8 pixel di margine), mai a misure intermedie.
- Un marchio nuovo: PNG in questa cartella e una voce in `MARCHI_PNG` (`src/motore/gioco.js`); i marchi disegnati dal codice non ci sono più. Caricamento, gioco senza rete e file unico lo prendono da soli; va solo alzato di 1 il contatore del caricamento in `src/motore/prova.js` (ora 25).
- Prove da rifare a ogni marchio: carte della scelta e riquadro del colpo di scena, su PC e a grandezza telefono, senza rete e nel file unico.
- In questa cartella solo i marchi: anteprime e sorgenti stanno nelle sottocartelle, altrimenti finiscono nel file unico.
