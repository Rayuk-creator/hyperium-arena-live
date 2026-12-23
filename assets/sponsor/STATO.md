# Marchi degli sponsor – stato dei pezzi PixelLab

Prompt in `docs/arene/prompt-pixellab.md`, Famiglia 10. Oggetti 32 × 32 a una direzione, sfondo trasparente.

| Marchio | Stato |
|---|---|
| Zefirax (10a) | **OK**, nel gioco |
| Noctelia (10b) | Prompt dato all'utente |
| Frizzalume (10c) | Da fare |
| Tutelior (10d) | Da fare |

## Zefirax (23 dicembre 2026, approvato: seconda generazione, rifinita)

File: `zefirax.png` (da usare), `sorgenti/zefirax-pixellab.zip` (com'è uscito). Prima generazione scartata: un'elica sottile e una scatola che sembrava una cassaforte. La seconda ha pale bianche ben visibili sul fondo scuro.

**Rifinitura** con `tools/arene/rifinisci_zefirax.py`: metà sinistra specchiata, angolari di metallo tolti, nastro da pacco aggiunto; pale, perno e colori sono di PixelLab. Occupa x 2–29, y 3–29; 0 pixel semitrasparenti. Il perno è uno solo, al centro: accettato, le pale si leggono come due eliche.

Anteprima: [`anteprime/zefirax.png`](anteprime/zefirax.png) (scelta la F).

## Regole per il motore

- Sempre a grandezza vera (32 × 32) nelle carte e nel riquadro del colpo di scena (48 × 48 con 8 pixel di margine), mai a misure intermedie.
- Un marchio nuovo: PNG in questa cartella e una voce in `MARCHI_PNG` (`src/motore/gioco.js`), togliendo il disegno da `MARCHI`. Caricamento, gioco senza rete e file unico lo prendono da soli; va solo alzato di 1 il contatore del caricamento in `src/motore/prova.js` (ora 22).
- In questa cartella solo i marchi: anteprime e sorgenti stanno nelle sottocartelle, altrimenti finiscono nel file unico.
