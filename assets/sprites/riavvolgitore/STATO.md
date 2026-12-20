# Riavvolgitore – stato degli sprite (20 dicembre 2026, primo export)

Export PixelLab: rotazioni 80 × 80. I frame delle animazioni hanno misure diverse a seconda della direzione: 104 × 104 per est, ovest, nord-est, nord-ovest e sud-ovest; 108 × 108 per sud e sud-est; 112 × 112 per nord. Controllato: il primo frame di ogni animazione coincide con la rotazione centrata, quindi nel gioco basta centrare ogni frame sul punto del personaggio.

La rotazione **ovest** è corretta. Nelle animazioni, però, l'ovest dell'attacco è sbagliato (vedi sotto).

La testa è uscita più simile a una cassetta che a un registratore a bobine: va bene così.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`calm_idle_…`) | 5 | 8 | OK; a sud-est i frame 1–2 hanno una macchia color crema sulla testa, a nord-ovest i frame 3–4 hanno la testa tutta gialla: in quelle due direzioni usare i frame 0 e 3–4 (sud-est) e 0–2 (nord-ovest) |
| Corsa (`light_fast_mechanical_run_…`) | 7 | 8 | OK; a sud i frame 4–6 hanno qualche pixel rosso vicino alla testa, a nord-ovest i frame 3–6 sono più chiari e con puntini grigi a terra, a ovest i frame 5–6 hanno una scintilla arancione sopra la testa |
| Attacco – Fucile a bobina (`raises_the_rifle_…`) | 9 | 7 (ovest da est specchiato) | OK a sud, est, nord-est, nord-ovest e sud-ovest. A sud-est il frame 7 ha un lampo bianco sulla testa (saltarlo). A nord il lampo compare davanti al busto. A ovest dal frame 4 si gira verso chi guarda e spara verso il basso: usare l'est specchiato |
| Attacco – Calcio del fucile (`quick_forward_jab_…`) | 7 | 8 | Non è un colpo col calcio: in quasi tutte le direzioni spara di nuovo, con lampi grandi. Usabile come secondo sparo; per la mischia nel gioco si usa l'attacco col fucile |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK, movimento leggero; a est l'ultimo frame ha una raggiera di linee intorno: usare i frame 0–3 |
| K.O. (`collapses_to_his_knees_…`) | 7 | sud | OK: si accascia fino a terra, il fucile resta davanti |
| Vittoria (`holds_the_rifle_across_his_chest_…`) | 7 | sud | Da rifare: non fa l'inchino, si muove pochissimo e al frame 3 spara un lampo giallo |
| Riavvolgi | – | – | Nessuna animazione: Corsa al contrario + scia gialla dal codice |

Testo proposto per rifare la Vittoria (6 frame, solo sud):
`lowers the rifle to his side and bows deeply to the crowd, upper body bending forward, then straightens up, no flash, keeps original colors`
