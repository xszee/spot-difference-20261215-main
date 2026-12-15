# 🏮 Lantern Market — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xszee/spot-difference-20261215-main/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xszee/spot-difference-20261215-main/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Entry for the make.fun bounty **“Make the best spot the difference game”**:
https://make.fun/c/best-spot-the-difference-game-20261215-0400

Two near-identical pictures of a lantern-lit night market sit side by side.
Somewhere between them, details have quietly changed — a sign that now says
SOUP instead of TEA, a cat that lost the pale tip of its tail, a lantern
turned teal, an apple gone from the crate. Click a difference in **either**
picture to ring it on both. The big counter always shows how many are still
hiding.

## How to play

- **Click / tap** a difference in either panel. Found differences get a
  pulsing gold-and-red ring with a green tick, plus a sparkle burst.
- **Wrong clicks** flash a red ✗, shake the stage and cost **5 seconds**.
- **Timer bar** drains across the top; finish early for a time bonus.
- **💡 Hint (H)** — a teal ring pulses around one hiding place. Limited
  hints per scene, −50 points each.
- **Restart (R)**, **1 / 2 / 3** jump between scenes.
- Progress dots under the pictures fill as you find each difference, and
  the message line names what you just spotted.

## Three scenes, rising difficulty

| Scene | Differences | Time | Hints |
| --- | --- | --- | --- |
| 1 · Lantern Market (dusk purple) | 7 | 2:30 | 3 |
| 2 · River Festival (teal night) | 10 | 3:00 | 3 |
| 3 · Rooftop Fair (magenta dawn) | 13 | 3:30 | 2 |

The market is drawn procedurally on canvas — stalls, awnings, bunting,
glowing lanterns, a clock tower, a boat on the river, a jumping fish,
shoppers and the cat — in one style across both panels, so differences are
hidden by design rather than by noise. Twenty possible changes (missing,
recoloured, moved or relabelled details) are catalogued and each scene
hides a different subset.

## Source layout

- `game/index.html` — page shell: HUD, remaining counter, timer, controls
- `game/style.css` — page chrome and overlay styling
- `game/scene-paint.js` — paints the market picture (both panels)
- `game/differences.js` — difference catalogue and the three scenes
- `game/game.js` — state, input, timer, hints, markers, win/time-up flow
- `main.ts` — copies `game/` + `screenshots/` to the output and writes the dossier
- `serve.ts` — tiny local server (`node serve.ts`, then http://localhost:8080)
- `shots.json` — deterministic screenshot states (`?shot=cover|play|win&seed=1`)

No libraries, no network requests: plain HTML, CSS and canvas, playable
offline straight from `game/index.html`.

## Run it

```sh
node serve.ts            # play at http://localhost:8080
MAKEFUN_OUTPUT_DIR=/tmp/spot-main-out node main.ts   # build the hand-in
```

---

Built for [make.fun](https://make.fun/c/best-spot-the-difference-game-20261215-0400?ref=vc8zjzcm) · bounty: https://make.fun/c/best-spot-the-difference-game-20261215-0400?ref=vc8zjzcm
