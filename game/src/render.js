// render.js — turns game state into the screen: title, stair map, combat
// (hand, energy orb, enemy intents, mini-map rail), rewards, rest, shop,
// events, and the deck/pile/help overlays. Pure string building; main.js
// owns state and every click arrives there via data-action attributes.

import { resolveCard, RELICS, POTIONS } from './cards.js';
import { NODE_META, nodeById, reachableNodes } from './map.js';
import { intentDamage } from './combat.js';
import { icon, creature } from './art.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(inst, attrs = '', extraClass = '', keyHint = null) {
  const c = resolveCard(inst);
  return `<div class="card type-${c.type} rarity-${c.rarity} ${extraClass}" ${attrs} title="${esc(c.name)} — ${esc(c.text)}">
    <div class="cost">${c.cost}</div>
    <div class="card-name">${esc(c.name)}</div>
    <div class="card-art">${icon(c.icon, 52)}</div>
    <div class="card-type">${c.type} · ${c.rarity}</div>
    <div class="card-text">${esc(c.text)}</div>
    ${keyHint ? `<div class="card-key">${keyHint}</div>` : ''}
  </div>`;
}

function backdrop() {
  let motes = '';
  for (let i = 0; i < 16; i++) {
    const left = (i * 61) % 100, top = 18 + ((i * 37) % 62), delay = (i % 7) * 1.3;
    motes += `<span class="mote" style="left:${left}%;top:${top}%;animation-delay:${delay}s"></span>`;
  }
  return `<div class="backdrop">
    <div class="arch" style="left:4%"></div><div class="arch" style="left:38%"></div><div class="arch" style="right:4%"></div>
    <div class="water"></div>${motes}</div>`;
}

function topbar(state) {
  const run = state.run;
  const relics = run.relics.map((id) =>
    `<span class="relic-chip" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${icon(RELICS[id].icon, 20)}</span>`).join('');
  const potions = [0, 1, 2].map((i) => {
    const p = run.potions[i];
    return p
      ? `<button class="potion-btn" data-action="potion" data-i="${i}" title="${esc(POTIONS[p].name)} — ${esc(POTIONS[p].text)} (click to use)">${icon(POTIONS[p].icon, 21)}</button>`
      : `<span class="potion-btn potion-empty" title="Empty potion slot">${icon('flask', 21)}</span>`;
  }).join('');
  return `<header class="topbar">
    <span class="brand">${icon('lantern', 22)} SUNKEN STAIR RELICS</span>
    <span class="stat hp-stat">${icon('heart', 20)} ${run.hp}/${run.maxHp} HP</span>
    <span class="stat gold-stat">${icon('coin', 20)} ${run.gold} gold</span>
    <span class="stat">${icon('map', 20)} Floor ${run.floor}/13</span>
    <span class="relic-row">${relics}</span>
    <span class="spacer"></span>
    ${potions}
    <button class="bar-btn" data-action="overlay" data-what="deck">${icon('deck', 18)} Deck (${run.deck.length})</button>
    <button class="bar-btn" data-action="overlay" data-what="help">? Help</button>
    <button class="bar-btn" data-action="mute" title="Toggle sound">${icon(state.muted ? 'mute' : 'music', 18)}</button>
  </header>`;
}

function statusChips(c, isPlayer = false) {
  const chips = [];
  if (c.str) chips.push(`<span class="status-chip st-str">Strength ${c.str}</span>`);
  if (isPlayer && c.dex) chips.push(`<span class="status-chip st-dex">Dexterity ${c.dex}</span>`);
  if (c.vuln) chips.push(`<span class="status-chip st-vuln">Vulnerable ${c.vuln}</span>`);
  if (c.weak) chips.push(`<span class="status-chip st-weak">Weak ${c.weak}</span>`);
  if (c.brine) chips.push(`<span class="status-chip st-brine">Brine ${c.brine}</span>`);
  return chips.join('');
}

function floatsHtml(state, key) {
  return state.floats.filter((f) => f.key === key)
    .map((f, i) => `<span class="float-text ${f.kind}" style="top:${20 + i * 13}%">${esc(f.text)}</span>`).join('');
}

function intentHtml(enemy, player) {
  const m = enemy.intent;
  if (!m) return '';
  let main = '', cls = m.kind;
  if (m.kind === 'attack') {
    const d = intentDamage(enemy, player);
    main = `${icon('swords', 24)} ${d.dmg}${d.hits > 1 ? ` × ${d.hits}` : ''}`;
    if (m.weak || m.vuln || m.brine) main += ` <span class="intent-label">+${m.weak ? 'Weak' : m.vuln ? 'Vuln' : 'Brine'}</span>`;
  } else if (m.kind === 'defend') {
    main = `${icon('shield', 24)} ${m.block}${m.str ? ` · +${m.str} Str` : ''}`;
  } else if (m.kind === 'buff') {
    main = `${icon('up', 24)} +${m.str ?? 0} Strength${m.block ? ` · ${m.block} Block` : ''}`;
  } else {
    const parts = [];
    if (m.weak) parts.push(`${m.weak} Weak`);
    if (m.vuln) parts.push(`${m.vuln} Vulnerable`);
    if (m.brine) parts.push(`${m.brine} Brine`);
    main = `${icon('bell', 24)} ${parts.join(' · ')}`;
  }
  return `<div><span class="intent ${cls}" title="Intent: ${esc(m.label)}">${main}<span class="intent-label">${esc(m.label)}</span></span></div>
          <div class="intent-arrow">▼ intent</div>`;
}

function stairRail(state) {
  const map = state.run.map;
  const nextIds = new Set(reachableNodes(map).map((n) => n.id));
  let rows = '';
  for (let f = map.floors.length - 1; f >= 0; f--) {
    const dots = map.floors[f].map((n) => {
      const meta = NODE_META[n.type];
      const cls = ['rail-dot', n.type === 'boss' ? 'boss-dot' : '',
        n.id === map.current ? 'current' : n.visited ? 'visited' : '',
        nextIds.has(n.id) ? 'next' : ''].join(' ');
      return `<span class="${cls}" style="background:${meta.color}" title="Floor ${f + 1}: ${meta.label}">${icon(meta.icon, n.type === 'boss' ? 17 : 10)}</span>`;
    }).join('');
    rows += `<div class="rail-floor">${dots}</div>`;
    if (f > 0) rows += '<div class="rail-line"></div>';
  }
  return `<aside class="stair-rail panel"><div class="rail-title">THE STAIR<br>▲ BOSS</div>${rows}</aside>`;
}

function combatScreen(state) {
  const c = state.combat;
  const p = c.player;
  const selected = state.selectedCard != null ? resolveCard(c.hand[state.selectedCard]) : null;
  const targeting = selected && selected.type === 'attack' && !selected.aoe;
  const enemies = c.enemies.map((e, i) => {
    const pct = Math.max(0, (e.hp / e.maxHp) * 100);
    return `<div class="enemy ${e.hp <= 0 ? 'dead' : ''} ${targeting && e.hp > 0 ? 'targetable' : ''} ${e.flash ? 'flash' : ''}"
        ${targeting && e.hp > 0 ? `data-action="target" data-i="${i}"` : ''}>
      ${e.hp > 0 ? intentHtml(e, p) : '<div class="intent-arrow">defeated</div>'}
      ${creature(e.art)}
      ${e.block > 0 ? `<div class="block-badge" title="Block">${e.block}</div>` : ''}
      <div class="combatant-name ${e.boss ? 'boss' : e.elite ? 'elite' : ''}">${esc(e.name)}</div>
      <div class="hpbar"><div class="fill" style="transform:scaleX(${pct / 100})"></div><div class="hp-text">${e.hp} / ${e.maxHp} HP</div></div>
      <div class="status-row">${statusChips(e)}</div>
      <div class="floats">${floatsHtml(state, `enemy-${i}`)}</div>
    </div>`;
  }).join('');

  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const card = resolveCard(inst);
    const tilt = n > 1 ? (i - (n - 1) / 2) * 3.2 : 0;
    const lift = Math.abs(i - (n - 1) / 2) * 4;
    const cls = `${card.cost > c.energy ? 'unaffordable' : ''} ${state.selectedCard === i ? 'selected' : ''}`;
    return `<div style="--tilt:${tilt}deg;--lift:${lift}px;display:contents">` +
      cardHtml(inst, `data-action="card" data-i="${i}" style="--tilt:${tilt}deg;--lift:${lift}px"`, cls, i + 1) + '</div>';
  }).join('');

  const powers = c.powers.map((pw) =>
    `<span class="status-chip st-power" title="Power in play">${icon(pw.icon, 14)} ${esc(pw.name)}</span>`).join('');
  const banner = targeting
    ? `<b>Choose a target</b> for ${esc(selected.name)} — click an enemy (Esc to cancel)`
    : state.message || `Turn ${c.turn} — play cards, then End Turn. Enemy intents show what hits you next.`;

  return `${topbar(state)}
  <div class="stage"><div class="combat">
    <div class="arena">
      <div class="turn-banner">${banner}</div>
      <div class="keeper-side">
        ${creature('keeper')}
        ${p.block > 0 ? `<div class="block-badge" title="Block">${p.block}</div>` : ''}
        <div class="combatant-name">Wren, the Keeper</div>
        <div class="hpbar player"><div class="fill" style="transform:scaleX(${Math.max(0, p.hp / p.maxHp)})"></div><div class="hp-text">${p.hp} / ${p.maxHp} HP</div></div>
        <div class="status-row">${statusChips(p, true)}${powers}</div>
        <div class="floats">${floatsHtml(state, 'player')}</div>
      </div>
      <div class="enemy-side">${enemies}</div>
    </div>
    ${stairRail(state)}
  </div></div>
  <div class="hand-zone">
    <div class="energy-orb" title="Energy: spend it to play cards; refills each turn">
      <span class="energy-num">${c.energy}/${c.maxEnergy}</span><span class="energy-word">ENERGY</span>
    </div>
    <button class="pile" data-action="overlay" data-what="draw" title="Draw pile — click to inspect">
      <span class="pile-stack">${icon('deck', 30)}<span class="pile-count">${c.drawPile.length}</span></span>
      <span class="pile-label">DRAW PILE</span>
    </button>
    <div class="hand">${hand || '<div style="font-size:19px;font-style:italic;padding-bottom:70px">Hand empty — End Turn to draw again.</div>'}</div>
    <button class="pile discard" data-action="overlay" data-what="discard" title="Discard pile — click to inspect">
      <span class="pile-stack">${icon('discard', 30)}<span class="pile-count">${c.discardPile.length}</span></span>
      <span class="pile-label">DISCARD</span>
    </button>
    <button class="end-turn" data-action="end-turn">End Turn<br><small style="font-size:14px;font-weight:normal">Space</small></button>
  </div>`;
}

function mapScreen(state) {
  const map = state.run.map;
  const nextIds = new Set(reachableNodes(map).map((n) => n.id));
  const y = (f) => 94 - (f / (map.floors.length - 1)) * 88; // boss at top
  let edges = '', nodes = '';
  for (const floor of map.floors) for (const node of floor) {
    for (const nid of node.next) {
      const up = nodeById(map, nid);
      const lit = node.id === map.current;
      edges += `<line x1="${node.x * 100}" y1="${y(node.floor)}" x2="${up.x * 100}" y2="${y(up.floor)}"
        stroke="${lit ? '#ffd97a' : 'rgba(200,220,230,.34)'}" stroke-width="${lit ? 0.55 : 0.32}" stroke-dasharray="${lit ? '' : '1.2 1'}"/>`;
    }
  }
  for (const floor of map.floors) for (const node of floor) {
    const meta = NODE_META[node.type];
    const reachable = nextIds.has(node.id);
    const cls = ['map-node', `${node.type}-node`,
      node.id === map.current ? 'current' : node.visited ? 'visited' : '',
      reachable ? 'reachable' : ''].join(' ');
    nodes += `<div class="${cls}" style="left:${node.x * 100}%;top:${y(node.floor)}%"
        ${reachable ? `data-action="map-node" data-id="${node.id}"` : ''}
        title="Floor ${node.floor + 1}: ${meta.label}${reachable ? ' — click to enter' : ''}">
      ${icon(meta.icon, node.type === 'boss' ? 38 : 25)}
      <span class="node-label">${node.type === 'boss' ? 'MOTHER OF THE FLOOD' : meta.label}</span>
    </div>`;
  }
  const legend = ['battle', 'elite', 'event', 'rest', 'shop', 'treasure', 'boss'].map((t) =>
    `<div><span class="dot" style="background:${NODE_META[t].color}">${icon(NODE_META[t].icon, 15)}</span>${NODE_META[t].label}</div>`).join('');
  return `${topbar(state)}
  <div class="map-screen">
    <div class="map-board panel">
      <svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
    </div>
    <aside class="map-side panel">
      <h2>The Sunken Stair</h2>
      <p>The lighthouse drowned a century ago, but its lamp still burns at the bottom of the stair.
         Descend room by room, build your deck from what the water gives up, and face the
         <b style="color:#ff9d9d">Mother of the Flood</b> at the top landing. Death ends the run — the stair rearranges itself every time.</p>
      <p><b style="color:#ffd97a">Click a glowing room</b> to climb. Elites guard relics; rests heal or upgrade a card.</p>
      <div class="legend">${legend}</div>
      <p>Deck: <b>${state.run.deck.length} cards</b> · Relics: <b>${state.run.relics.length}</b> · Potions: <b>${state.run.potions.length}/3</b></p>
      <button class="ghost-btn" data-action="overlay" data-what="deck">${icon('deck', 18)} Inspect deck</button>
    </aside>
  </div>`;
}

function rewardScreen(state) {
  const r = state.reward;
  const cards = r.choices.map((id, i) =>
    cardHtml({ id, up: false }, `data-action="reward-card" data-i="${i}"`)).join('');
  return `${topbar(state)}
  <div class="choice-screen">
    <h2 class="screen-title">Victory on the Stair!</h2>
    <div class="loot-line">
      <span>${icon('coin', 22)} +${r.gold} gold</span>
      ${r.potion ? `<span>${icon(POTIONS[r.potion].icon, 22)} Potion: ${esc(POTIONS[r.potion].name)}</span>` : ''}
      ${r.relic ? `<span>${icon(RELICS[r.relic].icon, 22)} Relic: ${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].text)}</span>` : ''}
    </div>
    <p class="story">The water gives up a card. Add one to your deck — or keep it lean and skip.</p>
    <div class="card-grid">${cards}</div>
    <button class="ghost-btn" data-action="reward-skip">Skip — keep deck lean</button>
    <div class="panel" style="padding:12px 20px;max-width:920px">
      <span style="color:#ffd97a;font-weight:bold">${icon('deck', 17)} Your deck (${state.run.deck.length}):</span>
      <span style="font-size:15.5px;color:#d8e6ec"> ${state.run.deck.map((inst) => esc(resolveCard(inst).name)).join(' · ')}</span>
    </div>
  </div>`;
}

function restScreen(state) {
  const run = state.run;
  const heal = Math.floor(run.maxHp * 0.3);
  if (state.restMode === 'upgrade') {
    const cards = run.deck.map((inst, i) => inst.up
      ? cardHtml(inst, '', 'unaffordable')
      : cardHtml(inst, `data-action="rest-upgrade" data-i="${i}"`)).join('');
    return `${topbar(state)}<div class="choice-screen">
      <h2 class="screen-title">Upgrade a Card</h2>
      <p class="story">Trim the wick, polish the lens. Choose one card to upgrade permanently.</p>
      <div class="card-grid" style="max-height:56vh;overflow-y:auto;padding:16px">${cards}</div>
      <button class="ghost-btn" data-action="rest-back">Back</button></div>`;
  }
  return `${topbar(state)}<div class="choice-screen">
    <h2 class="screen-title">${icon('campfire', 36)} A Dry Landing</h2>
    <p class="story">For once, the steps are dry. Your lantern steadies. Rest here, or tend your deck?</p>
    <div class="option-row">
      <button class="option-card" data-action="rest-heal">${icon('heal', 44)}<b>Rest</b>Heal ${heal} HP (30% of max).<br>Currently ${run.hp}/${run.maxHp} HP.</button>
      <button class="option-card" data-action="rest-smith">${icon('up', 44)}<b>Upgrade</b>Upgrade one card in your deck permanently.</button>
    </div></div>`;
}

function shopScreen(state) {
  const s = state.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? `<div class="sold">${cardHtml({ id: item.id, up: item.up })}</div>`
    : cardHtml({ id: item.id, up: item.up }, `data-action="shop-card" data-i="${i}"`) +
      '').join('');
  const priced = s.cards.map((item, i) => `<div style="position:relative;padding-bottom:18px">${item.sold
    ? `<div class="sold">${cardHtml({ id: item.id, up: item.up })}</div>`
    : cardHtml({ id: item.id, up: item.up }, `data-action="shop-card" data-i="${i}"`)}
    <span class="price" style="position:absolute;bottom:0;left:50%;transform:translateX(-50%);background:#3a2c14;color:#ffe27a;font-weight:bold;padding:3px 14px;border-radius:999px;border:2px solid #c9a227">${icon('coin', 15)} ${item.price}</span></div>`).join('');
  void cards;
  return `${topbar(state)}<div class="choice-screen">
    <h2 class="screen-title">${icon('coin', 36)} The Ferryman's Stall</h2>
    <p class="story">"Everything the river took, I sell back." You have <b style="color:#ffe27a">${state.run.gold} gold</b>.</p>
    <div class="shop-row">${priced}</div>
    <div class="option-row">
      ${s.relic && !s.relicSold ? `<button class="option-card" data-action="shop-relic" style="width:260px">${icon(RELICS[s.relic].icon, 38)}<b>${esc(RELICS[s.relic].name)}</b>${esc(RELICS[s.relic].text)}<br><b style="font-size:19px">${icon('coin', 17)} ${s.relicPrice}</b></button>` : ''}
      ${s.potion && !s.potionSold ? `<button class="option-card" data-action="shop-potion" style="width:260px">${icon(POTIONS[s.potion].icon, 38)}<b>${esc(POTIONS[s.potion].name)}</b>${esc(POTIONS[s.potion].text)}<br><b style="font-size:19px">${icon('coin', 17)} ${s.potionPrice}</b></button>` : ''}
      ${!s.removed ? `<button class="option-card" data-action="shop-remove" style="width:260px">${icon('remove', 38)}<b>Card Removal</b>Remove one card from your deck forever.<br><b style="font-size:19px">${icon('coin', 17)} ${s.removePrice}</b></button>` : ''}
    </div>
    ${state.shopMode === 'remove' ? `<div class="card-grid" style="max-height:40vh;overflow-y:auto;padding:14px">${
      state.run.deck.map((inst, i) => cardHtml(inst, `data-action="shop-remove-card" data-i="${i}"`)).join('')}</div>` : ''}
    <button class="big-btn" data-action="leave-room">Leave the stall</button>
  </div>`;
}

function eventScreen(state) {
  const ev = state.event;
  const options = ev.options.map((o, i) =>
    `<button class="option-card" data-action="event-choice" data-i="${i}">${icon(o.icon, 40)}<b>${esc(o.title)}</b>${esc(o.text)}</button>`).join('');
  return `${topbar(state)}<div class="choice-screen">
    <h2 class="screen-title">${icon('question', 36)} ${esc(ev.title)}</h2>
    <p class="story">${esc(ev.story)}</p>
    ${state.message ? `<p class="loot-line">${esc(state.message)}</p>` : `<div class="option-row">${options}</div>`}
    ${state.message ? '<button class="big-btn" data-action="leave-room">Climb on</button>' : ''}
  </div>`;
}

function treasureScreen(state) {
  const t = state.treasure;
  return `${topbar(state)}<div class="choice-screen">
    <h2 class="screen-title">${icon('chest', 40)} A Sunken Strongbox</h2>
    <p class="story">Barnacles seal it shut, but the brass inside still shines.</p>
    <div class="loot-line">
      <span>${icon('coin', 22)} +${t.gold} gold</span>
      ${t.relic ? `<span>${icon(RELICS[t.relic].icon, 22)} ${esc(RELICS[t.relic].name)} — ${esc(RELICS[t.relic].text)}</span>` : '<span>No relic this time — the box was mostly silt.</span>'}
    </div>
    <button class="big-btn" data-action="leave-room">Take it and climb</button>
  </div>`;
}

function titleScreen(state) {
  return `<div class="title-screen">
    <h1 class="title">SUNKEN STAIR RELICS</h1>
    <p class="subtitle">A roguelike deckbuilder. You are Wren, keeper of a drowned lighthouse.
      Climb the flooded stair, build your deck from relics the water gives up,
      read every enemy's intent, and put out the Mother of the Flood.</p>
    <div class="title-figures">${creature('keeper')}${creature('mother')}</div>
    <button class="big-btn" data-action="start-run">▶ Begin the Climb</button>
    <div class="howto">
      <div class="tip"><b>${icon('deck', 18)} Deck &amp; hand</b>Draw 5 cards a turn. Click a card to play it; attacks then ask for a target. Keys 1–9 also work.</div>
      <div class="tip"><b>${icon('energy', 18)} Energy</b>The gold orb is your Energy — 3 each turn. Unplayed cards are discarded; Block falls away.</div>
      <div class="tip"><b>${icon('eye', 18)} Enemy intents</b>The bubble above each enemy shows exactly what it will do next. Plan around it.</div>
      <div class="tip"><b>${icon('map', 18)} The stair map</b>Choose your road: battles, elites, rests, shops, mysteries — and the boss at the top. Death ends the run.</div>
    </div>
    <p style="color:#8fb6c6;font-size:15px">Run seed ${state.seed} · Mouse + keyboard · Sound on first click</p>
  </div>`;
}

function endScreen(state) {
  const run = state.run;
  const won = state.screen === 'victory';
  return `<div class="end-screen">
    <h1 class="title" style="color:${won ? '#ffd97a' : '#ff9d9d'}">${won ? 'THE LAMP BURNS ON' : 'THE WATER TAKES YOU'}</h1>
    ${creature(won ? 'keeper' : 'mother')}
    <p class="story" style="max-width:720px;font-size:20px;font-style:italic;color:#d8e6ec;line-height:1.55">
      ${won
        ? 'The Mother of the Flood sinks back into the deep, and for one more night the lamp turns above the water. The stair, of course, is already rearranging itself…'
        : `Wren's lantern gutters out on floor ${run.floor} of 13. Somewhere below, the stair rearranges itself for the next keeper.`}
    </p>
    <div class="stats-row">
      <div class="stat-box"><b>${run.floor}/13</b>floors climbed</div>
      <div class="stat-box"><b>${run.stats.kills}</b>enemies defeated</div>
      <div class="stat-box"><b>${run.deck.length}</b>cards in deck</div>
      <div class="stat-box"><b>${run.relics.length}</b>relics held</div>
      <div class="stat-box"><b>${run.stats.turns}</b>turns taken</div>
    </div>
    <button class="big-btn" data-action="start-run">▶ New Run — a Different Stair</button>
  </div>`;
}

function overlayHtml(state) {
  if (!state.overlay) return '';
  let title = '', sub = '', body = '';
  if (state.overlay === 'help') {
    title = 'How to Play';
    sub = 'Sunken Stair Relics is a roguelike deckbuilder: one run, one deck that grows, permadeath.';
    body = `<div class="deck-list" style="columns:2">
      <div><b>Combat:</b> draw 5, spend Energy (gold orb), End Turn with Space.</div>
      <div><b>Intents:</b> the bubble shows the enemy's next move and damage.</div>
      <div><b>Block</b> absorbs damage, then falls away at your next turn.</div>
      <div><b>Vulnerable:</b> +50% damage taken. <b>Weak:</b> −25% attack damage.</div>
      <div><b>Brine:</b> poison — ticks at turn start, ignoring Block.</div>
      <div><b>Strength/Dexterity:</b> +damage / +Block on every card, all combat.</div>
      <div><b>Powers</b> stay in play. <b>Exhaust</b> cards leave the combat.</div>
      <div><b>Map:</b> elites drop relics, rests heal or upgrade, shops sell.</div>
      <div><b>Keys:</b> 1–9 select card, Space end turn, Esc cancel/close.</div>
      <div><b>Potions:</b> click one in the top bar during combat.</div>
    </div>`;
  } else {
    const piles = {
      deck: ['Your Deck', 'Every card you own. Rewards, shops and removals shape it; a lean deck draws its best cards more often.', state.run.deck],
      draw: ['Draw Pile', 'Cards you will draw from. When it empties, the discard shuffles back in.', state.combat?.drawPile ?? []],
      discard: ['Discard Pile', 'Played and unplayed cards wait here until the reshuffle.', state.combat?.discardPile ?? []],
    };
    const [t, s, cards] = piles[state.overlay] ?? piles.deck;
    title = `${t} (${cards.length})`;
    sub = s;
    const sorted = [...cards].sort((a, b) => resolveCard(a).name.localeCompare(resolveCard(b).name));
    body = `<div class="card-grid">${sorted.map((inst) => cardHtml(inst)).join('') || '<p>No cards here.</p>'}</div>`;
  }
  return `<div class="overlay" data-action="overlay-close"><div class="sheet panel">
    <h2>${title}</h2><p class="sheet-sub">${sub}</p>${body}
    <div style="text-align:center;margin-top:20px"><button class="big-btn" data-action="overlay-close">Close</button></div>
  </div></div>`;
}

export function render(state) {
  let screen = '';
  switch (state.screen) {
    case 'title': screen = titleScreen(state); break;
    case 'map': screen = mapScreen(state); break;
    case 'combat': screen = combatScreen(state); break;
    case 'reward': screen = rewardScreen(state); break;
    case 'rest': screen = restScreen(state); break;
    case 'shop': screen = shopScreen(state); break;
    case 'event': screen = eventScreen(state); break;
    case 'treasure': screen = treasureScreen(state); break;
    case 'victory': case 'gameover': screen = endScreen(state); break;
    default: screen = titleScreen(state);
  }
  return backdrop() + screen + overlayHtml(state);
}
