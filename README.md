# mended-atlas-2

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/GAD2412/mended-atlas-2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/GAD2412/mended-atlas-2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**THE MENDED ATLAS** is a spot-the-difference game about a fracture that spreads. Each plate of the atlas is shown twice: the TRUE PLATE and the FRACTURED PLATE. Every plate holds a pool of authored differences; some are open from the start, the rest lie dormant. A fracture meter fills while you search: when it fills, a dormant crack opens (at most three times). Each find mends the crack (numbered rings on both plates, a gold seam, meter −8 s); each miss feeds the meter (+4 s).

- 6 illustrated plates, 72 authored differences, 3 tiers, every difference with its own journal line
- Expedition, Relaxed and Daily modes; a new random set of open cracks on every replay
- Hints that narrow (quarter, then ring), a synced 2.5× twin lens, keyboard aiming, saved progress
- Every fractured plate is rendered from the true plate by one local operation per difference, so nothing outside the ringed areas can differ; `?validate` checks this for every difference

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

`MAKEFUN_OUTPUT_DIR=out node main.ts` writes the hand-in (game, screenshots, dossier).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
