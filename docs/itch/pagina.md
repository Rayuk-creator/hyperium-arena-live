# Pagina di itch.io

Approvata dall'utente il 23 dicembre 2026: copertina 1 («Lo scontro»), le cinque immagini in quest'ordine, il testo e la parte sull'IA. Dopo un cambio al gioco che si vede nelle immagini: `python3 tools/itch/immagini.py` (o solo alcune, per esempio `python3 tools/itch/immagini.py docs/itch cover 5-draft`), poi si ricontrollano a occhio prima di salvarle.

## Immagini

| File | Dove va |
|---|---|
| `cover.png` (630 × 500) | Cover image |
| `1-searing-cleave.png` | Screenshot 1 |
| `2-ko-from-the-tower.png` | Screenshot 2 |
| `3-live-bloom.png` | Screenshot 3 |
| `4-odds-before-you-attack.png` | Screenshot 4 |
| `5-draft.png` | Screenshot 5 |
| `6-canal-market.png` | Screenshot 6 (proposta il 28 dicembre 2026, con la seconda arena) |
| `riserva-studio-blackout.png` | Di riserva, non si carica |
| `alternative/` | Le altre due copertine proposte: il cast e il duello |

Sono scene del gioco vero, 1920 × 1080; posizioni, punteggi e dadi sono preparati per avere scene chiare.

## Impostazioni

- **Title:** Hyperium: Arena Live
- **Short description:** Draft 4 champions, roll the dice and win over the crowd in a cyberpunk TV arena.
- **Classification:** Games. **Kind of project:** HTML. **Release status:** In development. **Pricing:** gratis, senza pagamenti (No payments).
- **Uploads:** lo zip di `python3 tools/itch/fai_zip.py USCITA.zip`, con «This file will be played in the browser».
- **Embed:** Embed in page, 1100 × 640; Mobile friendly acceso, orientamento libero; Fullscreen button, Automatically start on page load, Enable scrollbars e SharedArrayBuffer spenti (il perché è in `docs/design.md`, «itch.io»).
- **Genre:** Strategy
- **Tags:** turn-based, tactical, pixel-art, dice, cyberpunk, hex-based, arena, sci-fi (se itch.io ne suggerisce uno quasi uguale, si usa il suo)
- **AI disclosure:** sì, per Graphics, Sound, Text & Dialog e Code (Sound proposto il 25 dicembre 2026 con la musica: da spuntare dall'utente)
- **Colori (Edit theme):** sfondo `#060a14`, riquadro `#131a2e`, testo `#e6edf7`, link e pulsanti `#3ee0d0`
- **Visibility:** Public dal 23 dicembre 2026 (https://rayukdev.itch.io/hyperium-arena-live)

## Testo (Description)

I titoli delle parti vanno in Header 2. Per incollarlo già pronto: `descrizione.html`, nella vista HTML dell'editor di itch.io. Non copiarlo dalla pagina di GitHub: sotto ogni titolo resterebbe un collegamento invisibile.

---

**Welcome to Vis-à-Vis, live from Studio Zenit and the Canal Market!**

Hyperium: Arena Live is a turn-based team tactics game in HD-2D pixel art. Two teams of four champions fight on TV sets made of hexes, high ground and breakable cover. Hold the zones or steal the flag, knock out your rivals and give the crowd a show.

## How it plays

- **Draft your team.** Pick champions in turns from a cast of 14, each with their own weapon and two abilities.
- **Pick your arena.** Hold the zones on the Studio Zenit rooftop, or steal the flag at the Canal Market, a night market on the water where canals slow you down.
- **Know your odds.** See your chance to hit, average damage and K.O. chance before you attack.
- **Use the arena.** Climb for extra dice, hide behind cover, or smash the cover your rival is hiding behind.
- **Win the crowd.** Criticals, K.O.s and attacks from high above earn Hype. Spend it on rerolls, an extra action or your sponsor's twist.
- **Call your sponsor.** Drop crates from drones, black out the studio, heal your team or put a bounty on a rival.

Most points after 5 rounds wins. Reach 15 and you win on the spot.

## Ways to play

- **A season of Vis-à-Vis:** name your team and face five rival squads, each with its own favorite champions, then semifinals and a final. Same rules for everyone, no power-ups
- Against the computer, with three difficulty levels, and an Advice button that suggests a move and tells you why
- Two players on the same screen
- Online with a friend, using a 5-letter code and no account
- A guided lesson that teaches you the rules step by step

## Controls

- **Mouse:** click to move or choose a target, drag to pan, right-drag to rotate, wheel to zoom
- **Keyboard:** WASD or arrows to pan, Q/E to rotate, Enter to confirm, F for full screen, M to mute
- **Touch:** tap to choose, drag to pan, pinch to zoom

Playable in English and Italian, on desktop, tablet and phone. Matches on one device are saved after every move: close the game and pick up where you left off.

## Good to know

The game is still growing: there are two arenas, with random symmetrical layouts, and the Canal Market still uses temporary art. Some school or office networks may block online matches.

## Made with AI tools

The pixel art was generated with PixelLab, then checked and cleaned up. Code, text, sounds and music were made with Claude. The game's concept, direction and final choices are mine.
