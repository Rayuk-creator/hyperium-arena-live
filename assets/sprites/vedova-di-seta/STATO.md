# Vedova di Seta – stato degli sprite (20 dicembre 2026, primo export)

Export PixelLab: rotazioni 80 × 80. I frame delle animazioni hanno misure diverse a seconda della direzione: 108 × 108 per sud e nord-est, 104 × 104 per tutte le altre. Controllato: il primo frame di ogni animazione coincide pixel per pixel con la rotazione centrata e non ha pixel fuori dall'area 80 × 80, quindi nel gioco basta centrare ogni frame sul punto del personaggio.

La rotazione **ovest** è corretta. Nelle animazioni, però, l'ovest dell'attacco va ricavato specchiando l'est (vedi sotto).

Rispetto al prompt: il ragno pavone è venuto bene. Dietro la schiena c'è un addome blu e rosso, il ventaglio si vede soprattutto da nord, le zampe sono lunghe e arrivano a terra, non sono piegate dietro i fianchi: va bene così. Nelle viste ovest e sud-ovest il bastone passa nell'altra mano.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`elegant_idle_…`) | 5 | 8 | OK, movimento leggero del ventaglio e delle zampe |
| Corsa (`light_graceful_run_…`) | 7 | 8 | OK, ma più una camminata veloce che una corsa (l'abito copre le gambe). A nord-ovest il frame 6 perde la forma del ventaglio (macchia blu vicino alla testa): usare i frame 0–5 |
| Attacco – Filo uncinato (`points_the_golden_cane_…`) | 9 | 7 (ovest da est specchiato) | OK a sud, sud-est, est, nord e sud-ovest. A sud il bastone punta di lato invece che in avanti. A sud-est, nei frame 6–8, compare una scintilla gialla sulla punta e il viso diventa arancione per il riflesso. A nord-est le scintille sono più grandi del previsto (frame 3 e 6). A nord il bastone passa dall'altra parte nel frame 8. **Nord-ovest:** nei frame 0–5 il bastone punta in basso a sinistra, e dal frame 6 al frame 8 gira verso l'alto attraverso il corpo con una scia bianca: usare i frame 0–5. **Ovest:** il bastone sale fino all'altezza della testa: usare l'est specchiato |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK, movimento leggero. A nord il frame 4 ha una macchia bianca a destra: usare i frame 0–3. A est, nei frame 3–4, l'abito sembra un paio di pantaloni |
| K.O. (`sinks_to_her_knees_…`) | 7 | sud | OK: si accascia fino a terra, con le zampe allargate |
| Vittoria (`spreads_the_fan_collar_…`) | 7 | sud | **Da rifare:** non si muove quasi (il ventaglio è già aperto, quindi non c'è niente da aprire) |
| Filo d'ascesa (`short_high_leap_…`) | 7 | 8 | Usabile solo come preparazione al salto: si accovaccia e resta giù, non si stacca da terra. A nord ci sono linee di polvere a terra (frame 1–6). A est il bastone arriva all'altezza della testa nei frame 5–6. Nel gioco: accovacciata, arco di salto disegnato dal codice, poi accovacciata al contrario |
| Doppione in scena | – | – | Nessuna animazione: lo stesso sprite semitrasparente con un tremolio olografico, disegnato dal motore 3D |

## Da rifare

- **Vittoria** (6 frame, solo sud), testo nuovo:
  `curtsies deeply to the crowd, bending her knees and lowering her head, then rises gracefully, no flash, keeps original colors`
