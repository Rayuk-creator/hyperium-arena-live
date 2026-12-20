# Lupo Rovente – stato degli sprite (20 dicembre 2026, seconda versione)

Seconda versione con **due asce a una mano** in tutte le direzioni (la prima mescolava due asce e un'ascia a due mani; è stata sostituita).

Export PixelLab: rotazioni 80 × 80. I frame delle animazioni hanno misure diverse a seconda della direzione: 104 × 104 per sud e nord, 108 × 108 per le diagonali, 112 × 112 per est e ovest. Il primo frame coincide sempre con la rotazione centrata, quindi nel gioco basta centrare ogni frame sul punto del personaggio.

La rotazione ovest è corretta.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`light_bouncing_…`) | 5 | 8 | OK; a sud, nord, ovest e sud-ovest le lame si accendono di fiamme in alcuni frame |
| Corsa (`fast_agile_run_…`) | 7 | 8 | OK; a sud è più un passo accucciato che una corsa |
| Attacco (`quick_diagonal_axe_slash_…`) | 9 | 8 | OK; a sud i frame 6–7 hanno due cerchi arancioni strani vicino all'ascia |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK |
| K.O. (`falls_to_his_knees_…`) | 7 | sud | OK: si inginocchia e posa l'arma a terra (a terra le due asce sembrano un'ascia lunga) |
| Vittoria (`spins_the_axe_…`) | 7 | sud | Usabile; negli ultimi 3 frame le asce diventano archi di fuoco |
| Balzo del lupo | – | – | Non generato: nel gioco si fa con la corsa e un arco di salto disegnato dal codice |
