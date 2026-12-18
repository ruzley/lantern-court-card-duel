// Lantern Court rendering: title + campaign map, the duel table, and the
// victory / defeat screens. Pure string builders; main.js wires the events.

import { COURTS, ELEMENTS, RIVALS, cardById } from './cards.js';
import { cardArt, courtBackdrop, heroMedallion, lanternSvg } from './art.js';
import { crownCount, fusionPreview, intentFoiled, starsFor } from './engine.js';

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
  const medallion = isRival
    ? heroMedallion(rival, 82)
    : heroMedallion({ name: 'Guest', hue: '#ffc857', symbol: '✦', look: 'guest' }, 66);
  return `<div class="hero-chip">${medallion}
    <div class="who"><b>${isRival ? esc(side.name) : 'Guest Duelist'}</b>
      <span>${isRival ? esc(rival.title) : 'You, of the Night Court'}</span>
      <div class="hp-row"><span class="hp-big"><span class="hp-heart">♥</span>${Math.max(0, side.hp)}</span>
        <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div>
          <em>${Math.max(0, side.hp)} / ${side.maxHp}${side.shield ? ` &nbsp;<span class="shield-badge">🛡 ${side.shield}</span>` : ''}</em></div>
      </div>
    </div></div>`;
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
      : 'Answer it now: remove the striker, raise a Guard, or mend.'}</div>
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
    state.harmony.lastEl === card.el ? state.harmony.chain : 0);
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
    const tilt = (i - (p.hand.length - 1) / 2) * 1.7;
    const drop = Math.abs(i - (p.hand.length - 1) / 2) * 3;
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
        <div class="round-chip panel">Round ${state.round} · Duel ${state.rivalIndex + 1} of 8</div>
        <div class="top-btn-row">
          <button class="ghost-btn" data-action="mute">${ui.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
          <button class="ghost-btn" data-action="concede">Concede</button>
        </div>
      </div>
    </div>
    <div class="arena">
      <aside class="rail panel">
        ${heroChip(p, rival, false)}
        <div>
          <h3>🏮 Lanterns</h3>
          <div class="energy-num">${p.lanterns} <small>/ ${p.maxLanterns} lit · grows to 9</small></div>
          <div class="lantern-row">${lanterns}</div>
        </div>
        <div>
          <h3>♛ Court Crowns</h3>
          <div class="crown-row">${crowns}</div>
          <div style="font-size:13px;color:#cfc3f5;margin-top:5px">Hold all three at dawn: draw + mend 2.</div>
        </div>
        <div class="fusion-teach">✦ <b>LANTERN FUSION</b><span>Play a unit onto a same-element ally — they merge into one evolved unit.</span></div>
        <div class="log-wrap">
          <h3>📜 Duel Log</h3>
          <div class="log">${state.log.slice(0, 3).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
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
    return `<button type="button" class="rival-row ${cleared ? 'cleared' : ''} ${next ? 'next' : ''}"
        data-rival="${i}" ${locked ? 'disabled' : ''}>
      <span class="step">STEP ${i + 1}</span>
      ${heroMedallion(rival, 56)}
      <span><b>${esc(rival.name)}</b><span>${esc(rival.title)} · ♥ ${rival.hp}</span></span>
      <span class="state">${cleared ? '✓ Lit' : next ? '▶ Duel now' : '🔒 Dark'}
        <small>${ELEMENTS[rival.el].glyph} ${ELEMENTS[rival.el].name} court</small></span>
    </button>`;
  }).join('');
  const diffs = ['casual', 'court', 'champion'].map((d) =>
    `<button class="ghost-btn ${ui.difficulty === d ? 'active' : ''}" data-difficulty="${d}">${d[0].toUpperCase() + d.slice(1)}</button>`).join('');
  return `${courtBackdrop()}
  <div class="screen title-screen">
    <div>
      <h1 class="game-title">LANTERN<br>COURT<span class="thin">DUEL OF THE NINE LANTERNS</span></h1>
      <p class="tagline">Eight rivals hold the night court. Chain Harmony, fuse same-element
        allies into evolved units, crown all three courts, and light every lantern.</p>
      <div class="how">
        <div>🏮 <b>Lanterns</b> are your energy — one more lights each dawn, up to nine.</div>
        <div>✦ <b>Harmony ×N</b> — play the same element in a row; spells and dancers grow stronger.</div>
        <div>♛ <b>Crowns</b> — rule Ember, Tide and Thorn courts at dawn to draw and mend.</div>
        <div>✦ <b>Lantern Fusion</b> — play a unit onto a same-element ally to merge them into one evolved unit.</div>
        <div>🃏 Win a duel, then <b>draft 1 of 3</b> new cards into your deck.</div>
      </div>
      <div class="diff-row"><span style="letter-spacing:.14em;color:#ffc857">DIFFICULTY</span>${diffs}</div>
      <button id="begin-btn" class="gold-btn" data-action="begin">🏮 Begin the Duel</button>
      <div class="title-foot">Deck: ${campaign.deck.length} cards · Lanterns lit: ${campaign.cleared} of 8 ·
        Score: ${campaign.score}<br>Mouse + keys 1–8, Enter to end turn. Works fully offline.</div>
    </div>
    <section class="campaign panel">
      <h2>✦ THE EIGHT STEPS ✦</h2>
      <p>Climb the court steps. Each rival you defeat lights another lantern — and offers a draft.</p>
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

export function victoryHtml(state, draftIds, campaign) {
  const rival = RIVALS[state.rivalIndex];
  const stars = starsFor(state);
  const starRow = [1, 2, 3].map((i) => `<span class="${i <= stars ? '' : 'dim'}">★</span>`).join('');
  const finalWin = state.rivalIndex === RIVALS.length - 1;
  return `${courtBackdrop()}${lanternFlourishHtml()}
  <div class="screen end-screen">
    <div class="end-word">VICTORY</div>
    <div class="end-portrait">${heroMedallion(rival, 116)}<span class="bowed">✓ ${esc(rival.name)} bows to you</span></div>
    <div class="stars">${starRow}</div>
    <p class="end-sub">${finalWin
      ? 'The Lantern Sovereign bows. All nine lanterns burn for you, Guest Duelist — the night court is yours.'
      : `${esc(rival.name)} bows and lights your lantern. “${esc(rival.taunt)}” — not tonight.`}</p>
    <div class="end-stats">
      <div class="panel"><b>${state.score}</b>duel score</div>
      <div class="panel"><b>♥ ${Math.max(0, state.player.hp)}</b>health kept</div>
      <div class="panel"><b>×${state.harmony.best}</b>best Harmony</div>
      <div class="panel"><b>${campaign.cleared} / 8</b>lanterns lit</div>
    </div>
    <div class="draft-title">✦ CHOOSE YOUR REWARD — DRAFT 1 OF 3 INTO YOUR DECK ✦</div>
    <div class="draft-row">
      ${draftIds.map((id, i) => cardHtml(id, { seed: i + 11, dataAttrs: `data-draft="${i}"` })).join('')}
    </div>
  </div>`;
}

export function defeatHtml(state, campaign) {
  const rival = RIVALS[state.rivalIndex];
  return `${courtBackdrop()}${lanternFlourishHtml(true)}
  <div class="screen end-screen">
    <div class="end-word defeat">DEFEAT</div>
    <div class="end-portrait">${heroMedallion(rival, 116)}<span class="bowed dark">${esc(rival.name)} still holds the court</span></div>
    <p class="end-sub">${esc(rival.name)} extinguishes your last lantern.
      “${esc(rival.taunt)}”<br>The court keeps your deck — climb again, duelist.</p>
    <div class="end-stats">
      <div class="panel"><b>${state.round}</b>rounds endured</div>
      <div class="panel"><b>×${state.harmony.best}</b>best Harmony</div>
      <div class="panel"><b>${crownCount(state, 'player')} ♛</b>crowns held</div>
      <div class="panel"><b>${campaign.cleared} / 8</b>lanterns lit</div>
    </div>
    <div class="panel" style="padding:16px 26px;max-width:760px;font-size:16.5px;line-height:1.5">
      <b style="color:#ffd166">Court wisdom:</b> read the <b>Rival Intent</b> banner every turn and
      foil it — remove the telegraphed striker or park a Guard in its court. Fuse a
      same-element pair into one evolved unit when a court must hold, and save matching
      elements to build Harmony before casting Spark Rite.
    </div>
    <div class="end-actions">
      <button class="gold-btn" data-action="retry">🏮 Duel Again</button>
      <button class="ghost-btn" data-action="to-title">Return to the Court Steps</button>
    </div>
  </div>`;
}
