# The Lantern Keeper's Attic

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/freehrdians-commits/lantern-keepers-attic/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/freehrdians-commits/lantern-keepers-attic/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure that runs in a desktop browser from static
files, with no network request. Mira the lantern keeper has come home to her grandmother's
attic to find the Star Map — the map to the Lantern Festival.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with `node serve.ts` and open
http://localhost:8080). Click the glowing hotspots — or press `1`, `2`, `3` and `Enter` — and
follow Mira's dialogue:

1. **Old Trunk** — locked. Mira brought her grandmother's brass key; it opens the trunk
   and inside is a flint.
2. **Brass Lantern** — cold. Strike the flint and the lantern burns warm and bright.
3. **Shuttered Window** — in the lantern's light the shutters open, and the Star Map is
   found behind them. Solved in three moves; press `R` to play again.

The scene is one painted attic room: Mira, the trunk, the lantern, the shuttered window, a
dialogue line, and an inventory strip (brass key and stub candle from the start, flint and
Star Map as you earn them). All art is drawn on canvas and all sound is a tiny WebAudio
chime — no image, audio or library files, and nothing fetched from the network.

## Layout

- `game/` — the playable game: `index.html` plus ES modules under `game/src/`
- `screenshots/` — four real renders of the game (start, trunk opened, lantern lit, won)
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, unchanged
- `serve.ts` — a tiny static server for local play-testing

## Entry

Built for the [make.fun](https://make.fun/c/best-point-and-click-game-20261206-2000) bounty
"Make the best point and click game" (`best-point-and-click-game-20261206-2000`).
