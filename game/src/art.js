// Procedural card art v2: every illustration is an inline SVG scene drawn
// from the card's element and creature kind — no image files, no network.
// Creatures are bold, coloured and readable at card size: a halo moon behind
// the subject, layered scenery per element, rim-lit bodies, glowing eyes.

import { ELEMENTS } from './cards.js';

const SKIES = {
  ember: ['#5c1d4e', '#b83a44', '#ff8a5c'],
  tide: ['#0a4a6e', '#12879b', '#35dcc8'],
  thorn: ['#2e4d18', '#74941c', '#f0bc3c'],
};
const HALO = { ember: '#ffd166', tide: '#d8fbff', thorn: '#ffe9a8' };

// Glowing eye: bright iris, dark pupil, white spark.
const eye = (x, y, r = 2.7, iris = '#ffd166') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${iris}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#1b1030"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff"/>`;

// Creature illustrations in a 100x74 box. Flat vivid shapes, dark outline
// (set on the wrapping group), cream highlights, element-coloured accents.
const CREATURES = {
  fox: `
    <path d="M24 54 Q4 58 8 34 Q22 38 30 48Z" fill="#f2762e"/>
    <path d="M12 40 Q6 44 9 52 Q16 50 18 44Z" fill="#fff1d6"/>
    <path d="M26 60 Q28 42 48 40 L66 34 L84 40 L70 48 Q76 58 62 62 L58 68 L50 68 L46 62 L34 68 L28 68Z" fill="#f2762e"/>
    <path d="M34 58 Q50 52 64 56 Q54 64 40 62Z" fill="#fff1d6"/>
    <path d="M62 36 L58 20 L72 30 L82 18 L84 36 Q74 44 62 36Z" fill="#f2762e"/>
    <path d="M64 30 L62 23 L69 29Z M80 28 L82 22 L84 32Z" fill="#7a2b12"/>
    <path d="M70 44 L84 40 L76 50 Q70 48 70 44Z" fill="#fff1d6"/>
    <circle cx="83" cy="40" r="2.2" fill="#1b1030"/>${eye(72, 36, 2.6)}
    <path d="M18 24 q3 -7 0 -12 q6 5 4 12 q-2 4 -4 0Z M30 18 q3 -6 0 -10 q5 4 3 10 q-1 3 -3 0Z" fill="#ffc857"/>`,
  moth: `
    <ellipse cx="30" cy="34" rx="25" ry="15" transform="rotate(-26 30 34)" fill="#e8a33c"/>
    <ellipse cx="70" cy="34" rx="25" ry="15" transform="rotate(26 70 34)" fill="#e8a33c"/>
    <ellipse cx="26" cy="52" rx="17" ry="10" transform="rotate(24 26 52)" fill="#c47b12"/>
    <ellipse cx="74" cy="52" rx="17" ry="10" transform="rotate(-24 74 52)" fill="#c47b12"/>
    <circle cx="28" cy="30" r="6" fill="#8f2d1d"/><circle cx="72" cy="30" r="6" fill="#8f2d1d"/>
    <circle cx="28" cy="30" r="2.6" fill="#ffd166"/><circle cx="72" cy="30" r="2.6" fill="#ffd166"/>
    <ellipse cx="50" cy="46" rx="7" ry="17" fill="#5c3a1e"/>
    <path d="M44 38 Q50 42 56 38 M44 48 Q50 52 56 48" stroke="#e8a33c" stroke-width="2.4" fill="none"/>
    <circle cx="50" cy="26" r="7" fill="#7a4a22"/>
    <path d="M46 21 Q36 8 26 8 M54 21 Q64 8 74 8" stroke="#ffd166" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="26" cy="8" r="3" fill="#ffd166"/><circle cx="74" cy="8" r="3" fill="#ffd166"/>
    ${eye(47, 25, 2.2)}${eye(53, 25, 2.2)}`,
  dancer: `
    <path d="M50 30 Q30 44 26 68 Q50 58 74 68 Q70 44 50 30Z" fill="#d63c2e"/>
    <path d="M50 34 Q40 48 38 64 Q50 58 62 64 Q60 48 50 34Z" fill="#ff7a59"/>
    <path d="M42 36 Q26 32 18 20 M58 36 Q74 32 82 20" stroke="#f4c48a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M18 20 q-6 -12 2 -18 q2 8 6 10 q6 -6 6 -12 q8 10 0 20 q-7 6 -14 0Z" fill="#ffc857"/>
    <path d="M82 20 q6 -12 -2 -18 q-2 8 -6 10 q-6 -6 -6 -12 q-8 10 0 20 q7 6 14 0Z" fill="#ffc857"/>
    <circle cx="50" cy="20" r="9" fill="#f4c48a"/>
    <path d="M41 18 Q42 8 50 8 Q58 8 59 18 Q54 13 50 13 Q46 13 41 18Z" fill="#2a1430"/>
    <circle cx="50" cy="8" r="4" fill="#2a1430"/><circle cx="50" cy="8" r="1.8" fill="#ffd166"/>
    ${eye(46.5, 20, 1.7, '#2a1430')}${eye(53.5, 20, 1.7, '#2a1430')}
    <path d="M46 25 Q50 27.5 54 25" stroke="#b03a2e" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M44 30 Q50 34 56 30" stroke="#ffd166" stroke-width="2.4" fill="none"/>`,
  stag: `
    <path d="M24 62 L30 44 Q48 34 66 40 L80 34 L84 44 Q76 54 60 54 L62 68 L54 68 L50 56 L38 68 L31 68Z" fill="#8a5a34"/>
    <path d="M32 52 Q48 46 62 50 Q52 58 38 56Z" fill="#e8c9a0"/>
    <path d="M66 40 L78 22 L90 30 L84 46 Q74 50 66 40Z" fill="#9c683c"/>
    <path d="M84 42 L92 36 L90 46Z" fill="#e8c9a0"/><circle cx="90" cy="38" r="2" fill="#1b1030"/>
    <path d="M76 24 Q70 8 56 4 M72 14 L60 12 M74 18 L64 22 M82 26 Q86 10 96 6 M85 16 L94 16" stroke="#e8c9a0" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="58" cy="16" rx="4" ry="5.5" fill="#ffc857"/><ellipse cx="95" cy="20" rx="4" ry="5.5" fill="#ff7a59"/>
    ${eye(80, 34, 2.6)}
    <path d="M28 48 Q18 44 16 34 Q26 38 30 44Z" fill="#6e4525"/>`,
  serpent: `
    <path d="M8 62 Q30 48 48 58 Q66 68 82 54 L92 60 Q78 74 52 70 Q24 72 8 62Z" fill="#c93b2e"/>
    <path d="M16 52 Q36 36 54 46 Q72 56 80 38 L70 30 Q64 44 48 36 Q30 28 16 52Z" fill="#e85d3c"/>
    <path d="M70 32 L64 14 L80 8 L92 18 L84 34 Q76 38 70 32Z" fill="#e85d3c"/>
    <path d="M68 16 L60 6 L72 10Z M82 10 L84 0 L90 12Z" fill="#ffd166"/>
    <path d="M84 26 L96 22 L88 32Z" fill="#fff1d6"/>
    <path d="M92 24 l7 -3 M92 24 l7 2" stroke="#ff5d73" stroke-width="2" stroke-linecap="round"/>
    ${eye(78, 20, 2.8)}
    <path d="M24 56 q6 4 12 2 M44 62 q6 4 12 1 M30 44 q6 3 12 1" stroke="#ffd166" stroke-width="2.4" fill="none"/>
    <path d="M14 34 q3 -8 0 -13 q6 5 4 13 q-2 4 -4 0Z" fill="#ffc857"/>`,
  dragon: `
    <path d="M38 40 Q18 34 6 12 Q26 16 38 30Z" fill="#ff8a5c"/>
    <path d="M58 34 Q56 12 72 2 Q74 22 66 36Z" fill="#ff8a5c"/>
    <path d="M14 64 Q24 44 48 42 L70 34 L88 42 L74 52 Q80 62 64 66 L60 70 L52 70 L48 64 L30 70 L22 70Z" fill="#b02a3c"/>
    <path d="M34 58 Q52 52 68 56 Q58 66 42 64Z" fill="#ffd166"/>
    <path d="M68 36 L76 20 L92 26 L88 44 Q78 48 68 36Z" fill="#c93b4a"/>
    <path d="M76 22 L70 10 L82 16Z M86 24 L90 12 L94 24Z" fill="#ffd166"/>
    <path d="M84 40 L94 38 L88 46Z" fill="#fff1d6"/>${eye(82, 32, 2.7)}
    <ellipse cx="34" cy="36" rx="4" ry="5.5" fill="#ffc857"/><ellipse cx="46" cy="32" rx="4" ry="5.5" fill="#2fd4c4"/><ellipse cx="58" cy="30" rx="4" ry="5.5" fill="#ff8fb2"/>
    <path d="M16 60 Q6 62 4 50 Q14 52 18 56Z" fill="#8f1f30"/>`,
  flame: `
    <path d="M50 2 Q64 24 70 40 Q78 62 58 70 Q38 74 30 56 Q24 40 38 26 Q38 42 46 46 Q40 22 50 2Z" fill="#e85d3c"/>
    <path d="M50 20 Q60 36 62 48 Q64 62 52 66 Q40 68 36 56 Q34 44 44 36 Q44 46 49 48 Q45 32 50 20Z" fill="#ffc857"/>
    <path d="M50 40 Q56 50 54 58 Q50 64 45 58 Q42 50 50 40Z" fill="#fff7e0"/>
    <circle cx="24" cy="30" r="2.6" fill="#ffd166"/><circle cx="78" cy="24" r="2.2" fill="#ffd166"/><circle cx="84" cy="48" r="2.8" fill="#ff7a59"/><circle cx="16" cy="52" r="2" fill="#ff7a59"/>`,
  burst: `
    <path d="M50 2 L57 26 L84 12 L66 34 L94 36 L68 47 L88 64 L60 56 L54 72 L44 55 L16 66 L33 47 L6 38 L34 34 L18 12 L43 26Z" fill="#e85d3c"/>
    <path d="M50 16 L55 32 L72 24 L60 38 L78 40 L61 47 L72 58 L56 51 L51 64 L45 50 L28 58 L39 45 L22 38 L40 35 L30 20 L45 30Z" fill="#ffc857"/>
    <circle cx="50" cy="41" r="9" fill="#fff7e0"/>
    <circle cx="14" cy="14" r="2.4" fill="#ffd166"/><circle cx="88" cy="66" r="2.4" fill="#ffd166"/><circle cx="90" cy="10" r="2" fill="#ff7a59"/>`,
  koi: `
    <path d="M64 36 L90 20 L84 40 L92 58 L64 48Z" fill="#ff9d5c"/>
    <path d="M12 42 Q34 22 62 30 Q76 36 72 46 Q68 58 44 58 Q22 56 12 42Z" fill="#fff4e0"/>
    <path d="M30 30 Q44 24 52 34 Q44 44 30 42 Q24 36 30 30Z M52 48 Q62 44 68 50 Q60 58 50 55Z" fill="#f2762e"/>
    <path d="M40 54 Q48 64 60 62 Q52 52 40 54Z" fill="#ff9d5c"/>
    ${eye(24, 40, 3, '#2a1430')}
    <path d="M14 46 Q8 50 4 48 M15 50 Q10 56 5 56" stroke="#f2762e" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="18" cy="18" r="3.4" fill="none" stroke="#a7f3ea" stroke-width="1.8"/>
    <circle cx="30" cy="10" r="2.4" fill="none" stroke="#a7f3ea" stroke-width="1.6"/>
    <circle cx="84" cy="66" r="2.8" fill="none" stroke="#a7f3ea" stroke-width="1.6"/>`,
  crane: `
    <path d="M28 58 Q34 38 56 36 Q74 36 76 46 Q72 58 50 58 L52 70 L46 70 L42 58Z" fill="#f4f7f2"/>
    <path d="M38 44 Q28 24 8 18 Q26 34 34 50Z" fill="#2a9db8"/>
    <path d="M44 42 Q58 34 70 42 Q60 52 46 50Z" fill="#57c8dc"/>
    <path d="M68 40 Q76 26 84 22 L96 26 L85 32 Q80 42 72 46Z" fill="#f4f7f2"/>
    <circle cx="84" cy="24" r="3.4" fill="#e52b4f"/>
    <path d="M88 28 L100 30 L88 34Z" fill="#2a1430"/>${eye(82, 29, 2.2, '#2a1430')}
    <path d="M30 56 L14 64 L26 50Z" fill="#2a9db8"/>`,
  oracle: `
    <path d="M32 70 Q34 38 50 32 Q66 38 68 70Z" fill="#0e6e7e"/>
    <path d="M38 70 Q40 46 50 42 Q60 46 62 70Z" fill="#14919b"/>
    <circle cx="50" cy="24" r="11" fill="#e8b48a"/>
    <path d="M36 26 Q36 8 50 7 Q64 8 64 26 Q64 34 58 30 Q60 18 50 16 Q40 18 42 30 Q36 34 36 26Z" fill="#0a4a5e"/>
    <path d="M42 15 Q50 11 58 15" stroke="#a7f3ea" stroke-width="2.2" fill="none"/>
    <circle cx="50" cy="12" r="2.6" fill="#a7f3ea"/>
    ${eye(45.5, 24, 1.8, '#2a1430')}${eye(54.5, 24, 1.8, '#2a1430')}
    <path d="M46 29 Q50 31 54 29" stroke="#8a4a3a" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="52" r="11" fill="#57d8e8"/>
    <circle cx="46" cy="48" r="3.4" fill="#eaffff"/>
    <path d="M50 45 l1.8 4.6 4.6 1.8 -4.6 1.8 -1.8 4.6 -1.8 -4.6 -4.6 -1.8 4.6 -1.8Z" fill="#fff7e0"/>
    <path d="M36 54 Q42 60 46 58 M64 54 Q58 60 54 58" stroke="#e8b48a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  turtle: `
    <path d="M14 58 Q16 30 48 28 Q80 30 84 58 Q50 68 14 58Z" fill="#2e8b6e"/>
    <path d="M24 52 Q28 36 48 35 Q70 36 75 52 Q50 59 24 52Z" fill="#3fae7d"/>
    <path d="M38 38 L50 36 L58 44 L52 54 L40 54 L34 45Z" fill="#57c98a"/>
    <path d="M38 38 L28 44 M58 44 L70 42 M40 54 L34 58 M52 54 L60 58" stroke="#1d5c46" stroke-width="2.2"/>
    <circle cx="48" cy="45" r="3" fill="#ffd166"/>
    <circle cx="90" cy="48" r="8" fill="#7dc98a"/>
    ${eye(92, 46, 2.4, '#2a1430')}
    <path d="M94 52 Q90 54 87 52" stroke="#1d5c46" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M26 62 L18 70 L32 70Z M70 62 L78 70 L62 70Z" fill="#7dc98a"/>
    <ellipse cx="48" cy="22" rx="5" ry="6.5" fill="#ffc857"/>
    <path d="M48 28 L48 32" stroke="#8f5a10" stroke-width="2"/>`,
  whale: `
    <path d="M66 34 L92 16 L88 38 L96 54 L68 48Z" fill="#3a6fd8"/>
    <path d="M8 44 Q26 20 58 24 Q78 28 76 44 Q72 60 42 60 Q16 58 8 44Z" fill="#4a86e8"/>
    <path d="M16 52 Q40 62 68 52 Q60 62 40 62 Q22 60 16 52Z" fill="#cfe8ff"/>
    <path d="M24 56 Q42 61 60 56 M28 60 Q42 64 56 60" stroke="#8fb8e8" stroke-width="1.8" fill="none"/>
    <path d="M40 58 Q46 70 60 68 Q52 56 40 58Z" fill="#3a6fd8"/>
    <path d="M52 16 a7 7 0 1 0 4 12 a9 9 0 1 1 -4 -12Z" fill="#ffe9a8"/>
    ${eye(24, 42, 3)}
    <path d="M14 50 Q22 54 30 52" stroke="#1d3a6e" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M34 22 Q30 12 22 10 M40 20 Q40 9 34 5 M46 21 Q50 11 58 9" stroke="#a7f3ea" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="21" cy="9" r="2.4" fill="#a7f3ea"/><circle cx="34" cy="4" r="2.4" fill="#a7f3ea"/><circle cx="59" cy="8" r="2.4" fill="#a7f3ea"/>`,
  wave: `
    <path d="M4 66 Q10 34 38 26 Q66 18 78 36 Q86 48 74 54 Q64 58 60 48 Q58 40 66 38 Q58 28 42 34 Q24 40 22 66Z" fill="#14919b"/>
    <path d="M4 66 Q10 34 38 26 Q60 20 74 32 Q52 24 34 34 Q18 44 16 66Z" fill="#2fd4c4"/>
    <circle cx="76" cy="34" r="5" fill="#eaffff"/><circle cx="86" cy="42" r="4" fill="#eaffff"/>
    <circle cx="64" cy="24" r="3.6" fill="#eaffff"/><circle cx="40" cy="20" r="3" fill="#a7f3ea"/>
    <path d="M4 66 Q24 58 44 66 Q64 58 84 66 Q92 62 98 66 L98 74 L4 74Z" fill="#0a5a6e"/>
    <path d="M14 62 q6 -4 12 0 M52 62 q6 -4 12 0" stroke="#a7f3ea" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  swirl: `
    <path d="M50 8 a30 30 0 1 1 -30 30 a22 22 0 1 0 22 -22 a14 14 0 1 1 -14 14 a7 7 0 1 0 7 -7" stroke="#2fd4c4" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M50 8 a30 30 0 0 1 26 16" stroke="#a7f3ea" stroke-width="8" fill="none" stroke-linecap="round"/>
    <circle cx="82" cy="62" r="3.4" fill="#eaffff"/><circle cx="16" cy="16" r="3" fill="#eaffff"/>
    <circle cx="88" cy="20" r="2.6" fill="#a7f3ea"/><circle cx="12" cy="64" r="2.6" fill="#a7f3ea"/>
    <path d="M44 66 l6 -8 6 8Z" fill="#ffd166"/>`,
  shield: `
    <path d="M50 4 L82 14 L82 40 Q82 64 50 74 Q18 64 18 40 L18 14Z" fill="#14919b"/>
    <path d="M50 11 L74 18 L74 40 Q74 58 50 66 Q26 58 26 40 L26 18Z" fill="#57d8e8"/>
    <path d="M32 20 L46 16 L36 52 L28 44Z" fill="#eaffff" opacity=".55"/>
    <ellipse cx="50" cy="38" rx="9" ry="11" fill="#ffc857"/>
    <path d="M43 33 Q50 36 57 33 M42 39 Q50 42 58 39 M43 45 Q50 48 57 45" stroke="#8f5a10" stroke-width="1.6" fill="none"/>
    <path d="M50 27 L50 22 M50 49 L50 55" stroke="#8f5a10" stroke-width="2.4" stroke-linecap="round"/>`,
  sprite: `
    <ellipse cx="28" cy="34" rx="19" ry="9" transform="rotate(-32 28 34)" fill="#9be15d"/>
    <ellipse cx="72" cy="34" rx="19" ry="9" transform="rotate(32 72 34)" fill="#9be15d"/>
    <ellipse cx="32" cy="48" rx="14" ry="7" transform="rotate(28 32 48)" fill="#57b83e"/>
    <ellipse cx="68" cy="48" rx="14" ry="7" transform="rotate(-28 68 48)" fill="#57b83e"/>
    <path d="M50 34 L40 62 L47 56 L50 64 L53 56 L60 62Z" fill="#3f9e4d"/>
    <circle cx="50" cy="24" r="10" fill="#f4c48a"/>
    <path d="M40 22 Q42 10 50 10 Q58 10 60 22 Q54 16 50 16 Q46 16 40 22Z" fill="#57b83e"/>
    <circle cx="50" cy="9" r="3.4" fill="#ffc857"/>
    ${eye(46, 24, 1.9, '#2a1430')}${eye(54, 24, 1.9, '#2a1430')}
    <circle cx="42" cy="28" r="2.4" fill="#ff9db0"/><circle cx="58" cy="28" r="2.4" fill="#ff9db0"/>
    <path d="M47 29 Q50 31 53 29" stroke="#b03a2e" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  hound: `
    <path d="M22 62 L28 42 Q48 32 66 40 L84 32 L88 44 Q78 54 60 54 L62 68 L54 68 L48 56 L36 68 L29 68Z" fill="#7a5a34"/>
    <path d="M34 52 Q50 46 64 50 Q54 58 40 56Z" fill="#c9a86a"/>
    <path d="M64 40 L76 24 L90 30 L86 48 Q74 52 64 40Z" fill="#8a683c"/>
    <path d="M74 26 Q64 14 52 16 Q62 26 70 32Z" fill="#57b83e"/>
    <path d="M84 44 L94 40 L90 50Z" fill="#c9a86a"/><circle cx="93" cy="41" r="2.2" fill="#1b1030"/>
    ${eye(80, 36, 2.6)}
    <path d="M62 46 Q68 52 76 50" stroke="#3f9e4d" stroke-width="3.4" fill="none"/>
    <circle cx="66" cy="50" r="2.6" fill="#ff5d73"/><circle cx="73" cy="51" r="2.6" fill="#ffc857"/>
    <path d="M24 46 Q10 44 8 30 Q20 32 27 40Z" fill="#57b83e"/>`,
  owl: `
    <ellipse cx="50" cy="44" rx="25" ry="28" fill="#c98a3c"/>
    <path d="M30 28 L22 10 L42 20 M70 28 L78 10 L58 20Z" fill="#a86e28"/>
    <ellipse cx="50" cy="54" rx="15" ry="16" fill="#f4dcb0"/>
    <path d="M40 50 q5 4 10 0 q5 4 10 0 M42 59 q4 4 8 0 q4 4 8 0" stroke="#c98a3c" stroke-width="2.2" fill="none"/>
    <circle cx="39" cy="36" r="9" fill="#fff7e0"/><circle cx="61" cy="36" r="9" fill="#fff7e0"/>
    ${eye(39, 36, 4.6, '#e8a33c')}${eye(61, 36, 4.6, '#e8a33c')}
    <path d="M45 46 L55 46 L50 53Z" fill="#e85d3c"/>
    <path d="M28 42 Q20 54 28 64 Q34 54 32 44Z M72 42 Q80 54 72 64 Q66 54 68 44Z" fill="#a86e28"/>
    <path d="M42 71 l-2 3 M58 71 l2 3" stroke="#e85d3c" stroke-width="2.6" stroke-linecap="round"/>`,
  gardener: `
    <path d="M50 30 Q38 44 40 70 L60 70 Q62 44 50 30Z" fill="#3f7a3a"/>
    <path d="M44 40 L56 40 L58 70 L42 70Z" fill="#c9a86a"/>
    <circle cx="50" cy="20" r="10" fill="#c98a5c"/>
    <path d="M32 16 Q50 4 68 16 L64 20 L36 20Z" fill="#e8c95c"/>
    <path d="M42 12 Q50 6 58 12 L56 16 L44 16Z" fill="#d8b43c"/>
    <path d="M43 27 Q50 34 57 27 Q56 36 50 37 Q44 36 43 27Z" fill="#e8e0d0"/>
    ${eye(46, 20, 1.8, '#2a1430')}${eye(54, 20, 1.8, '#2a1430')}
    <path d="M58 44 Q70 48 74 58" stroke="#c98a5c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M70 54 L86 54 L82 68 L74 68Z" fill="#57a8b8"/>
    <path d="M86 56 L94 48" stroke="#57a8b8" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="95" cy="46" r="2" fill="#a7f3ea"/><circle cx="91" cy="52" r="1.7" fill="#a7f3ea"/>
    <path d="M42 46 Q32 50 28 58" stroke="#c98a5c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="27" cy="60" r="4.4" fill="#ff5d73"/><circle cx="27" cy="60" r="1.8" fill="#ffd166"/>`,
  treant: `
    <path d="M40 72 L45 42 L32 28 M60 72 L55 42 L70 26 M50 46 L50 24" stroke="#6e4a26" stroke-width="8" fill="none" stroke-linecap="round"/>
    <circle cx="30" cy="22" r="15" fill="#3f9e4d"/><circle cx="68" cy="20" r="16" fill="#57b83e"/>
    <circle cx="50" cy="12" r="14" fill="#7dc94d"/>
    <circle cx="38" cy="16" r="3" fill="#ff5d73"/><circle cx="62" cy="10" r="3" fill="#ffc857"/>
    <circle cx="72" cy="26" r="3" fill="#ff5d73"/><circle cx="28" cy="28" r="2.6" fill="#ffc857"/>
    <path d="M42 72 Q44 52 50 50 Q56 52 58 72Z" fill="#8a6238"/>
    ${eye(45, 58, 2.4)}${eye(55, 58, 2.4)}
    <path d="M45 66 Q50 69 55 66" stroke="#3a2612" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M34 34 Q22 40 16 50 M68 32 Q80 38 86 48" stroke="#6e4a26" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M40 72 L32 74 M60 72 L68 74" stroke="#6e4a26" stroke-width="4" stroke-linecap="round"/>`,
  bloom: `
    <ellipse cx="50" cy="16" rx="10" ry="15" fill="#ff8fb2"/>
    <ellipse cx="50" cy="58" rx="10" ry="15" fill="#ff8fb2"/>
    <ellipse cx="28" cy="37" rx="15" ry="10" fill="#ff8fb2"/>
    <ellipse cx="72" cy="37" rx="15" ry="10" fill="#ff8fb2"/>
    <ellipse cx="35" cy="22" rx="11" ry="8" transform="rotate(-40 35 22)" fill="#ffb2c9"/>
    <ellipse cx="65" cy="22" rx="11" ry="8" transform="rotate(40 65 22)" fill="#ffb2c9"/>
    <ellipse cx="35" cy="52" rx="11" ry="8" transform="rotate(40 35 52)" fill="#ffb2c9"/>
    <ellipse cx="65" cy="52" rx="11" ry="8" transform="rotate(-40 65 52)" fill="#ffb2c9"/>
    <circle cx="50" cy="37" r="11" fill="#ffc857"/>
    <circle cx="46" cy="34" r="1.8" fill="#8f5a10"/><circle cx="54" cy="34" r="1.8" fill="#8f5a10"/>
    <circle cx="50" cy="41" r="1.8" fill="#8f5a10"/>
    <path d="M50 66 Q48 72 42 74" stroke="#3f9e4d" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M46 70 Q36 66 32 58 Q42 60 46 66Z" fill="#57b83e"/>`,
  lanterns: `
    <path d="M6 6 Q50 20 94 6" stroke="#5a4a72" stroke-width="2" fill="none"/>
    <g><path d="M24 12 L24 20" stroke="#5a4a72" stroke-width="2"/>
    <ellipse cx="24" cy="34" rx="12" ry="15" fill="#ff7a59"/>
    <path d="M14 27 Q24 31 34 27 M13 35 Q24 39 35 35 M14 43 Q24 47 34 43" stroke="#8f2d1d" stroke-width="1.6" fill="none"/>
    <path d="M24 49 L24 58" stroke="#ffc857" stroke-width="2.6"/></g>
    <g><path d="M50 15 L50 22" stroke="#5a4a72" stroke-width="2"/>
    <ellipse cx="50" cy="38" rx="14" ry="17" fill="#ffc857"/>
    <path d="M38 30 Q50 34 62 30 M37 39 Q50 43 63 39 M38 48 Q50 52 62 48" stroke="#8f5a10" stroke-width="1.7" fill="none"/>
    <path d="M50 55 L50 65" stroke="#ff7a59" stroke-width="2.8"/></g>
    <g><path d="M76 12 L76 20" stroke="#5a4a72" stroke-width="2"/>
    <ellipse cx="76" cy="34" rx="12" ry="15" fill="#2fd4c4"/>
    <path d="M66 27 Q76 31 86 27 M65 35 Q76 39 87 35 M66 43 Q76 47 86 43" stroke="#0c5a63" stroke-width="1.6" fill="none"/>
    <path d="M76 49 L76 58" stroke="#ffc857" stroke-width="2.6"/></g>`,
  vines: `
    <path d="M16 74 Q20 42 42 34 Q66 26 72 6 M42 34 Q60 46 86 42 M28 54 Q12 50 8 36" stroke="#3f7a3a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M16 74 Q20 42 42 34 Q66 26 72 6" stroke="#57b83e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M34 42 l-6 -3 M52 30 l-2 -7 M64 44 l6 -4" stroke="#e8dcbb" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="72" cy="10" r="8" fill="#ff5d73"/><circle cx="72" cy="10" r="3.4" fill="#ffd166"/>
    <circle cx="88" cy="42" r="7" fill="#ff8fb2"/><circle cx="88" cy="42" r="3" fill="#ffd166"/>
    <circle cx="10" cy="32" r="6.4" fill="#ff5d73"/><circle cx="10" cy="32" r="2.8" fill="#ffd166"/>
    <path d="M48 52 Q40 62 30 62 Q36 50 48 52Z M60 24 Q70 18 78 22 Q70 30 60 28Z" fill="#57b83e"/>`,
  imp: `
    <path d="M34 66 Q30 44 50 40 Q70 44 66 66 L58 60 L54 68 L48 60 L42 68Z" fill="#e85d3c"/>
    <circle cx="50" cy="28" r="14" fill="#f2762e"/>
    <path d="M38 20 L28 6 L44 14 M62 20 L72 6 L56 14Z" fill="#ffd166"/>
    <path d="M36 30 L22 24 L34 38 M64 30 L78 24 L66 38Z" fill="#c93b2e"/>
    ${eye(44, 27, 3)}${eye(56, 27, 3)}
    <path d="M42 36 Q50 42 58 36 L54 40 L50 37 L46 40Z" fill="#fff7e0"/>
    <path d="M64 58 Q80 60 84 46 L90 52 Q84 68 66 66Z" fill="#c93b2e"/>
    <path d="M84 46 q4 -8 0 -13 q7 5 5 13 q-2 5 -5 0Z" fill="#ffc857"/>
    <path d="M30 50 Q18 46 14 34 M70 50 Q78 44 80 36" stroke="#f2762e" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  archer: `
    <path d="M42 70 Q40 44 52 34 L62 44 Q64 58 60 70Z" fill="#8f2d1d"/>
    <circle cx="52" cy="24" r="10" fill="#c98a5c"/>
    <path d="M40 22 Q44 10 56 12 Q64 16 62 26 Q56 18 48 18 Q42 19 40 22Z" fill="#2a1430"/>
    <path d="M60 14 q6 -8 14 -8 q-2 8 -10 11Z" fill="#ff7a59"/>
    ${eye(48, 24, 1.8, '#2a1430')}${eye(56, 24, 1.8, '#2a1430')}
    <path d="M78 6 Q94 34 78 64" stroke="#e8c9a0" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M78 6 L78 64" stroke="#fff3cf" stroke-width="1.6"/>
    <path d="M56 38 L92 34" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/>
    <path d="M92 34 l-9 -4 M92 34 l-9 4" stroke="#fff7e0" stroke-width="3" stroke-linecap="round"/>
    <path d="M52 36 Q66 34 76 36 M50 44 Q62 42 72 38" stroke="#c98a5c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M44 52 L60 52" stroke="#ffd166" stroke-width="3.4"/>`,
  golem: `
    <path d="M28 70 L30 38 L44 26 L62 26 L74 40 L72 70 L60 62 L52 70 L42 62Z" fill="#9c6a4a"/>
    <path d="M34 44 L48 36 L58 46 L50 58 L36 56Z" fill="#b8835c"/>
    <path d="M30 40 L14 52 L20 66 L32 58 M72 42 L88 50 L84 66 L70 58Z" fill="#7a4e36"/>
    <circle cx="50" cy="48" r="9" fill="#ffc857"/>
    <circle cx="50" cy="48" r="5" fill="#ff7a59"/>
    <path d="M40 28 L44 14 L52 22 L58 12 L64 26 Q52 32 40 28Z" fill="#6e4530"/>
    ${eye(45, 30, 2.4)}${eye(57, 30, 2.4)}
    <path d="M38 36 q4 3 8 1 M58 38 q4 2 7 -1 M36 62 q5 3 9 0" stroke="#ffb199" stroke-width="2.2" fill="none"/>
    <path d="M22 70 L30 62 M72 70 L66 62" stroke="#3a241a" stroke-width="4" stroke-linecap="round"/>`,
  wildfire: `
    <path d="M8 68 Q20 40 40 44 Q36 26 52 14 Q50 32 62 38 Q76 24 92 30 Q80 44 88 58 Q70 52 62 66 Q44 54 30 66 Q18 58 8 68Z" fill="#e85d3c"/>
    <path d="M20 66 Q30 48 44 50 Q42 36 54 28 Q54 42 64 46 Q74 38 82 42 Q72 52 76 62 Q62 54 54 64 Q40 54 20 66Z" fill="#ffc857"/>
    <path d="M36 64 Q44 52 54 54 Q52 44 60 38 Q62 50 68 54 Q58 58 52 64Z" fill="#fff7e0"/>
    <circle cx="16" cy="24" r="2.6" fill="#ffd166"/><circle cx="84" cy="14" r="2.4" fill="#ffd166"/>
    <circle cx="66" cy="10" r="2" fill="#ff7a59"/><circle cx="30" cy="12" r="2.2" fill="#ff7a59"/>
    <path d="M6 72 Q50 64 96 72 L96 74 L6 74Z" fill="#2a0d1c"/>`,
  diver: `
    <path d="M40 70 Q38 46 50 38 Q62 46 60 70Z" fill="#0e6e7e"/>
    <circle cx="50" cy="27" r="11" fill="#d8a878"/>
    <path d="M38 26 Q40 12 50 12 Q60 12 62 26 Q56 19 50 19 Q44 19 38 26Z" fill="#0a4a5e"/>
    <circle cx="50" cy="11" r="4" fill="#eaffff"/><circle cx="50" cy="11" r="2" fill="#ffd166"/>
    ${eye(45.5, 27, 1.8, '#2a1430')}${eye(54.5, 27, 1.8, '#2a1430')}
    <path d="M46 33 Q50 35 54 33" stroke="#8a4a3a" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M24 58 Q26 42 42 40 Q54 40 56 50 Q50 60 36 60 Q26 60 24 58Z" fill="#ff9db0"/>
    <path d="M28 52 Q40 46 52 50" stroke="#e52b6e" stroke-width="2.2" fill="none"/>
    <circle cx="40" cy="50" r="6" fill="#fff7e0"/><circle cx="38" cy="48" r="2" fill="#fff"/>
    <path d="M58 48 Q70 52 74 62" stroke="#d8a878" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="76" cy="20" r="3.2" fill="none" stroke="#a7f3ea" stroke-width="1.8"/>
    <circle cx="84" cy="32" r="2.4" fill="none" stroke="#a7f3ea" stroke-width="1.6"/>
    <circle cx="18" cy="26" r="2.6" fill="none" stroke="#a7f3ea" stroke-width="1.6"/>`,
  ray: `
    <path d="M6 44 Q30 18 52 26 Q76 16 96 40 Q74 40 62 52 Q50 62 38 52 Q20 42 6 44Z" fill="#3a6fd8"/>
    <path d="M16 42 Q36 26 52 32 Q70 26 86 40 Q68 40 58 48 Q50 54 42 48 Q28 40 16 42Z" fill="#57a8e8"/>
    <path d="M52 52 Q54 64 48 72" stroke="#3a6fd8" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="36" r="2.4" fill="#a7f3ea"/><circle cx="66" cy="34" r="2.4" fill="#a7f3ea"/>
    <circle cx="50" cy="30" r="2" fill="#eaffff"/><circle cx="24" cy="42" r="1.8" fill="#a7f3ea"/>
    <circle cx="78" cy="42" r="1.8" fill="#a7f3ea"/>
    ${eye(44, 44, 2.4)}${eye(58, 44, 2.4)}
    <path d="M46 50 Q51 53 56 50" stroke="#1d3a6e" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M84 12 l-6 10 h6 l-8 12" stroke="#ffd166" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  coral: `
    <path d="M38 70 L40 42 L60 42 L62 70Z" fill="#e52b6e"/>
    <path d="M40 50 L60 50 M41 60 L59 60" stroke="#ff8fb2" stroke-width="3"/>
    <circle cx="50" cy="30" r="12" fill="#ff8fb2"/>
    <path d="M38 28 Q36 12 28 8 M44 20 Q42 6 36 2 M56 20 Q58 6 64 2 M62 28 Q64 12 72 8" stroke="#e52b6e" stroke-width="4.4" fill="none" stroke-linecap="round"/>
    <circle cx="28" cy="8" r="3.4" fill="#ffd166"/><circle cx="72" cy="8" r="3.4" fill="#ffd166"/>
    <path d="M42 30 L58 30" stroke="#8f1030" stroke-width="3.4" stroke-linecap="round"/>
    ${eye(45, 30, 2.2)}${eye(55, 30, 2.2)}
    <path d="M66 40 L86 34 L84 58 Q74 66 66 58Z" fill="#14919b"/>
    <path d="M70 42 L82 38 L81 54 Q75 59 70 54Z" fill="#57d8e8"/>
    <ellipse cx="76" cy="47" rx="3.6" ry="4.6" fill="#ffc857"/>
    <path d="M36 44 L22 30" stroke="#e8c9a0" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M22 30 l-4 -10 M22 30 l6 -8 M22 30 l-10 -2" stroke="#a7f3ea" stroke-width="3" stroke-linecap="round"/>`,
  shrine: `
    <path d="M14 70 L20 44 L80 44 L86 70Z" fill="#0a5a6e"/>
    <path d="M24 44 L30 26 L70 26 L76 44Z" fill="#0e7284"/>
    <path d="M12 28 Q50 14 88 28 L82 34 Q50 24 18 34Z" fill="#e52b4f"/>
    <path d="M34 44 L34 70 M66 44 L66 70" stroke="#a7f3ea" stroke-width="3"/>
    <ellipse cx="50" cy="56" rx="10" ry="12" fill="#ffc857"/>
    <path d="M42 50 Q50 54 58 50 M41 57 Q50 61 59 57 M42 63 Q50 67 58 63" stroke="#8f5a10" stroke-width="1.7" fill="none"/>
    <path d="M50 44 L50 38 M50 68 L50 72" stroke="#8f5a10" stroke-width="2.6"/>
    <circle cx="24" cy="18" r="2.4" fill="#a7f3ea"/><circle cx="78" cy="14" r="2.2" fill="#a7f3ea"/>
    <path d="M6 72 Q26 66 46 72 Q66 66 94 72 L94 74 L6 74Z" fill="#04202e"/>`,
  acorn: `
    <path d="M38 70 L40 48 L60 48 L62 70Z" fill="#57b83e"/>
    <path d="M40 56 L60 56" stroke="#ffd166" stroke-width="3.4"/>
    <ellipse cx="50" cy="36" rx="13" ry="15" fill="#c98a3c"/>
    <path d="M36 30 Q50 18 64 30 L62 36 Q50 28 38 36Z" fill="#7a4a22"/>
    <path d="M50 20 Q52 12 60 10" stroke="#7a4a22" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M58 10 Q68 6 72 12 Q64 18 58 14Z" fill="#57b83e"/>
    ${eye(45, 38, 2.4, '#2a1430')}${eye(55, 38, 2.4, '#2a1430')}
    <path d="M45 45 Q50 48 55 45" stroke="#7a3c04" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="40" cy="43" r="2.6" fill="#ff9db0"/><circle cx="60" cy="43" r="2.6" fill="#ff9db0"/>
    <path d="M64 46 L84 40 L82 62 Q72 68 64 60Z" fill="#3f9e4d"/>
    <path d="M74 44 l2 5 5 .6 -3.8 3.4 1.2 5 -4.4 -2.6 -4.4 2.6 1.2 -5 -3.8 -3.4 5 -.6Z" fill="#ffd166"/>
    <path d="M36 48 L24 36" stroke="#e8c9a0" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M24 36 L18 24 L28 28Z" fill="#e8eef2"/>`,
  witch: `
    <path d="M36 70 Q38 46 50 42 Q62 46 64 70Z" fill="#5c2a7e"/>
    <circle cx="50" cy="32" r="10" fill="#f4c48a"/>
    <path d="M50 2 L64 28 Q50 22 36 28Z" fill="#3a1a5e"/>
    <path d="M28 30 Q50 22 72 30 L68 35 Q50 28 32 35Z" fill="#2a1244"/>
    <circle cx="66" cy="26" r="4.6" fill="#ff8fb2"/><circle cx="66" cy="26" r="1.9" fill="#ffd166"/>
    <path d="M38 34 Q36 52 42 58 M62 34 Q64 52 58 58" stroke="#2a1430" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eye(46, 32, 1.8, '#2a1430')}${eye(54, 32, 1.8, '#2a1430')}
    <path d="M46 38 Q50 40 54 38" stroke="#b03a2e" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M62 52 L82 36" stroke="#8a6238" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="85" cy="33" r="5" fill="#ff5d73"/><circle cx="85" cy="33" r="2.2" fill="#ffd166"/>
    <path d="M20 66 Q18 50 26 44 Q32 52 28 66Z M80 68 Q78 54 84 48 Q90 56 86 68Z" fill="#ff8fb2"/>
    <circle cx="25" cy="50" r="2" fill="#fff7e0"/><circle cx="84" cy="54" r="2" fill="#fff7e0"/>`,
  bear: `
    <path d="M22 66 Q20 40 44 36 L68 36 Q84 40 82 58 Q80 70 62 70 L60 64 L44 64 L42 70Z" fill="#7a5a34"/>
    <circle cx="76" cy="34" r="14" fill="#8a683c"/>
    <circle cx="66" cy="23" r="6" fill="#7a5a34"/><circle cx="86" cy="23" r="6" fill="#7a5a34"/>
    <circle cx="66" cy="23" r="2.8" fill="#c9a86a"/><circle cx="86" cy="23" r="2.8" fill="#c9a86a"/>
    <ellipse cx="82" cy="40" rx="7" ry="5.4" fill="#c9a86a"/>
    <circle cx="86" cy="37" r="2.4" fill="#1b1030"/>
    ${eye(72, 32, 2.6, '#2a1430')}
    <path d="M30 44 Q44 38 58 42 Q48 52 34 50Z" fill="#57b83e"/>
    <circle cx="38" cy="42" r="3.4" fill="#ff5d73"/><circle cx="52" cy="40" r="3" fill="#ffc857"/>
    <circle cx="62" cy="46" r="3.2" fill="#ff8fb2"/>
    <path d="M26 58 l-8 6 M34 64 l-6 6" stroke="#3f9e4d" stroke-width="3.4" stroke-linecap="round"/>`,
  harvest: `
    <circle cx="50" cy="34" r="24" fill="#ffd166"/>
    <circle cx="42" cy="28" r="4.4" fill="#f0bc3c"/><circle cx="58" cy="40" r="3.6" fill="#f0bc3c"/>
    <circle cx="56" cy="24" r="2.8" fill="#f0bc3c"/>
    ${eye(43, 34, 2.4, '#8f5a10')}${eye(57, 34, 2.4, '#8f5a10')}
    <path d="M44 42 Q50 46 56 42" stroke="#8f5a10" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M6 70 Q14 54 24 62 Q28 50 36 60 Q42 50 50 60 Q58 50 64 60 Q72 50 78 62 Q88 54 96 70 L96 74 L6 74Z" fill="#dda52c"/>
    <path d="M18 68 l2 -10 M34 68 l2 -12 M50 68 l2 -10 M66 68 l2 -12 M82 68 l2 -10" stroke="#b87e14" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="14" cy="14" r="2.2" fill="#fff7e0"/><circle cx="88" cy="10" r="2.4" fill="#fff7e0"/>`,
  juggler: `
    <path d="M38 70 Q40 46 50 42 Q60 46 62 70Z" fill="#8f2d1d"/>
    <path d="M44 52 L56 52 M43 62 L57 62" stroke="#ffd166" stroke-width="3"/>
    <circle cx="50" cy="32" r="10" fill="#e8b48a"/>
    <path d="M40 30 Q42 18 50 18 Q58 18 60 30 Q54 24 50 24 Q46 24 40 30Z" fill="#2a1430"/>
    <path d="M50 18 q5 -8 0 -14 q6 5 4 12 q-2 4 -4 2Z" fill="#ffc857"/>
    ${eye(46, 32, 1.8, '#2a1430')}${eye(54, 32, 1.8, '#2a1430')}
    <path d="M46 38 Q50 40 54 38" stroke="#b03a2e" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M42 48 Q30 44 24 34 M58 48 Q70 44 76 34" stroke="#e8b48a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M24 26 q6 -10 0 -18 q8 7 5 17 q-2 5 -5 1Z" fill="#ff7a59"/>
    <path d="M76 26 q-6 -10 0 -18 q-8 7 -5 17 q2 5 5 1Z" fill="#ffc857"/>
    <path d="M50 12 q5 -8 0 -13" stroke="none" fill="none"/>
    <circle cx="14" cy="44" r="3" fill="#ffd166"/><circle cx="86" cy="44" r="3" fill="#ff7a59"/>`,
  wolf: `
    <path d="M20 62 L28 42 Q48 32 68 40 L86 34 L90 46 Q80 56 60 56 L62 68 L54 68 L48 57 L36 68 L29 68Z" fill="#4a3a5e"/>
    <path d="M34 52 Q50 46 64 50 Q54 59 40 57Z" fill="#9d92c9"/>
    <path d="M66 40 L76 24 L90 30 L86 48 Q74 52 66 40Z" fill="#5c4a72"/>
    <path d="M74 26 L70 12 L80 20 M84 28 L86 14 L92 26Z" fill="#4a3a5e"/>
    <path d="M84 44 L96 42 L90 52Z" fill="#e8dcbb"/><circle cx="94" cy="43" r="2.2" fill="#1b1030"/>
    <path d="M86 49 l2 5 M90 48 l2 5" stroke="#fff7e0" stroke-width="2.2" stroke-linecap="round"/>
    ${eye(80, 36, 2.8)}
    <path d="M24 46 Q8 46 6 30 Q20 32 28 40Z" fill="#5c4a72"/>
    <path d="M14 58 q3 -7 0 -12 q6 5 4 12 q-2 4 -4 0Z M40 30 q3 -6 0 -10 q5 4 3 10 q-1 3 -3 0Z" fill="#ff7a59"/>`,
  phoenix: `
    <path d="M44 44 Q20 40 6 16 Q30 20 44 34Z" fill="#e85d3c"/>
    <path d="M58 40 Q64 16 84 6 Q82 28 68 42Z" fill="#e85d3c"/>
    <path d="M40 48 Q24 48 12 34 Q30 36 42 42Z M62 46 Q78 44 88 32 Q74 34 62 40Z" fill="#ffc857"/>
    <path d="M38 62 Q40 42 52 38 Q64 42 64 62 L57 56 L52 66 L46 56Z" fill="#c93b2e"/>
    <path d="M44 54 Q52 48 60 54 Q54 62 46 60Z" fill="#ffd166"/>
    <circle cx="52" cy="30" r="10" fill="#f2762e"/>
    <path d="M44 24 Q40 12 30 8 Q40 18 42 26 M52 20 Q52 8 44 2 Q54 8 56 18 M60 24 Q66 12 76 10 Q66 18 62 27Z" fill="#ffc857"/>
    <path d="M58 34 L70 32 L60 41Z" fill="#ffd166"/>
    ${eye(49, 29, 2.6)}
    <path d="M40 64 Q30 72 18 70 Q30 62 40 60Z M64 64 Q74 72 86 70 Q74 62 64 60Z" fill="#ff7a59"/>`,
  meteor: `
    <path d="M64 8 Q84 4 96 10 Q82 16 70 22Z" fill="#ff8a5c"/>
    <path d="M58 20 Q80 14 94 22 Q78 28 64 34Z" fill="#ffc857"/>
    <path d="M52 32 Q72 28 86 36 Q68 40 56 44Z" fill="#ff7a59"/>
    <circle cx="42" cy="46" r="21" fill="#8a4a34"/>
    <circle cx="34" cy="40" r="6" fill="#a85f42"/><circle cx="50" cy="54" r="5" fill="#6e3a28"/>
    <circle cx="48" cy="38" r="3.4" fill="#6e3a28"/>
    <path d="M28 56 q6 4 12 2 M44 64 q6 3 11 0" stroke="#ffc857" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M24 38 q-8 8 -6 18 q6 -8 10 -12Z M58 62 q8 4 16 2 q-8 6 -16 4Z" fill="#e85d3c"/>
    <circle cx="14" cy="16" r="2.4" fill="#ffd166"/><circle cx="88" cy="58" r="2.6" fill="#ffd166"/>
    <path d="M6 72 Q50 64 96 72 L96 74 L6 74Z" fill="#2a0d1c"/>`,
  bubble: `
    <circle cx="50" cy="38" r="27" fill="#a7f3ea" opacity=".28"/>
    <circle cx="50" cy="38" r="27" fill="none" stroke="#eaffff" stroke-width="2.4"/>
    <path d="M32 24 Q38 16 48 14" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M50 44 L42 62 L48 56 L51 64 L54 56 L60 62Z" fill="#14919b"/>
    <circle cx="50" cy="35" r="9" fill="#f0c8a0"/>
    <path d="M41 33 Q43 23 50 23 Q57 23 59 33 Q54 28 50 28 Q46 28 41 33Z" fill="#0a4a5e"/>
    <circle cx="50" cy="21" r="3" fill="#eaffff"/>
    ${eye(46.5, 35, 1.7, '#2a1430')}${eye(53.5, 35, 1.7, '#2a1430')}
    <circle cx="43" cy="39" r="2.2" fill="#ff9db0"/><circle cx="57" cy="39" r="2.2" fill="#ff9db0"/>
    <path d="M47 40 Q50 42 53 40" stroke="#b03a2e" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <circle cx="16" cy="52" r="4" fill="none" stroke="#a7f3ea" stroke-width="1.8"/>
    <circle cx="84" cy="26" r="3.2" fill="none" stroke="#a7f3ea" stroke-width="1.7"/>
    <circle cx="80" cy="60" r="2.6" fill="none" stroke="#a7f3ea" stroke-width="1.6"/>`,
  seal: `
    <path d="M14 62 Q18 38 46 36 Q74 36 82 50 Q86 62 70 66 L30 66 Q16 66 14 62Z" fill="#8fb8c9"/>
    <path d="M24 60 Q44 52 68 58 Q56 66 36 65Z" fill="#e8f4f8"/>
    <circle cx="76" cy="38" r="14" fill="#a8ccdc"/>
    <ellipse cx="84" cy="44" rx="7" ry="5.4" fill="#e8f4f8"/>
    <circle cx="88" cy="41" r="2.4" fill="#1b1030"/>
    <path d="M84 47 Q80 50 76 48" stroke="#3a5a6e" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M90 46 l8 -2 M90 49 l8 1 M72 46 l-8 2" stroke="#e8f4f8" stroke-width="1.6" stroke-linecap="round"/>
    ${eye(72, 34, 3, '#2a1430')}
    <circle cx="66" cy="42" r="3" fill="#ff9db0" opacity=".7"/>
    <path d="M34 64 Q30 72 20 72 Q26 62 34 60Z M58 65 Q58 73 48 74 Q52 64 58 62Z" fill="#6e9db3"/>
    <path d="M16 52 Q6 50 4 40 Q14 42 19 48Z" fill="#6e9db3"/>
    <circle cx="26" cy="20" r="3.2" fill="none" stroke="#a7f3ea" stroke-width="1.8"/>
    <circle cx="40" cy="12" r="2.4" fill="none" stroke="#a7f3ea" stroke-width="1.6"/>`,
  leviathan: `
    <path d="M6 62 Q26 46 44 54 Q62 62 76 48 L92 54 Q80 70 52 68 Q24 70 6 62Z" fill="#1d4a8f"/>
    <path d="M14 50 Q34 30 54 40 Q74 50 82 30 L70 22 Q64 38 46 30 Q28 22 14 50Z" fill="#2a6fd8"/>
    <path d="M30 36 L24 20 L38 28 M52 32 L50 14 L62 26 M70 30 L74 14 L82 28Z" fill="#57d8e8"/>
    <path d="M70 24 L66 6 L82 2 L94 12 L86 28 Q78 32 70 24Z" fill="#2a6fd8"/>
    <path d="M84 20 L97 16 L89 27Z" fill="#e8f4f8"/>
    <path d="M86 24 l3 5 M91 22 l3 5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
    ${eye(78, 14, 2.8)}
    <path d="M22 54 q6 4 12 2 M44 60 q6 4 12 1 M32 42 q6 3 12 1" stroke="#a7f3ea" stroke-width="2.4" fill="none"/>
    <circle cx="16" cy="18" r="3" fill="none" stroke="#a7f3ea" stroke-width="1.7"/>
    <circle cx="28" cy="10" r="2.2" fill="none" stroke="#a7f3ea" stroke-width="1.5"/>`,
  moonwave: `
    <path d="M66 6 a17 17 0 1 0 8 30 a21 21 0 1 1 -8 -30Z" fill="#ffe9a8"/>
    <path d="M4 66 Q12 38 38 32 Q62 27 72 42 Q79 53 68 58 Q59 61 56 52 Q55 45 62 44 Q55 36 42 40 Q26 45 24 66Z" fill="#14919b"/>
    <path d="M4 66 Q12 38 38 32 Q56 28 68 37 Q48 31 33 40 Q19 48 17 66Z" fill="#2fd4c4"/>
    <circle cx="72" cy="40" r="4.6" fill="#eaffff"/><circle cx="82" cy="48" r="3.6" fill="#eaffff"/>
    <path d="M4 66 Q24 58 44 66 Q64 58 84 66 Q92 62 98 66 L98 74 L4 74Z" fill="#0a5a6e"/>
    <path d="M14 62 q6 -4 12 0 M52 62 q6 -4 12 0" stroke="#a7f3ea" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="20" cy="16" r="2.2" fill="#fff7e0"/><circle cx="34" cy="8" r="1.8" fill="#fff7e0"/>`,
  mushroom: `
    <path d="M38 70 L42 44 L58 44 L62 70Z" fill="#e8dcbb"/>
    <path d="M42 56 L58 56" stroke="#c9a86a" stroke-width="3"/>
    <path d="M16 44 Q20 16 50 14 Q80 16 84 44 Q66 36 50 36 Q34 36 16 44Z" fill="#e52b4f"/>
    <circle cx="36" cy="26" r="5" fill="#fff7e0"/><circle cx="58" cy="20" r="4" fill="#fff7e0"/>
    <circle cx="68" cy="32" r="3.4" fill="#fff7e0"/><circle cx="26" cy="36" r="3" fill="#fff7e0"/>
    ${eye(45, 50, 2.2, '#2a1430')}${eye(55, 50, 2.2, '#2a1430')}
    <path d="M44 60 Q50 66 56 60 Q55 68 50 69 Q45 68 44 60Z" fill="#e8e0d0"/>
    <path d="M62 52 L80 40" stroke="#8a6238" stroke-width="3.6" stroke-linecap="round"/>
    <ellipse cx="83" cy="36" rx="5" ry="6.4" fill="#ffc857"/>
    <path d="M83 30 L83 40" stroke="#8f5a10" stroke-width="1.6"/>
    <path d="M20 70 Q18 60 24 56 Q28 62 26 70Z M78 70 Q76 62 82 58 Q86 64 84 70Z" fill="#57b83e"/>`,
  hart: `
    <path d="M34 70 L38 50 Q50 44 62 50 L66 70 L58 70 L54 58 L46 58 L42 70Z" fill="#c98a3c"/>
    <path d="M40 54 Q50 50 60 54 Q54 60 44 58Z" fill="#f4dcb0"/>
    <circle cx="50" cy="36" r="15" fill="#d8a04c"/>
    <path d="M38 28 Q26 22 24 8 M32 18 L20 14 M34 24 L24 26 M62 28 Q74 22 76 8 M68 18 L80 14 M66 24 L76 26" stroke="#ffd166" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="24" cy="7" r="3.4" fill="#ffc857"/><circle cx="76" cy="7" r="3.4" fill="#ffc857"/>
    <path d="M36 32 L24 28 L34 42 M64 32 L76 28 L66 42Z" fill="#b87e2e"/>
    <ellipse cx="50" cy="44" rx="7" ry="5.4" fill="#f4dcb0"/>
    <circle cx="50" cy="42" r="2.6" fill="#7a3c04"/>
    ${eye(43, 34, 2.6, '#2a1430')}${eye(57, 34, 2.6, '#2a1430')}
    <circle cx="50" cy="54" r="3.4" fill="#ff5d73"/>`,
  willow: `
    <path d="M42 72 L46 44 L54 44 L58 72Z" fill="#6e4a26"/>
    <path d="M46 52 Q50 48 54 52 M47 62 Q50 59 53 62" stroke="#4a2f16" stroke-width="2.2" fill="none"/>
    <path d="M14 46 Q10 16 50 12 Q90 16 86 46 Q78 34 72 44 Q68 30 60 42 Q54 28 46 42 Q38 28 32 44 Q24 32 14 46Z" fill="#3f9e4d"/>
    <path d="M22 44 Q20 58 26 66 M38 42 Q36 58 40 68 M62 42 Q64 58 60 68 M78 44 Q80 58 74 66" stroke="#57b83e" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="24" r="3" fill="#ffc857"/><circle cx="62" cy="20" r="3" fill="#ff8fb2"/>
    <circle cx="50" cy="30" r="2.6" fill="#ffd166"/>
    ${eye(46, 56, 2.2)}${eye(54, 56, 2.2)}
    <path d="M46 64 Q50 67 54 64" stroke="#3a2612" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M42 72 L32 74 M58 72 L68 74" stroke="#6e4a26" stroke-width="4" stroke-linecap="round"/>`,
  petals: `
    <path d="M50 10 a28 28 0 1 1 -28 28 a20 20 0 1 0 20 -20 a12 12 0 1 1 -12 12" stroke="#ff8fb2" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="78" cy="18" rx="9" ry="5.4" transform="rotate(36 78 18)" fill="#ffb2c9"/>
    <ellipse cx="20" cy="60" rx="9" ry="5.4" transform="rotate(-30 20 60)" fill="#ff8fb2"/>
    <ellipse cx="84" cy="58" rx="8" ry="4.8" transform="rotate(-42 84 58)" fill="#ffd166"/>
    <ellipse cx="16" cy="22" rx="8" ry="4.8" transform="rotate(28 16 22)" fill="#ffb2c9"/>
    <circle cx="50" cy="38" r="8" fill="#ffc857"/>
    <circle cx="47" cy="36" r="1.6" fill="#8f5a10"/><circle cx="53" cy="36" r="1.6" fill="#8f5a10"/>
    <circle cx="50" cy="41" r="1.6" fill="#8f5a10"/>
    <path d="M30 70 Q24 60 30 54 Q36 62 34 70Z M70 70 Q66 60 72 54 Q78 62 76 70Z" fill="#57b83e"/>`,
};

function scenery(el, seed) {
  const [dark, mid, bright] = SKIES[el];
  const stars = Array.from({ length: 12 }, (_, i) => {
    const x = (seed * 37 + i * 61) % 100;
    const y = (seed * 13 + i * 23) % 30;
    return `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.2 : 0.75}" fill="#fff7e0" opacity="${0.4 + (i % 4) * 0.14}"/>`;
  }).join('');
  const mid_layer = el === 'tide'
    ? '<path d="M0 52 Q18 42 36 50 Q54 58 72 50 Q88 43 100 50 L100 74 L0 74Z" fill="#06384a" opacity=".72"/>'
    : el === 'thorn'
      ? '<path d="M0 54 Q14 40 30 50 Q44 34 60 48 Q78 36 100 50 L100 74 L0 74Z" fill="#243d12" opacity=".78"/>'
      : '<path d="M0 56 L20 40 L38 52 L60 36 L82 50 L100 42 L100 74 L0 74Z" fill="#4a1428" opacity=".78"/>';
  const ground = el === 'tide'
    ? '<path d="M0 64 Q16 56 32 64 Q48 71 64 64 Q82 56 100 64 L100 74 L0 74Z" fill="#04202e"/><path d="M6 63 q7 -4 14 0 M42 66 q7 -4 14 0 M74 62 q7 -4 14 0" stroke="#2fd4c4" stroke-width="1.7" fill="none" opacity=".8"/>'
    : el === 'thorn'
      ? '<path d="M0 67 Q22 58 44 65 Q70 57 100 65 L100 74 L0 74Z" fill="#16280c"/><path d="M10 70 l2 -6 M26 71 l2 -6 M76 70 l2 -6 M90 71 l2 -6" stroke="#57b83e" stroke-width="1.8" stroke-linecap="round"/>'
      : '<path d="M0 68 L24 56 L44 65 L68 54 L88 63 L100 58 L100 74 L0 74Z" fill="#2a0d1c"/><path d="M14 68 q2 -6 0 -9 q5 4 3 9Z M84 66 q2 -6 0 -9 q5 4 3 9Z" fill="#ff7a59"/>';
  // Scenery is stretched sideways (viewBox is 140 wide) so card art boxes,
  // which are wider than tall, show the WHOLE creature instead of cropping it.
  return `<defs><linearGradient id="sky-${el}-${seed}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${dark}"/><stop offset=".58" stop-color="${mid}"/><stop offset="1" stop-color="${bright}"/></linearGradient></defs>
    <g transform="translate(-20 0) scale(1.4 1)">
    <rect width="100" height="74" fill="url(#sky-${el}-${seed})"/>${stars}
    <circle cx="50" cy="38" r="27" fill="${HALO[el]}" opacity=".2"/>
    <circle cx="50" cy="38" r="21" fill="${HALO[el]}" opacity=".32"/>
    ${mid_layer}${ground}</g>`;
}

export function cardArt(card, seed = 1) {
  const el = ELEMENTS[card.el];
  const body = CREATURES[card.art] || CREATURES.lanterns;
  return `<svg viewBox="-20 0 140 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${scenery(card.el, seed)}
    <g stroke="#1b1030" stroke-width="1.6" stroke-linejoin="round">${body}</g>
    <g fill="none" stroke="${el.glow}" stroke-width="1.1" opacity=".65"><rect x="-18.5" y="1.5" width="137" height="71" rx="5"/></g>
  </svg>`;
}

export function lanternSvg(lit, color = '#ffc857') {
  return `<svg viewBox="0 0 24 32" class="lantern ${lit ? 'lit' : 'dark'}" aria-hidden="true">
    <path d="M12 0 L12 5" stroke="#8a7a55" stroke-width="1.6"/>
    <ellipse cx="12" cy="16" rx="8.5" ry="10.5" fill="${lit ? color : '#2a2f4a'}"/>
    <path d="M5 10 Q12 13 19 10 M4 16 Q12 19 20 16 M5 22 Q12 25 19 22" stroke="${lit ? '#8f5a10' : '#171c30'}" fill="none" stroke-width="1.1"/>
    <path d="M12 27 L12 31" stroke="${lit ? '#ff8a5c' : '#3a4060'}" stroke-width="2"/>
  </svg>`;
}

// ---- Hero portraits: one unmistakable face per rival (and the guest) ----
// Drawn in a 100x100 medallion; `look` comes from RIVALS in cards.js.
const FACES = {
  guest: { skin: '#e8b48a', cloth: '#7a4a8f', trim: '#ffc857', bg: ['#2b1d5e', '#171036'] },
  'hero-ember': { skin: '#c98a5c', cloth: '#8f2d1d', trim: '#ffd166', bg: ['#6e2438', '#38142e'] },
  'hero-tide': { skin: '#f0c8a0', cloth: '#0e6e7e', trim: '#a7f3ea', bg: ['#0e5a6e', '#0a2e4a'] },
  'hero-thorn': { skin: '#e8b48a', cloth: '#3f7a3a', trim: '#ffc857', bg: ['#3a5c18', '#1d3312'] },
  'hero-lantern': { skin: '#d8a878', cloth: '#4a2a6e', trim: '#ffd166', bg: ['#5c3a10', '#2a1a3e'] },
  lamplighter: { skin: '#f4c48a', cloth: '#3f7a3a', trim: '#ffc857', bg: ['#3a3410', '#1d2b12'] },
  brine: { skin: '#d8a878', cloth: '#0e6e7e', trim: '#a7f3ea', bg: ['#06384a', '#04263b'] },
  cinder: { skin: '#c98a5c', cloth: '#8f2d1d', trim: '#ffd166', bg: ['#4a1428', '#2a0f2e'] },
  mira: { skin: '#f0c8a0', cloth: '#1d4a8f', trim: '#a7d8ff', bg: ['#123a6e', '#0a1e42'] },
  briar: { skin: '#e0aa7a', cloth: '#4a5a22', trim: '#9be15d', bg: ['#2b3d12', '#16280c'] },
  twins: { skin: '#f4c48a', cloth: '#8f2d4a', trim: '#ff8fb2', bg: ['#4a1030', '#2a0f2e'] },
  admiral: { skin: '#d8a878', cloth: '#2a3a8f', trim: '#ffd166', bg: ['#2a2a6e', '#141038'] },
  sovereign: { skin: '#e8b48a', cloth: '#6e1428', trim: '#ffd166', bg: ['#5c2a10', '#2a0f2e'] },
};

function portraitDetails(look, f) {
  switch (look) {
    case 'lamplighter': return `
      <path d="M30 34 Q32 16 50 15 Q68 16 70 34 L64 36 Q50 30 36 36Z" fill="#2e5c2a"/>
      <path d="M28 36 Q50 28 72 36 L70 41 Q50 34 30 41Z" fill="#1d3d1a"/>
      <circle cx="50" cy="24" r="3.4" fill="#ffc857"/>
      <path d="M38 62 Q50 70 62 62 L60 72 Q50 77 40 72Z" fill="#e85d3c"/>
      <path d="M76 96 L76 44" stroke="#8a7a55" stroke-width="3.4" stroke-linecap="round"/>
      <ellipse cx="76" cy="38" rx="7" ry="9" fill="#ffc857"/>
      <path d="M71 34 Q76 37 81 34 M70 39 Q76 42 82 39" stroke="#8f5a10" stroke-width="1.4" fill="none"/>`;
    case 'brine': return `
      <path d="M28 62 Q26 22 50 18 Q74 22 72 62 Q66 44 64 34 Q58 26 50 26 Q42 26 36 34 Q34 44 28 62Z" fill="#0a4a5e"/>
      <path d="M36 30 Q50 22 64 30" stroke="#a7f3ea" stroke-width="2.4" fill="none"/>
      <circle cx="34" cy="56" r="4" fill="#ffd166"/><circle cx="34" cy="56" r="1.6" fill="#8f5a10"/>
      <path d="M42 48 Q45 50 48 48 M52 48 Q55 50 58 48" stroke="#2a1430" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M44 74 Q50 68 56 74 L54 84 L46 84Z" fill="#a7f3ea"/>`;
    case 'cinder': return `
      <path d="M30 36 L34 16 L66 16 L70 36 Q50 28 30 36Z" fill="#6e1a12"/>
      <path d="M28 38 Q50 30 72 38 L74 44 Q50 37 26 44Z" fill="#2a1430"/>
      <path d="M50 18 l2.4 5 5.4.6 -4 3.6 1.2 5.4 -5 -2.8 -5 2.8 1.2 -5.4 -4 -3.6 5.4 -.6Z" fill="#ffd166"/>
      <path d="M60 44 L66 54" stroke="#f4c48a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M42 60 Q50 66 58 59" stroke="#5c2412" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M30 84 L44 76 L44 86 L30 92Z M70 84 L56 76 L56 86 L70 92Z" fill="#ffd166"/>`;
    case 'mira': return `
      <path d="M30 78 Q26 30 42 20 Q50 14 58 20 Q74 30 70 78 Q64 60 64 40 Q60 28 50 28 Q40 28 36 40 Q36 60 30 78Z" fill="#1a2340"/>
      <circle cx="38" cy="26" r="2.6" fill="#eaffff"/><circle cx="46" cy="20" r="2.2" fill="#eaffff"/>
      <circle cx="56" cy="19" r="2.6" fill="#eaffff"/><circle cx="63" cy="25" r="2.2" fill="#eaffff"/>
      <path d="M66 50 a6 6 0 1 0 3 11 a7.5 7.5 0 1 1 -3 -11Z" fill="#ffd166"/>
      <path d="M42 74 Q50 80 58 74" stroke="#a7d8ff" stroke-width="2.6" fill="none"/>
      <circle cx="50" cy="79" r="3" fill="#57b8ff"/>`;
    case 'briar': return `
      <path d="M28 34 Q50 18 72 34 L68 40 Q50 30 32 40Z" fill="#5c4a22"/>
      <path d="M36 52 Q34 78 50 88 Q66 78 64 52 Q58 62 50 62 Q42 62 36 52Z" fill="#e8e0d0"/>
      <path d="M38 44 Q44 41 48 44 M52 44 Q56 41 62 44" stroke="#e8e0d0" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="34" cy="30" r="4" fill="#57b83e"/><circle cx="66" cy="28" r="4.4" fill="#3f9e4d"/>
      <circle cx="62" cy="70" r="3" fill="#ff5d73"/><circle cx="40" cy="76" r="2.6" fill="#ffc857"/>`;
    case 'twins': return `
      <circle cx="36" cy="46" r="15" fill="${f.skin}"/>
      <circle cx="64" cy="46" r="15" fill="#c98a5c"/>
      <path d="M21 44 Q22 28 36 27 Q50 28 51 44 Q44 35 36 35 Q28 35 21 44Z" fill="#e52b4f"/>
      <path d="M49 44 Q50 28 64 27 Q78 28 79 44 Q72 35 64 35 Q56 35 49 44Z" fill="#2a1430"/>
      <path d="M36 27 l3 6 h-6Z M64 27 l3 6 h-6Z" fill="#ffd166"/>
      ${eye(31, 47, 2.2, '#2a1430')}${eye(41, 47, 2.2, '#2a1430')}
      ${eye(59, 47, 2.2, '#ffd166')}${eye(69, 47, 2.2, '#ffd166')}
      <path d="M31 56 Q36 59 41 56 M59 56 Q64 53 69 56" stroke="#8f2d4a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    case 'admiral': return `
      <path d="M22 38 Q50 12 78 38 Q64 30 50 30 Q36 30 22 38Z" fill="#1d2a5e"/>
      <path d="M22 38 Q50 26 78 38 L76 44 Q50 34 24 44Z" fill="#ffd166"/>
      <circle cx="50" cy="26" r="4" fill="#ffd166"/>
      <path d="M38 58 Q40 74 50 76 Q60 74 62 58 Q56 64 50 64 Q44 64 38 58Z" fill="#e8e0d0"/>
      <circle cx="58" cy="47" r="6" fill="none" stroke="#ffd166" stroke-width="2"/>
      <path d="M64 51 L70 62" stroke="#ffd166" stroke-width="1.8"/>
      <path d="M38 84 Q50 78 62 84" stroke="#ffd166" stroke-width="3" fill="none"/>`;
    case 'sovereign': return `
      <path d="M32 34 L34 12 L44 24 L50 8 L56 24 L66 12 L68 34Z" fill="#ffd166"/>
      <circle cx="34" cy="11" r="3.4" fill="#ff7a59"/><circle cx="50" cy="7" r="3.8" fill="#ffc857"/>
      <circle cx="66" cy="11" r="3.4" fill="#2fd4c4"/>
      <path d="M32 34 L68 34 L66 40 L34 40Z" fill="#e09a2b"/>
      <path d="M50 40 L66 44 Q64 58 56 62 Q50 58 50 40Z" fill="#2a1430"/>
      ${eye(58, 50, 2.4)}
      <path d="M28 88 Q34 70 50 68 Q66 70 72 88 L64 92 Q58 78 50 77 Q42 78 36 92Z" fill="#ffd166"/>`;

    case 'hero-ember': return `
      <path d="M30 62 Q26 24 44 18 Q50 12 58 18 Q74 26 70 62 Q64 42 62 34 Q56 26 50 26 Q44 26 38 34 Q36 42 30 62Z" fill="#2a1430"/>
      <path d="M50 8 q7 10 3 16 q-3 4 -6 0 q-4 -6 3 -16Z" fill="#ffc857"/>
      <circle cx="34" cy="56" r="3.6" fill="#ffd166"/><circle cx="66" cy="56" r="3.6" fill="#ffd166"/>
      <path d="M42 74 Q50 80 58 74" stroke="#ffd166" stroke-width="2.8" fill="none"/>
      <circle cx="50" cy="80" r="3.2" fill="#ff7a59"/>`;
    case 'hero-tide': return `
      <path d="M30 70 Q26 28 42 19 Q50 14 58 19 Q74 28 70 70 Q64 52 63 38 Q58 27 50 27 Q42 27 37 38 Q36 52 30 70Z" fill="#0a3a4e"/>
      <path d="M38 26 Q50 19 62 26" stroke="#a7f3ea" stroke-width="2.6" fill="none"/>
      <circle cx="50" cy="21" r="3.4" fill="#eaffff"/><circle cx="50" cy="21" r="1.6" fill="#ffd166"/>
      <path d="M66 52 a6 6 0 1 0 3 11 a7.5 7.5 0 1 1 -3 -11Z" fill="#a7f3ea"/>
      <path d="M42 74 Q50 80 58 74" stroke="#a7f3ea" stroke-width="2.8" fill="none"/>`;
    case 'hero-thorn': return `
      <path d="M32 40 Q34 18 50 17 Q66 18 68 40 Q60 28 50 28 Q40 28 32 40Z" fill="#5c3a1e"/>
      <path d="M34 30 Q28 18 18 16 Q24 28 34 32Z M66 30 Q72 18 82 16 Q76 28 66 32Z" fill="#57b83e"/>
      <circle cx="50" cy="20" r="4" fill="#ff5d73"/><circle cx="50" cy="20" r="1.8" fill="#ffd166"/>
      <circle cx="36" cy="24" r="2.8" fill="#ffc857"/><circle cx="64" cy="24" r="2.8" fill="#ff8fb2"/>
      <path d="M42 74 Q50 80 58 74" stroke="#ffc857" stroke-width="2.8" fill="none"/>
      <circle cx="50" cy="80" r="3.2" fill="#9be15d"/>`;
    case 'hero-lantern': return `
      <path d="M30 70 Q26 26 42 18 Q50 13 58 18 Q74 26 70 70 Q64 50 63 37 Q58 27 50 27 Q42 27 37 37 Q36 50 30 70Z" fill="#1d1030"/>
      <path d="M38 25 Q50 18 62 25" stroke="#ffd166" stroke-width="2.6" fill="none"/>
      <ellipse cx="50" cy="19" rx="4.4" ry="5.6" fill="#ffc857"/>
      <path d="M45 16 Q50 18.4 55 16 M44.6 20 Q50 22.4 55.4 20" stroke="#8f5a10" stroke-width="1.3" fill="none"/>
      <circle cx="33" cy="58" r="3.4" fill="#ffd166"/><circle cx="67" cy="58" r="3.4" fill="#ffd166"/>
      <path d="M42 74 Q50 80 58 74" stroke="#ffd166" stroke-width="2.8" fill="none"/>
      <ellipse cx="50" cy="81" rx="3.6" ry="4.6" fill="#ffc857"/>`;
    default: return `
      <path d="M30 66 Q28 24 50 20 Q72 24 70 66 Q64 48 62 36 Q56 27 50 27 Q44 27 38 36 Q36 48 30 66Z" fill="#4a2a6e"/>
      <path d="M38 32 Q50 25 62 32" stroke="#ffc857" stroke-width="2.4" fill="none"/>
      <ellipse cx="68" cy="58" rx="4.4" ry="5.6" fill="#ffc857"/>
      <path d="M68 52 L68 47" stroke="#8f5a10" stroke-width="1.8"/>
      <path d="M42 74 Q50 80 58 74" stroke="#ffc857" stroke-width="2.6" fill="none"/>`;
  }
}

export function heroMedallion(rival, size = 92) {
  const look = rival.look || 'guest';
  const f = FACES[look] || FACES.guest;
  const twin = look === 'twins';
  const face = twin ? '' : `
    <circle cx="50" cy="47" r="18.5" fill="${f.skin}"/>
    ${look === 'brine' ? '' : `${eye(43.5, 47, 2.3, '#2a1430')}${eye(56.5, 47, 2.3, '#2a1430')}`}
    ${['cinder', 'briar', 'admiral'].includes(look) ? '' : '<path d="M45 56 Q50 59 55 56" stroke="#8a4a3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>'}
    <circle cx="39" cy="53" r="2.8" fill="#ff9db0" opacity=".55"/><circle cx="61" cy="53" r="2.8" fill="#ff9db0" opacity=".55"/>`;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
    <defs><radialGradient id="face-${look}" cx=".5" cy=".38" r=".85">
      <stop offset="0" stop-color="${f.bg[0]}"/><stop offset="1" stop-color="${f.bg[1]}"/></radialGradient>
    <clipPath id="clip-${look}"><circle cx="50" cy="50" r="46"/></clipPath></defs>
    <circle cx="50" cy="50" r="47" fill="url(#face-${look})"/>
    <g clip-path="url(#clip-${look})">
      <circle cx="50" cy="44" r="30" fill="${rival.hue}" opacity=".18"/>
      <path d="M14 100 Q22 72 50 70 Q78 72 86 100Z" fill="${f.cloth}"/>
      <path d="M38 72 L50 86 L62 72 L56 70 L50 78 L44 70Z" fill="${f.trim}"/>
      ${face}
      ${portraitDetails(look, f)}
    </g>
    <circle cx="50" cy="50" r="47" fill="none" stroke="${rival.hue}" stroke-width="3.4"/>
    <circle cx="50" cy="50" r="42.5" fill="none" stroke="${f.trim}" stroke-width="1.1" opacity=".65"/>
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
        <ellipse cx="${x}" cy="${y + sag + 19}" rx="16" ry="18" fill="${colors[(i + row) % 4]}" opacity=".09"/></g>`;
    }).join('');
    return `<path d="M0 ${y} Q640 ${y + 58} 1280 ${y}" stroke="#5a4a72" fill="none" stroke-width="1.6"/>${lamps}`;
  }).join('');
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1d2456"/><stop offset=".55" stop-color="#38266e"/><stop offset="1" stop-color="#4e2464"/>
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
