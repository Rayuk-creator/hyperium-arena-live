# Serra Viva – stato degli sprite (20 dicembre 2026, completo)

Export PixelLab: rotazioni 80 × 80. I frame delle animazioni hanno misure diverse a seconda della direzione: 108 × 108 per nord, nord-est e nord-ovest, 112 × 112 per tutte le altre. Controllato: il primo frame di ogni animazione coincide pixel per pixel con la rotazione centrata e non ha pixel fuori dall'area 80 × 80, quindi nel gioco basta centrare ogni frame sul punto del personaggio. Nei frame successivi escono dall'area 80 × 80 solo scintille, lembi del cappotto e, nell'ultimo frame del K.O., il corpo disteso a terra, sempre dentro il frame.

Tutte le rotazioni sono corrette, **ovest compreso**.

Rispetto al prompt: cappello con i fiori, terrario sulla schiena, cappotto, grembiule e stivali sono venuti bene. Il lanciasemi con l'ugello giallo è sul braccio sinistro e i rampicanti sul destro (al contrario del prompt): va bene così. Nelle viste da sud si vede poco il terrario, che sta dietro le spalle.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`calm_idle_…`) | 5 | 8 | OK, movimento leggero. A sud-est, nei frame 2–3, c'è una scintilla gialla staccata accanto alla mano (piccola, va bene) |
| Corsa (`steady_run_…`) | 7 | 7 (sud-ovest da sud-est specchiato) | OK. **Sud-ovest:** dal frame 1 al 6 compare una macchia bianca e azzurra dietro il cappello, sopra il terrario: nel gioco si usa il sud-est specchiato (il lanciasemi passa dall'altra parte, a 80 pixel si nota poco) |
| Attacco – Seme spinato (`raises_the_copper_gauntlet_…`) | 9 | 8 | OK. A sud il braccio punta di lato invece che in avanti (come per la Vedova). A nord, nel frame 3, c'è una scia gialla lunga che attraversa il corpo e nei frame 4–7 una sfera gialla: usare i frame 0–2 e 4–8. A nord-ovest, nel frame 4, lo sbuffo giallo è grande e arriva all'altezza della testa; a ovest e sud-ovest, nei frame 4–5, lo sbuffo all'ugello è più grande del previsto ma resta all'altezza del petto |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK, movimento leggero |
| K.O. (`drops_to_her_knees_…`) | 7 | sud | OK: cade in ginocchio e poi a terra sul fianco. Il cappello non le scende sul viso e i fiori restano accesi: nel gioco si può spegnere il bagliore con il motore 3D |
| Vittoria (`touches_the_brim_…`) | 7 | sud | OK: porta la mano al cappello, chiude gli occhi con un piccolo inchino e torna dritta. Nessun lampo e colori originali. La mano con il lanciasemi arriva all'altezza della testa solo per toccare il cappello |
| Siepe di neon (`kneels_and_presses_…`) | 7 | 8 | OK: si piega fino a terra e si rialza (più un inchino che una vera genuflessione). A est, nord-est, nord, ovest e sud-ovest nell'ultimo frame resta un germoglio a terra: nel gioco al suo posto cresce la siepe. A nord-ovest, nei frame 4–6, a terra c'è una piccola macchia verde chiaro |
| Fioritura in diretta | – | – | Usa l'animazione della Siepe di neon; i fiori nell'area li disegna il motore 3D |

Da fare con le coperture dell'arena: l'oggetto «siepe di neon» (prompt nella scheda del campione).
