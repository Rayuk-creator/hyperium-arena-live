# Cicala – stato degli sprite (25 dicembre 2026: completo, montato nel gioco)

Personaggio al terzo tentativo (storia nella scheda, `docs/campioni/10-lama-cicala.md`). PixelLab, Character creator → Create from Reference → v3, partendo da `riferimento-sud.png`, la vista sud ritoccata da Claude: la rotazione sud è identica, pixel per pixel. Rotazioni 80 × 80, animazioni 112 × 112. Nessun pixel semitrasparente.

Qui ci sono i file già ritoccati da `tools/arene/rifinisci_leander.py`; i frame da usare li sceglie `SOLO` in `tools/motore/prepara_dati.py`.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`calm_poised_…`) | 5 | 8 | OK. Avanti e indietro; a est, sud-est e ovest solo i primi 3 frame, poi i capelli e le falde volano come con il vento |
| Corsa (`light_fast_run_…`) | 7 | 8 | **Ritoccata** (sotto) |
| Attacco – Lama cantante (`quick_lunge_…`) | 9 | 8 | OK, ordine dei frame scelto perché l'affondo cada sul sesto. A ovest nei frame 4–5 la spada sparisce e nel 6 si deforma: non si usano |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK. **Nord:** lampi e raggi nei frame 2–4, si usano 0–1 |
| K.O. (`drops_the_sword_…`) | 7 | sud | OK |
| Vittoria (`slow_elegant_…`) | 7 | sud | OK: si inchina con la mano sul petto. Negli ultimi 2 frame la spada si piega: si ferma al quinto |
| Contrappunto (`turns_sideways_…`) | 5 | 8 | OK. Sud e nord-est usano tutti i frame, le altre direzioni i primi 3 (poi la spada passa davanti agli occhi o dietro la schiena) |

## Ritocchi

- **Corsa:** a sud, sud-est, nord e ovest PixelLab muove spada e capelli ma non i piedi. Sud e sud-est: dal frame 4 si ricavano i passi alzando una gamba alla volta. Nord: il piede alzato viene specchiato per l'altro passo. Ovest: è l'est specchiato. Est e nord-ovest: solo i frame con il passo largo, avanti e indietro. Nord-ovest: l'orecchio era un blocchetto, rimesso quello del personaggio fermo.
- **Colori estranei:** lama azzurra nell'attacco a nord-est, elsa blu a nord, puntini verdi e arancioni riportati ai colori del personaggio.
- **Contrappunto:** a nord-ovest la spada si piegava o finiva sulla schiena: si usa la spada tesa dell'attacco. A sud tolta una scintilla staccata.
- **Se un giorno restano crediti:** la corsa a sud, sud-est e ovest è quella che guadagnerebbe di più da una generazione nuova. Prompt da provare: `full sprint cycle seen from the front, knees lifting high, legs alternating wide strides, sword stays low at his side, long hair trails behind, keeps original colors`.
