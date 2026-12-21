# Campana di Schiuma – stato degli sprite (21 dicembre 2026, da completare)

Export PixelLab: rotazioni 80 × 80; tutti i frame delle animazioni sono 112 × 112, in ogni direzione. Controllato: il primo frame di ogni animazione coincide pixel per pixel con la rotazione centrata e non ha pixel fuori dall'area 80 × 80, quindi nel gioco basta centrare ogni frame sul punto del personaggio. Nei frame successivi escono dall'area 80 × 80 solo spruzzi d'acqua, il tubo e, nella corsa a nord-ovest, il casco schiarito (vedi sotto). Niente viola e niente verde acceso fuori palette.

Tutte le rotazioni sono corrette, **ovest compreso**.

Rispetto al prompt: casco a bolla con la medusa rosa corallo e gli occhi, tuta blu notte con le strisce argento, stivali neri con la punta gialla, serbatoio rosso a strisce e tubo rosso: venuti benissimo. Differenze: la lancia è nella mano destra solo in alcune viste (a sud è a sinistra di chi guarda, quindi nella destra; a ovest e sud-ovest passa davanti al corpo), il tubo è arrotolato a terra intorno ai piedi e nelle rotazioni di est, sud-est, nord, nord-ovest, ovest e sud-ovest ci sono già piccoli spruzzi d'acqua (dall'ugello o ai piedi). Gli spruzzi restano in tutte le animazioni: sembra che la lancia goccioli sempre, va bene così. La punta degli stivali è gialla: piccola, non si confonde con la Vis.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`calm_idle_…`) | 5 | 8 | OK, la medusa pulsa e gli spruzzi si muovono. A ovest gli archi d'acqua ai piedi sono un po' più grandi (escono di poco dall'area 80 × 80) |
| Corsa (`steady_run_…`) | 7 | 6 (**nord-est e nord-ovest da rifare**) | OK a sud, sud-est, est, nord, ovest e sud-ovest (a sud-est, nei frame 3–6, il tubo passa davanti alla vita; a est, dal frame 4, la lancia non si vede). **Nord-est:** nei frame 2–5 il casco diventa bianco e la tuta azzurra, poi viola e rosa. **Nord-ovest:** nei frame 1–4 il casco diventa una palla bianco crema e la medusa sparisce. Le due direzioni sono rotte tutte e due, quindi non si possono ricavare specchiando: vanno rifatte |
| Attacco – Getto a pressione (`raises_the_brass_fire_nozzle_…`) | 9 | 7 (nord-ovest da nord-est specchiato) | OK: alza la lancia e spara un getto corto bianco e azzurro all'altezza del petto (a nord e nord-est arriva all'altezza della spalla). **Nord-ovest:** dal frame 2 al 7 compare una grossa lancia d'ottone dal lato sbagliato, dietro il serbatoio: nel gioco si usa il nord-est specchiato |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK. A sud-est, nei frame 1–4, gocce d'acqua intorno al casco (piccole, vanno bene) |
| K.O. (`drops_to_her_knees_…`) | 9 | sud | **Da rifare.** Escono 9 frame invece di 7 (impostato 8 invece di 6) e non cade: resta in piedi e si piega appena (si abbassa di 6 pixel). La medusa non si spegne |
| Vittoria (`holds_the_fire_nozzle_…`) | 7 | sud | OK: tiene la lancia al fianco e alza il pugno sinistro all'altezza della spalla. Nessun lampo e colori originali |
| Schiuma indurente (`crouches_and_points_…`) | 7 | 8 | OK: non si accovaccia, punta la lancia verso terra e a terra compare uno sbuffo di schiuma bianca. **Nord-est:** nei frame 2–3 all'ugello esce una fiammata arancione: usare i frame 0, 1, 4, 5 e 6. A nord-ovest lo spruzzo esce sul lato destro (va bene) |
| Schiuma ignifuga | – | – | Usa l'animazione dell'attacco (o la Schiuma indurente); l'area di schiuma la disegna il motore 3D |

## Da rifare in PixelLab

- **K.O.** (6 frame, solo sud):
  `collapses: drops to both knees, then falls forward flat onto the ground and lies face down, the jellyfish inside the helmet stops glowing`
- **Corsa**, solo nord-est e nord-ovest (6 frame), stesso testo:
  `steady run, leaning forward, fire nozzle held low at her side, keeps original colors`
