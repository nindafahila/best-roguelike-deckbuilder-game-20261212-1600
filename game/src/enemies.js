// enemies.js — the drowned things that haunt the Sunken Stair.
// Each enemy has a move list; combat.js picks the next intent from it
// (weighted, never the same heavy move three times in a row) and the
// intent is shown above the enemy before it acts, so every turn is a plan.
// Move fields: kind attack|defend|buff|debuff|summon, dmg, hits, block,
// str (Strength gained), weak/vuln/brine applied to the player, label.

export const ENEMIES = {
  crab: {
    name: 'Barnacle Crab', art: 'crab', hp: [24, 30], tier: 1,
    moves: [
      { kind: 'attack', dmg: 7, w: 3, label: 'Claw Snap' },
      { kind: 'defend', block: 8, w: 2, label: 'Shell Up' },
      { kind: 'attack', dmg: 4, hits: 2, w: 2, label: 'Double Pinch' },
    ],
  },
  gull: {
    name: 'Grave Gull', art: 'gull', hp: [18, 24], tier: 1,
    moves: [
      { kind: 'attack', dmg: 6, w: 3, label: 'Peck' },
      { kind: 'debuff', weak: 2, w: 2, label: 'Shriek' },
      { kind: 'attack', dmg: 9, w: 1, label: 'Dive' },
    ],
  },
  eel: {
    name: 'Lantern Eel', art: 'eel', hp: [26, 34], tier: 1,
    moves: [
      { kind: 'attack', dmg: 8, w: 3, label: 'Bite' },
      { kind: 'buff', str: 2, w: 1, label: 'Charge Glow' },
      { kind: 'attack', dmg: 5, brine: 2, w: 2, label: 'Brine Spit' },
    ],
  },
  jelly: {
    name: 'Bell Jelly', art: 'jelly', hp: [20, 28], tier: 1,
    moves: [
      { kind: 'attack', dmg: 5, hits: 2, w: 3, label: 'Sting Lash' },
      { kind: 'debuff', vuln: 2, w: 2, label: 'Numbing Pulse' },
    ],
  },
  diver: {
    name: 'Hollow Diver', art: 'diver', hp: [38, 48], tier: 2,
    moves: [
      { kind: 'attack', dmg: 10, w: 3, label: 'Wrench Swing' },
      { kind: 'defend', block: 10, str: 1, w: 2, label: 'Brace & Wind' },
      { kind: 'attack', dmg: 7, hits: 2, w: 2, label: 'Hose Whip' },
    ],
  },
  choir: {
    name: 'Drowned Choir', art: 'choir', hp: [34, 44], tier: 2,
    moves: [
      { kind: 'debuff', weak: 2, vuln: 1, w: 2, label: 'Hymn of Salt' },
      { kind: 'attack', dmg: 9, w: 3, label: 'Siren Note' },
      { kind: 'buff', str: 3, w: 1, label: 'Crescendo' },
    ],
  },
  tortoise: {
    name: 'Reefback Tortoise', art: 'tortoise', hp: [52, 64], tier: 2,
    moves: [
      { kind: 'defend', block: 14, w: 2, label: 'Withdraw' },
      { kind: 'attack', dmg: 12, w: 3, label: 'Reef Slam' },
      { kind: 'attack', dmg: 8, weak: 1, w: 1, label: 'Mud Spray' },
    ],
  },
  angler: {
    name: 'Abbess Angler', art: 'angler', hp: [44, 54], tier: 2,
    moves: [
      { kind: 'attack', dmg: 11, w: 3, label: 'Lure & Lunge' },
      { kind: 'debuff', brine: 4, w: 2, label: 'Silt Breath' },
      { kind: 'attack', dmg: 6, hits: 3, w: 1, label: 'Teeth, Teeth, Teeth' },
    ],
  },
  // ---- elites ----
  keeper_ghost: {
    name: 'The Previous Keeper', art: 'ghost', hp: [82, 92], tier: 3, elite: true,
    moves: [
      { kind: 'attack', dmg: 13, w: 3, label: 'Lantern Arc' },
      { kind: 'buff', str: 2, block: 8, w: 2, label: 'Rekindle' },
      { kind: 'attack', dmg: 8, hits: 2, vuln: 1, w: 2, label: 'Twin Flames' },
      { kind: 'debuff', weak: 2, w: 1, label: 'Dim Your Light' },
    ],
  },
  leviathan_young: {
    name: 'Young Leviathan', art: 'leviathan', hp: [96, 110], tier: 3, elite: true,
    moves: [
      { kind: 'attack', dmg: 15, w: 3, label: 'Tail Sweep' },
      { kind: 'attack', dmg: 9, hits: 2, w: 2, label: 'Jaw Snap' },
      { kind: 'buff', str: 3, w: 1, label: 'Deep Breath' },
      { kind: 'defend', block: 16, w: 1, label: 'Coil' },
    ],
  },
  // ---- boss ----
  mother: {
    name: 'MOTHER OF THE FLOOD', art: 'mother', hp: [168, 168], tier: 4, boss: true,
    moves: [
      { kind: 'attack', dmg: 14, w: 3, label: 'Flood Slam' },
      { kind: 'attack', dmg: 8, hits: 3, w: 2, label: 'Three Waves' },
      { kind: 'debuff', weak: 2, vuln: 2, w: 2, label: 'The Water Remembers' },
      { kind: 'buff', str: 3, block: 12, w: 2, label: 'Rising Tide' },
      { kind: 'attack', dmg: 20, w: 1, label: 'Drown the Light' },
    ],
  },
};

// Encounter tables by map depth: lists of enemy-id groups.
export const ENCOUNTERS = {
  early: [['crab'], ['gull', 'gull'], ['eel'], ['jelly', 'crab'], ['gull', 'jelly']],
  mid: [['diver'], ['choir', 'gull'], ['tortoise'], ['angler'], ['eel', 'eel'], ['diver', 'jelly']],
  late: [['diver', 'choir'], ['tortoise', 'angler'], ['angler', 'eel'], ['choir', 'choir']],
  elite: [['keeper_ghost'], ['leviathan_young']],
  boss: [['mother']],
};

export function pickEncounter(rng, floor, kind) {
  if (kind === 'boss') return ENCOUNTERS.boss[0];
  if (kind === 'elite') return ENCOUNTERS.elite[Math.floor(rng() * ENCOUNTERS.elite.length)];
  const table = floor <= 3 ? ENCOUNTERS.early : floor <= 8 ? ENCOUNTERS.mid : ENCOUNTERS.late;
  return table[Math.floor(rng() * table.length)];
}
