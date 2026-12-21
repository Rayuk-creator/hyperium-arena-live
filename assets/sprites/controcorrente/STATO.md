# Controcorrente – stato degli sprite (21 dicembre 2026, completo; attacco ritoccato a mano)

Export PixelLab: rotazioni 80 × 80. I frame delle animazioni hanno misure diverse a seconda della direzione: 104 × 104 per nord-est e nord-ovest, 112 × 112 per sud-ovest, 108 × 108 per tutte le altre. Controllato: il primo frame di ogni animazione coincide pixel per pixel con la rotazione centrata e non ha pixel fuori dall'area 80 × 80 (tranne l'attacco a est, nord-est e sud-est, ricavato specchiando: vedi sotto), quindi nel gioco basta centrare ogni frame sul punto del personaggio. Nei frame successivi escono dall'area 80 × 80 solo le pinne a nastro (corsa a sud-ovest, frame 6), la punta della lama (attacco a sud-ovest e sud-est, frame 4–8, al massimo 8 pixel) e il corpo disteso (ultimo frame del K.O., 13 pixel).

Colori: niente viola acceso, giallo, verde o ciano fuori palette (i pochi puntini ciano delle scintille sono stati fatti bianchi, vedi l'attacco). I pixel scuri grigio-violacei sono le ombre della tuta e delle macchie rosse, già presenti nelle rotazioni.

Tutte le rotazioni sono corrette, **ovest compreso**.

Rispetto al prompt: tuta bianca lucida con grandi macchie rosso vermiglio, casco bianco con la cresta rossa e la visiera scura, antenne d'argento ai lati del casco, lame a pinna d'argento sugli avambracci, cintura nera, scarpe bianche con la suola rossa: venuti bene. Differenze: il casco somiglia più a un casco da corsa con la cresta che a una testa di carpa; le macchie nere sono pochissime; le pinne a nastro sono 4–6 per lato e scendono quasi fino ai piedi, come tentacoli (si muovono bene in tutte le animazioni e fanno capire la velocità).

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`calm_idle_…`) | 5 | 8 | OK, molleggia sulle punte e le pinne a nastro ondeggiano |
| Corsa (`fast_sprint_…`) | 7 | 8 | OK. Nei frame 1–2 la posa è ancora vicina all'attesa, poi si piega in avanti e corre (si vede bene a est, ovest, sud-est, sud-ovest e nord-ovest). A sud e a nord la corsa è leggera: le gambe si alternano, il corpo sale e scende e le pinne oscillano. A sud-ovest, nel frame 6, le pinne escono di poco dall'area 80 × 80 |
| Attacco – Lame a pinna (`quick_slash_…`) | 9 | 8 (est, nord-est e sud-est ricavati specchiando, ritoccato a mano) | Vedi sotto |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK. A nord-est, nel frame 3, una scintilla bianca piccola vicino alla spalla (va bene) |
| K.O. (`collapses_drops_to_both_knees_…`) | 7 | sud | OK: si piega, cade in ginocchio (frame 3), si appoggia sulle mani (frame 4) e finisce disteso sul fianco (frame 5–6). Nell'ultimo frame il corpo esce dall'area 80 × 80 di 13 pixel |
| Vittoria (`gives_a_quick_two-finger_salute_…`) | 7 | sud | OK: mette le mani sui fianchi e poi porta la mano destra al petto (non il saluto con due dita alla visiera). Nessun lampo e colori originali |
| Scivolata (`drops_into_a_low_feet-first_slide_…`) | 7 | 8 | Usabile, ma non è una scivolata a terra: si abbassa, allarga le braccia per l'equilibrio e allunga una gamba, come chi scivola in piedi sul surf. A sud e a nord le braccia aperte sembrano quasi una posa a T. Lo spostamento lo fa il motore 3D |
| Salto della cascata | – | – | Usa la Corsa (o la Scivolata); l'arco del salto e lo spruzzo all'atterraggio li fa il motore 3D |

## Attacco – correzioni a mano

Uscito da PixelLab con questi difetti:

- **Ovest:** il colpo è buono (alza la lama e affonda in avanti), ma nei frame 1–4 c'erano scie bianche grandi: una mezzaluna dietro la testa (frame 1), una stella grande quasi quanto il corpo (frame 2) e un arco intorno alla mano (frame 3–4).
- **Sud-ovest:** il colpo è buono (affonda in avanti con la lama a pinna, che si allunga in una punta grande all'altezza del petto), ma nel frame 3 c'era una grossa scia bianca piena sopra le gambe e nel frame 4 un arco bianco.
- **Est:** colpiva all'indietro, con scie e fulmini ciano e una scintilla rossa (frame 3–8). Da buttare.
- **Sud-est:** colpiva verso sinistra e poi sparava un raggio bianco lungo quanto tutto il riquadro, con una stella grande (frame 6–8). Da buttare.
- **Nord-est:** a metà colpo si girava verso la telecamera (frame 4–6). Da buttare.
- **Nord-ovest:** buono; nei frame 5 e 7 piccole scintille ciano.
- **Sud e nord:** buoni, lasciati come sono (a sud una scintilla bianca sul petto nei frame 5–6, a nord la lama passa a destra all'altezza della spalla).

Correzioni (21 dicembre 2026):

1. **Scie tolte** (ovest frame 1–4, sud-ovest frame 3–4): le scie sono di un bianco piatto (247, 253, 254) senza contorno. Lo stesso bianco c'è nei riflessi del corpo, ma lì è chiuso dal contorno nero. Sono stati tolti solo i gruppi di quel bianco che toccano lo sfondo e sono grandi (da 51 a 478 pixel; nel corpo, controllato su tutte le rotazioni, quelli che toccano lo sfondo sono al massimo 8 pixel), poi i pixel rimasti staccati dal corpo (bordi sfumati delle scie, da 1 a 15 per frame). Il corpo sotto le scie era già disegnato e non è stato toccato. Nel frame 3 a sud-ovest le pinne a nastro si vedono solo dietro la gamba destra (prima erano coperte dalla scia): va bene, sembrano strisciare dietro di lui mentre si carica. Le scintille piccole all'impatto (ovest frame 5–6) restano.
2. **Ciano fatto bianco:** a nord-ovest i puntini ciano delle scintille (3 pixel nel frame 5, 30 nel frame 7) sono stati colorati con il bianco delle altre scintille. Le ombre grigio-blu della tuta non sono state toccate.
3. **Direzioni specchiate e salvate come file:** est = ovest corretto specchiato, nord-est = nord-ovest corretto specchiato, sud-est = sud-ovest corretto specchiato (riquadro ridotto da 112 a 108 togliendo 2 pixel vuoti per lato, controllato). Nel gioco quindi non serve specchiare niente. In queste tre direzioni la lama è sul braccio sinistro e il frame 0 è la rotazione opposta specchiata, non la rotazione della stessa direzione: passando dall'attesa all'attacco le macchie rosse cambiano un po' di posto per un istante.

Risultato: in tutte le 8 direzioni si carica, affonda in avanti all'altezza del petto e torna in posa; niente scie grandi, niente raggi e niente ciano. Differenza rimasta: a sud-ovest e sud-est la lama a pinna si allunga in una punta grande (fino a 20 pixel), nelle altre direzioni resta piccola sull'avambraccio. I frame originali di PixelLab delle direzioni corrette non sono salvati.
