# Mastodonte – stato degli sprite (aggiornato al 20 dicembre 2026, quarto export)

Export PixelLab: rotazioni 80 × 80, frame delle animazioni 112 × 112 (il personaggio è allineato con 16 pixel di margine per lato, come nelle rotazioni).

La rotazione **ovest** di PixelLab è sbagliata (personaggio quasi di spalle, senza mazza): nel gioco l'ovest si ottiene specchiando l'est, per rotazioni e animazioni.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`slow_heavy_breathing_…`) | 5 | 8 | OK; ovest da est specchiato |
| Corsa (`heavy_armored_run_…`) | 7 | 7 (no ovest) | OK; ovest da est specchiato |
| Attacco nuovo (`heavy_sideways_swing_of_the_shock_mace_at_shoulder…`) | 9 | sud, sud-est, est, nord-est, nord | OK; ovest da est specchiato. Sud e nord aggiunti a mano da un export separato |
| Attacco vecchio (`heavy_sideways_swing_of_the_shock_mace_from_the_sh…`) | 9 | 8 | Usare solo nord-ovest e sud-ovest (archi di luce più grandi del nuovo) |
| Colpo subito (`takes_a_hit_…`) | 5 | 7 (no ovest) | OK; ovest da est specchiato. A sud-ovest l'ultimo frame ha un artefatto giallo al posto della mazza: usare i frame 0–3 |
| K.O. (`falls_to_his_knees_…`) | 7 | sud | OK |
| Vittoria (`plants_the_mace_…`) | 7 | sud | Usabile (pugno sul petto), movimento debole |
| Carica (`lowers_his_head_…`) | 7 | 7 | Scartata: nel gioco si usa la corsa accelerata con una scia gialla |
| Muro di zanne (`braces_in_a_wide_…`) | 5 | 7 | Usabile; a nord la mazza diventa fiamma negli ultimi 2 frame |
