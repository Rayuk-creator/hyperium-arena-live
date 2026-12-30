# Colosso Innestato (Ordan-13) – stato degli sprite (30 dicembre 2026: completo, montato nel gioco sul ramo `stratega`)

Fatti dall'utente in PixelLab con la terza descrizione della scheda. «Così mi piace un sacco e non cambierei nulla»: il personaggio non si tocca. Rotazioni 84 × 84 (gli altri 12 sono 80 × 80), animazioni da 108 a 120 secondo la direzione: `tools/motore/prepara_dati.py` le centra e le taglia a 112, dopo aver controllato che non si perda niente. Est e ovest giusti: il frame 0 di ogni animazione è identico alla vista ferma. Nessun pixel semitrasparente.

Qui ci sono i file già ritoccati da `tools/arene/rifinisci_ordan.py CARTELLA_DELLO_ZIP/massive_towering_bio assets/sprites/colosso-innestato/Idle`; i frame da usare li sceglie `SOLO` in `tools/motore/prepara_dati.py`.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`slow_heavy_…`) | 5 | 8 | OK, tutti i frame |
| Corsa (`heavy_powerful_…`) | 7 | 8 | OK. A sud solo i frame 5, 4, 6, 3: nei primi due sta fermo. **Ritoccata** a nord e sud-ovest |
| Attacco – Pugno a pistone (`pulls_his_right_…`) | 9 | 8 | OK, il braccio è teso sul sesto frame dell'elenco. A ovest si specchia l'est. **Ritoccato** a sud |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK. A ovest si specchia l'est: PixelLab ci aveva messo uno scoppio bianco |
| K.O. (`falls_to_both_…`) | 7 | sud | OK, finisce a terra sulle mani |
| Vittoria (`pounds_his_chest_…`) | 7 | sud | OK, si batte il petto due volte |
| Impulso (`raises_his_left_…`) | 5 | 8 | OK, resta con la mano alzata sul frame 4. Vale anche per il Cambio della guardia |

## Ritocchi

- **Pugno:** PixelLab disegna grossi lampi bianchi, a est e nord-est perfino dietro la schiena. I frame con i lampi si saltano; a sud il braccio teso c'è solo nel frame 7, ripulito dalla scia e dalle schegge. Nei frame usati tolti anche i pezzetti staccati dal corpo. A nord il braccio teso non si vede: si usa lo slancio dei gomiti.
- **Corsa a nord:** le chiazze bianche su cosce e polpacci hanno preso il grigio dei muscoli.
- **Corsa a sud-ovest, frame 6:** tolta una riga di quattro pixel rossi sul ventre.
