# Lupo Rovente – stato degli sprite (20 dicembre 2026)

Export PixelLab: rotazioni 80 × 80, frame delle animazioni 112 × 112 (16 pixel di margine per lato). Ogni animazione ha 2 frame in più di quelli chiesti: nel gioco basta regolare la velocità.

**Problema principale: l'arma cambia con la direzione.** A sud, sud-est, nord-est, nord e nord-ovest ha due asce a una mano; a est, ovest e sud-ovest ha un'ascia lunga a due mani. Decisione da prendere (vedi la scheda del campione).

La rotazione ovest questa volta è corretta.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`light_bouncing_…`) | 7 | 8 | Usabile; a sud, est e sud-ovest le fiamme diventano grandi macchie gialle nei frame 1–3 |
| Corsa (`fast_agile_run_…`) | 9 | 8 | OK |
| Attacco (`quick_diagonal_axe_slash_…`) | 11 | 8 | OK, colori giusti, archi arancioni |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK; a sud-ovest il frame 3 è un lampo arancione su tutto il corpo (va bene come lampo del colpo) |
| K.O. (`falls_to_his_knees_…`) | 7 | sud | Usabile: si accuccia a terra più che inginocchiarsi |
| Vittoria (`spins_the_axe_…`) | 7 | sud | Usabile, movimento debole |
| Balzo del lupo (`short_low_forward_leap_…`) | 9 | 8 | Quasi ovunque è un passo, non un balzo; a sud i frame 7–8 sono rotti (macchia nera, si gira di spalle). Nel gioco: corsa con un arco di salto fatto dal codice |
