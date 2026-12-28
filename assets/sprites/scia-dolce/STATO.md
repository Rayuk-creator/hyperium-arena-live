# Scia Dolce (Dulcie Marr) – stato degli sprite (28 dicembre 2026: completo, montato nel gioco sul ramo `seconda-arena`)

Fatti dall'utente in PixelLab (Character creator, poi le animazioni sullo stesso personaggio). Rotazioni 80 × 80, animazioni 112 × 112. Nessun pixel semitrasparente, un pezzo solo. Est e ovest giusti: il frame 0 di ogni animazione è identico alla vista ferma. L'utente: «Gli stivali mi piacciono così come sono». Non ingrandirli.

Qui ci sono i file già ritoccati da `tools/arene/rifinisci_dulcie.py CARTELLA_DELLO_ZIP/Idle assets/sprites/scia-dolce/Idle`; i frame da usare li sceglie `SOLO` in `tools/motore/prepara_dati.py`.

| Animazione (cartella PixelLab) | Frame | Direzioni | Stato |
|---|---|---|---|
| Attesa (`calm_confident_…`) | 5 | 8 | OK. Sud, nord-est e nord usano tutti i frame; a sud-est, est, ovest e sud-ovest solo i primi 3, a nord-ovest 0, 1 e 4: negli altri le braccia si allargano o i piedi si alzano |
| Corsa (`full_run_…`) | 7 | 8 | OK, il ciclo parte dal frame 1. **Ritoccata** a sud-ovest |
| Attacco – Stivalata (`strong_forward_…`) | 9 | 8 | OK, la gamba è tesa sul sesto frame dell'elenco, quando parte il colpo. **Ritoccata** a nord e sud-ovest |
| Colpo subito (`takes_a_hit_…`) | 5 | 8 | OK. **Ritoccato** a sud, nord, nord-ovest e sud-ovest. A nord il frame 3 è a mezz'aria e non si usa |
| K.O. (`falls_to_…`) | 7 | sud | OK, finisce stesa con il casco a terra |
| Vittoria (`stomps_her_…`) | 7 | sud | OK, batte lo stivale e saluta |

## Ritocchi

- **Schiena (nord, nord-est, nord-ovest), in tutti i 78 frame da dietro:** PixelLab disegna una macchia bianca e nera che sembra un occhio. Ora la corazza è rosa liscia.
- **Stivalata a nord:** nei frame 5–7 c'erano cerchi blu e bianchi davanti a braccio e stivali. Tolti; braccio e stivale a terra ripresi dai frame 4 e 3, punta dello stivale alzato ridisegnata; il frame 7 è il 3.
- **Tubo di scarico a sud-ovest:** in un frame della corsa e in cinque della Stivalata si girava in orizzontale, nel colpo subito era coperto da uno scoppio. Rimesso quello della vista ferma.
- **Colpo subito:** tolte le scintille bianche (sud), l'arco azzurro (nord-ovest), lo scoppio e i puntini crema (sud-ovest). A nord gli stivali dei frame 2 e 4 sono riportati a terra.
- **Colori:** pochi pixel gialli, viola e verdi riportati ai colori del personaggio (giallo e viola sono di Vis e Nodus); quattro pixel malva a sud-ovest nella vista ferma.
