# makefun-roguelike-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zarhd123/makefun-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zarhd123/makefun-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Lantern Trench** — a roguelike deckbuilder dive. You are the last lantern
diver: build a deck of harpoons, weighted nets and pressure tricks, choose
your route down twelve depths of branching rooms (combat, elites, shops,
rests, mysteries, salvage), and face the Trench Leviathan. Every enemy shows
its intent before it acts, so every death is your own fault.

- 24 cards (attacks, skills, powers, a curse), each upgradeable
- 10 relics, 9 trench creatures, an elite tier and a boss
- Full combat: draw / discard / exhaust piles, 3 Energy a turn, Block,
  Venom, Weak, Vulnerable, Strength, multi-hit and area attacks
- Card rewards after every fight, a shop with card removal, rest sites that
  heal or upgrade, and story events with real trade-offs
- Mouse + keyboard (`1`–`9` select a card, `Space` ends the turn)
- Hand-drawn inline-SVG creatures, ambient bubbles, synthesized sonar SFX

## Run it

Open `game/index.html` in a desktop browser — no build step, no network.
Or run the hand-in program (Node 22):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout: `game/src/cards.js` (card pool + relics),
`game/src/enemies.js` (creatures + intents), `game/src/map.js` (the descent),
`game/src/combat.js` (run state + combat engine), `game/src/ui.js`
(rendering), `game/src/main.js` (input + flow), `game/src/audio.js` (SFX).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
