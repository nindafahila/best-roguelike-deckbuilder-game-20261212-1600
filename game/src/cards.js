// cards.js — the card pool, relics and potions of Sunken Stair Relics.
// Every card is plain data; combat.js interprets the effect fields:
//   dmg/hits  damage per hit and how many hits (target: one enemy, or all if aoe)
//   block     Block gained this turn      draw   cards drawn
//   energy    Energy gained               heal   HP restored
//   vuln/weak/brine  status stacks on the target (or all enemies if aoe)
//   str/dex   permanent Strength / Dexterity for this combat
//   selfVuln  Vulnerable on yourself      exhaust  card leaves the combat
//   power     stays in play as a passive (see POWERS in combat.js)
// `up` is the upgraded version's field overrides; names gain a "+".

export const CARDS = {
  // ---- starter deck ----
  strike:    { name: 'Lantern Strike', cost: 1, type: 'attack', rarity: 'starter', icon: 'flame', dmg: 6,
               text: 'Deal 6 damage.', up: { dmg: 9, text: 'Deal 9 damage.' } },
  brace:     { name: 'Brace the Rail', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield', block: 5,
               text: 'Gain 5 Block.', up: { block: 8, text: 'Gain 8 Block.' } },
  flare:     { name: 'Signal Flare', cost: 2, type: 'attack', rarity: 'starter', icon: 'burst', dmg: 10, vuln: 2,
               text: 'Deal 10 damage. Apply 2 Vulnerable.', up: { dmg: 13, vuln: 3, text: 'Deal 13 damage. Apply 3 Vulnerable.' } },

  // ---- common attacks ----
  hook:      { name: 'Gaff Hook', cost: 1, type: 'attack', rarity: 'common', icon: 'hook', dmg: 7, weak: 1,
               text: 'Deal 7 damage. Apply 1 Weak.', up: { dmg: 10, text: 'Deal 10 damage. Apply 1 Weak.' } },
  splash:    { name: 'Bucket Splash', cost: 1, type: 'attack', rarity: 'common', icon: 'drop', dmg: 4, aoe: true, weak: 1,
               text: 'Deal 4 damage to ALL enemies. Apply 1 Weak to all.', up: { dmg: 6, text: 'Deal 6 damage to ALL enemies. Apply 1 Weak to all.' } },
  double:    { name: 'Twin Oars', cost: 1, type: 'attack', rarity: 'common', icon: 'oar', dmg: 4, hits: 2,
               text: 'Deal 4 damage twice.', up: { dmg: 6, text: 'Deal 6 damage twice.' } },
  brine:     { name: 'Brine Flask', cost: 1, type: 'attack', rarity: 'common', icon: 'flask', dmg: 3, brine: 4,
               text: 'Deal 3 damage. Apply 4 Brine.', up: { brine: 7, text: 'Deal 3 damage. Apply 7 Brine.' } },
  shove:     { name: 'Shove Overboard', cost: 0, type: 'attack', rarity: 'common', icon: 'wave', dmg: 4,
               text: 'Deal 4 damage.', up: { dmg: 7, text: 'Deal 7 damage.' } },
  harpoon:   { name: 'Harpoon Cast', cost: 2, type: 'attack', rarity: 'common', icon: 'spear', dmg: 14,
               text: 'Deal 14 damage.', up: { dmg: 19, text: 'Deal 19 damage.' } },
  net:       { name: 'Weighted Net', cost: 1, type: 'attack', rarity: 'common', icon: 'net', dmg: 5, vuln: 2,
               text: 'Deal 5 damage. Apply 2 Vulnerable.', up: { dmg: 8, vuln: 3, text: 'Deal 8 damage. Apply 3 Vulnerable.' } },

  // ---- common skills ----
  oilskin:   { name: 'Oilskin Coat', cost: 1, type: 'skill', rarity: 'common', icon: 'coat', block: 8,
               text: 'Gain 8 Block.', up: { block: 12, text: 'Gain 12 Block.' } },
  charts:    { name: 'Read the Charts', cost: 1, type: 'skill', rarity: 'common', icon: 'map', draw: 2,
               text: 'Draw 2 cards.', up: { draw: 3, text: 'Draw 3 cards.' } },
  trim:      { name: 'Trim the Wick', cost: 0, type: 'skill', rarity: 'common', icon: 'wick', energy: 1, exhaust: true,
               text: 'Gain 1 Energy. Exhaust.', up: { energy: 2, text: 'Gain 2 Energy. Exhaust.' } },
  lampoil:   { name: 'Lamp Oil', cost: 1, type: 'skill', rarity: 'common', icon: 'oil', block: 4, draw: 1,
               text: 'Gain 4 Block. Draw 1 card.', up: { block: 7, text: 'Gain 7 Block. Draw 1 card.' } },
  bell:      { name: 'Fog Bell', cost: 1, type: 'skill', rarity: 'common', icon: 'bell', weak: 2, aoe: true,
               text: 'Apply 2 Weak to ALL enemies.', up: { weak: 3, text: 'Apply 3 Weak to ALL enemies.' } },
  anchor:    { name: 'Drop Anchor', cost: 2, type: 'skill', rarity: 'common', icon: 'anchor', block: 14,
               text: 'Gain 14 Block.', up: { block: 19, text: 'Gain 19 Block.' } },
  tea:       { name: 'Keeper\u2019s Tea', cost: 1, type: 'skill', rarity: 'common', icon: 'cup', heal: 5, exhaust: true,
               text: 'Heal 5 HP. Exhaust.', up: { heal: 9, text: 'Heal 9 HP. Exhaust.' } },

  // ---- uncommon ----
  cleave:    { name: 'Sweeping Beam', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'beam', dmg: 11, aoe: true,
               text: 'Deal 11 damage to ALL enemies.', up: { dmg: 15, text: 'Deal 15 damage to ALL enemies.' } },
  riptide:   { name: 'Riptide', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'swirl', dmg: 6, draw: 1,
               text: 'Deal 6 damage. Draw 1 card.', up: { dmg: 9, text: 'Deal 9 damage. Draw 1 card.' } },
  storm:     { name: 'Glass Storm', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'storm', dmg: 3, hits: 4,
               text: 'Deal 3 damage 4 times.', up: { dmg: 4, text: 'Deal 4 damage 4 times.' } },
  salt:      { name: 'Salt the Wound', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'salt', dmg: 5, brine: 3, vuln: 1,
               text: 'Deal 5 damage. Apply 3 Brine and 1 Vulnerable.', up: { dmg: 7, brine: 5, text: 'Deal 7 damage. Apply 5 Brine and 1 Vulnerable.' } },
  bulwark:   { name: 'Tidewall', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'wall', block: 11, draw: 1,
               text: 'Gain 11 Block. Draw 1 card.', up: { block: 15, text: 'Gain 15 Block. Draw 1 card.' } },
  focus:     { name: 'Steady Hand', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'hand', str: 2, exhaust: true,
               text: 'Gain 2 Strength. Exhaust.', up: { str: 3, text: 'Gain 3 Strength. Exhaust.' } },
  footing:   { name: 'Sure Footing', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'boot', dex: 2, exhaust: true,
               text: 'Gain 2 Dexterity. Exhaust.', up: { dex: 3, text: 'Gain 3 Dexterity. Exhaust.' } },
  second:    { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wind', draw: 2, energy: 1, exhaust: true,
               text: 'Draw 2 cards. Gain 1 Energy. Exhaust.', up: { draw: 3, text: 'Draw 3 cards. Gain 1 Energy. Exhaust.' } },
  lens:      { name: 'Polished Lens', cost: 1, type: 'power', rarity: 'uncommon', icon: 'lens', power: 'lens',
               text: 'Power: your Attacks deal +2 damage.', up: { text: 'Power: your Attacks deal +3 damage.', powerAmt: 3 } },
  barnacle:  { name: 'Barnacle Skin', cost: 1, type: 'power', rarity: 'uncommon', icon: 'shell', power: 'barnacle',
               text: 'Power: gain 3 Block at the start of your turn.', up: { text: 'Power: gain 5 Block at the start of your turn.', powerAmt: 5 } },
  undertow:  { name: 'Undertow', cost: 1, type: 'power', rarity: 'uncommon', icon: 'undertow', power: 'undertow',
               text: 'Power: at end of turn, apply 2 Brine to ALL enemies.', up: { text: 'Power: at end of turn, apply 3 Brine to ALL enemies.', powerAmt: 3 } },

  // ---- rare ----
  beacon:    { name: 'Beacon Blast', cost: 3, type: 'attack', rarity: 'rare', icon: 'beacon', dmg: 24, vuln: 2,
               text: 'Deal 24 damage. Apply 2 Vulnerable.', up: { dmg: 32, text: 'Deal 32 damage. Apply 2 Vulnerable.' } },
  maelstrom: { name: 'Maelstrom', cost: 3, type: 'attack', rarity: 'rare', icon: 'maelstrom', dmg: 9, hits: 2, aoe: true,
               text: 'Deal 9 damage to ALL enemies twice.', up: { dmg: 12, text: 'Deal 12 damage to ALL enemies twice.' } },
  leviathan: { name: 'Leviathan\u2019s Tooth', cost: 2, type: 'attack', rarity: 'rare', icon: 'tooth', dmg: 18, heal: 4,
               text: 'Deal 18 damage. Heal 4 HP.', up: { dmg: 24, heal: 6, text: 'Deal 24 damage. Heal 6 HP.' } },
  still:     { name: 'The Still Hour', cost: 2, type: 'skill', rarity: 'rare', icon: 'hour', draw: 3, energy: 2, exhaust: true,
               text: 'Draw 3 cards. Gain 2 Energy. Exhaust.', up: { cost: 1, text: 'Draw 3 cards. Gain 2 Energy. Exhaust.' } },
  heart:     { name: 'Heart of the Lamp', cost: 2, type: 'power', rarity: 'rare', icon: 'heart', power: 'heart',
               text: 'Power: gain 1 extra Energy each turn.', up: { cost: 1, text: 'Power: gain 1 extra Energy each turn.' } },
  keeper:    { name: 'Keeper\u2019s Oath', cost: 2, type: 'power', rarity: 'rare', icon: 'oath', power: 'keeper',
               text: 'Power: at end of turn, deal 6 damage to ALL enemies.', up: { text: 'Power: at end of turn, deal 9 damage to ALL enemies.', powerAmt: 9 } },
  drowned:   { name: 'Drowned Crown', cost: 1, type: 'skill', rarity: 'rare', icon: 'crown', str: 3, dex: 2, selfVuln: 2, exhaust: true,
               text: 'Gain 3 Strength and 2 Dexterity. Gain 2 Vulnerable. Exhaust.',
               up: { str: 4, dex: 3, text: 'Gain 4 Strength and 3 Dexterity. Gain 2 Vulnerable. Exhaust.' } },
};

// A card instance in a deck: { id, up } — resolveCard flattens its fields.
export function resolveCard(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return { ...base, id: inst.id, up: false };
  return { ...base, ...base.up, id: inst.id, up: true, name: base.name + '+' };
}

export function starterDeck() {
  return [
    ...Array.from({ length: 5 }, () => ({ id: 'strike', up: false })),
    ...Array.from({ length: 4 }, () => ({ id: 'brace', up: false })),
    { id: 'flare', up: false },
  ];
}

// Reward pools by rarity (starter cards are never offered).
export const POOL = { common: [], uncommon: [], rare: [] };
for (const [id, c] of Object.entries(CARDS)) {
  if (POOL[c.rarity]) POOL[c.rarity].push(id);
}

// Relics: passive treasures from elites, chests and the shop.
export const RELICS = {
  brasskey:  { name: 'Brass Stair Key', icon: 'key',   text: 'Start each combat with 6 Block.' },
  tideglass: { name: 'Tide Glass',      icon: 'glass', text: 'Draw 1 extra card on turn 1.' },
  ember:     { name: 'Banked Ember',    icon: 'ember', text: 'Start each combat with 1 Strength.' },
  pearl:     { name: 'Mourning Pearl',  icon: 'pearl', text: 'Heal 4 HP after each combat.' },
  compass:   { name: 'Drowned Compass', icon: 'compass', text: 'Gain 25% more gold.' },
  wick:      { name: 'Everwick',        icon: 'wick',  text: 'Gain 1 Energy on turn 1.' },
  shell:     { name: 'Conch of Echoes', icon: 'conch', text: 'Every 3rd Attack each turn deals +6 damage.' },
  anchorite: { name: 'Anchorite\u2019s Chain', icon: 'chain', text: 'Block is not removed at end of turn (max 20 kept).' },
  lantern:   { name: 'Second Lantern',  icon: 'lantern', text: '+1 max Energy.' },
  heart2:    { name: 'Salt Heart',      icon: 'heart', text: '+12 max HP. Heal 12 now.' },
};

// Potions: one-click combat consumables, hold up to 3.
export const POTIONS = {
  tonic:  { name: 'Ember Tonic', icon: 'flask', text: 'Gain 2 Energy.' },
  salve:  { name: 'Sea Salve',   icon: 'salve', text: 'Heal 12 HP.' },
  bomb:   { name: 'Powder Keg',  icon: 'keg',   text: 'Deal 12 damage to ALL enemies.' },
  ward:   { name: 'Ward Draught', icon: 'shield', text: 'Gain 12 Block.' },
};
