// Lantern Court rendering: title + campaign map, the duel table, and the
// victory / defeat screens. Pure string builders; main.js wires the events.

import { COURTS, ELEMENTS, RIVALS, cardById } from './cards.js';
import { cardArt, courtBackdrop, heroMedallion, lanternSvg } from './art.js';
import { crownCount, starsFor } from './engine.js';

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

function unitHtml(unit, { mine, targetable }) {
  const el = ELEMENTS[unit.el];
  const keywords = unit.guard ? '🛡 Guard' : `${el.glyph} ${el.name}`;
  const tag = mine
    ? (unit.ready ? '<span class="ready-tag">⚔ Strike!</span>' : '<span class="wake-tag">waking…</span>')
    : '';
  return `<button type="button" class="unit ${mine && unit.ready ? 'ready' : ''} ${mine && !unit.ready ? 'sleeping' : ''} ${unit.flash ? `flash-${unit.flash}` : ''}"
      style="${elVars(unit.el)}" data-unit="${mine ? 'mine' : 'theirs'}" data-lane="${unit.lane}"
      aria-label="${esc(unit.name)}, attack ${unit.atk}, health ${unit.hp}">
    ${tag}
    <span class="art">${cardArt(cardById(unit.id), unit.uid)}</span>
    <span class="uname">${esc(unit.name)}</span>
    <span class="ukey">${keywords}</span>
    <span class="stat-orb atk">${unit.atk}</span>
    <span class="stat-orb hp ${unit.hp < unit.maxHp ? 'wounded' : ''}">${unit.hp}</span>
  </button>`;
}

function heroChip(side, rival, isRival) {
  const pct = Math.max(0, Math.min(100, (side.hp / side.maxHp) * 100));
  const medallion = isRival
    ? heroMedallion(rival, 84)
    : heroMedallion({ name: 'Guest', hue: '#ffc857', symbol: '✦' }, 62);
  return `<div class="hero-chip">${medallion}
    <div class="who"><b>${esc(side.name)}</b>
      <span>${isRival ? esc(rival.title) : 'Guest Duelist of the Night Court'}</span>
      <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div>
        <em><span class="hp-heart">♥</span> ${Math.max(0, side.hp)} / ${side.maxHp}${side.shield ? ` &nbsp;<span class="shield-badge">🛡 ${side.shield}</span>` : ''}</em></div>
    </div></div>`;
}

export function duelHtml(state, ui) {
  const rival = RIVALS[state.rivalIndex];
  const p = state.player;
  const r = state.rival;
  const courts = COURTS.map((court, lane) => {
    const crown = state.crowns[lane];
    const crownMark = crown === 'player' ? '<span class="crown" title="You hold this crown">♛</span>'
      : crown === 'rival' ? '<span class="crown" title="Rival holds this crown" style="color:#ff9db0">♛</span>' : '';
    const slot = (side, mine) => {
      const unit = side.board[lane];
      const targetable = ui.targetLanes?.includes(`${mine ? 'mine' : 'theirs'}:${lane}`);
      if (unit) return `<div class="slot ${targetable ? 'targetable' : ''}" data-slot="${mine ? 'mine' : 'theirs'}" data-lane="${lane}">${unitHtml({ ...unit, lane }, { mine, targetable })}</div>`;
      return `<div class="slot ${targetable ? 'targetable' : ''}" data-slot="${mine ? 'mine' : 'theirs'}" data-lane="${lane}">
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
    const tilt = (i - (p.hand.length - 1) / 2) * 2.1;
    const drop = Math.abs(i - (p.hand.length - 1) / 2) * 4;
    return cardHtml(id, {
      seed: i + 3,
      keyHint: i + 1,
      extraClass: `${affordable ? 'playable' : 'unaffordable'} ${ui.selected === i ? 'selected' : ''}`,
      dataAttrs: `data-hand="${i}"`,
      styleExtra: `--tilt:${tilt}deg;--drop:${drop}px`,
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
        <button class="ghost-btn" data-action="mute">${ui.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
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
        <div>
          <h3>📜 Duel Log</h3>
          <div class="log">${state.log.slice(0, 5).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
        </div>
      </aside>
      <div class="courts">${courts}</div>
      <aside class="rail panel">
        <div class="harmony-box">
          <div class="h-label">✦ HARMONY ✦</div>
          <div class="h-big">×${Math.max(1, harmony.chain)}</div>
          <div class="h-sub">${harmonyText}</div>
        </div>
        <div class="hint">${ui.hint}</div>
        <button id="end-turn" class="gold-btn" data-action="end-turn" ${state.turn !== 'player' ? 'disabled' : ''}>
          ${state.turn === 'player' ? '🏮 End Turn' : 'Rival is duelling…'}
          <small>Enter ↵ · ready units strike first</small>
        </button>
        <button class="ghost-btn" data-action="concede">Concede duel</button>
        <div style="font-size:13px;color:#9d92c9;text-align:center;line-height:1.5">
          Keys 1–8 pick a card · click a glowing court to play<br>click a ready unit to strike across
        </div>
      </aside>
    </div>
    <div class="hand-row">
      <div class="hand-label"><b>Your hand</b><br>${p.hand.length} cards · deck ${p.deck.length}</div>
      ${hand}
      <div class="deck-pile"><div class="card-back">🏮</div><span>deck · ${p.deck.length}</span></div>
    </div>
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
      ${heroMedallion(rival, 52)}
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
      <p class="tagline">Eight rivals hold the night court. Chain matching elements into
        Harmony, crown all three courts, and light every lantern on the steps.</p>
      <div class="how">
        <div>🏮 <b>Lanterns</b> are your energy — one more lights each dawn, up to nine.</div>
        <div>✦ <b>Harmony ×N</b> — play the same element in a row; spells and dancers grow stronger.</div>
        <div>♛ <b>Crowns</b> — rule Ember, Tide and Thorn courts at dawn to draw and mend.</div>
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

export function victoryHtml(state, draftIds, campaign) {
  const rival = RIVALS[state.rivalIndex];
  const stars = starsFor(state);
  const starRow = [1, 2, 3].map((i) => `<span class="${i <= stars ? '' : 'dim'}">★</span>`).join('');
  const finalWin = state.rivalIndex === RIVALS.length - 1;
  return `${courtBackdrop()}
  <div class="screen end-screen">
    <div class="end-word">VICTORY</div>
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
  return `${courtBackdrop()}
  <div class="screen end-screen">
    <div class="end-word defeat">DEFEAT</div>
    <p class="end-sub">${esc(rival.name)} extinguishes your last lantern.
      “${esc(rival.taunt)}”<br>The court keeps your deck — climb again, duelist.</p>
    <div class="end-stats">
      <div class="panel"><b>${state.round}</b>rounds endured</div>
      <div class="panel"><b>×${state.harmony.best}</b>best Harmony</div>
      <div class="panel"><b>${crownCount(state, 'player')} ♛</b>crowns held</div>
      <div class="panel"><b>${campaign.cleared} / 8</b>lanterns lit</div>
    </div>
    <div class="panel" style="padding:16px 26px;max-width:760px;font-size:16.5px;line-height:1.5">
      <b style="color:#ffd166">Court wisdom:</b> save matching elements to build Harmony before
      casting Spark Rite, park a Guard in the court you cannot defend, and strike the hero
      only when no Guard stands — every crown at dawn is a card and a mend.
    </div>
    <div class="end-actions">
      <button class="gold-btn" data-action="retry">🏮 Duel Again</button>
      <button class="ghost-btn" data-action="to-title">Return to the Court Steps</button>
    </div>
  </div>`;
}
