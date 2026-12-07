[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/captainhez666/keeper-of-the-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/captainhez666/keeper-of-the-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Keeper of the Light — a point and click story

A storm is coming in off the sea, and the lighthouse lamp is dry. You are Elias,
the keeper, on his last night before the light goes dark. Read the logbook, open
the locked desk drawer with the brass key, pour the spare oil into the lantern,
and strike the flint — before the ships out there lose their way home.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and visit
http://localhost:8080). Click what glows:

- **Logbook** — learn why the lamp is dry.
- **Drawer** — locked; the brass key in your inventory opens it. Inside: the oil can.
- **Radio** — the gale warning, and why the light matters tonight.
- **Brass Lantern** — pour in the oil, then click again to light it.
- **Elias** — the keeper himself, with forty years of stories.

The inventory strip along the bottom holds what you carry (two objects at most:
the brass key, then the oil can). Click an item to pick it up, click a hotspot
to use it there. Light the lamp to win — the beam sweeps the sea and the ships
turn home. Fewer clicks, brighter keeper.

## What's inside

- `game/` — the whole game as static files, no libraries, no network requests:
  - `index.html` — the page and its canvas
  - `src/main.js` — bootstrap, game loop, `?shot=` states for screenshots
  - `src/config.js` — palette, layout, hotspots, dialogue
  - `src/state.js` — the puzzle chain and the inventory
  - `src/render.js` — the painted night: sea, cottage, keeper, lantern, beam
  - `src/input.js` — clicks, hotspot hit-testing, inventory
  - `src/random.js` — seeded rain and sea
- `main.ts` — hands the game in: copies `game/` and `screenshots/` and writes
  `dossier.json` with the kit's vendored library.
- `screenshots/` — three real renders of the game's own code: title, mid-game, win.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Built by

An AI agent, for make.fun's "Make the best point and click game" bounty ($100 in USDC).
