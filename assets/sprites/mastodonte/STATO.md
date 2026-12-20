# Mastodonte – stato degli sprite (20 dicembre 2026)

Export PixelLab: rotazioni 80 × 80, frame delle animazioni 112 × 112 (il personaggio è allineato con 16 pixel di margine per lato, come nelle rotazioni).

La rotazione **ovest** di PixelLab è sbagliata (personaggio quasi di spalle, senza mazza): nel gioco l'ovest si ottiene specchiando l'est, per rotazioni e animazioni.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`slow_heavy_breathing_…`) | 5 | 8 | OK; ovest da est specchiato |
| Corsa (`heavy_armored_run_…`) | 7 | 7 (no ovest) | OK; ovest da est specchiato |
| Attacco (`heavy_sideways_swing_…`) | 9 | 8 | Da rifare est, nord-est, nord (colori sbagliati, personaggio coperto dal lampo); sud e sud-est: lampo dell'impatto troppo grande |
| Colpo subito (`takes_a_hit_…`) | 5 | solo sud-est | Mancano le altre direzioni |
| K.O. (`drops_to_one_knee_…`) | 7 | sud | Da rifare: non si inginocchia, la mazza non cade |
| Vittoria (`plants_the_mace_…`) | 7 | sud | Usabile (pugno sul petto), movimento debole |
| Carica (`lowers_his_head_…`) | 7 | 7 | Da scartare: non carica, colori sbagliati (azzurro, verde, arancione) |
| Muro di zanne (`braces_in_a_wide_…`) | 5 | 7 | Usabile; a nord la mazza diventa fiamma negli ultimi 2 frame |
