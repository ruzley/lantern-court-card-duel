// Lantern Court rendering: title + campaign map, the duel table, and the
// victory / defeat screens. Pure string builders; main.js wires the events.

import { COURTS, ELEMENTS, HEROES, RELICS, RIVALS, RIVAL_RELICS, cardById, heroForElement, relicById } from './cards.js';
import { cardArt, courtBackdrop, heroMedallion, lanternSvg } from './art.js';
import { canUseHeroPower, crownCount, fusionPreview, hasRelic, heroPowerCost, intentFoiled, starsFor } from './engine.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const elVars = (el) => `--el:${ELEMENTS[el].color};--el-glow:${ELEMENTS[el].glow}`;

export function cardHtml(cardId, { seed = 1, extraClass = '', keyHint = null, dataAttrs = '', styleExtra = '' } = {}) {
  const card = cardById(cardId);
  const el = ELEMENTS[card.el];
  const stats = card.kind === 'unit'
    ? `<div class="stats"><span class="stat-orb atk" title="Attack">${card.atk}</span><span class="stat-orb hp" title="Health">${card.hp}</span></div>`
    : '<div class="spell-kind">✦ SPELL ✦</div>';
  return `<button type="button" class="card ${card.kind} ${extraClass}" style="${elVars(card.el)};${styleExtra}" ${dataAttrs}
      aria-label="${esc(card.name)}, ${el.name} ${card.kind}, cost ${card.cost}">
    <span class="cost" title="Lantern cost">${card.cost}</span>
    <span class="el-tag">${el.glyph} ${el.name.toUpperCase()}</span>
    <span class="art">${cardArt(card, seed)}</span>
    <span class="cname">${esc(card.name)}</span>
    <span class="ctext">${esc(card.text)}</span>
    ${stats}
    ${keyHint ? `<span class="key-hint">${keyHint}</span>` : ''}
  </button>`;
}

function unitHtml(unit, { mine, targetable, intentHere = false }) {
  const el = ELEMENTS[unit.el];
  const keywords = unit.fused
    ? `✦ ${esc(unit.fusedFrom.join(' ✦ '))}${unit.guard ? ' · 🛡 Guard' : ''}${unit.swift ? ' · Swift' : ''}`
    : unit.guard ? '🛡 Guard' : `${el.glyph} ${el.name}${unit.swift ? ' · Swift' : ''}`;
  const tag = mine
    ? (unit.ready ? '<span class="ready-tag">⚔ Strike!</span>' : '<span class="wake-tag">waking…</span>')
    : (intentHere ? '<span class="intent-tag">⚠ will strike</span>' : '');
  const fusionTag = unit.fused ? '<span class="fusion-tag">✦ FUSION ✦</span>' : '';
  const partner = unit.fused && unit.partnerId
    ? `<span class="fusion-partner">${cardArt(cardById(unit.partnerId), unit.uid + 1)}</span>` : '';
  return `<button type="button" class="unit ${unit.fused ? 'fused' : ''} ${mine && unit.ready ? 'ready' : ''} ${mine && !unit.ready ? 'sleeping' : ''} ${unit.flash ? `flash-${unit.flash}` : ''}"
      style="${elVars(unit.el)}" data-unit="${mine ? 'mine' : 'theirs'}" data-lane="${unit.lane}"
      aria-label="${esc(unit.name)}${unit.fused ? `, fused from ${esc(unit.fusedFrom.join(' and '))}` : ''}, attack ${unit.atk}, health ${unit.hp}">
    ${tag}${fusionTag}
    <span class="art">${cardArt(cardById(unit.id), unit.uid)}${partner}</span>
    <span class="uname">${esc(unit.name)}</span>
    <span class="ukey">${keywords}</span>
    <span class="stat-orb atk">${unit.atk}</span>
    <span class="stat-orb hp ${unit.hp < unit.maxHp ? 'wounded' : ''}">${unit.hp}</span>
  </button>`;
}

function heroChip(side, rival, isRival) {
  const pct = Math.max(0, Math.min(100, (side.hp / side.maxHp) * 100));
  const hero = side.hero;
  const medallion = isRival
    ? heroMedallion(rival, 72)
    : heroMedallion({ look: hero.look, hue: hero.hue }, 66);
  const name = isRival ? side.name : hero.name;
  const sub = isRival ? rival.title : `${hero.title} · you`;
  const rivalMeta = isRival
    ? `<span class="chip-meta">⚡ ${esc(hero.power.name)} · ${heroPowerCost(side)} lanterns${side.relics.length
      ? ` &nbsp;·&nbsp; ${side.relics.map((id) => `${relicById(id).icon} ${esc(relicById(id).name)}`).join(' ')}` : ''}</span>`
    : '';
  return `<div class="hero-chip">${medallion}
    <div class="who"><b>${esc(name)}</b>
      <span>${esc(sub)}</span>${rivalMeta}
      <div class="hp-row"><span class="hp-big"><span class="hp-heart">♥</span>${Math.max(0, side.hp)}</span>
        <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div>
          <em>${Math.max(0, side.hp)} / ${side.maxHp}${side.shield ? ` &nbsp;<span class="shield-badge">🛡 ${side.shield}</span>` : ''}</em></div>
      </div>
    </div></div>`;
}

// The player's active hero power: one big, unmistakable button in the rail.
function heroPowerHtml(state) {
  const side = state.player;
  const power = side.hero.power;
  const cost = heroPowerCost(side);
  const ready = canUseHeroPower(state, 'player');
  const stateLabel = side.powerUsed ? 'USED' : ready ? '⚡ READY' : 'NOT YET';
  return `<button type="button" class="hero-power ${ready ? 'ready' : ''} ${side.powerUsed ? 'used' : ''}"
      style="${elVars(side.hero.el)}" data-action="hero-power"
      aria-label="Hero power ${esc(power.name)}, cost ${cost} lanterns. ${esc(power.text)}">
    <span class="hp-top"><span class="hp-icon">${power.icon}</span>
      <b>${esc(power.name)}</b></span>
    <span class="hp-bottom"><small class="hp-text">${cost} lanterns · ${esc(power.text)}</small>
      <span class="hp-state">${stateLabel}</span></span>
  </button>`;
}

// Relics carried into this duel, always on show in the left rail.
function relicShelfHtml(side) {
  // A deep collection collapses to icon medallions so the rail never overflows.
  const chips = side.relics.length > 6
    ? `<span class="relic-icons">${side.relics.map((id) => {
      const r = relicById(id);
      return `<i style="${elVars(r.el)}" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</i>`;
    }).join('')}</span>`
    : side.relics.length
      ? side.relics.map((id) => {
        const r = relicById(id);
        return `<span class="relic-chip" style="${elVars(r.el)}" title="${esc(r.name)} — ${esc(r.text)}"><i>${r.icon}</i>${esc(r.name)}</span>`;
      }).join('')
      : '<span class="relic-empty">Win a duel to draft your first relic.</span>';
  return `<div class="relic-shelf"><h3>✦ Relics · ${side.relics.length}/${RELICS.length}</h3>
    <div class="relic-chips">${chips}</div></div>`;
}

function intentBox(state) {
  const intent = state.intent;
  if (!intent || state.phase !== 'play') return '';
  const foiled = intentFoiled(state);
  const icon = intent.kind === 'strike' ? '⚔' : intent.kind === 'play' ? '🃏' : '🏮';
  return `<div class="intent-box ${foiled ? 'foiled' : ''}">
    <div class="i-label">⚠ RIVAL INTENT — NEXT TURN</div>
    <div class="i-text">${icon} ${esc(intent.text)}${intent.lethal ? ' <b class="lethal">LETHAL!</b>' : ''}</div>
    <div class="i-sub">${foiled ? '✓ Foiled — well played, duelist.'
      : 'Answer it now: remove the striker, raise a Guard, or mend.'}${!state.rival.powerUsed
      ? `<br>⚡ Rival power ready: <b>${esc(state.rival.hero.power.name)}</b> (${heroPowerCost(state.rival)} lanterns)` : ''}</div>
  </div>`;
}

// One dramatic, readable moment: a curved strike arrow from the attacker's
// court to its target with a damage burst. Set by main.js on every strike
// (and staged in the ?shot=duel state); coordinates are lane percentages.
function strikeFxHtml(ui) {
  const fx = ui.strikeFx;
  if (!fx) return '';
  const x = ((fx.lane + 0.5) / 3) * 100;
  const yFrom = fx.fromPlayer ? 71 : 29;
  const yTo = fx.fromPlayer ? 21 : 79;
  const bend = fx.lane === 1 ? 9 : fx.lane === 0 ? 13 : -13;
  return `<svg class="strike-fx" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs><marker id="fx-arrow" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto">
      <path d="M0 0 L5 2.5 L0 5Z" fill="#ffd166"/></marker></defs>
    <path d="M${x} ${yFrom} Q${x + bend} 50 ${x} ${yTo + (fx.fromPlayer ? 8 : -8)}"
      fill="none" stroke="#ffd166" stroke-width="4" stroke-dasharray="7 5" stroke-linecap="round"
      marker-end="url(#fx-arrow)" vector-effect="non-scaling-stroke"/>
  </svg>
  <div class="dmg-burst" style="left:${x}%;top:${yTo}%">−${fx.dmg}</div>`;
}

// When the selected hand unit can fuse onto this court, the court itself
// advertises the result: "✦ FUSE ✦ → Briar Titan 4/5".
function fusePreviewHtml(state, ui, lane) {
  if (ui.selected == null) return '';
  const card = cardById(state.player.hand[ui.selected]);
  const preview = card && fusionPreview(state.player.board[lane], card, lane,
    state.harmony.lastEl === card.el ? state.harmony.chain : 0,
    hasRelic(state.player, 'phoenix-feather'));
  if (!preview) return '';
  return `<div class="fuse-preview">✦ FUSE ✦<span>→ ${esc(preview.name)} <b>${preview.atk}/${preview.hp}</b>${preview.guard ? ' 🛡' : ''}${preview.swift ? ' Swift' : ''}</span></div>`;
}

// The fusion moment: a burst banner naming both partners and the result.
function fusionBannerHtml(ui) {
  if (!ui.fusionFx) return '';
  return `<div class="fusion-banner"><div class="fb-word">✦ FUSION! ✦</div>
    <div class="fb-sub">${esc(ui.fusionFx.from.join(' ✦ '))} → <b>${esc(ui.fusionFx.name)} ${ui.fusionFx.atk}/${ui.fusionFx.hp}</b></div></div>`;
}

export function duelHtml(state, ui) {
  const rival = RIVALS[state.rivalIndex];
  const p = state.player;
  const r = state.rival;
  const courts = COURTS.map((court, lane) => {
    const crown = state.crowns[lane];
    const crownMark = crown === 'player' ? '<span class="crown" title="You hold this crown">♛</span>'
      : crown === 'rival' ? '<span class="crown" title="Rival holds this crown" style="color:#ff9db0">♛</span>' : '';
    const intent = state.intent;
    const slot = (side, mine) => {
      const unit = side.board[lane];
      const targetable = ui.targetLanes?.includes(`${mine ? 'mine' : 'theirs'}:${lane}`);
      const intentHere = !mine && intent?.kind === 'strike' && intent.lane === lane
        && unit?.uid === intent.uid;
      const intentTarget = mine && intent?.kind === 'strike' && intent.lane === lane
        && state.rival.board[lane]?.uid === intent.uid;
      const cls = `slot ${targetable ? 'targetable' : ''} ${intentTarget ? 'intent-target' : ''}`;
      if (unit) return `<div class="${cls}" data-slot="${mine ? 'mine' : 'theirs'}" data-lane="${lane}">${unitHtml({ ...unit, lane }, { mine, targetable, intentHere })}${mine && targetable ? fusePreviewHtml(state, ui, lane) : ''}</div>`;
      return `<div class="${cls}" data-slot="${mine ? 'mine' : 'theirs'}" data-lane="${lane}">
        <span class="empty-note">${targetable ? '✦ place here ✦' : mine ? 'your court stands empty' : 'no defender'}</span></div>`;
    };
    return `<div class="court">
      ${slot(r, false)}
      <div class="court-label" style="${elVars(court.id)}">${ELEMENTS[court.id].glyph} ${court.name.toUpperCase()} ${crownMark}</div>
      ${slot(p, true)}
    </div>`;
  }).join('');

  const lanterns = Array.from({ length: 9 }, (_, i) =>
    lanternSvg(i < p.lanterns, i < p.maxLanterns ? '#ffc857' : '#3a4060')).join('');
  const harmony = state.harmony;
  const harmonyText = harmony.chain >= 2
    ? `${ELEMENTS[harmony.lastEl].glyph} ${ELEMENTS[harmony.lastEl].name} chain — spells & dancers +${harmony.chain - 1}`
    : 'Play matching elements in a row to build the chain.';
  const crowns = COURTS.map((court, lane) => {
    const c = state.crowns[lane];
    return `<span class="crown-pip ${c === 'player' ? 'mine' : c === 'rival' ? 'theirs' : ''}">♛ ${court.name.split(' ')[0]}</span>`;
  }).join('');

  const hand = p.hand.map((id, i) => {
    const card = cardById(id);
    const affordable = card.cost <= p.lanterns && state.turn === 'player';
    const tilt = (i - (p.hand.length - 1) / 2) * 1.3;
    const drop = Math.abs(i - (p.hand.length - 1) / 2) * 2;
    return cardHtml(id, {
      seed: i + 3,
      keyHint: i + 1,
      extraClass: `${affordable ? 'playable' : 'unaffordable'} ${ui.selected === i ? 'selected' : ''}`,
      dataAttrs: `data-hand="${i}"`,
      styleExtra: `--tilt:${tilt}deg;--drop:${drop}px;--deal:${i}`,
    });
  }).join('');

  const oppBacks = r.hand.map((_, i) =>
    `<div class="card-back" style="--tilt:${(i - (r.hand.length - 1) / 2) * 4}deg">🏮</div>`).join('');

  return `${courtBackdrop()}
  <div class="screen duel">
    <div class="topbar">
      ${heroChip(r, rival, true)}
      <div class="opp-hand" aria-label="Rival hand, ${r.hand.length} cards">${oppBacks}</div>
      <div class="top-actions">
        <div class="round-chip panel">${state.mode === 'endless'
          ? `∞ ENDLESS COURT · Streak ${state.streak} · Round ${state.round}`
          : `Round ${state.round} · Duel ${state.rivalIndex + 1} of 8`}</div>
        <div class="top-btn-row">
          <button class="ghost-btn" data-action="mute">${ui.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
          <button class="ghost-btn" data-action="concede">Concede</button>
        </div>
      </div>
    </div>
    <div class="arena">
      <aside class="rail panel">
        ${heroChip(p, rival, false)}
        ${heroPowerHtml(state)}
        <div class="lantern-block">
          <h3>🏮 Lanterns <span class="energy-num">${p.lanterns}<small> of ${p.maxLanterns} lit</small></span></h3>
          <div class="lantern-row">${lanterns}</div>
        </div>
        ${relicShelfHtml(p)}
        <div>
          <h3>♛ Court Crowns</h3>
          <div class="crown-row">${crowns}</div>
        </div>
        <div class="log-wrap">
          <div class="log">${state.log.slice(0, 1).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
        </div>
      </aside>
      <div class="courts">${courts}${strikeFxHtml(ui)}</div>
      <aside class="rail panel">
        <div class="harmony-box ${harmony.chain >= 3 ? 'flare' : ''}">
          <div class="h-label">✦ HARMONY ✦</div>
          <div class="h-big">×${Math.max(1, harmony.chain)}</div>
          <div class="h-sub">${harmonyText}</div>
        </div>
        ${intentBox(state)}
        <div class="hint">${ui.hint}</div>
        <button id="end-turn" class="gold-btn" data-action="end-turn" ${state.turn !== 'player' ? 'disabled' : ''}>
          ${state.turn === 'player' ? '🏮 End Turn' : 'Rival is duelling…'}
          <small>Enter ↵ · ready units strike first</small>
        </button>
      </aside>
    </div>
    <div class="hand-row">
      <div class="hand-label"><b>Your hand</b><br>${p.hand.length} cards · deck ${p.deck.length}</div>
      ${hand}
      <div class="deck-pile"><div class="card-back">🏮</div><span>deck · ${p.deck.length}</span></div>
    </div>
    ${fusionBannerHtml(ui)}
    ${ui.banner ? `<div class="turn-banner">${esc(ui.banner)}</div>` : ''}
  </div>`;
}

export function titleHtml(campaign, ui) {
  const rows = RIVALS.map((rival, i) => {
    const cleared = i < campaign.cleared;
    const next = i === campaign.cleared;
    const locked = i > campaign.cleared;
    const relic = RIVAL_RELICS[i] ? relicById(RIVAL_RELICS[i]) : null;
    return `<button type="button" class="rival-row ${cleared ? 'cleared' : ''} ${next ? 'next' : ''}"
        data-rival="${i}" ${locked ? 'disabled' : ''}>
      <span class="step">STEP ${i + 1}</span>
      ${heroMedallion(rival, 56)}
      <span><b>${esc(rival.name)}</b><span>${esc(rival.title)} · ♥ ${rival.hp}</span></span>
      <span class="state">${cleared ? '✓ Lit' : next ? '▶ Duel now' : '🔒 Dark'}
        <small>${ELEMENTS[rival.el].glyph} ${ELEMENTS[rival.el].name} · ⚡ ${esc(heroForElement(rival.el).power.name)}${relic ? ` · ${relic.icon} ${esc(relic.name)}` : ''}</small></span>
    </button>`;
  }).join('');
  const diffs = ['casual', 'court', 'champion'].map((d) =>
    `<button class="ghost-btn ${ui.difficulty === d ? 'active' : ''}" data-difficulty="${d}">${d[0].toUpperCase() + d.slice(1)}</button>`).join('');
  const heroCards = HEROES.map((hero) => {
    const chosen = campaign.heroId === hero.id;
    return `<button type="button" class="hero-card ${chosen ? 'chosen' : ''}" style="${elVars(hero.el)}"
        data-hero="${hero.id}" aria-label="Play as ${esc(hero.name)}, ${esc(hero.title)}">
      ${heroMedallion({ look: hero.look, hue: hero.hue }, 52)}
      <b>${esc(hero.name)}</b>
      <span class="hero-el">${hero.tag || `${ELEMENTS[hero.el].glyph} ${ELEMENTS[hero.el].name}`}</span>
      <span class="hero-power-name">⚡ ${esc(hero.power.name)}</span>
      <small>${hero.power.cost} lanterns · ${esc(hero.power.text)}</small>
      ${chosen ? '<span class="hero-chosen">✓ YOUR HERO</span>' : ''}
    </button>`;
  }).join('');
  const carried = (campaign.relics || []).map((id) => {
    const r = relicById(id);
    return r ? `${r.icon} ${esc(r.name)}` : '';
  }).filter(Boolean).join(' · ');
  return `${courtBackdrop()}
  <div class="screen title-screen">
    <div>
      <h1 class="game-title">LANTERN COURT<span class="thin">DUEL OF THE NINE LANTERNS</span></h1>
      <div class="counts-pill">48 CARDS &nbsp;·&nbsp; 4 HEROES &nbsp;·&nbsp; 16 RELICS &nbsp;·&nbsp; 8 RIVALS &nbsp;·&nbsp; 2 MODES</div>
      <p class="tagline">Eight rivals hold the night court. Chain Harmony, fuse allies into
        evolved units, unleash your hero power, and draft relics as you climb.</p>
      <div class="hero-label">✦ CHOOSE YOUR HERO ✦</div>
      <div class="hero-row">${heroCards}</div>
      <div class="how">
        <div>✦ <b>Harmony ×N + Lantern Fusion</b> — chain one element, then merge a same-element pair into an evolved unit.</div>
        <div>⚠ <b>Rival Intent</b> — every rival move (and hero power) is telegraphed. Foil it.</div>
        <div>✦ <b>Relic draft</b> — win a duel, draft 1 of 3 relics <i>and</i> 1 of 3 cards. Relics stay all campaign.</div>
      </div>
      <div class="diff-row"><span style="letter-spacing:.14em;color:#ffc857">DIFFICULTY</span>${diffs}</div>
      <div class="mode-row">
        <button id="begin-btn" class="gold-btn" data-action="begin">🏮 Campaign<small>climb the eight steps</small></button>
        <button id="endless-btn" class="gold-btn endless" data-action="endless">∞ Endless Court<small>survival streak${campaign.endlessBest ? ` · best ${campaign.endlessBest}` : ''} — rivals grow stronger</small></button>
      </div>
      <div class="title-foot">Deck: ${campaign.deck.length} cards · Lanterns lit: ${campaign.cleared} of 8 · Score: ${campaign.score} · ∞ Best streak: ${campaign.endlessBest || 0}<br>
        ✦ Relics ${(campaign.relics || []).length}/${RELICS.length}${carried ? `: ${carried}` : ' — win a duel to draft your first'}<br>
        Mouse + keys 1–8, H hero power, Enter end turn. Works fully offline.</div>
    </div>
    <section class="campaign panel">
      <h2>✦ THE EIGHT STEPS ✦</h2>
      <p>Climb the court steps. Each rival you defeat lights another lantern — and offers a relic + card draft.</p>
      <div class="rival-list">${rows}</div>
    </section>
  </div>`;
}

// Rising lanterns for the end screens: real rendered UI, gently bobbing so
// a still screenshot always catches them lit.
function lanternFlourishHtml(dim = false) {
  const spots = [[6, 58, 54], [13, 34, 38], [20, 66, 44], [80, 62, 48], [87, 30, 36], [93, 56, 58], [27, 22, 30], [72, 18, 30]];
  return `<div class="lantern-flourish ${dim ? 'dim' : ''}" aria-hidden="true">${spots.map(([x, y, size], i) =>
    `<span class="rise-lantern" style="left:${x}%;top:${y}%;--rise:${i}">${lanternSvg(true, ['#ffc857', '#ff7a59', '#2fd4c4', '#ff8fb2'][i % 4]).replace('<svg', `<svg width="${size}" height="${Math.round(size * 1.33)}"`)}</span>`).join('')}</div>`;
}

export function victoryHtml(state, draftIds, campaign, relicDraftIds = [], picks = {}) {
  const rival = RIVALS[state.rivalIndex];
  const stars = starsFor(state);
  const starRow = [1, 2, 3].map((i) => `<span class="${i <= stars ? '' : 'dim'}">★</span>`).join('');
  const finalWin = state.rivalIndex === RIVALS.length - 1;
  const relicCards = relicDraftIds.length
    ? relicDraftIds.map((id, i) => {
      const r = relicById(id);
      return `<button type="button" class="relic-card ${picks.relic === i ? 'picked' : ''}"
          style="${elVars(r.el)}" data-relic-draft="${i}"
          aria-label="Draft relic ${esc(r.name)}: ${esc(r.text)}">
        <span class="relic-icon">${r.icon}</span>
        <b>${esc(r.name)}</b>
        <span class="relic-el">${ELEMENTS[r.el].glyph} ${ELEMENTS[r.el].name} relic</span>
        <small>${esc(r.text)}</small>
        ${picks.relic === i ? '<span class="pick-tag">✓ DRAFTED</span>' : ''}
      </button>`;
    }).join('')
    : `<div class="relic-complete">✦ Relic collection complete — all ${RELICS.length} carried! ✦</div>`;
  return `${courtBackdrop()}${lanternFlourishHtml()}
  <div class="screen end-screen victory-screen">
    <div class="end-word">VICTORY</div>
    <div class="end-portrait victory-portrait">${heroMedallion(rival, 84)}
      <span class="bowed">✓ ${esc(rival.name)} bows to you</span>
      <span class="stars">${starRow}</span></div>
    <p class="end-sub">${state.mode === 'endless'
      ? `∞ Endless Court — streak <b>${state.streak + 1}</b>! Draft, then face a stronger rival.`
      : finalWin
        ? 'The Lantern Sovereign bows. All nine lanterns burn for you — the night court is yours.'
        : `${esc(rival.name)} bows and lights your lantern. “${esc(rival.taunt)}” — not tonight.`}</p>
    <div class="end-stats">
      <div class="panel"><b>${state.score}</b>duel score</div>
      <div class="panel"><b>♥ ${Math.max(0, state.player.hp)}</b>health kept</div>
      <div class="panel"><b>×${state.harmony.best}</b>best Harmony</div>
      ${state.mode === 'endless'
        ? `<div class="panel"><b>∞ ${state.streak + 1}</b>win streak</div>`
        : `<div class="panel"><b>${campaign.cleared} / 8</b>lanterns lit</div>`}
      <div class="panel"><b>✦ ${(campaign.relics || []).length}/${RELICS.length}</b>relics carried</div>
    </div>
    <div class="draft-title">✦ DRAFT 1 OF 3 RELICS — YOURS FOR THE WHOLE CAMPAIGN ✦</div>
    <div class="relic-draft-row">${relicCards}</div>
    <div class="draft-title">🃏 THEN DRAFT 1 OF 3 CARDS INTO YOUR DECK 🃏</div>
    <div class="draft-row">
      ${draftIds.map((id, i) => cardHtml(id, {
        seed: i + 11, dataAttrs: `data-draft="${i}"`,
        extraClass: picks.card === i ? 'picked' : '',
      })).join('')}
    </div>
    <div class="draft-hint">${relicDraftIds.length && picks.relic == null
      ? 'Pick one relic and one card to continue.'
      : picks.card == null ? 'Relic drafted — now pick your card.' : ''}</div>
  </div>`;
}

export function defeatHtml(state, campaign) {
  const rival = RIVALS[state.rivalIndex];
  return `${courtBackdrop()}${lanternFlourishHtml(true)}
  <div class="screen end-screen">
    <div class="end-word defeat">DEFEAT</div>
    <div class="end-portrait">${heroMedallion(rival, 116)}<span class="bowed dark">${esc(rival.name)} still holds the court</span></div>
    <p class="end-sub">${esc(rival.name)} extinguishes your last lantern.
      “${esc(rival.taunt)}”<br>${state.mode === 'endless'
        ? `∞ Your Endless Court run ends at streak <b>${state.streak}</b> (best ${campaign.endlessBest || 0}). The court keeps your deck and relics.`
        : 'The court keeps your deck — climb again, duelist.'}</p>
    <div class="end-stats">
      <div class="panel"><b>${state.round}</b>rounds endured</div>
      <div class="panel"><b>×${state.harmony.best}</b>best Harmony</div>
      <div class="panel"><b>${crownCount(state, 'player')} ♛</b>crowns held</div>
      ${state.mode === 'endless'
        ? `<div class="panel"><b>∞ ${state.streak}</b>final streak</div>`
        : `<div class="panel"><b>${campaign.cleared} / 8</b>lanterns lit</div>`}
      <div class="panel"><b>✦ ${(campaign.relics || []).length}/${RELICS.length}</b>relics kept</div>
    </div>
    <div class="panel" style="padding:16px 26px;max-width:760px;font-size:16.5px;line-height:1.5">
      <b style="color:#ffd166">Court wisdom:</b> read the <b>Rival Intent</b> banner every turn and
      foil it — remove the telegraphed striker or park a Guard in its court. Spend your
      <b>hero power</b> (⚡, key H) every turn, fuse a same-element pair when a court must
      hold, and let your drafted <b>relics</b> carry the climb.
    </div>
    <div class="end-actions">
      <button class="gold-btn" data-action="retry">${state.mode === 'endless' ? '∞ New Endless Run' : '🏮 Duel Again'}</button>
      <button class="ghost-btn" data-action="to-title">Return to the Court Steps</button>
    </div>
  </div>`;
}
