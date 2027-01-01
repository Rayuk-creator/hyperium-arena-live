# Hyperium: Arena Live

**▶ Gioca / Play:** https://rayuk-creator.github.io/hyperium-arena-live/

**itch.io:** https://rayukdev.itch.io/hyperium-arena-live

Gioco tattico a turni a squadre in stile HD-2D pixel art: due squadre di 4 campioni si sfidano in arene a esagoni su più piani, in un torneo-spettacolo televisivo del futuro, con dadi, obiettivi e il favore del pubblico.

Turn-based team tactics in HD-2D pixel art, playable in English and Italian: pick the language in the menu.

## Stato

Due arene in 3D, lo Studio Zenit (zone da tenere) e il Mercato dei Canali (ruba bandiera, con grafica ancora provvisoria), e 14 campioni. Da `index.html` si gioca una partita intera (scelta della squadra, sponsor, schieramento, movimento, dadi, Reazioni, abilità, zone) contro il computer, in due, online con un amico o in una Stagione contro 5 squadre rivali; codice in `src/motore/` (grafica), `src/regole/` (regole) e `src/rete/` (online), dati preparati in `dati/`, Three.js in `lib/three/`, PeerJS in `lib/peerjs/`.

- [Documento di design](docs/design.md)
- Schede dei campioni: [docs/campioni/](docs/campioni/)
  - [Okoro Varr, «il Mastodonte»](docs/campioni/01-bastione-mastodonte.md) (Bastione)
  - [Varek Sund, «il Lupo Rovente»](docs/campioni/02-lama-lupo-rovente.md) (Lama)
  - [Reel-9, «il Riavvolgitore»](docs/campioni/03-cecchino-riavvolgitore.md) (Cecchino)
  - [Vesna Thale, «la Vedova di Seta»](docs/campioni/04-arcanista-vedova-di-seta.md) (Arcanista)
  - [Nerine Valk, «la Serra Viva»](docs/campioni/05-arcanista-serra-viva.md) (Arcanista)
  - [Ilka Moor, «la Lanterna della Palude»](docs/campioni/06-tecnico-lanterna-palude.md) (Tecnico)
  - [Thessa Mord, «la Campana di Schiuma»](docs/campioni/07-tecnico-campana-di-schiuma.md) (Tecnico)
  - [Ren Kasuda, «il Controcorrente»](docs/campioni/08-corridore-controcorrente.md) (Corridore)
  - [Tibor Hask, «la Crisalide»](docs/campioni/09-bastione-crisalide.md) (Bastione)
  - [Leander Sisk, «la Cicala d'Argento»](docs/campioni/10-lama-cicala.md) (Lama)
  - [Ysolde Kray, «l'Occhio Cremisi»](docs/campioni/11-cecchino-occhio-cremisi.md) (Cecchino)
  - [Dulcie Marr, «la Scia Dolce»](docs/campioni/12-corridore-scia-dolce.md) (Corridore)
  - [Ordan-13, «il Colosso Innestato»](docs/campioni/13-stratega-colosso-innestato.md) (Stratega)
  - [Ambrus e Odile Fenn, «il Valzer Corazzato»](docs/campioni/14-stratega-valzer-corazzato.md) (Stratega)

## Struttura

- `docs/`: documento di design e schede dei campioni
- `assets/sprites/`: sprite PixelLab dei campioni
  - `mastodonte/`: 80 × 80, 8 direzioni (completo, vedi `STATO.md`)
  - `lupo-rovente/`: 80 × 80, 8 direzioni (completo, vedi `STATO.md`)
  - `riavvolgitore/`: 80 × 80, 8 direzioni (completo, vedi `STATO.md`)
  - `vedova-di-seta/`: 80 × 80, 8 direzioni (completo, vedi `STATO.md`)
  - `serra-viva/`: 80 × 80, 8 direzioni (completo, vedi `STATO.md`)
  - `lanterna-palude/`: 80 × 80, 8 direzioni (completo, vedi `STATO.md`)
  - `campana-di-schiuma/`: 80 × 80, 8 direzioni (completo, vedi `STATO.md`)
  - `controcorrente/`: 80 × 80, 8 direzioni (completo, vedi `STATO.md`)
