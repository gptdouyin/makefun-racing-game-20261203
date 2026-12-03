# Neon Circuit GP — a 3-lap top-down racing game

[![make.fun](https://img.shields.io/badge/make.fun-bounty-7c3aed)](https://make.fun)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Node 22](https://img.shields.io/badge/node-22%2B-brightgreen)](https://nodejs.org)

Entry for [make.fun best racing game bounty](https://make.fun/bounty/best-racing-game-20261202-2000).

A complete, original racing game that plays offline in a desktop browser from its own static files.
Four cars race 3 laps on a kidney-shaped circuit with an S-curve. Brake for corners — off track is slow.
Space drifts. Lap counter, speed readout, position, timer and a checkered start/finish line are shown in the screenshots.

## Play

Serve `game/` with any static server and open `game/index.html` in desktop Chrome:

```
node serve.ts   # or: npx serve game
```

Controls: Arrows / WASD drive, Space drift, P pause, R restart, click or Enter to start.

## Layout

- `main.ts` — hand-in program (Node 22 stdlib): copies `game/` and `screenshots/` to the output and writes `dossier.json`.
- `game/` — the playable game, static files, no network requests.
- `game/src/track.js` — circuit geometry (closed spline, distance queries).
- `game/src/car.js` — arcade car physics (grip, drift, off-track slowdown).
- `game/src/race.js` — race management, AI drivers, positions and timing.
- `game/src/render.js` — canvas rendering of track, cars and HUD.
- `game/src/ui.js` — HUD, minimap and panels.
- `game/src/input.js` — keyboard and pointer input.
- `game/src/main.js` — boot and main loop.
- `screenshots/` — 3 real renders of the game (cover first).
- `vendor/makefun-game.ts` — kit library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
