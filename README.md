# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/narraalsava-oss/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/narraalsava-oss/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**MIRRORLIGHT ATELIER — spot the difference in twin paintings.** A travelling
stained-glass atelier paints every scene twice, and the twin is never quite
true. You are the auditor of light: find every crack between the ORIGINAL
and its TWIN before the candle dies.

161 differences across 18 twin paintings in three chapters — Harbor Dawn,
Market Noon and Observatory Night — each a layered procedural illustration
of lantern quays, spice stalls and telescope terraces. Differences rise
from 5 to 12 per scene and come in seven kinds: Vanished, Appeared, Recolored, Resized, Mirrored, Detail and
Shifted. Later chapters hide smaller, quieter changes and plant decoys that
look odd but are identical in both panels. Click either picture; a find rings
gold on both panels with its kind named, a miss costs 5 seconds and a heart.
Combo streaks multiply score, hints reveal an area plus the kind (3 per
scene, −1 star), and a synced magnifier lens zooms both panels together
without ever counting as a miss.

Around the hunt: a campaign map with 54 stars and chapter locks, a stamp
book and journal (18 stamps, 12 achievements, lifetime kind tally), a tool
shop with 8 numeric upgrades over 28 levels (Lens+, Hint+, Candle+, Heart+, Combo Guard,
Decoy Eye, Star Polish, Daily Charm), a date-seeded Daily Twin with streaks,
60-second Time Attack, and a no-timer Zen Hunt. Progress saves locally. All
art is procedural canvas, all sound is WebAudio synth, and the game runs
offline with no dependencies.

## Controls

Mouse click either picture to mark · arrow keys move the loupe, Enter marks ·
H hint · Z magnifier lens · P pause (pictures hidden) · M campaign map ·
S tool shop · J journal · 1–4 modes (Campaign / Daily / Time Attack / Zen) ·
Esc closes overlays.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand in / build the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/src/scenes-harbor.js`, `scenes-market.js`, `scenes-observatory.js` —
  the 18 scene definitions and per-chapter element builders
- `game/src/scene-kit.js` — shared composition blocks (lantern strings,
  skylines, crowds, prop rows)
- `game/src/scene-painter.js` — paints one twin panel, applying mutations
- `game/src/differences.js` — the 7 difference kinds; one list drives
  rendering, click zones, counter and hints
- `game/src/hunt-loop.js` — modes, marking, timer/hearts/combo, win/lose
- `game/src/hint-and-lens.js` — markers, hint ring, synced magnifier, loupe
- `game/src/campaign-map.js` — 18 nodes, stars, locks, mode cards
- `game/src/tool-shop.js` — 8 coin upgrades
- `game/src/journal-stamps.js` — stamp book, achievements, kind tally
- `game/src/hud-and-panels.js` — header HUD, framed panels, overlays
- `game/src/audio-synth.js`, `save-profile.js`, `seeded-random.js`,
  `game-state.js`, `shots.js`, `main.js` — sound, persistence, seeded RNG,
  shared state, screenshot presets, boot/input

<sub>Entered on [make.fun](https://make.fun/?ref=gfeqjfrp&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
