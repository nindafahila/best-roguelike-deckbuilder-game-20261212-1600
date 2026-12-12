// combat.js — the turn engine: energy, hand, block, statuses, intents.
// Pure state transitions on the combat object main.js owns; rendering and
// animation live in render.js, sound in audio.js. Damage math:
//   attacker Strength adds, Weak cuts attack damage by 25%,
//   Vulnerable adds 50% to damage taken, Block absorbs before HP.
// Brine is poison: at the start of the victim's turn it deals its stacks
// in damage (ignoring Block), then drops by 1.

import { ENEMIES } from './enemies.js';
import { resolveCard } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function spawnEnemy(rng, id, floorScale = 0) {
  const def = ENEMIES[id];
  const hp = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1)) + floorScale;
  return {
    id, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, brine: 0,
    intent: null, lastMove: -1, moveStreak: 0, flash: 0,
  };
}

// Weighted intent pick; the same move at most twice in a row.
export function rollIntent(rng, enemy) {
  const moves = ENEMIES[enemy.id].moves;
  let total = 0;
  const weights = moves.map((m, i) => {
    const w = i === enemy.lastMove && enemy.moveStreak >= 2 ? 0 : m.w;
    total += w;
    return w;
  });
  let roll = rng() * total;
  let idx = 0;
  while (idx < moves.length - 1 && roll > weights[idx]) { roll -= weights[idx]; idx++; }
  enemy.moveStreak = idx === enemy.lastMove ? enemy.moveStreak + 1 : 1;
  enemy.lastMove = idx;
  enemy.intent = { ...moves[idx] };
  return enemy.intent;
}

// What an intent will actually do right now (Strength/Weak/Vulnerable in).
export function intentDamage(enemy, player) {
  const m = enemy.intent;
  if (!m || m.kind !== 'attack') return null;
  let dmg = m.dmg + enemy.str;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (player.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return { dmg, hits: m.hits ?? 1, total: dmg * (m.hits ?? 1) };
}

export function attackDamage(card, combat, target) {
  let dmg = (card.dmg ?? 0) + combat.player.str;
  for (const p of combat.powers) if (p.kind === 'lens') dmg += p.amt;
  if (combat.attacksThisTurn > 0 && combat.attacksThisTurn % 3 === 2 && combat.relics.includes('shell')) dmg += 6;
  if (combat.player.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (target && target.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

// Deal damage to an enemy or the player through Block. Returns HP lost.
export function dealDamage(victim, amount) {
  const blocked = Math.min(victim.block, amount);
  victim.block -= blocked;
  const lost = amount - blocked;
  victim.hp = Math.max(0, victim.hp - lost);
  return { lost, blocked };
}

export function drawCards(combat, rng, n) {
  const drawn = [];
  for (let i = 0; i < n; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = shuffle(rng, combat.discardPile);
      combat.discardPile = [];
      combat.log.push('Discard shuffled into the draw pile.');
    }
    if (combat.hand.length >= 10) break;
    const card = combat.drawPile.pop();
    combat.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

// Apply a played card's effects. `target` is an enemy index or null.
// Returns a list of floating-text events for render.js to animate.
export function applyCard(combat, rng, inst, targetIdx) {
  const card = resolveCard(inst);
  const events = [];
  const targets = card.aoe
    ? combat.enemies.filter((e) => e.hp > 0)
    : targetIdx != null && combat.enemies[targetIdx]?.hp > 0
      ? [combat.enemies[targetIdx]]
      : [];
  if (card.type === 'attack') combat.attacksThisTurn++;

  if (card.dmg) {
    for (const enemy of targets) {
      for (let h = 0; h < (card.hits ?? 1); h++) {
        if (enemy.hp <= 0) break;
        const dmg = attackDamage(card, combat, enemy);
        const { lost, blocked } = dealDamage(enemy, dmg);
        enemy.flash = 1;
        events.push({ at: enemy, text: blocked && !lost ? 'Blocked' : `-${lost}`, kind: 'dmg' });
      }
    }
  }
  for (const enemy of targets) {
    if (card.vuln) { enemy.vuln += card.vuln; events.push({ at: enemy, text: `Vulnerable ${enemy.vuln}`, kind: 'debuff' }); }
    if (card.weak) { enemy.weak += card.weak; events.push({ at: enemy, text: `Weak ${enemy.weak}`, kind: 'debuff' }); }
    if (card.brine) { enemy.brine += card.brine; events.push({ at: enemy, text: `Brine ${enemy.brine}`, kind: 'brine' }); }
  }
  if (!card.aoe && !card.dmg && (card.vuln || card.weak || card.brine) && targets.length === 0) {
    // A targeted debuff with no living target fizzles (shouldn't happen:
    // the UI requires a target), kept for safety.
  }
  const p = combat.player;
  if (card.block) {
    const gained = card.block + p.dex;
    p.block += gained;
    events.push({ at: 'player', text: `+${gained} Block`, kind: 'block' });
  }
  if (card.str) { p.str += card.str; events.push({ at: 'player', text: `+${card.str} Strength`, kind: 'buff' }); }
  if (card.dex) { p.dex += card.dex; events.push({ at: 'player', text: `+${card.dex} Dexterity`, kind: 'buff' }); }
  if (card.selfVuln) { p.vuln += card.selfVuln; events.push({ at: 'player', text: `Vulnerable ${p.vuln}`, kind: 'debuff' }); }
  if (card.heal) {
    const healed = Math.min(card.heal, p.maxHp - p.hp);
    p.hp += healed;
    events.push({ at: 'player', text: `+${healed} HP`, kind: 'heal' });
  }
  if (card.energy) {
    combat.energy += card.energy;
    events.push({ at: 'player', text: `+${card.energy} Energy`, kind: 'energy' });
  }
  if (card.draw) drawCards(combat, rng, card.draw);
  if (card.power) {
    const amt = card.powerAmt ?? { lens: 2, barnacle: 3, undertow: 2, keeper: 6, heart: 1 }[card.power] ?? 1;
    combat.powers.push({ kind: card.power, amt, name: card.name, icon: card.icon });
    events.push({ at: 'player', text: card.name, kind: 'buff' });
  }
  combat.log.push(`Played ${card.name}.`);
  return events;
}

// One enemy acts on its intent. Returns floating-text events.
export function enemyAct(combat, enemy) {
  const events = [];
  const m = enemy.intent;
  const p = combat.player;
  if (!m || enemy.hp <= 0) return events;
  if (m.kind === 'attack') {
    for (let h = 0; h < (m.hits ?? 1); h++) {
      let dmg = m.dmg + enemy.str;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (p.vuln > 0) dmg = Math.floor(dmg * 1.5);
      const { lost, blocked } = dealDamage(p, Math.max(0, dmg));
      events.push({ at: 'player', text: blocked && !lost ? 'Blocked' : `-${lost}`, kind: lost ? 'hurt' : 'block' });
      if (p.hp <= 0) break;
    }
    if (m.weak) { p.weak += m.weak; events.push({ at: 'player', text: `Weak ${p.weak}`, kind: 'debuff' }); }
    if (m.vuln) { p.vuln += m.vuln; events.push({ at: 'player', text: `Vulnerable ${p.vuln}`, kind: 'debuff' }); }
    if (m.brine) { p.brine += m.brine; events.push({ at: 'player', text: `Brine ${p.brine}`, kind: 'brine' }); }
  } else if (m.kind === 'defend') {
    enemy.block += m.block ?? 0;
    if (m.str) enemy.str += m.str;
    events.push({ at: enemy, text: `+${m.block} Block`, kind: 'block' });
  } else if (m.kind === 'buff') {
    if (m.str) { enemy.str += m.str; events.push({ at: enemy, text: `+${m.str} Strength`, kind: 'buff' }); }
    if (m.block) { enemy.block += m.block; events.push({ at: enemy, text: `+${m.block} Block`, kind: 'block' }); }
  } else if (m.kind === 'debuff') {
    if (m.weak) { p.weak += m.weak; events.push({ at: 'player', text: `Weak ${p.weak}`, kind: 'debuff' }); }
    if (m.vuln) { p.vuln += m.vuln; events.push({ at: 'player', text: `Vulnerable ${p.vuln}`, kind: 'debuff' }); }
    if (m.brine) { p.brine += m.brine; events.push({ at: 'player', text: `Brine ${p.brine}`, kind: 'brine' }); }
  }
  combat.log.push(`${enemy.name}: ${m.label}.`);
  return events;
}

// Start-of-turn upkeep for a combatant: Brine ticks, Block falls away.
export function startOfTurnUpkeep(combatant, keepBlock = 0) {
  const events = [];
  if (combatant.brine > 0 && combatant.hp > 0) {
    combatant.hp = Math.max(0, combatant.hp - combatant.brine);
    events.push({ at: combatant, text: `Brine -${combatant.brine}`, kind: 'brine' });
    combatant.brine = Math.max(0, combatant.brine - 1);
  }
  combatant.block = Math.min(combatant.block, keepBlock);
  return events;
}

export function decayStatuses(combatant) {
  combatant.vuln = Math.max(0, combatant.vuln - 1);
  combatant.weak = Math.max(0, combatant.weak - 1);
}
