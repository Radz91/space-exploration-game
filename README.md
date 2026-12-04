# Stellar Drift

**Chart the dark. Restore the beacon of Halcyon.**

[![make.fun — best space exploration game](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Radz91/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Radz91/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

Stellar Drift is an original 2D space-exploration game that runs offline in a
desktop browser from static files — no libraries, no network. You fly the survey
scout **S.V. Meridian** out of the home port into the deep dark, where the colony
**Halcyon** fell silent. Recover the three beacon core fragments, carry them to
Halcyon, and wake the beacon.

It is an entry in the make.fun bounty
[*best space exploration game*](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

## Play

Every jump between star systems burns fuel by distance and takes days of air.
Scan a world from orbit, land, and drive the rover across its surface to reach
sites and artifacts; everything you find fills the Discovery Log. Haul cargo and
relics home to Tethys Station, sell, and refit — nine upgrades across engine,
life support and cargo/tools buy the range to push farther. The deeper you go,
the richer and the more dangerous it gets.

- **Win:** recover all three beacon fragments and wake the Halcyon beacon.
- **Lose:** run out of fuel, oxygen or hull in the dark.

Six resources carry the whole voyage: **fuel, oxygen, hull, cargo, credits and
crew morale**. Five star systems, fourteen worlds across eight biomes, twenty-six
kinds of discovery, eighteen deep-space events, and nine refits.

### Controls

- **Star map:** click a system or use **← →** to select, **Enter** to jump or enter orbit.
- **Orbit:** **S** scan · **L** land · **M** star map · **D** dock (at a station).
- **Surface:** **WASD / arrows** drive the rover · **Space** pulse scan · **T** take off.
- **Anywhere:** **J** opens the Discovery Log. Events are chosen with **1–3** or the mouse.

## Run it locally

Requires Node.js 22.18+ and a desktop browser.

```
node serve.ts          # serves game/ at http://localhost:8080
```

To produce the hand-in the way the grader does (writes `out/dossier.json`):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it's built

- `game/` — the whole game: `index.html` and ES modules under `game/src/`, each
  file one clear job (galaxy, biomes, sites, events, upgrades, quest, travel,
  surface, discovery log, and the drawing for each screen).
- `main.ts` — copies `game/` and `screenshots/` to the output and writes
  `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game's own code, captured via the
  deterministic `?shot=…&seed=…` scenes in `game/src/shots.js`.
- `vendor/` — the make.fun library, vendored unchanged.

## License

[MIT](LICENSE) © 2026 Radz91. All art and code are original to this entry.
