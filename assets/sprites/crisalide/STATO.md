# Crisalide – stato degli sprite (25 dicembre 2026: completo, attacco e corsa a nord-est ritoccati)

Export PixelLab: rotazioni 80 × 80, approvate dall'utente («ora sì che mi piace»). Nello zip la cartella si chiama `massive_old_champion`, qui rinominata `Idle` come per gli altri campioni. I frame delle animazioni sono 108 × 108 a sud e 112 × 112 nelle altre direzioni: il primo frame di ogni animazione coincide pixel per pixel con la rotazione centrata, quindi basta centrare. Fuori dall'area 80 × 80 si esce al massimo di 4 pixel (6 nei frame con il lampo, non usati). Nessun pixel semitrasparente, zero viola.

Terzo tentativo del personaggio: il primo sembrava un cavaliere medievale, il secondo aveva la faccia umana e un guscio che sembrava stoffa. 8 direzioni giuste (**ovest compreso**), maschera uguale in tutte e senza pelle, spada nella mano destra e sotto la testa. A nord la lama è nascosta dal corpo.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`slow_heavy_…`) | 5 | 8 | OK, il petto sale e scende e la spada si abbassa un po' |
| Corsa (`heavy_armored_run_…`) | 7 | 8 | OK, passo pesante. **Nord-est ritoccata** (sotto): nel gioco si usano i frame 2–6 |
| Attacco – Spadone (`wide_horizontal_…`) | 9 | 8 | **Ritoccato** (sotto) |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK |
| K.O. (`collapses_drops_to_both_knees_…`) | 7 | sud | OK: cade in ginocchio e resta accasciato sulla spada, sotto il guscio. Gli occhietti restano accesi. Il prompt usato non è quello della scheda, ma il risultato va bene |
| Vittoria (`keeps_the_greatsword_…`) | 9 | sud | OK: porta il pugno sinistro al petto e si raddrizza. Sono 9 frame, non 7 (`FRAME` in prepara_dati.py) |
| Zampe a terra (`stomps_one_foot_…`) | 5 | 8 | OK: si abbassa e resta accovacciato. **Nord:** nei frame 3–4 spunta una gamba sola a destra, si usano 0–2 |
| Muta | – | – | Usa la Corsa |

## Ritocchi (`tools/arene/rifinisci_tibor.py`, dallo zip di PixelLab)

- **Attacco:** PixelLab ha messo lampi bianchi o azzurri in tutte le direzioni (a sud tutto il corpo schiarito, a nord una stella sulla schiena, a sud-est la spada tutta bianca). I frame con il lampo sopra il corpo non si usano: li salta `SOLO` in `tools/motore/prepara_dati.py`, che ripete qualche frame pulito per tenere il ritmo (l'impatto cade sul sesto). Ripuliti e usati: est 2–6 (contorno bianco della lama rifatto nero, scintille tolte), sud-est 4, sud-ovest 4–5, nord-ovest 4, ovest 6–7, nord 5. La falciata la disegna il motore.
- **Corsa a nord-est:** scintille ciano e punte nere fuori dal guscio. Nei frame 2–6 guscio, elmo e spalla, che sono rigidi, sono ripresi dalla posa ferma, spostati di 0–2 pixel come nel frame; braccio, spada e gambe sono quelli di PixelLab. Il frame 1 ha una scintilla sulla mano e si salta.

## Guscio vuoto della Muta

- `guscio/guscio.png`, 64 × 64: ricavato dalla schiena di Tibor (vista nord) con `tools/arene/ricava_guscio.py`, senza PixelLab. Schiarito, così non si scambia per Tibor di spalle, e con la spaccatura in alto. Largo 42 e alto 63 pixel. **Da approvare.**
- `guscio/guscio-rovinato.png`: stesso strumento, si vede dal primo danno: la crepa arriva in fondo, manca un pezzo in alto a destra e ci sono due buchi. **Da approvare.**
