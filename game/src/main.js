// main.js — game flow for Sunken Stair Relics: run state, the stair map,
// combat turns, rewards, rest/shop/event rooms, input, and the staged
// screenshot scenes (?shot=combat|map|reward|boss&seed=N).
// Rendering is render.js, rules are combat.js, data is cards/enemies/map.

import { CARDS, POOL, RELICS, POTIONS, resolveCard, starterDeck } from './cards.js';
import { pickEncounter } from './enemies.js';
import { generateMap, nodeById } from './map.js';
import {
  makeRng, shuffle, spawnEnemy, rollIntent, drawCards, applyCard,
  enemyAct, startOfTurnUpkeep, decayStatuses, dealDamage,
} from './combat.js';
import { render } from './render.js';
import { sfx, setMuted } from './audio.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const state = {
  screen: 'title', seed: 7, rng: makeRng(7), run: null, combat: null,
  reward: null, shop: null, event: null, treasure: null,
  overlay: null, selectedCard: null, floats: [], message: '',
  restMode: null, shopMode: null, busy: false, muted: false,
};

function draw() {
  app.innerHTML = render(state);
  const c = state.combat;
  status.textContent = state.screen === 'combat' && c
    ? `Combat. Energy ${c.energy} of ${c.maxEnergy}. Hand of ${c.hand.length}. ` +
      c.enemies.filter((e) => e.hp > 0).map((e) => `${e.name} ${e.hp} HP, intent ${e.intent?.label}`).join('. ')
    : `Sunken Stair Relics — ${state.screen} screen.`;
}

function addFloats(events) {
  const fresh = events.map((ev) => ({
    key: ev.at === 'player' ? 'player' : `enemy-${state.combat.enemies.indexOf(ev.at)}`,
    text: ev.text, kind: ev.kind,
  }));
  state.floats.push(...fresh);
  setTimeout(() => {
    state.floats = state.floats.filter((f) => !fresh.includes(f));
    for (const e of state.combat?.enemies ?? []) e.flash = 0;
    draw();
  }, 1250);
}

// ---------- run setup ----------
function newRun(seed) {
  state.seed = seed;
  state.rng = makeRng(seed);
  state.run = {
    hp: 80, maxHp: 80, gold: 99, deck: starterDeck(),
    relics: [], potions: ['tonic'], floor: 1,
    map: generateMap(state.rng),
    stats: { kills: 0, turns: 0 },
  };
  state.combat = null;
  state.screen = 'map';
  state.message = '';
  draw();
}

function randomRelic() {
  const owned = new Set(state.run.relics);
  const left = Object.keys(RELICS).filter((id) => !owned.has(id));
  return left.length ? left[Math.floor(state.rng() * left.length)] : null;
}

function gainRelic(id) {
  if (!id || state.run.relics.includes(id)) return;
  state.run.relics.push(id);
  if (id === 'heart2') { state.run.maxHp += 12; state.run.hp = Math.min(state.run.maxHp, state.run.hp + 12); }
}

function randomPotion() {
  const ids = Object.keys(POTIONS);
  return ids[Math.floor(state.rng() * ids.length)];
}

function rollRewardCard(elite = false) {
  const roll = state.rng();
  const rarity = elite
    ? (roll < 0.35 ? 'rare' : roll < 0.8 ? 'uncommon' : 'common')
    : (roll < 0.08 ? 'rare' : roll < 0.42 ? 'uncommon' : 'common');
  const pool = POOL[rarity];
  return pool[Math.floor(state.rng() * pool.length)];
}

// ---------- combat ----------
function startCombat(kind) {
  const run = state.run;
  const floorScale = Math.max(0, run.floor - 6);
  const enemies = pickEncounter(state.rng, run.floor, kind)
    .map((id) => spawnEnemy(state.rng, id, kind === 'boss' ? 0 : floorScale));
  state.combat = {
    kind, enemies, turn: 0,
    hand: [], drawPile: shuffle(state.rng, run.deck), discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3 + (run.relics.includes('lantern') ? 1 : 0),
    powers: [], log: [], attacksThisTurn: 0, relics: run.relics,
    player: {
      hp: run.hp, maxHp: run.maxHp, block: 0, str: 0, dex: 0, vuln: 0, weak: 0, brine: 0,
    },
  };
  const c = state.combat;
  if (run.relics.includes('brasskey')) c.player.block += 6;
  if (run.relics.includes('ember')) c.player.str += 1;
  for (const e of enemies) rollIntent(state.rng, e);
  state.screen = 'combat';
  state.selectedCard = null;
  state.message = kind === 'boss'
    ? 'The Mother of the Flood rises. Read her intent — survive the wave.'
    : kind === 'elite' ? 'An elite guards this landing — a relic is the prize.' : '';
  startPlayerTurn(true);
}

function syncHp() { if (state.combat) state.run.hp = state.combat.player.hp; }

function startPlayerTurn(first = false) {
  const c = state.combat;
  c.turn++;
  state.run.stats.turns++;
  const keepBlock = state.run.relics.includes('anchorite') ? 20 : 0;
  const events = first ? [] : startOfTurnUpkeep(c.player, keepBlock);
  if (events.length) addFloats(events.map((e) => ({ ...e, at: 'player' })));
  if (c.player.hp <= 0) return gameOver();
  c.energy = c.maxEnergy
    + c.powers.filter((p) => p.kind === 'heart').length
    + (first && state.run.relics.includes('wick') ? 1 : 0);
  c.attacksThisTurn = 0;
  for (const p of c.powers) if (p.kind === 'barnacle') c.player.block += p.amt;
  drawCards(c, state.rng, 5 + (first && state.run.relics.includes('tideglass') ? 1 : 0));
  syncHp();
  draw();
}

function checkVictory() {
  const c = state.combat;
  if (!c || c.enemies.some((e) => e.hp > 0)) return false;
  state.run.stats.kills += c.enemies.length;
  syncHp();
  if (state.run.relics.includes('pearl')) {
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + 4);
  }
  if (c.kind === 'boss') {
    state.screen = 'victory';
    state.combat = null;
    sfx.win();
    draw();
    return true;
  }
  let gold = c.kind === 'elite' ? 55 + Math.floor(state.rng() * 30) : 18 + Math.floor(state.rng() * 22);
  if (state.run.relics.includes('compass')) gold = Math.floor(gold * 1.25);
  state.run.gold += gold;
  const potion = state.rng() < 0.4 && state.run.potions.length < 3 ? randomPotion() : null;
  if (potion) state.run.potions.push(potion);
  const relic = c.kind === 'elite' ? randomRelic() : null;
  gainRelic(relic);
  const choices = new Set();
  while (choices.size < 3) choices.add(rollRewardCard(c.kind === 'elite'));
  state.reward = { gold, potion, relic, choices: [...choices] };
  state.combat = null;
  state.screen = 'reward';
  sfx.coin();
  draw();
  return true;
}

function gameOver() {
  syncHp();
  state.screen = 'gameover';
  state.combat = null;
  sfx.lose();
  draw();
}

function playCard(index, targetIdx = null) {
  const c = state.combat;
  if (!c || state.busy) return;
  const inst = c.hand[index];
  if (!inst) return;
  const card = resolveCard(inst);
  if (card.cost > c.energy) {
    state.message = `Not enough Energy for ${card.name} (costs ${card.cost}, you have ${c.energy}).`;
    draw();
    return;
  }
  if (card.type === 'attack' && !card.aoe && targetIdx == null) {
    state.selectedCard = state.selectedCard === index ? null : index;
    sfx.click();
    draw();
    return;
  }
  c.hand.splice(index, 1);
  c.energy -= card.cost;
  state.selectedCard = null;
  state.message = '';
  const events = applyCard(c, state.rng, inst, targetIdx);
  if (card.power || card.exhaust) c.exhaustPile.push(inst);
  else c.discardPile.push(inst);
  if (card.type === 'attack') (card.dmg >= 14 ? sfx.heavyHit : sfx.hit)();
  else if (card.power) sfx.power();
  else if (card.heal) sfx.heal();
  else if (card.block) sfx.block();
  else sfx.card();
  addFloats(events);
  syncHp();
  draw();
  setTimeout(() => checkVictory(), 420);
}

async function endTurn() {
  const c = state.combat;
  if (!c || state.busy) return;
  state.busy = true;
  state.selectedCard = null;
  state.message = '';
  c.discardPile.push(...c.hand);
  c.hand = [];
  // End-of-turn powers fire before the enemies move.
  for (const p of c.powers) {
    if (p.kind === 'undertow') {
      for (const e of c.enemies) if (e.hp > 0) e.brine += p.amt;
    }
    if (p.kind === 'keeper') {
      const events = [];
      for (const e of c.enemies) if (e.hp > 0) {
        const { lost } = dealDamage(e, p.amt);
        e.flash = 1;
        events.push({ at: e, text: `-${lost}`, kind: 'dmg' });
      }
      if (events.length) { addFloats(events); sfx.bell(); }
    }
  }
  decayStatuses(c.player);
  draw();
  if (checkVictory()) { state.busy = false; return; }
  await sleep(480);

  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    const upkeep = startOfTurnUpkeep(enemy, 0);
    if (upkeep.length) { addFloats(upkeep); draw(); await sleep(520); }
    if (enemy.hp <= 0) continue;
    const events = enemyAct(c, enemy);
    if (events.some((e) => e.kind === 'hurt')) sfx.hurt();
    else if (enemy.intent?.kind === 'attack') sfx.block();
    addFloats(events);
    decayStatuses(enemy);
    rollIntent(state.rng, enemy);
    syncHp();
    draw();
    await sleep(620);
    if (c.player.hp <= 0) { state.busy = false; return gameOver(); }
  }
  state.busy = false;
  if (!checkVictory()) startPlayerTurn();
}

function usePotion(index) {
  const run = state.run;
  const id = run.potions[index];
  if (!id) return;
  if (id === 'salve') {
    run.hp = Math.min(run.maxHp, run.hp + 12);
    if (state.combat) state.combat.player.hp = run.hp;
    sfx.heal();
  } else {
    if (!state.combat) { state.message = 'Potions (except Sea Salve) are for combat.'; draw(); return; }
    const c = state.combat;
    if (id === 'tonic') { c.energy += 2; addFloats([{ at: 'player', text: '+2 Energy', kind: 'energy' }]); }
    if (id === 'ward') { c.player.block += 12; addFloats([{ at: 'player', text: '+12 Block', kind: 'block' }]); sfx.block(); }
    if (id === 'bomb') {
      const events = [];
      for (const e of c.enemies) if (e.hp > 0) {
        const { lost } = dealDamage(e, 12);
        e.flash = 1;
        events.push({ at: e, text: `-${lost}`, kind: 'dmg' });
      }
      addFloats(events);
      sfx.heavyHit();
    }
  }
  run.potions.splice(index, 1);
  draw();
  setTimeout(() => checkVictory(), 420);
}

// ---------- rooms ----------
const EVENTS = [
  {
    title: 'The Drowned Library',
    story: 'Waterlogged charts drift past, one still legible: a shortcut, or a warning. The ink runs either way.',
    options: [
      { icon: 'map', title: 'Study the chart', text: 'Upgrade a random card in your deck.', apply() {
        const plain = state.run.deck.filter((c) => !c.up);
        if (plain.length) plain[Math.floor(state.rng() * plain.length)].up = true;
        return 'A card in your deck is upgraded.';
      } },
      { icon: 'coin', title: 'Salvage the brass fittings', text: 'Gain 60 gold. Lose 6 HP to the rusted edges.', apply() {
        state.run.gold += 60;
        state.run.hp = Math.max(1, state.run.hp - 6);
        return '+60 gold, −6 HP.';
      } },
      { icon: 'lantern', title: 'Leave it to the water', text: 'Heal 8 HP and climb on.', apply() {
        state.run.hp = Math.min(state.run.maxHp, state.run.hp + 8);
        return 'Healed 8 HP.';
      } },
    ],
  },
  {
    title: 'A Voice in the Pipe',
    story: 'Something knocks three times inside the speaking tube, then whispers your name — almost correctly.',
    options: [
      { icon: 'flask', title: 'Answer it', text: 'Gain a random potion and 30 gold. Gain a curse of unease: lose 4 HP.', apply() {
        if (state.run.potions.length < 3) state.run.potions.push(randomPotion());
        state.run.gold += 30;
        state.run.hp = Math.max(1, state.run.hp - 4);
        return 'A potion, +30 gold, −4 HP.';
      } },
      { icon: 'bell', title: 'Ring the fog bell', text: 'The knocking stops. Heal 10 HP.', apply() {
        state.run.hp = Math.min(state.run.maxHp, state.run.hp + 10);
        sfx.bell();
        return 'Silence. Healed 10 HP.';
      } },
    ],
  },
  {
    title: 'The Offering Bowl',
    story: 'A bronze bowl on the landing, full of old coins — and one relic that hums when your lantern nears.',
    options: [
      { icon: 'coin', title: 'Take the coins', text: 'Gain 75 gold.', apply() {
        state.run.gold += 75;
        return '+75 gold.';
      } },
      { icon: 'key', title: 'Take the relic', text: 'Gain a random relic. The bowl keeps your blood: lose 8 HP.', apply() {
        const relic = randomRelic();
        gainRelic(relic);
        state.run.hp = Math.max(1, state.run.hp - 8);
        return relic ? `Relic gained: ${RELICS[relic].name}. −8 HP.` : 'The bowl was empty after all. −8 HP.';
      } },
    ],
  },
];

function enterNode(id) {
  const run = state.run;
  const node = nodeById(run.map, id);
  if (!node) return;
  run.map.current = id;
  node.visited = true;
  run.floor = node.floor + 1;
  state.message = '';
  state.restMode = null;
  state.shopMode = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type === 'battle' ? 'battle' : node.type);
  } else if (node.type === 'rest') {
    state.screen = 'rest';
    draw();
  } else if (node.type === 'shop') {
    const cards = new Set();
    while (cards.size < 4) cards.add(rollRewardCard(false));
    state.shop = {
      cards: [...cards].map((cid) => ({
        id: cid, up: state.rng() < 0.25, sold: false,
        price: CARDS[cid].rarity === 'rare' ? 150 : CARDS[cid].rarity === 'uncommon' ? 95 : 55,
      })),
      relic: randomRelic(), relicPrice: 160, relicSold: false,
      potion: randomPotion(), potionPrice: 50, potionSold: false,
      removePrice: 75, removed: false,
    };
    state.screen = 'shop';
    draw();
  } else if (node.type === 'event') {
    state.event = EVENTS[Math.floor(state.rng() * EVENTS.length)];
    state.screen = 'event';
    draw();
  } else if (node.type === 'treasure') {
    const gold = 40 + Math.floor(state.rng() * 40);
    const relic = state.rng() < 0.75 ? randomRelic() : null;
    run.gold += gold;
    gainRelic(relic);
    state.treasure = { gold, relic };
    state.screen = 'treasure';
    sfx.coin();
    draw();
  } else {
    state.screen = 'map';
    draw();
  }
}

function backToMap() {
  state.screen = 'map';
  state.message = '';
  state.restMode = null;
  state.shopMode = null;
  draw();
}

// ---------- input ----------
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (state.overlay && ev.target.closest('.sheet') && !el?.dataset.action?.startsWith('overlay')) return;
  if (!el) return;
  const { action, i, id, what } = el.dataset;
  const run = state.run;
  switch (action) {
    case 'start-run': newRun(Math.floor(Math.random() * 90000) + 1000); sfx.bell(); break;
    case 'map-node': sfx.click(); enterNode(id); break;
    case 'card': playCard(Number(i)); break;
    case 'target':
      if (state.selectedCard != null) playCard(state.selectedCard, Number(i));
      break;
    case 'end-turn': endTurn(); break;
    case 'potion': usePotion(Number(i)); break;
    case 'overlay': state.overlay = what; sfx.click(); draw(); break;
    case 'overlay-close': state.overlay = null; draw(); break;
    case 'mute': state.muted = !state.muted; setMuted(state.muted); draw(); break;
    case 'reward-card': run.deck.push({ id: state.reward.choices[Number(i)], up: false }); sfx.card(); backToMap(); break;
    case 'reward-skip': backToMap(); break;
    case 'rest-heal':
      run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
      sfx.heal(); backToMap(); break;
    case 'rest-smith': state.restMode = 'upgrade'; draw(); break;
    case 'rest-back': state.restMode = null; draw(); break;
    case 'rest-upgrade': run.deck[Number(i)].up = true; sfx.power(); backToMap(); break;
    case 'shop-card': {
      const item = state.shop.cards[Number(i)];
      if (!item.sold && run.gold >= item.price) {
        run.gold -= item.price; item.sold = true;
        run.deck.push({ id: item.id, up: item.up }); sfx.coin();
      }
      draw(); break;
    }
    case 'shop-relic':
      if (run.gold >= state.shop.relicPrice) {
        run.gold -= state.shop.relicPrice;
        gainRelic(state.shop.relic);
        state.shop.relicSold = true; sfx.coin();
      }
      draw(); break;
    case 'shop-potion':
      if (run.gold >= state.shop.potionPrice && run.potions.length < 3) {
        run.gold -= state.shop.potionPrice;
        run.potions.push(state.shop.potion);
        state.shop.potionSold = true; sfx.coin();
      }
      draw(); break;
    case 'shop-remove':
      if (run.gold >= state.shop.removePrice) { state.shopMode = 'remove'; draw(); }
      break;
    case 'shop-remove-card':
      run.gold -= state.shop.removePrice;
      run.deck.splice(Number(i), 1);
      state.shop.removed = true;
      state.shopMode = null;
      sfx.card(); draw(); break;
    case 'event-choice':
      state.message = state.event.options[Number(i)].apply();
      draw(); break;
    case 'leave-room': backToMap(); break;
  }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    if (state.overlay) { state.overlay = null; draw(); }
    else if (state.selectedCard != null) { state.selectedCard = null; draw(); }
    return;
  }
  if (state.screen !== 'combat' || state.overlay) return;
  if (ev.key === ' ' || ev.key.toLowerCase() === 'e') { ev.preventDefault(); endTurn(); }
  const n = Number(ev.key);
  if (n >= 1 && n <= 9) playCard(n - 1);
});

// ---------- staged screenshot scenes (real renders of the real game) ----------
function stageShot(name, seed) {
  newRun(seed);
  const run = state.run;
  // Walk a believable path up the stair so visited/current read correctly.
  const walk = (floors) => {
    let node = nodeById(run.map, run.map.current);
    for (let f = 0; f < floors; f++) {
      const nextId = node.next[Math.floor(state.rng() * node.next.length)];
      node = nodeById(run.map, nextId);
      node.visited = true;
      run.map.current = node.id;
      run.floor = node.floor + 1;
    }
    return node;
  };
  if (name === 'map') {
    walk(6);
    run.deck.push({ id: 'cleave', up: false }, { id: 'lens', up: true }, { id: 'brine', up: false }, { id: 'bulwark', up: false });
    gainRelic('brasskey'); gainRelic('tideglass');
    run.gold = 214; run.hp = 58;
    state.screen = 'map';
    draw();
    return;
  }
  if (name === 'reward') {
    walk(4);
    run.gold = 187; run.hp = 51;
    gainRelic('ember');
    run.deck.push({ id: 'double', up: false }, { id: 'oilskin', up: true });
    state.reward = { gold: 84, potion: 'bomb', relic: 'shell', choices: ['maelstrom', 'lens', 'salt'] };
    gainRelic('shell');
    state.screen = 'reward';
    draw();
    return;
  }
  if (name === 'boss') {
    walk(12);
    run.floor = 13; run.hp = 47; run.gold = 96;
    run.deck.push(
      { id: 'beacon', up: true }, { id: 'lens', up: true }, { id: 'bulwark', up: false },
      { id: 'storm', up: false }, { id: 'heart', up: false }, { id: 'salt', up: true },
      { id: 'anchor', up: false }, { id: 'second', up: false },
    );
    gainRelic('lantern'); gainRelic('brasskey'); gainRelic('pearl');
    run.potions = ['bomb', 'ward'];
    startCombat('boss');
    const c = state.combat;
    c.turn = 4;
    c.hand = [{ id: 'beacon', up: true }, { id: 'bulwark', up: false }, { id: 'storm', up: false }, { id: 'salt', up: true }, { id: 'brace', up: true }];
    c.energy = 4; c.maxEnergy = 4;
    c.player.block = 11; c.player.str = 2;
    c.powers = [{ kind: 'lens', amt: 3, name: 'Polished Lens+', icon: 'lens' }, { kind: 'heart', amt: 1, name: 'Heart of the Lamp', icon: 'heart' }];
    c.enemies[0].hp = 121; c.enemies[0].vuln = 2; c.enemies[0].brine = 5;
    c.enemies[0].intent = { kind: 'attack', dmg: 8, hits: 3, label: 'Three Waves' };
    state.floats = [{ key: 'enemy-0', text: '-18', kind: 'dmg' }];
    state.message = 'Turn 4 — her intent: Three Waves, 8 × 3. Block, or end it now?';
    draw();
    return;
  }
  // combat (cover): mid-run, two enemies, full hand, everything readable.
  walk(5);
  run.floor = 6; run.hp = 59; run.gold = 163;
  run.deck.push(
    { id: 'cleave', up: false }, { id: 'lens', up: true }, { id: 'brine', up: false },
    { id: 'bulwark', up: false }, { id: 'double', up: true }, { id: 'bell', up: false },
  );
  gainRelic('brasskey'); gainRelic('ember'); gainRelic('tideglass');
  run.potions = ['tonic', 'bomb'];
  startCombat('battle');
  const c = state.combat;
  c.enemies = [spawnEnemy(state.rng, 'diver'), spawnEnemy(state.rng, 'jelly')];
  c.enemies[0].hp = 33; c.enemies[0].vuln = 2; c.enemies[0].brine = 4;
  c.enemies[0].intent = { kind: 'attack', dmg: 10, label: 'Wrench Swing' };
  c.enemies[1].hp = 21; c.enemies[1].weak = 1;
  c.enemies[1].intent = { kind: 'debuff', vuln: 2, label: 'Numbing Pulse' };
  c.turn = 3;
  c.hand = [
    { id: 'cleave', up: false }, { id: 'strike', up: true }, { id: 'bulwark', up: false },
    { id: 'brine', up: false }, { id: 'double', up: true },
  ];
  c.energy = 3; c.maxEnergy = 3;
  c.player.block = 8; c.player.str = 1;
  c.powers = [{ kind: 'lens', amt: 3, name: 'Polished Lens+', icon: 'lens' }];
  c.drawPile = shuffle(state.rng, run.deck.slice(0, 7));
  c.discardPile = run.deck.slice(7, 11);
  state.floats = [{ key: 'enemy-0', text: '-14', kind: 'dmg' }];
  state.message = 'Turn 3 — the Diver swings for 10. Your move, Keeper.';
  draw();
}

const shot = params.get('shot');
const seedParam = Number(params.get('seed')) || 7;
if (shot) {
  stageShot(shot, seedParam);
} else {
  state.seed = seedParam;
  state.rng = makeRng(seedParam);
  state.run = {
    hp: 80, maxHp: 80, gold: 99, deck: starterDeck(), relics: [], potions: ['tonic'],
    floor: 1, map: generateMap(makeRng(seedParam)), stats: { kills: 0, turns: 0 },
  };
  draw();
}

// Exposed for automated play-testing in a headless browser.
window.__sunkenStair = { state, newRun, enterNode, playCard, endTurn };
