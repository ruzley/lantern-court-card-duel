// Procedural card art: every illustration is an inline SVG scene drawn from
// the card's element and creature kind — no image files, no network.

import { ELEMENTS } from './cards.js';

const SKIES = {
  ember: ['#3a1030', '#8f2d1d', '#ff7a59'],
  tide: ['#06283d', '#0c5a63', '#2fd4c4'],
  thorn: ['#1d2b12', '#5c4a10', '#ffc857'],
};

// Stylised creature silhouettes, drawn in a 100x74 box.
const CREATURES = {
  fox: '<path d="M18 58 Q30 34 52 36 L78 26 L70 40 Q84 44 80 56 Q60 66 40 62 L24 68 Z"/><path d="M20 56 Q6 62 10 44 Q22 46 26 54Z"/><circle cx="66" cy="38" r="2.4" fill="#fff7e0"/>',
  moth: '<ellipse cx="34" cy="36" rx="24" ry="14" transform="rotate(-24 34 36)"/><ellipse cx="68" cy="36" rx="24" ry="14" transform="rotate(24 68 36)"/><ellipse cx="51" cy="44" rx="6" ry="16"/><circle cx="51" cy="26" r="6"/><path d="M47 22 Q40 10 32 10 M55 22 Q62 10 70 10" stroke-width="2.4" fill="none"/>',
  dancer: '<circle cx="50" cy="18" r="7"/><path d="M50 25 Q38 40 44 52 L30 68 Q50 60 70 68 L56 50 Q64 38 50 25Z"/><path d="M44 34 Q26 28 20 16 M56 34 Q74 28 80 16" stroke-width="4" fill="none" stroke-linecap="round"/>',
  stag: '<path d="M28 62 L34 42 Q52 32 68 40 L82 34 L78 46 Q70 56 56 56 L58 66 L50 66 L46 57 L36 66 L30 66Z"/><path d="M76 36 Q74 20 62 12 M76 36 Q84 22 92 18 M70 24 L60 22 M82 26 L90 28" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
  serpent: '<path d="M12 60 Q34 38 52 52 Q70 66 84 44 Q90 34 80 28 L92 22 L88 38 Q96 52 78 64 Q56 76 36 64 Q20 56 12 60Z"/><circle cx="82" cy="34" r="2.4" fill="#fff7e0"/>',
  dragon: '<path d="M16 62 Q30 40 52 42 L76 30 L70 44 Q86 50 78 62 Q54 70 34 66Z"/><path d="M40 42 Q26 18 8 14 Q22 34 30 46Z"/><path d="M58 40 Q58 14 74 6 Q72 30 66 44Z"/><circle cx="68" cy="38" r="2.4" fill="#fff7e0"/>',
  koi: '<path d="M14 44 Q38 24 64 34 L86 22 L80 42 L88 58 L62 50 Q36 62 14 44Z"/><circle cx="30" cy="40" r="2.6" fill="#fff7e0"/><path d="M44 34 Q50 44 44 54" stroke-width="2.4" fill="none"/>',
  crane: '<path d="M30 60 Q36 40 54 38 L78 30 L72 42 Q58 50 44 50 L46 66 L40 66 L36 52Z"/><path d="M44 42 Q30 22 12 20 Q28 36 36 48Z"/><circle cx="70" cy="36" r="2.2" fill="#fff7e0"/>',
  oracle: '<circle cx="50" cy="20" r="8"/><path d="M36 66 Q38 34 50 30 Q62 34 64 66Z"/><circle cx="50" cy="46" r="9" fill="none" stroke-width="3"/><path d="M50 40 L53 46 L50 52 L47 46Z" fill="#fff7e0"/>',
  turtle: '<path d="M16 56 Q20 34 50 32 Q80 34 84 56 Q50 64 16 56Z"/><circle cx="88" cy="48" r="7"/><path d="M30 40 L44 52 M52 36 L58 54 M70 40 L62 54" stroke-width="2.4" fill="none"/><path d="M26 60 L22 68 M72 60 L76 68" stroke-width="4" stroke-linecap="round"/>',
  whale: '<path d="M8 44 Q30 22 62 28 L90 16 L84 38 Q88 56 64 60 Q30 64 8 44Z"/><circle cx="26" cy="42" r="2.6" fill="#fff7e0"/><path d="M44 58 Q50 68 62 66 Q54 58 44 58Z"/>',
  sprite: '<circle cx="50" cy="26" r="8"/><path d="M50 34 L42 58 L50 52 L58 58Z"/><ellipse cx="32" cy="38" rx="16" ry="7" transform="rotate(-30 32 38)"/><ellipse cx="68" cy="38" rx="16" ry="7" transform="rotate(30 68 38)"/>',
  hound: '<path d="M20 60 L26 42 Q46 32 64 40 L84 34 L80 48 Q68 56 54 54 L56 66 L48 66 L42 56 L30 66 L24 66Z"/><path d="M22 44 Q10 40 8 28 Q20 32 26 40Z"/><circle cx="74" cy="42" r="2.2" fill="#fff7e0"/>',
  owl: '<ellipse cx="50" cy="44" rx="22" ry="26"/><path d="M32 26 L26 12 L42 20 M68 26 L74 12 L58 20Z"/><circle cx="42" cy="38" r="6" fill="#fff7e0"/><circle cx="58" cy="38" r="6" fill="#fff7e0"/><circle cx="42" cy="38" r="2.6" fill="#221a08"/><circle cx="58" cy="38" r="2.6" fill="#221a08"/><path d="M46 48 L54 48 L50 54Z" fill="#fff7e0"/>',
  gardener: '<circle cx="50" cy="18" r="7"/><path d="M34 24 Q50 14 66 24 L62 28 L38 28Z"/><path d="M50 28 Q40 44 42 66 L58 66 Q60 44 50 28Z"/><path d="M60 40 L78 58" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="60" r="5"/>',
  treant: '<path d="M42 68 L46 40 L34 26 M54 68 L54 38 L68 24 M50 44 L50 20" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="34" cy="20" r="13"/><circle cx="66" cy="18" r="14"/><circle cx="50" cy="12" r="12"/><circle cx="46" cy="48" r="2.2" fill="#fff7e0"/><circle cx="56" cy="48" r="2.2" fill="#fff7e0"/>',
  flame: '<path d="M50 6 Q62 26 68 40 Q76 60 58 68 Q40 72 32 56 Q26 42 38 30 Q38 44 46 46 Q42 24 50 6Z"/>',
  burst: '<path d="M50 4 L56 30 L82 16 L64 38 L92 40 L66 50 L86 66 L58 58 L52 72 L44 56 L18 66 L34 48 L8 40 L36 36 L22 14 L44 28Z"/>',
  wave: '<path d="M6 52 Q26 30 44 44 Q60 56 76 40 Q88 30 96 38 L96 66 L6 66Z"/><path d="M6 38 Q24 20 40 30" stroke-width="4" fill="none" stroke-linecap="round"/>',
  swirl: '<path d="M50 14 a24 24 0 1 1 -24 24 a16 16 0 1 0 16 -16 a9 9 0 1 1 -9 9" stroke-width="6" fill="none" stroke-linecap="round"/>',
  shield: '<path d="M50 6 L80 16 L80 40 Q80 62 50 72 Q20 62 20 40 L20 16Z"/><path d="M50 16 L70 22 L70 40 Q70 54 50 62 Q30 54 30 40 L30 22Z" fill="#fff7e0" opacity=".35"/>',
  bloom: '<circle cx="50" cy="38" r="9" fill="#fff7e0"/><ellipse cx="50" cy="18" rx="9" ry="14"/><ellipse cx="50" cy="58" rx="9" ry="14"/><ellipse cx="30" cy="38" rx="14" ry="9"/><ellipse cx="70" cy="38" rx="14" ry="9"/><path d="M50 62 Q48 70 44 72" stroke-width="3.4" fill="none"/>',
  lanterns: '<g><ellipse cx="28" cy="34" rx="11" ry="14" fill="#ff7a59"/><ellipse cx="50" cy="24" rx="12" ry="15" fill="#ffc857"/><ellipse cx="72" cy="36" rx="11" ry="14" fill="#2fd4c4"/><path d="M28 20 L28 8 M50 9 L50 2 M72 22 L72 10" stroke-width="2.2"/><path d="M24 48 L24 56 M50 39 L50 48 M72 50 L72 58" stroke-width="2.6"/></g>',
  vines: '<path d="M20 70 Q24 40 44 34 Q66 28 70 10 M44 34 Q60 44 84 40 M30 52 Q14 48 10 34" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="70" cy="12" r="6"/><circle cx="84" cy="40" r="6"/><circle cx="12" cy="32" r="6"/>',
};

function scenery(el, seed) {
  const [dark, mid, bright] = SKIES[el];
  const stars = Array.from({ length: 14 }, (_, i) => {
    const x = (seed * 37 + i * 61) % 100;
    const y = (seed * 17 + i * 29) % 34;
    return `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.3 : 0.8}" fill="#fff7e0" opacity="${0.35 + (i % 4) * 0.15}"/>`;
  }).join('');
  const ground = el === 'tide'
    ? '<path d="M0 62 Q16 54 32 62 Q48 70 64 62 Q82 54 100 62 L100 74 L0 74Z" fill="#04202e" opacity=".75"/>'
    : el === 'thorn'
      ? '<path d="M0 66 Q20 56 42 64 Q68 56 100 64 L100 74 L0 74Z" fill="#14230c" opacity=".8"/>'
      : '<path d="M0 68 L22 54 L40 64 L62 50 L84 62 L100 56 L100 74 L0 74Z" fill="#2a0d1c" opacity=".8"/>';
  return `<defs><linearGradient id="sky-${el}-${seed}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${dark}"/><stop offset=".62" stop-color="${mid}"/><stop offset="1" stop-color="${bright}"/></linearGradient></defs>
    <rect width="100" height="74" fill="url(#sky-${el}-${seed})"/>${stars}
    <circle cx="82" cy="15" r="8" fill="#fff3cf"/><circle cx="79" cy="13" r="7" fill="${dark}" opacity=".55"/>${ground}`;
}

export function cardArt(card, seed = 1) {
  const el = ELEMENTS[card.el];
  const body = CREATURES[card.art] || CREATURES.lanterns;
  return `<svg viewBox="0 0 100 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${scenery(card.el, seed)}
    <g fill="#160f24" stroke="#160f24" opacity=".92">${body}</g>
    <g fill="none" stroke="${el.glow}" stroke-width="1" opacity=".5"><rect x="1.5" y="1.5" width="97" height="71" rx="5"/></g>
  </svg>`;
}

export function lanternSvg(lit, color = '#ffc857') {
  return `<svg viewBox="0 0 24 32" class="lantern ${lit ? 'lit' : 'dark'}" aria-hidden="true">
    <path d="M12 0 L12 5" stroke="#8a7a55" stroke-width="1.6"/>
    <ellipse cx="12" cy="16" rx="8.5" ry="10.5" fill="${lit ? color : '#2a2f4a'}" ${lit ? 'filter="url(#none)"' : ''}/>
    <path d="M5 10 Q12 13 19 10 M4 16 Q12 19 20 16 M5 22 Q12 25 19 22" stroke="${lit ? '#8f5a10' : '#171c30'}" fill="none" stroke-width="1.1"/>
    <path d="M12 27 L12 31" stroke="${lit ? '#ff8a5c' : '#3a4060'}" stroke-width="2"/>
  </svg>`;
}

export function heroMedallion(rival, size = 92) {
  const initial = rival.name.replace(/^The /, '').charAt(0);
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
    <circle cx="50" cy="50" r="47" fill="#141a33"/>
    <circle cx="50" cy="50" r="47" fill="none" stroke="${rival.hue}" stroke-width="3"/>
    <circle cx="50" cy="50" r="39" fill="none" stroke="${rival.hue}" stroke-width="1" opacity=".5"/>
    <path d="M22 78 Q34 52 50 52 Q66 52 78 78Z" fill="${rival.hue}" opacity=".85"/>
    <circle cx="50" cy="40" r="14" fill="#f4d9b0"/>
    <path d="M36 38 Q50 18 64 38 Q58 28 50 28 Q42 28 36 38Z" fill="#1c1430"/>
    <text x="50" y="93" text-anchor="middle" font-size="15" fill="#fff3cf" font-family="Georgia,serif">${rival.symbol} ${initial}</text>
  </svg>`;
}

export function courtBackdrop() {
  // The night court itself: tiered roofs, a great moon, strings of lanterns.
  const strings = [0, 1, 2].map((row) => {
    const y = 46 + row * 64;
    const lamps = Array.from({ length: 13 }, (_, i) => {
      const x = 40 + i * 100;
      const sag = Math.sin((i / 12) * Math.PI) * 26;
      const colors = ['#ffc857', '#ff7a59', '#2fd4c4', '#ff8fb2'];
      return `<g><line x1="${x}" y1="${y + sag}" x2="${x}" y2="${y + sag + 8}" stroke="#5a4a72" stroke-width="1.4"/>
        <ellipse cx="${x}" cy="${y + sag + 19}" rx="9" ry="11" fill="${colors[(i + row) % 4]}" opacity=".92"/>
        <ellipse cx="${x}" cy="${y + sag + 19}" rx="16" ry="18" fill="${colors[(i + row) % 4]}" opacity=".14"/></g>`;
    }).join('');
    return `<path d="M0 ${y} Q640 ${y + 58} 1280 ${y}" stroke="#5a4a72" fill="none" stroke-width="1.6"/>${lamps}`;
  }).join('');
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a0e2a"/><stop offset=".55" stop-color="#1b1440"/><stop offset="1" stop-color="#2b1440"/>
    </linearGradient></defs>
    <rect width="1280" height="800" fill="url(#night)"/>
    <circle cx="1090" cy="118" r="62" fill="#fff3cf"/><circle cx="1066" cy="102" r="54" fill="#141038" opacity=".55"/>
    ${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 173) % 1280}" cy="${(i * 97) % 420}" r="${i % 5 === 0 ? 2 : 1.1}" fill="#fff7e0" opacity="${0.25 + (i % 4) * 0.16}"/>`).join('')}
    <path d="M-40 800 L-40 560 L180 500 L180 800Z M1100 800 L1100 500 L1320 560 L1320 800Z" fill="#0d0a24"/>
    <path d="M-70 566 L190 492 L160 462 L-40 526Z M1090 492 L1350 566 L1320 526 L1120 462Z" fill="#241448"/>
    <path d="M0 800 L0 716 Q640 664 1280 716 L1280 800Z" fill="#120c2c"/>
    ${strings}
  </svg>`;
}
