// art.js — every picture in the game, drawn as inline SVG strings.
// Card/relic icons are simple bold glyphs (legible at card size);
// creatures are layered silhouettes with glowing eyes, one per enemy,
// plus the Keeper herself. No image files, no network: pure markup.

const P = (d, fill = 'currentColor') => `<path d="${d}" fill="${fill}"/>`;
const C = (cx, cy, r, fill = 'currentColor') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;

export const ICONS = {
  flame: P('M12 2c1 4-3 5-3 8a3 3 0 0 0 6 0c0-1-.5-2-1-3 3 1 5 4 5 7a7 7 0 1 1-14 0c0-5 5-7 7-12z'),
  shield: P('M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z'),
  burst: P('M12 1l2.5 7L22 6l-4.5 6L22 18l-7.5-2L12 23l-2.5-7L2 18l4.5-6L2 6l7.5 2z'),
  hook: P('M15 2a7 7 0 1 0 7 7h-3a4 4 0 1 1-4-4zM13 2h4v5h-4z'),
  drop: P('M12 2c3 5 7 9 7 13a7 7 0 1 1-14 0c0-4 4-8 7-13z'),
  oar: P('M4 20L16 4l4 4L8 20zM3 15l6 6-3 1-4-4z'),
  flask: P('M10 2h4v3l4 6v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9l4-6z'),
  wave: P('M2 14c3-4 6-4 9 0s6 4 9 0v6c-3 2-6 2-9 0s-6-2-9 0zM2 7c3-4 6-4 9 0s6 4 9 0v3c-3 3-6 3-9 0S5 7 2 10z'),
  spear: P('M20 2l-9 9-3-3 9-9zM8 10l6 6-3 3-6-6zM3 17l4 4-5 1z'),
  net: '<path d="M4 4h16v16H4zM4 9h16M4 14h16M9 4v16M14 4v16" fill="none"/>',
  coat: P('M9 3L4 7l2 4 2-1v11h8V10l2 1 2-4-5-4a3 3 0 0 1-6 0z'),
  map: P('M8 3L2 5v16l6-2 8 2 6-2V3l-6 2-8-2zm0 3l8 2v10l-8-2z'),
  wick: P('M11 8h2v14h-2zM12 1c1.5 2.5 3 4 3 6a3 3 0 1 1-6 0c0-2 1.5-3.5 3-6z'),
  oil: P('M7 3h7l3 5v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8zM9 3h3V1H9z'),
  bell: P('M12 3a6 6 0 0 1 6 6c0 4 1 6 2 7H4c1-1 2-3 2-7a6 6 0 0 1 6-6zm-2 15a2 2 0 0 0 4 0z'),
  anchor: P('M11 2h2v3h4v3h-4v9.2A7 7 0 0 0 19 12l2 2a10 10 0 0 1-9 8 10 10 0 0 1-9-8l2-2a7 7 0 0 0 6 5.2V8H7V5h4z'),
  cup: P('M4 5h13v6a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5zM17 7h2a3 3 0 0 1 0 6h-2zM6 19h10v2H6z'),
  beam: P('M2 10l20-6v4L2 14zM2 16l20 4v-3L2 13z'),
  swirl: P('M12 3a9 9 0 1 0 9 9h-4a5 5 0 1 1-5-5zM12 8a4 4 0 1 0 4 4h-3a1 1 0 1 1-1-1z'),
  storm: P('M13 1L4 14h6l-2 9 10-14h-6z'),
  salt: P('M8 8h8l1 13H7zM9 3h6v4H9zM10 12h1v1h-1zM13 14h1v1h-1zM11 16h1v1h-1z'),
  wall: P('M3 21V9l4-4 3 3 2-4 2 4 3-3 4 4v12z'),
  hand: P('M8 21V9a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v6a6 6 0 0 1-6 6h-2z'),
  boot: P('M6 2h7v11l8 4v5H6z'),
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3M2 13h15a3 3 0 1 1-3 3M4 18h7" fill="none"/>',
  lens: C(11, 11, 7) + P('M16 16l6 6-2.5 2.5L14 19z'),
  shell: P('M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zm-6 12h12l-2 6H8z'),
  undertow: P('M12 21a9 9 0 0 1-9-9h4a5 5 0 0 0 5 5zM12 16a4 4 0 0 1-4-4h3a1 1 0 0 0 1 1z'),
  beacon: P('M9 22l2-14h2l2 14zM12 1l2 5h-4zM3 5l6 2-1 2L2 7zM21 5l-6 2 1 2 6-2z'),
  maelstrom: P('M12 2a10 10 0 1 0 10 10h-4a6 6 0 1 1-6-6zM12 8a4 4 0 1 0 4 4h-3a1 1 0 1 1-1-1z'),
  tooth: P('M6 2c6-1 12 2 12 7 0 6-4 9-6 13-1-4-2-6-4-8C5 11 4 6 6 2z'),
  hour: P('M6 2h12v3l-5 5 5 5v7H6v-7l5-5-5-5z'),
  heart: P('M12 21C6 16 3 12.5 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 12.5 18 16 12 21z'),
  oath: P('M12 2l2.4 5.6L20 9l-4 4 1 6-5-2.8L7 19l1-6-4-4 5.6-1.4z'),
  crown: P('M3 18l-1-10 6 4 4-7 4 7 6-4-1 10zM4 20h16v2H4z'),
  key: C(8, 8, 5) + P('M11 11l9 9-2.5 2.5L15 20l-2 2-2.5-2.5L13 17z'),
  glass: P('M7 2h10l-2 8a3 3 0 0 1-6 0zM11 13h2v6h4v3H7v-3h4z'),
  ember: P('M12 22a7 7 0 0 1-7-7c0-3 2-5 3-8 2 2 3 3 3 5 1-3 0-6 2-9 3 3 6 6 6 12a7 7 0 0 1-7 7z'),
  pearl: C(12, 13, 7) + P('M4 18c5 3 11 3 16 0l-2 4H6z'),
  compass: C(12, 12, 10) + P('M15 9l-2 6-4-2 2-6z'),
  conch: P('M20 15a8 8 0 1 1-8-8c5 0 8 3 8 8zM12 11a4 4 0 1 0 4 4h-3a1 1 0 1 1-1-1zM4 20l6-3-1 5z'),
  chain: P('M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5 2 2L15 6a3 3 0 0 1 4 4l-3 3a3 3 0 0 1-4 0zM14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5-2-2L9 18a3 3 0 0 1-4-4l3-3a3 3 0 0 1 4 0z'),
  lantern: P('M9 2h6v3H9zM7 6h10l2 12H5zM10 9h4v6h-4zM8 20h8v2H8z'),
  salve: P('M6 8h12v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM8 4h8v3H8zM11 11h2v3h3v2h-3v3h-2v-3H8v-2h3z'),
  keg: P('M6 3h12c2 5 2 13 0 18H6C4 16 4 8 6 3zm-1 6h14M5 15h14'),
  swords: P('M4 3l13 13-2 2L2 5zM20 3L7 16l2 2L22 5zM3 17l4 4-2 2-4-4zM21 17l-4 4 2 2 4-4z'),
  skull: P('M12 2a8 8 0 0 1 8 8c0 3-1.5 5-4 6v4h-3v-3h-2v3H8v-4c-2.5-1-4-3-4-6a8 8 0 0 1 8-8zM8.5 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm7 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'),
  question: P('M12 3a5 5 0 0 1 5 5c0 3.5-4 4-4 7h-2c0-4 3-4.5 3-7a2 2 0 1 0-4 0H7a5 5 0 0 1 5-5zm-1 15h2v3h-2z'),
  campfire: P('M12 2c1 4-3 5-3 8a3 3 0 0 0 6 0c0-1-.5-2-1-3 3 1 5 4 5 7a7 7 0 1 1-14 0c0-5 5-7 7-12zM3 21l18-3v3L3 24zM3 18l18 3v3L3 21z'),
  coin: '<circle cx="12" cy="12" r="9" fill="none"/><path d="M12 6v12M15 8.5c-.8-1-1.8-1.5-3-1.5-1.7 0-3 1-3 2.5 0 3.5 6 2 6 5 0 1.5-1.3 2.5-3 2.5-1.2 0-2.2-.5-3-1.5" fill="none"/>',
  chest: P('M3 8a9 5 0 0 1 18 0v2H3zM3 12h18v8H3zM10 11h4v5h-4z'),
  deck: P('M7 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7zM4 6v13a2 2 0 0 0 2 2h1V6z'),
  discard: P('M5 3h11l4 4v14H5zM15 3v5h5'),
  exhaust: P('M12 2c2 4 6 6 6 11a6 6 0 1 1-12 0c0-5 4-7 6-11z'),
  energy: P('M13 1L4 14h6l-2 9 10-14h-6z'),
  eye: P('M12 5c5 0 9 3.5 11 7-2 3.5-6 7-11 7S3 15.5 1 12c2-3.5 6-7 11-7zm0 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'),
  music: P('M9 18V5l11-2v13a3.5 3.5 0 1 1-2-3.2V6L11 7.5V18a3.5 3.5 0 1 1-2-3.2z'),
  mute: P('M4 9v6h4l6 5V4L8 9zM16 9l6 6M22 9l-6 6'),
  up: P('M12 3l7 8h-4v10h-6V11H5z'),
  heal: P('M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z'),
  remove: P('M5 5l14 14M19 5L5 19'),
};

export function icon(name, size = 24) {
  const body = ICONS[name] ?? ICONS.question;
  const stroke = body.includes('fill="none"') ? ' stroke="currentColor" stroke-width="2" fill="none"' : '';
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"${stroke}>${body}</svg>`;
}

// ---- creatures: viewBox 0 0 220 170, drawn around a glowing eye pair ----
function eyes(x1, x2, y, r = 5, color = '#ffd97a') {
  return C(x1, y, r, color) + C(x2, y, r, color) + C(x1, y, r * 0.45, '#1a1206') + C(x2, y, r * 0.45, '#1a1206');
}

export const CREATURES = {
  keeper: `
    <ellipse cx="110" cy="158" rx="52" ry="9" fill="#000" opacity=".35"/>
    <path d="M78 158 L88 78 Q110 62 132 78 L142 158 Q110 148 78 158Z" fill="#274b63"/>
    <path d="M88 78 Q110 62 132 78 L128 104 Q110 94 92 104Z" fill="#f2b64f"/>
    <circle cx="110" cy="56" r="21" fill="#f0c8a0"/>
    <path d="M86 52 Q110 26 134 52 L138 40 Q110 18 82 40Z" fill="#17384e"/>
    <circle cx="102" cy="56" r="3" fill="#20303c"/><circle cx="118" cy="56" r="3" fill="#20303c"/>
    <path d="M102 68 Q110 73 118 68" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M132 88 L162 106" stroke="#f0c8a0" stroke-width="11" stroke-linecap="round"/>
    <circle cx="172" cy="112" r="26" fill="#ffd97a" opacity=".28"/>
    <rect x="160" y="96" width="24" height="32" rx="4" fill="#3a2c14"/>
    <rect x="165" y="101" width="14" height="22" rx="3" fill="#ffd97a"/>
    <path d="M88 88 L64 118" stroke="#f0c8a0" stroke-width="11" stroke-linecap="round"/>
    <path d="M64 118 L52 132" stroke="#c8d6dd" stroke-width="6" stroke-linecap="round"/>`,
  crab: `
    <ellipse cx="110" cy="152" rx="74" ry="10" fill="#000" opacity=".35"/>
    <path d="M40 128 L14 148 M52 136 L30 156 M168 128 L196 148 M158 136 L182 156" stroke="#8a4a32" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="110" cy="108" rx="66" ry="42" fill="#b45a38"/>
    <ellipse cx="110" cy="96" rx="54" ry="32" fill="#cd7046"/>
    <circle cx="72" cy="84" r="10" fill="#7d8b7a"/><circle cx="140" cy="78" r="13" fill="#7d8b7a"/><circle cx="112" cy="70" r="8" fill="#93a58c"/>
    <path d="M52 96 Q18 84 22 52 Q48 44 58 70Z" fill="#a04e2e"/><path d="M168 96 Q202 84 198 52 Q172 44 162 70Z" fill="#a04e2e"/>
    <path d="M84 74 L80 48 M136 74 L140 48" stroke="#8a4a32" stroke-width="7" stroke-linecap="round"/>
    ${eyes(80, 140, 44, 7)}
    <path d="M88 122 Q110 134 132 122" stroke="#5e2f1c" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  gull: `
    <ellipse cx="110" cy="152" rx="48" ry="8" fill="#000" opacity=".3"/>
    <path d="M52 96 Q10 60 26 26 Q64 44 84 78Z" fill="#5b7183"/><path d="M168 96 Q210 60 194 26 Q156 44 136 78Z" fill="#5b7183"/>
    <ellipse cx="110" cy="106" rx="42" ry="46" fill="#dfe6e4"/>
    <ellipse cx="110" cy="118" rx="28" ry="32" fill="#f4f1e6"/>
    <circle cx="110" cy="56" r="26" fill="#eef2ee"/>
    <path d="M96 66 L124 66 L110 92Z" fill="#e8a33d"/>
    ${eyes(98, 122, 52, 5, '#ff8a5c')}
    <path d="M92 148 L88 160 M128 148 L132 160" stroke="#e8a33d" stroke-width="5" stroke-linecap="round"/>`,
  eel: `
    <ellipse cx="110" cy="154" rx="76" ry="9" fill="#000" opacity=".35"/>
    <path d="M18 140 Q70 92 96 122 Q128 158 158 104 Q178 68 150 44" stroke="#2e6b6e" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M18 140 Q70 92 96 122 Q128 158 158 104 Q178 68 150 44" stroke="#3d8a8c" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="148" cy="42" r="24" fill="#35797c"/>
    <circle cx="148" cy="20" r="17" fill="#ffd97a" opacity=".3"/><circle cx="148" cy="20" r="8" fill="#ffd97a"/>
    ${eyes(138, 160, 40, 5)}
    <path d="M132 56 Q148 66 166 54 L160 64 L152 56 L144 65 L138 56Z" fill="#eef2ee"/>`,
  jelly: `
    <ellipse cx="110" cy="156" rx="52" ry="8" fill="#000" opacity=".3"/>
    <path d="M52 92 Q50 30 110 28 Q170 30 168 92 Q140 104 110 94 Q80 104 52 92Z" fill="#c97ba8" opacity=".92"/>
    <path d="M66 88 Q66 44 110 42 Q154 44 154 88 Q132 96 110 88 Q88 96 66 88Z" fill="#e2a3c6"/>
    <path d="M70 96 Q62 128 74 150 M96 100 Q90 132 100 154 M124 100 Q130 132 120 154 M150 96 Q158 128 146 150" stroke="#c97ba8" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${eyes(92, 128, 66, 6, '#ffe9a8')}
    <circle cx="110" cy="84" r="5" fill="#8a4a6e"/>`,
  diver: `
    <ellipse cx="110" cy="158" rx="52" ry="9" fill="#000" opacity=".4"/>
    <path d="M76 158 L82 84 Q110 70 138 84 L144 158 L124 158 L116 112 L104 112 L96 158Z" fill="#4a4a42"/>
    <circle cx="110" cy="54" r="34" fill="#8a6d3b"/>
    <circle cx="110" cy="54" r="34" fill="none" stroke="#5e4a26" stroke-width="5"/>
    <circle cx="110" cy="56" r="19" fill="#12242e"/>
    ${eyes(102, 118, 54, 4.5, '#9fd8ff')}
    <path d="M82 92 L48 122 M138 92 L172 74" stroke="#4a4a42" stroke-width="15" stroke-linecap="round"/>
    <path d="M172 74 L192 52" stroke="#c8d6dd" stroke-width="8" stroke-linecap="round"/>
    <rect x="92" y="86" width="36" height="10" rx="4" fill="#8a6d3b"/>`,
  choir: `
    <ellipse cx="110" cy="158" rx="64" ry="9" fill="#000" opacity=".35"/>
    <path d="M44 158 Q40 84 66 62 Q84 96 88 158Z" fill="#33566b"/><path d="M132 158 Q136 96 154 62 Q180 84 176 158Z" fill="#33566b"/>
    <path d="M84 158 Q82 66 110 44 Q138 66 136 158Z" fill="#3f6b84"/>
    <circle cx="66" cy="54" r="17" fill="#b9cdd4"/><circle cx="154" cy="54" r="17" fill="#b9cdd4"/><circle cx="110" cy="40" r="20" fill="#d4e4e8"/>
    ${eyes(102, 118, 38, 4, '#ffd97a')}
    <ellipse cx="110" cy="54" rx="6" ry="9" fill="#22303c"/>
    <ellipse cx="66" cy="66" rx="4.5" ry="7" fill="#22303c"/><ellipse cx="154" cy="66" rx="4.5" ry="7" fill="#22303c"/>`,
  tortoise: `
    <ellipse cx="110" cy="154" rx="80" ry="10" fill="#000" opacity=".35"/>
    <path d="M34 140 Q40 62 110 58 Q180 62 186 140Z" fill="#4d6b4a"/>
    <path d="M58 136 Q64 82 110 78 Q156 82 162 136Z" fill="#64875c"/>
    <path d="M110 78 L110 136 M74 92 L146 92 M66 114 L154 114" stroke="#3c5639" stroke-width="5"/>
    <circle cx="196" cy="118" r="19" fill="#7d9b74"/>
    ${eyes(190, 204, 114, 4)}
    <circle cx="88" cy="66" r="11" fill="#c96f4a"/><circle cx="140" cy="62" r="8" fill="#e2a3c6"/>
    <path d="M52 142 L44 156 M168 142 L176 156" stroke="#4d6b4a" stroke-width="13" stroke-linecap="round"/>`,
  angler: `
    <ellipse cx="110" cy="152" rx="72" ry="10" fill="#000" opacity=".4"/>
    <path d="M36 104 Q44 52 110 48 Q176 52 184 104 Q176 146 110 148 Q44 146 36 104Z" fill="#3a3f5e"/>
    <path d="M52 118 Q110 140 168 118 Q160 146 110 148 Q60 146 52 118Z" fill="#565d84"/>
    <path d="M110 48 Q104 18 136 12" stroke="#3a3f5e" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="142" cy="14" r="19" fill="#ffd97a" opacity=".3"/><circle cx="142" cy="14" r="9" fill="#ffd97a"/>
    ${eyes(76, 144, 84, 7, '#ff9d5c')}
    <path d="M58 122 L70 104 L82 122 L94 104 L106 122 L118 104 L130 122 L142 104 L154 122 L162 108" stroke="#eef2ee" stroke-width="6" fill="none" stroke-linejoin="round"/>`,
  ghost: `
    <ellipse cx="110" cy="158" rx="50" ry="8" fill="#000" opacity=".3"/>
    <path d="M72 158 L82 74 Q110 58 138 74 L148 158 L132 146 L118 158 L104 146 L90 158Z" fill="#7fa8b8" opacity=".88"/>
    <circle cx="110" cy="52" r="22" fill="#cfe3e8"/>
    <path d="M86 48 Q110 22 134 48 L138 34 Q110 12 82 34Z" fill="#33566b"/>
    ${eyes(100, 120, 52, 5, '#ffd97a')}
    <ellipse cx="110" cy="68" rx="5" ry="8" fill="#33566b"/>
    <path d="M136 86 L164 100" stroke="#cfe3e8" stroke-width="10" stroke-linecap="round"/>
    <circle cx="174" cy="106" r="24" fill="#9fd8ff" opacity=".3"/>
    <rect x="163" y="91" width="22" height="30" rx="4" fill="#22303c"/>
    <rect x="168" y="96" width="12" height="20" rx="3" fill="#9fd8ff"/>`,
  leviathan: `
    <ellipse cx="110" cy="156" rx="84" ry="10" fill="#000" opacity=".4"/>
    <path d="M8 146 Q60 78 104 108 Q150 138 176 76 Q192 38 158 22" stroke="#274b63" stroke-width="38" fill="none" stroke-linecap="round"/>
    <path d="M8 146 Q60 78 104 108 Q150 138 176 76 Q192 38 158 22" stroke="#356482" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M58 92 L44 66 L76 76 M118 116 L108 88 L140 102" fill="#f2b64f"/>
    <circle cx="154" cy="26" r="27" fill="#2c5875"/>
    ${eyes(142, 168, 24, 6, '#ff9d5c')}
    <path d="M130 44 Q154 58 180 42 L172 56 L162 46 L152 57 L142 46Z" fill="#eef2ee"/>`,
  mother: `
    <ellipse cx="110" cy="158" rx="84" ry="10" fill="#000" opacity=".45"/>
    <path d="M30 158 Q26 70 66 44 Q88 84 92 158Z" fill="#1d3a4d"/><path d="M128 158 Q132 84 154 44 Q194 70 190 158Z" fill="#1d3a4d"/>
    <path d="M76 158 Q74 52 110 30 Q146 52 144 158Z" fill="#26506b"/>
    <path d="M84 66 Q110 44 136 66 L130 96 Q110 84 90 96Z" fill="#f2b64f"/>
    <circle cx="110" cy="52" r="24" fill="#cfe3e8"/>
    <path d="M82 44 L92 18 L104 36 L110 10 L118 36 L130 18 L138 44 Q110 30 82 44Z" fill="#ffd97a"/>
    ${eyes(99, 121, 52, 6, '#ff6b6b')}
    <path d="M96 70 Q110 62 124 70" stroke="#8a3a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M78 96 Q40 110 30 142 M142 96 Q180 110 190 142" stroke="#26506b" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="110" cy="122" r="17" fill="#ffd97a" opacity=".35"/><circle cx="110" cy="122" r="9" fill="#ffd97a"/>`,
};

export function creature(art, cls = '') {
  return `<svg class="creature ${cls}" viewBox="0 0 220 170" aria-hidden="true">${CREATURES[art] ?? CREATURES.crab}</svg>`;
}
