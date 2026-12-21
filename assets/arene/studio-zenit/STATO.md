# Studio Zenit – stato dei pezzi PixelLab

Prompt e impostazioni: [`docs/arene/prompt-pixellab.md`](../../../docs/arene/prompt-pixellab.md).

## Come si controlla uno zip

1. I PNG vanno in una cartella per pezzo, con nomi numerati: `assets/arene/studio-zenit/terreno/pista-led/pista-led-1.png`, `pista-led-2.png` e così via (stesso numero della voce del prompt).
2. Controllo automatico:
   `python3 tools/arene/controlla_tasselli.py assets/arene/studio-zenit/terreno/pista-led --mosaico assets/arene/studio-zenit/terreno/pista-led/anteprima.png`
   Dice grandezza e forma del tassello (esagono con la punta in alto visto da sopra: rapporto altezza/larghezza 1,155, cioè 64 × 74), se ci sono pixel gialli o viola (devono essere 0), il colore medio e la luminosità; il mosaico mostra i tasselli mescolati in un nido d'api.
3. Controllo a occhio, tassello per tassello: niente lati disegnati, niente ombre o luce da una parte, niente testo, LED tenui, disegno che resta dentro l'esagono.
4. Si scrive qui sotto il risultato (seed compreso, se il tassello è buono).

## Terreno

| Pezzo | Livello | Varianti | Stato |
|---|---|---|---|
| Pista LED | 0 | 4 | Da fare (prompt pronto) |
| Tetto | 0 | 4 | Da fare (prompt pronto, dopo la pista LED) |
| Palco | 1 | – | Da scrivere |
| Pedana | 1 | – | Da scrivere |
| Passerella a grata | 2 | – | Da scrivere |
| Tetto dell'insegna | 3 | – | Da scrivere |
| Lati dei prismi (metallo e LED) | tutti | – | Da scrivere |

## Altre famiglie

Macerie, coperture, maxischermo, scala, insegna gigante, Nodus Resonans e decorazioni: da scrivere, dopo il terreno.
