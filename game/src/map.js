// map.js — generates the branching stair map for one run.
// 13 floors: floor 0 is the entry landing, floor 11 a rest landing,
// floor 12 the Mother of the Flood. Every other floor holds 3-4 rooms
// (battle / elite / event / rest / shop / treasure) wired to the floor
// above, so the player always chooses a road and can see what is coming.

export const NODE_META = {
  start:    { icon: 'lantern', label: 'Landing', color: '#ffd97a' },
  battle:   { icon: 'swords',  label: 'Battle',  color: '#e8e3d5' },
  elite:    { icon: 'skull',   label: 'Elite',   color: '#ff9d5c' },
  event:    { icon: 'question', label: 'Mystery', color: '#9fd8ff' },
  rest:     { icon: 'campfire', label: 'Rest',   color: '#a7e8a0' },
  shop:     { icon: 'coin',    label: 'Shop',    color: '#ffe27a' },
  treasure: { icon: 'chest',   label: 'Treasure', color: '#ffc46b' },
  boss:     { icon: 'crown',   label: 'BOSS',    color: '#ff6b6b' },
};

const FLOORS = 13;

function roomType(rng, floor) {
  if (floor === 1) return 'battle';
  if (floor === 6) return rng() < 0.5 ? 'treasure' : 'event';
  const roll = rng();
  if (floor >= 4 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'rest';
  if (roll < 0.52) return 'shop';
  if (roll < 0.58) return 'treasure';
  return 'battle';
}

export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    let count = 3 + Math.floor(rng() * 2); // 3-4 rooms
    if (f === 0 || f === FLOORS - 1) count = 1;
    if (f === FLOORS - 2) count = 2;
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type;
      if (f === 0) type = 'start';
      else if (f === FLOORS - 1) type = 'boss';
      else if (f === FLOORS - 2) type = 'rest';
      else type = roomType(rng, f);
      nodes.push({
        id: `f${f}n${i}`, floor: f, index: i, type,
        x: count === 1 ? 0.5 : 0.2 + (0.6 * i) / (count - 1) + (rng() - 0.5) * 0.05,
        next: [], visited: f === 0,
      });
    }
    floors.push(nodes);
  }
  // Wire each room to 1-2 rooms on the floor above (nearest by x).
  for (let f = 0; f < FLOORS - 1; f++) {
    const above = floors[f + 1];
    for (const node of floors[f]) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    // Guarantee every room above is reachable from somewhere.
    for (const up of above) {
      if (!floors[f].some((n) => n.next.includes(up.id))) {
        const nearest = [...floors[f]].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return { floors, current: 'f0n0' };
}

export function nodeById(map, id) {
  for (const floor of map.floors) for (const n of floor) if (n.id === id) return n;
  return null;
}

export function reachableNodes(map) {
  const cur = nodeById(map, map.current);
  return cur ? cur.next.map((id) => nodeById(map, id)) : [];
}
