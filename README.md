# LAST EXPOSURE

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akdeaso/best-spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akdeaso/best-spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for the browser, made for the make.fun
bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

**Every wrong click burns a film frame you need to prove the forgery before
dawn.** A forger has retouched 144 photographs; you have one night, one
camera, and 36 frames of film. Each pair of photographs hides 8 differences
among ~31 props. A wrong click burns 1 frame, a hint burns 2 from the same
roll, clearing a scene develops 4 back, and dawn fogs 3 more if the timer
runs out. Run dry and the evidence is ruined — the forger walks at sunrise.

![Mid-hunt: three differences ringed in gold, five still hidden, 27 film frames left](screenshots/1-cover.jpg)

| The contact sheet: 144 scenes | Forgery proven | Dawn verdict |
| --- | --- | --- |
| ![12 darkrooms by 4 lights by 3 forgery sets](screenshots/2-map.jpg) | ![All eight differences named](screenshots/3-cleared.jpg) | ![The night's evidence, counted](screenshots/4-verdict.jpg) |

## The scale is real

`game/src/catalogue.js` builds the catalogue combinatorially: **12 scene
bases × 4 light palettes × 3 difference sets = 144 scenes**, each planting
exactly 8 differences — **1,152 differences** in all. The three difference
sets (Bold, Careful, Master forgeries) mutate smaller, quieter things, so
the same room gets harder to prove. Differences vanish, recolor, grow,
shrink, flip, gain or lose a stripe, move, or swap — always fair, always
hidden among near neighbours of the same kind.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no assets to load.

- **Click** either photograph to mark a difference
- **Arrows + Enter** move the reticle and mark, for keyboard play
- **H** hint — the safelight circles one forgery, for 2 film frames
- **Z** archivist's loupe (free), **Tab** contact-sheet map of all 144 scenes
- **P** pause · **M** mute

## How it is built

Plain ES modules under `game/src/`, one job each: `catalogue.js` (the
144-scene generator and the film economy), `scene.js` (seeded room layout
and the forger's eight mutations), `render.js` (all canvas painting — rooms,
50+ prop kinds, film-strip HUD), `main.js` (state, marking, dawn pressure),
`sound.js` (synthesized shutter, chime and burning-film hiss) and `shots.js`
(deterministic screenshot states). `main.ts` hands `game/` and
`screenshots/` to the grader and writes `dossier.json` with the vendored
make.fun library.

MIT licensed — see `LICENSE`.
