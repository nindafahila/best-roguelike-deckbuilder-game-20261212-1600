[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nindafahila/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nindafahila/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Sunken Stair Relics

A roguelike deckbuilder for desktop Chrome — static files, no build step,
no network requests.

You are Wren, keeper of a drowned lighthouse. Climb the flooded stair
room by room: choose your road on the branching map (battles, elites,
rests, shops, mysteries, treasure), build your deck from the cards and
relics the water gives up, read every enemy's intent bubble before it
acts, and face the **Mother of the Flood** at the top landing. Death
ends the run and the stair rearranges itself.

## How to play

- **Combat:** draw 5 cards, spend Energy (the gold orb, 3 per turn),
  click a card to play it — attacks then ask you to click a target.
  Keys `1`–`9` select cards, `Space` ends the turn, `Esc` cancels.
- **Intents:** the bubble above each enemy shows exactly what it will
  do next turn, damage included. Block, Weak and Vulnerable change it.
- **Statuses:** Vulnerable (+50% damage taken), Weak (−25% attack
  damage), Brine (poison that ticks through Block), Strength and
  Dexterity (per-combat buffs), Powers that stay in play.
- **Deckbuilding:** after each victory add 1 of 3 cards (or skip),
  upgrade at rests, buy and remove cards at the Ferryman's stall,
  collect relics from elites and strongboxes, carry up to 3 potions.

## Run it

```sh
node serve.ts        # http://localhost:8080
```

or serve `game/` with any static file server and open `game/index.html`.

## Layout

- `game/index.html` + `game/src/` — the game (`cards.js`, `enemies.js`,
  `map.js`, `combat.js`, `art.js`, `audio.js`, `render.js`, `main.js`,
  `style.css`). All art is inline SVG, all sound is WebAudio synth.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game (`?shot=combat|map|reward|boss`).

MIT licensed. Original idea, names, art and sounds.
