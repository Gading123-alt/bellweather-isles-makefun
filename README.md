# bellweather-isles-makefun

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Gading123-alt/bellweather-isles-makefun/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Gading123-alt/bellweather-isles-makefun/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**BELLWEATHER ISLES: ring a bell, turn a valley's season — rivers freeze into
sled-roads, lakes melt to sail on — 5 valleys, 12 landmarks, 9 villagers who
remember, 12 deliveries, 1 three-form trike.**

An open world of five valleys, each keeping its own season. Ring a valley
bell and that valley alone advances one season, permanently and visibly:
winter freezes its rivers and lakes into sled-roads, spring and summer melt
them into sailing water, autumn lays leaf-bridges over every stream. The
road home is never the road you came by, because you changed it. You are the
courier: 12 chained deliveries across 12 landmarks, a gold route that
follows real roads, a chart that names every valley's current season, nine
villagers who quote your deeds back to you, and one vehicle — the trike —
that becomes a cart on land, a sailboat on open water and a sled on ice,
reading the surface the season made.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no dependencies — every sound is
synthesised, every tree is seeded.

- **WASD / arrows** walk and steer · **Shift** hurry
- **E** ring a bell · ride or leave the trike · **Q** whistle the trike to you
- **M** full map of the five valleys · **Mouse** click a waypoint, wheel zoom, drag to peek
- **P** autopilot courier — watch it ring bells and run the gold route itself
- **N** sound on/off

## How it is built

Plain JavaScript on one canvas, split by job so the structure reads like the
game: `data.js` (5 valleys, 12 landmarks, 9 villagers, 12 tasks),
`worldgen.js` (surfaces, roads, Dijkstra gold route), `seasons.js` (the one
mechanic), `quests.js`, `vehicle.js` (three forms), `player.js`,
`particles.js` (weather per valley), `audio.js` (synthesised bells, one
pitch per valley), and renderers for terrain, props, landmarks, actors,
vehicle, HUD and the parchment map. Terrain is painted offscreen per season
change; the world is seeded, so every visitor crosses the same isles.

## Run it

```sh
python3 -m http.server 8000 --directory game
# then open http://localhost:8000
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: game + screenshots + dossier
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
