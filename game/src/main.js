// Lantern Court controller: campaign progress, duel input (mouse + keyboard),
// deterministic screenshot states (?shot=duel|title|victory|defeat) and a
// self-test mode (?test=1) that exercises the engine end to end.

import { CARD_POOL, HEROES, RELICS, RIVALS, STARTER_DECK, cardById, relicById } from './cards.js';
import {
  beginTurn, canPlay, canUseHeroPower, computeIntent, crownCount, draftChoices, endTurn,
  endlessScaling, fusionPreview, hasRelic, heroPowerCost, intentFoiled, logLine, newDuel,
  playCard, relicDraftChoices, rivalTakeTurn, unitStrike, updateCrowns, useHeroPower,
} from './engine.js';
import { defeatHtml, duelHtml, titleHtml, victoryHtml } from './render.js';
import { isMuted, setMuted, sfx } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

// ---------- campaign ----------
// Pure save migration: a v4 save (no endlessBest, 36-card pool, 12 relics)
// loads cleanly into v5; unknown ids are dropped, never crash the court.
function migrateCampaign(saved) {
  const deck = Array.isArray(saved?.deck) ? saved.deck.filter((id) => cardById(id)) : [];
  return {
    cleared: Math.min(8, Math.max(0, saved?.cleared || 0)),
    deck: deck.length >= 12 ? deck : [...STARTER_DECK],
    score: saved?.score || 0,
    heroId: HEROES.some((h) => h.id === saved?.heroId) ? saved.heroId : 'asha',
    relics: Array.isArray(saved?.relics) ? saved.relics.filter((id) => relicById(id)) : [],
    endlessBest: Math.max(0, saved?.endlessBest || 0),
  };
}
function loadCampaign() {
  try {
    const raw = localStorage.getItem('lantern-court-campaign');
    if (raw) return migrateCampaign(JSON.parse(raw));
  } catch { /* storage unavailable: play session-only */ }
  return migrateCampaign(null);
}
const campaign = loadCampaign();
function saveCampaign() {
  try { localStorage.setItem('lantern-court-campaign', JSON.stringify(campaign)); } catch { /* session-only */ }
}

let screen = 'title';
let difficulty = 'court';
let state = null;
let draftIds = [];
let relicDraftIds = [];
let victoryPicks = { relic: null, card: null };
const ui = { selected: null, targetLanes: [], hint: '', banner: null, muted: false, strikeFx: null, fusionFx: null };

function defaultHint() {
  if (!state) return '';
  const ready = state.player.board.filter((u) => u?.ready).length;
  return ready
    ? `<b>${ready} unit${ready > 1 ? 's' : ''} ready to strike.</b><br>Click a glowing unit, or play a card from your hand.`
    : 'Pick a card from your hand.<br>Match elements for <b>Harmony ×N</b> — or <b>✦ FUSE ✦</b> onto a same-element ally.';
}

function render() {
  if (screen === 'title') stage.innerHTML = titleHtml(campaign, { difficulty });
  else if (screen === 'duel') stage.innerHTML = duelHtml(state, ui);
  else if (screen === 'victory') stage.innerHTML = victoryHtml(state, draftIds, campaign, relicDraftIds, victoryPicks);
  else if (screen === 'defeat') stage.innerHTML = defeatHtml(state, campaign);
  for (const side of state ? [state.player, state.rival] : []) {
    for (const unit of side.board) if (unit) unit.flash = null;
  }
}

function enterDuel(banner) {
  ui.selected = null;
  ui.targetLanes = [];
  ui.banner = banner;
  ui.hint = defaultHint();
  screen = 'duel';
  render();
  setTimeout(() => { ui.banner = null; if (screen === 'duel') render(); }, 1600);
}

function startDuel(rivalIndex) {
  state = newDuel({
    rivalIndex, difficulty, mode: 'campaign',
    playerDeck: campaign.deck,
    heroId: campaign.heroId,
    playerRelics: campaign.relics,
    seed: (Date.now() % 100000) + rivalIndex * 131,
  });
  enterDuel(`DUEL ${rivalIndex + 1} — ${RIVALS[rivalIndex].name.toUpperCase()}`);
}

// Endless Court: streak survival. Rivals cycle the eight steps, each streak
// step +2 rival health and +0.03 AI skill; draft after every win and climb
// until the lanterns go out. Best streak is saved with the campaign.
function startEndless(streak) {
  const scale = endlessScaling(streak);
  state = newDuel({
    rivalIndex: scale.rivalIndex, difficulty, mode: 'endless', streak,
    rivalHpBonus: scale.hpBonus, skillBonus: scale.skillBonus,
    playerDeck: campaign.deck,
    heroId: campaign.heroId,
    playerRelics: campaign.relics,
    seed: (Date.now() % 100000) + streak * 977,
  });
  enterDuel(`∞ ENDLESS — STREAK ${streak} · ${RIVALS[scale.rivalIndex].name.toUpperCase()}`);
}

function afterAction() {
  ui.selected = null;
  ui.targetLanes = [];
  if (state.phase === 'won') {
    draftIds = draftChoices(state);
    relicDraftIds = relicDraftChoices(state, campaign.relics);
    victoryPicks = { relic: null, card: null };
    campaign.score += state.score;
    if (state.mode === 'endless') {
      campaign.endlessBest = Math.max(campaign.endlessBest || 0, state.streak + 1);
    } else if (state.rivalIndex >= campaign.cleared) {
      campaign.cleared = Math.min(8, state.rivalIndex + 1);
    }
    saveCampaign();
    sfx.win();
    screen = 'victory';
  } else if (state.phase === 'lost') {
    if (state.mode === 'endless') {
      campaign.endlessBest = Math.max(campaign.endlessBest || 0, state.streak);
      saveCampaign();
    }
    sfx.lose();
    screen = 'defeat';
  } else {
    ui.hint = defaultHint();
  }
  render();
}

function targetsFor(card) {
  const p = state.player;
  const r = state.rival;
  if (card.kind === 'unit') {
    return [0, 1, 2].filter((l) => !p.board[l] || fusionPreview(p.board[l], card, l))
      .map((l) => `mine:${l}`);
  }
  if (card.fx.buff) return [0, 1, 2].filter((l) => p.board[l]).map((l) => `mine:${l}`);
  if (card.fx.bolt || card.fx.boltUnit) return [0, 1, 2].filter((l) => r.board[l]).map((l) => `theirs:${l}`);
  return [];
}

function selectHand(index) {
  const cardId = state.player.hand[index];
  if (!cardId) return;
  const card = cardById(cardId);
  if (!canPlay(state, 'player', cardId)) {
    ui.hint = card.cost > state.player.lanterns
      ? `<b>${card.name}</b> needs ${card.cost} lanterns — you have ${state.player.lanterns} lit.`
      : 'Your courts are full and no same-element ally can fuse. Strike, or end the turn.';
    sfx.hurt();
    render();
    return;
  }
  if (ui.selected === index) {
    // Clicking a selected spell again casts it at the rival hero / board.
    if (card.kind === 'spell' && !card.fx.buff && !card.fx.boltUnit) {
      playCard(state, 'player', index, { hero: 'rival' });
      sfx.play(state.harmony.chain);
      afterAction();
    }
    return;
  }
  ui.selected = index;
  ui.targetLanes = targetsFor(card);
  sfx.select();
  const fuseLane = card.kind === 'unit'
    ? [0, 1, 2].find((l) => fusionPreview(state.player.board[l], card, l)) : undefined;
  const fusePreview = fuseLane != null
    ? fusionPreview(state.player.board[fuseLane], card, fuseLane,
      state.harmony.lastEl === card.el
        ? state.harmony.chain + (hasRelic(state.player, 'harmony-bell') ? 1 : 0) : 0,
      hasRelic(state.player, 'phoenix-feather')) : null;
  ui.hint = card.kind === 'unit'
    ? (fusePreview
      ? `<b>${card.name}</b> selected — <b>✦ FUSE ✦</b> onto ${state.player.board[fuseLane].name} → <b>${fusePreview.name} ${fusePreview.atk}/${fusePreview.hp}</b>, or place it in an empty court.`
      : `<b>${card.name}</b> selected — click a glowing court to place it.`)
    : card.fx.buff
      ? `<b>${card.name}</b> — click one of your units to bless it.`
      : (card.fx.bolt || card.fx.boltUnit)
        ? `<b>${card.name}</b> — click an enemy unit${card.fx.bolt ? ', or click the card again to strike the rival hero' : ''}.`
        : `<b>${card.name}</b> — click the card again to cast it.`;
  render();
}

function clickSlot(side, lane) {
  if (ui.selected == null) return;
  const index = ui.selected;
  const card = cardById(state.player.hand[index]);
  const key = `${side}:${lane}`;
  if (!ui.targetLanes.includes(key)) return;
  const target = card.kind === 'unit' || card.fx.buff || card.fx.bolt || card.fx.boltUnit ? { lane } : {};
  const result = playCard(state, 'player', index, target);
  if (result.ok) {
    sfx.play(result.chain);
    if (card.fx.healHero || card.fx.shield) sfx.heal();
    if (result.fused) {
      ui.fusionFx = state.lastFusion;
      sfx.fusion();
      setTimeout(() => { ui.fusionFx = null; if (screen === 'duel') render(); }, 1700);
    }
  }
  afterAction();
}

function doEndTurn() {
  if (!state || state.turn !== 'player' || state.phase !== 'play') return;
  ui.selected = null;
  ui.targetLanes = [];
  ui.banner = 'RIVAL\u2019S TURN';
  endTurn(state);
  sfx.turn();
  render();
  setTimeout(() => {
    ui.banner = null;
    const skill = Math.min(0.97, Math.max(0.05,
      RIVALS[state.rivalIndex].skill + (state.skillBonus || 0)
      + { casual: -0.18, court: 0, champion: 0.12 }[difficulty]));
    state.lastFusion = null;
    rivalTakeTurn(state, skill);
    if (state.lastFusion?.who === 'rival' && state.phase === 'play') {
      ui.fusionFx = state.lastFusion;
      sfx.fusion();
      setTimeout(() => { ui.fusionFx = null; if (screen === 'duel') render(); }, 1700);
    }
    if (state.phase === 'play') ui.banner = 'YOUR TURN';
    afterAction();
    setTimeout(() => { ui.banner = null; if (screen === 'duel') render(); }, 1100);
  }, 750);
}

// Victory draft: one relic AND one card; both picks land, then back to the
// title — or, in Endless Court, straight into the next, stronger rival.
function finishVictoryDraft() {
  const needRelic = relicDraftIds.length > 0 && victoryPicks.relic == null;
  if (needRelic || victoryPicks.card == null) { render(); return; }
  if (victoryPicks.relic != null) campaign.relics.push(relicDraftIds[victoryPicks.relic]);
  campaign.deck.push(draftIds[victoryPicks.card]);
  saveCampaign();
  if (state.mode === 'endless') startEndless(state.streak + 1);
  else { screen = 'title'; render(); }
}

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action],[data-hand],[data-slot],[data-unit],[data-rival],[data-difficulty],[data-draft],[data-relic-draft],[data-hero]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'begin') startDuel(Math.min(campaign.cleared, 7));
  else if (action === 'endless') startEndless(0);
  else if (action === 'retry') {
    if (state.mode === 'endless') startEndless(0);
    else startDuel(state.rivalIndex);
  }
  else if (action === 'to-title') { screen = 'title'; render(); }
  else if (action === 'mute') { setMuted(!isMuted()); ui.muted = isMuted(); render(); }
  else if (action === 'end-turn') doEndTurn();
  else if (action === 'hero-power' && screen === 'duel') {
    if (useHeroPower(state, 'player').ok) { sfx.fusion(); afterAction(); }
    else {
      const power = state.player.hero.power;
      ui.hint = state.player.powerUsed
        ? `<b>${power.name}</b> is spent — it relights at dawn.`
        : power.kind === 'blessing' && !state.player.board.some(Boolean)
          ? `<b>${power.name}</b> needs a unit on the court to bless.`
          : power.kind === 'draw' && state.player.hand.length >= 8
            ? `<b>${power.name}</b> — your hand is full (8 cards). Play one first.`
            : `<b>${power.name}</b> needs ${heroPowerCost(state.player)} lanterns — you have ${state.player.lanterns} lit.`;
      sfx.hurt();
      render();
    }
  }
  else if (action === 'concede') { state.player.hp = 0; state.phase = 'lost'; afterAction(); }
  else if (el.dataset.hero && screen === 'title') {
    campaign.heroId = el.dataset.hero; saveCampaign(); sfx.select(); render();
  }
  else if (el.dataset.difficulty) { difficulty = el.dataset.difficulty; sfx.select(); render(); }
  else if (el.dataset.rival != null && screen === 'title') startDuel(Number(el.dataset.rival));
  else if (el.dataset.relicDraft != null && screen === 'victory') {
    victoryPicks.relic = Number(el.dataset.relicDraft);
    sfx.draft();
    finishVictoryDraft();
  } else if (el.dataset.draft != null && screen === 'victory') {
    victoryPicks.card = Number(el.dataset.draft);
    sfx.draft();
    finishVictoryDraft();
  } else if (el.dataset.hand != null && screen === 'duel') selectHand(Number(el.dataset.hand));
  else if (el.dataset.slot && screen === 'duel') clickSlot(el.dataset.slot, Number(el.dataset.lane));
  else if (el.dataset.unit === 'mine' && screen === 'duel') {
    const lane = Number(el.dataset.lane);
    if (ui.selected != null && ui.targetLanes.includes(`mine:${lane}`)) clickSlot('mine', lane);
    else if (state.player.board[lane]?.ready) {
      const unit = state.player.board[lane];
      ui.strikeFx = { lane, fromPlayer: true, dmg: unit.atk + (lane === 0 && unit.el === 'ember' ? 1 : 0) };
      unitStrike(state, 'player', lane);
      sfx.strike();
      afterAction();
      setTimeout(() => { ui.strikeFx = null; if (screen === 'duel') render(); }, 950);
    }
  } else if (el.dataset.unit === 'theirs' && screen === 'duel') {
    clickSlot('theirs', Number(el.dataset.lane));
  }
});

addEventListener('keydown', (event) => {
  if (screen !== 'duel') {
    if (event.key === 'Enter' && screen === 'title') startDuel(Math.min(campaign.cleared, 7));
    return;
  }
  if (event.key >= '1' && event.key <= '8') selectHand(Number(event.key) - 1);
  else if (event.key === 'Enter') doEndTurn();
  else if (event.key === 'Escape') { ui.selected = null; ui.targetLanes = []; ui.hint = defaultHint(); render(); }
  else if (event.key.toLowerCase() === 'm') { setMuted(!isMuted()); ui.muted = isMuted(); render(); }
  else if (event.key.toLowerCase() === 'h') {
    if (useHeroPower(state, 'player').ok) { sfx.fusion(); afterAction(); }
  }
});

// ---------- deterministic screenshot states ----------
function unitAt(id, atk, hp, ready, guard = false) {
  const card = cardById(id);
  return { uid: 100 + atk * 7 + hp, id, name: card.name, el: card.el, art: card.art, atk, hp, maxHp: card.hp, ready, guard, swift: Boolean(card.fx.swift), flash: null };
}

function shotDuel() {
  // Sable (Lantern Reading ready) carrying three drafted relics vs Mira + Tide Pearl.
  state = newDuel({
    rivalIndex: 3, difficulty: 'court', seed: 42, heroId: 'sable',
    playerRelics: ['ember-heart', 'phoenix-feather', 'harmony-bell'],
  });
  state.round = 6;
  state.player.hp = 29; state.player.shield = 3; // 29/36: Ember Heart at work
  state.player.lanterns = 7; state.player.maxLanterns = 7;
  state.rival.hp = 19;
  // A real Lantern Fusion on the board: Pyre Serpent 7/6 ✦ Cinder Fox 2/1
  // (Swift) -> Phoenix Herald 8/7, ready to strike this very turn.
  const phoenix = {
    uid: 901, id: 'pyre-serpent', partnerId: 'cinder-fox', name: 'Phoenix Herald',
    el: 'ember', art: 'serpent', atk: 8, hp: 7, maxHp: 7, ready: true,
    guard: false, swift: true, fused: true,
    fusedFrom: ['Pyre Serpent', 'Cinder Fox'],
    fusedFromIds: ['pyre-serpent', 'cinder-fox'], flash: null,
  };
  state.player.board = [phoenix, unitAt('harbour-turtle', 2, 8, false, true), unitAt('golden-owl', 3, 4, false)];
  state.rival.board = [unitAt('ash-stag', 4, 5, false, true), unitAt('tide-oracle', 2, 4, false), unitAt('briar-hound', 3, 3, false)];
  state.player.hand = ['meteor-rite', 'harbour-seal', 'thorn-sprite', 'ember-phoenix', 'petal-storm'];
  state.rival.hand = ['koi-squire', 'mist-crane', 'glass-shield', 'undertow'];
  state.player.deck = state.player.deck.slice(0, 11);
  state.harmony = { chain: 3, lastEl: 'ember', best: 3 };
  state.fusionCount.player = 1;
  state.log = [
    'FUSION! Pyre Serpent ✦ Cinder Fox → Phoenix Herald 8/7!',
    'Harmony ×3 — Lantern Reading is ready (⚡).',
  ];
  updateCrowns(state);
  state.intent = computeIntent(state); // Ash Stag telegraphs its strike back
  ui.selected = 2; // Thorn Sprite: the Thorn Court advertises ✦ FUSE ✦
  ui.targetLanes = ['mine:2'];
  ui.strikeFx = { lane: 0, fromPlayer: true, dmg: 9 };
  ui.hint = '<b>Thorn Sprite</b> selected — <b>✦ FUSE ✦</b> onto Golden Owl → <b>Briar Titan 5/7</b> (Phoenix Feather +1/+1).';
  screen = 'duel';
  render();
}

function shotTitle() {
  campaign.cleared = 3;
  campaign.deck = [...STARTER_DECK, 'moon-whale', 'festival-fire', 'nine-lantern-dragon'];
  campaign.score = 1240;
  campaign.heroId = 'sable';
  campaign.relics = ['ember-heart', 'phoenix-feather', 'harmony-bell'];
  campaign.endlessBest = 5;
  screen = 'title';
  render();
}

function shotVictory() {
  state = newDuel({
    rivalIndex: 7, difficulty: 'court', seed: 99, heroId: 'asha',
    playerRelics: ['ember-heart', 'phoenix-feather', 'harmony-bell', 'glass-aegis', 'lantern-oil', 'thorn-crown', 'tide-pearl'],
  });
  state.phase = 'won';
  state.player.hp = 23;
  state.harmony.best = 4;
  state.score = 1180;
  campaign.cleared = 8;
  campaign.heroId = 'asha';
  campaign.relics = ['ember-heart', 'phoenix-feather', 'harmony-bell', 'glass-aegis', 'lantern-oil', 'thorn-crown', 'tide-pearl'];
  relicDraftIds = ['storm-compass', 'echo-bell', 'iron-lantern'];
  victoryPicks = { relic: 0, card: null };
  draftIds = ['ember-phoenix', 'deep-leviathan', 'ancient-willow'];
  screen = 'victory';
  render();
}

function shotDefeat() {
  state = newDuel({
    rivalIndex: 5, difficulty: 'court', seed: 5, heroId: 'corin',
    playerRelics: ['tide-pearl', 'koi-charm', 'glass-aegis', 'harmony-bell', 'lantern-oil'],
  });
  campaign.heroId = 'corin';
  campaign.relics = ['tide-pearl', 'koi-charm', 'glass-aegis', 'harmony-bell', 'lantern-oil'];
  state.phase = 'lost';
  state.round = 9;
  state.harmony.best = 3;
  state.player.board = [unitAt('thorn-sprite', 2, 1, false), unitAt('koi-squire', 1, 3, false), null];
  state.rival.board = [unitAt('pyre-serpent', 7, 4, false), null, unitAt('ash-stag', 4, 2, false, true)];
  updateCrowns(state);
  campaign.cleared = 5;
  screen = 'defeat';
  render();
}

// ---------- self-test ----------
function runSelfTest() {
  const results = [];
  const check = (name, cond) => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  const s = newDuel({ rivalIndex: 0, seed: 123 });
  check('opening hand is 5', s.player.hand.length === 5);
  check('rival hand is 5', s.rival.hand.length === 5);
  check('first dawn lights 1 lantern', s.player.maxLanterns === 1 && s.player.lanterns === 1);
  s.player.lanterns = 9; s.player.maxLanterns = 9;
  s.player.hand = ['cinder-fox', 'lantern-moth', 'ember-dancer', 'spark-rite'];
  check('play unit into court', playCard(s, 'player', 0, { lane: 0 }).ok && s.player.board[0]?.name === 'Cinder Fox');
  s.player.hand.unshift('koi-squire');
  check('occupied court refused for a different element', !playCard(s, 'player', 0, { lane: 0 }).ok);
  s.player.hand.shift();
  playCard(s, 'player', 0, { lane: 1 });
  check('harmony chain grows on matching element', s.harmony.chain === 2);
  const dancer = playCard(s, 'player', 0, { lane: 2 });
  check('harmony x3 buffs Ember Dancer to 6 attack', dancer.ok && s.player.board[2].atk === 6);
  const rivalHpBefore = s.rival.hp;
  playCard(s, 'player', 0, { hero: 'rival' });
  check('harmony x4 Spark Rite deals 6 to hero', rivalHpBefore - s.rival.hp === 6);
  check('swift unit may strike at once', unitStrike(s, 'player', 0).ok);
  // Guard redirection
  const g = newDuel({ rivalIndex: 0, seed: 9 });
  g.player.board[0] = unitAt('cinder-fox', 2, 1, true);
  g.rival.board[2] = unitAt('ash-stag', 4, 5, false, true);
  const hpBefore = g.rival.hp;
  unitStrike(g, 'player', 0);
  check('guard turns aside a hero strike', g.rival.hp === hpBefore && g.rival.board[2].hp === 2);
  // Crowns + dawn reward
  const c = newDuel({ rivalIndex: 0, seed: 3 });
  c.player.board = [unitAt('thorn-sprite', 2, 2, false), unitAt('koi-squire', 1, 3, false), unitAt('briar-hound', 3, 3, false)];
  c.rival.board = [null, null, null];
  c.player.hp = 20;
  updateCrowns(c);
  check('three crowns counted', crownCount(c, 'player') === 3);
  c.turn = 'rival';
  endTurn(c);
  check('three-crown dawn mends 2', c.player.hp === 22);
  check('lanterns grow each round', c.player.maxLanterns === 2);
  // AI completes a full turn and hands play back
  const a = newDuel({ rivalIndex: 3, seed: 77 });
  endTurn(a);
  rivalTakeTurn(a, 0.6);
  check('rival AI takes a turn and returns play', a.turn === 'player' && a.round === 2);
  // Full passive game reaches an ending
  const f = newDuel({ rivalIndex: 7, seed: 2024 });
  let steps = 0;
  while (f.phase === 'play' && steps++ < 60) {
    endTurn(f);
    if (f.phase === 'play') rivalTakeTurn(f, 0.9);
  }
  check('passive player eventually loses to the Sovereign', f.phase === 'lost');
  // Scripted win + draft
  const w = newDuel({ rivalIndex: 0, seed: 4 });
  w.player.lanterns = 9;
  w.player.hand = ['spark-rite'];
  w.rival.hp = 3;
  playCard(w, 'player', 0, { hero: 'rival' });
  check('lethal spell wins the duel', w.phase === 'won' && w.score > 0);
  check('draft offers 3 distinct cards', new Set(draftChoices(w)).size === 3);
  check('all 8 rivals defined', RIVALS.length === 8);
  // Rival intent: telegraphed, executed, and foilable
  const t = newDuel({ rivalIndex: 3, seed: 31 });
  check('intent telegraphed at player turn start', Boolean(t.intent?.text));
  t.rival.board = [unitAt('ash-stag', 4, 5, false, true), null, null];
  t.player.board = [unitAt('harbour-turtle', 2, 8, false, true), null, null];
  t.intent = computeIntent(t);
  check('strike intent names unit, court and power',
    t.intent.kind === 'strike' && t.intent.lane === 0 && t.intent.power === 5);
  endTurn(t);
  rivalTakeTurn(t, 0.9);
  check('telegraphed strike is executed first',
    t.log.some((l) => l.includes('As telegraphed')) && (t.player.board[0]?.hp ?? 0) <= 3);
  const fo = newDuel({ rivalIndex: 3, seed: 32 });
  fo.rival.board = [unitAt('ash-stag', 4, 5, false, true), null, null];
  fo.player.board = [unitAt('harbour-turtle', 2, 8, false, true), null, null];
  fo.intent = computeIntent(fo);
  fo.rival.board[0] = null; // player removes the striker during their turn
  check('removing the striker foils the intent', intentFoiled(fo));
  endTurn(fo);
  rivalTakeTurn(fo, 0.9);
  check('foiled intent deals no strike damage', fo.player.board[0]?.hp === 8);
  const pl = newDuel({ rivalIndex: 3, seed: 33 });
  pl.rival.board = [unitAt('koi-squire', 1, 3, false), null, null];
  pl.rival.hand = ['pyre-serpent'];
  pl.rival.maxLanterns = 6;
  pl.intent = computeIntent(pl);
  check('heavy card is telegraphed as play intent',
    pl.intent.kind === 'play' && pl.intent.cardId === 'pyre-serpent');
  endTurn(pl);
  rivalTakeTurn(pl, 0.9);
  check('telegraphed card is played on the rival turn',
    pl.rival.board.some((u) => u?.id === 'pyre-serpent'));
  // Lantern Fusion: same element merges, different element is refused
  const fu = newDuel({ rivalIndex: 0, seed: 55 });
  fu.player.lanterns = 9; fu.player.maxLanterns = 9;
  fu.player.hand = ['pyre-serpent', 'cinder-fox', 'koi-squire', 'ash-stag'];
  playCard(fu, 'player', 0, { lane: 0 }); // Pyre Serpent 7/6, not ready
  const preview = fusionPreview(fu.player.board[0], cardById('cinder-fox'), 0);
  check('fusion preview shows Phoenix Herald 8/7 with Swift',
    preview?.name === 'Phoenix Herald' && preview.atk === 8 && preview.hp === 7 && preview.swift);
  const fusedPlay = playCard(fu, 'player', 0, { lane: 0 }); // Cinder Fox fuses on
  const phoenix = fu.player.board[0];
  check('same-element unit fuses into one evolved unit',
    fusedPlay.ok && fusedPlay.fused && phoenix.fused && phoenix.name === 'Phoenix Herald'
    && phoenix.fusedFrom.join('+') === 'Pyre Serpent+Cinder Fox' && fu.fusionCount.player === 1);
  check('fusion stat math: stronger in full + half the weaker (8/7)',
    phoenix.atk === 8 && phoenix.hp === 7 && phoenix.maxHp === 7);
  check('fused unit inherits Swift and may strike at once', phoenix.swift && phoenix.ready);
  check('a fused unit cannot fuse again',
    !playCard(fu, 'player', 1, { lane: 0 }).ok && fu.player.board[0] === phoenix);
  fu.player.hand = ['koi-squire'];
  fu.player.board[1] = unitAt('ember-dancer', 4, 3, true);
  check('different-element fusion is refused',
    !playCard(fu, 'player', 0, { lane: 1 }).ok && fu.player.board[1].name === 'Ember Dancer');
  // Keyword inheritance + exhaustion without Swift; Guard survives fusion
  const kw = newDuel({ rivalIndex: 0, seed: 56 });
  kw.player.lanterns = 9; kw.player.maxLanterns = 9;
  kw.player.hand = ['ash-stag', 'ember-dancer'];
  playCard(kw, 'player', 0, { lane: 0 }); // Ash Stag 4/5 Guard
  kw.player.board[0].ready = true;
  playCard(kw, 'player', 0, { lane: 0 }); // Ember Dancer 4/3 fuses on (no Swift)
  check('fusion inherits Guard; without Swift it cannot strike that turn',
    kw.player.board[0].guard && !kw.player.board[0].ready
    && kw.player.board[0].atk === 7 && kw.player.board[0].hp === 7); // Harmony-fed Dancer 5 + half the Stag
  // Full board: fusion is still playable; fused unit strikes and can die
  const fb = newDuel({ rivalIndex: 0, seed: 57 });
  fb.player.lanterns = 9; fb.player.maxLanterns = 9;
  fb.player.board = [unitAt('cinder-fox', 2, 1, true), unitAt('koi-squire', 1, 3, false), unitAt('thorn-sprite', 2, 2, false)];
  fb.player.hand = ['ember-dancer'];
  check('full board still allows a fusion play', canPlay(fb, 'player', 'ember-dancer'));
  playCard(fb, 'player', 0, { lane: 0 }); // Dancer 4/3 + Fox 2/1 -> 5/4 Swift
  check('fused unit strikes across its court',
    fb.player.board[0].atk === 5 && unitStrike(fb, 'player', 0).ok && fb.rival.hp < fb.rival.maxHp);
  fb.rival.board[0] = unitAt('pyre-serpent', 7, 6, true);
  fb.turn = 'rival';
  unitStrike(fb, 'rival', 0);
  check('fused unit dies and discards both components',
    fb.player.board[0] === null && fb.player.discard.includes('ember-dancer')
    && fb.player.discard.includes('cinder-fox'));
  // The rival AI fuses its own same-element pair
  const ai = newDuel({ rivalIndex: 3, seed: 58 });
  ai.rival.board = [unitAt('ash-stag', 4, 5, false, true), null, null];
  ai.rival.hand = ['cinder-fox'];
  ai.rival.lanterns = 9; ai.rival.maxLanterns = 9;
  ai.intent = null;
  ai.turn = 'rival';
  rivalTakeTurn(ai, 0.95);
  check('rival AI fuses a same-element pair',
    ai.rival.board[0]?.fused === true && ai.fusionCount.rival === 1);

  // ---- v4: heroes, hero powers, relics (counts updated for v5) ----
  check('card pool expanded to 48', CARD_POOL.length === 48
    && new Set(CARD_POOL.map((c) => c.id)).size === 48);
  check('4 heroes with distinct powers', HEROES.length === 4
    && new Set(HEROES.map((h) => h.power.kind)).size === 4);
  check('16 relics defined', RELICS.length === 16
    && new Set(RELICS.map((r) => r.id)).size === 16);
  // Hero powers: spark / mend / blessing, cost, once per turn
  const hp1 = newDuel({ rivalIndex: 0, seed: 61, heroId: 'asha' });
  hp1.player.lanterns = 5;
  const rivalHp0 = hp1.rival.hp;
  check('Ember Spark deals 2 for 2 lanterns',
    useHeroPower(hp1, 'player').ok && rivalHp0 - hp1.rival.hp === 2 && hp1.player.lanterns === 3);
  check('hero power is once per turn', !useHeroPower(hp1, 'player').ok);
  hp1.turn = 'rival'; endTurn(hp1); // back to player: power relights
  check('hero power relights at dawn', hp1.turn === 'player' && !hp1.player.powerUsed);
  const hp2 = newDuel({ rivalIndex: 0, seed: 62, heroId: 'corin' });
  hp2.player.lanterns = 2; hp2.player.hp = 20;
  check('Tide Mend mends 3', useHeroPower(hp2, 'player').ok && hp2.player.hp === 23);
  const hp3 = newDuel({ rivalIndex: 0, seed: 63, heroId: 'wren' });
  hp3.player.lanterns = 2;
  check('Briar Blessing refused with an empty court', !canUseHeroPower(hp3, 'player'));
  hp3.player.board[1] = unitAt('koi-squire', 1, 3, false);
  check('Briar Blessing gives +1/+1 to all units',
    useHeroPower(hp3, 'player').ok && hp3.player.board[1].atk === 2 && hp3.player.board[1].hp === 4);
  // Rival AI spends its hero power (Captain Cinder: Ember Spark)
  const rp = newDuel({ rivalIndex: 2, seed: 64 });
  rp.rival.hand = []; rp.rival.deck = []; rp.rival.discard = [];
  rp.rival.board = [null, null, null]; rp.intent = null;
  rp.rival.maxLanterns = 4; // dawn lights the 5th: spark is affordable
  const playerHp0 = rp.player.hp;
  endTurn(rp);
  rivalTakeTurn(rp, 0.9);
  check('rival AI uses its hero power', rp.player.hp === playerHp0 - 2 && rp.turn === 'player');
  // Relic start-of-duel effects
  const rs = newDuel({
    rivalIndex: 0, seed: 65,
    playerRelics: ['ember-heart', 'glass-aegis', 'tide-pearl', 'lantern-oil'],
  });
  check('Ember Heart +6 health, Glass Aegis 6 shield',
    rs.player.hp === 36 && rs.player.maxHp === 36 && rs.player.shield === 6);
  check('Tide Pearl opening hand is 6', rs.player.hand.length === 6);
  check('Lantern Oil lights 2 lanterns on turn 1',
    rs.player.maxLanterns === 2 && rs.player.lanterns === 2);
  check('rival from step 4 carries a relic, step 1 carries none',
    newDuel({ rivalIndex: 3, seed: 66 }).rival.relics.length === 1
    && newDuel({ rivalIndex: 0, seed: 66 }).rival.relics.length === 0);
  // Relic in-duel effects
  const rf = newDuel({ rivalIndex: 0, seed: 67, playerRelics: ['phoenix-feather'] });
  rf.player.lanterns = 9; rf.player.maxLanterns = 9;
  rf.player.hand = ['pyre-serpent', 'cinder-fox'];
  playCard(rf, 'player', 0, { lane: 0 });
  const featherPreview = fusionPreview(rf.player.board[0], cardById('cinder-fox'), 0, 0, true);
  playCard(rf, 'player', 0, { lane: 0 });
  check('Phoenix Feather fusion is 9/8 (preview matches)',
    featherPreview.atk === 9 && rf.player.board[0].atk === 9 && rf.player.board[0].hp === 8);
  const rb = newDuel({ rivalIndex: 0, seed: 68, playerRelics: ['harmony-bell', 'ember-blade', 'briar-boots'] });
  rb.player.lanterns = 9; rb.player.maxLanterns = 9;
  rb.player.hand = ['cinder-fox', 'lantern-moth', 'spark-rite'];
  playCard(rb, 'player', 0, { lane: 0 }); // Fox: blade +1 atk, boots +1 hp
  check('Ember Blade + Briar Boots buff placed units',
    rb.player.board[0].atk === 3 && rb.player.board[0].hp === 2);
  playCard(rb, 'player', 0, { lane: 1 }); // Harmony x2
  const rbRivalHp = rb.rival.hp;
  playCard(rb, 'player', 0, { hero: 'rival' }); // Spark Rite at Harmony x3 + bell
  check('Harmony Bell adds +1 chain power (Spark Rite deals 6 at x3)',
    rbRivalHp - rb.rival.hp === 6);
  const rk = newDuel({ rivalIndex: 0, seed: 69, heroId: 'corin', playerRelics: ['koi-charm', 'moon-mirror', 'dragon-hoard'] });
  rk.player.hp = 20; rk.player.lanterns = 1;
  check('Moon Mirror: hero power costs 1', heroPowerCost(rk.player) === 1);
  check('Koi Charm: Tide Mend mends 5',
    useHeroPower(rk, 'player').ok && rk.player.hp === 25);
  const shieldBefore = rk.player.shield;
  rk.turn = 'rival'; endTurn(rk);
  check('Dragon Hoard grants 3 shield at dawn', rk.player.shield === shieldBefore + 3);
  const rc = newDuel({ rivalIndex: 0, seed: 70, playerRelics: ['thorn-crown'] });
  rc.player.board = [unitAt('thorn-sprite', 2, 2, false), unitAt('koi-squire', 1, 3, false), unitAt('briar-hound', 3, 3, false)];
  rc.rival.board = [null, null, null];
  rc.player.hp = 20;
  updateCrowns(rc);
  rc.turn = 'rival';
  endTurn(rc);
  check('Thorn Crown: three-crown dawn mends 4', rc.player.hp === 24);
  // Relic draft: distinct, excludes owned
  const rd = newDuel({ rivalIndex: 0, seed: 71 });
  const picks1 = relicDraftChoices(rd, ['ember-heart', 'tide-pearl']);
  check('relic draft offers 3 distinct unowned relics',
    picks1.length === 3 && new Set(picks1).size === 3
    && !picks1.includes('ember-heart') && !picks1.includes('tide-pearl'));
  check('relic draft is empty when all 16 are owned',
    relicDraftChoices(rd, RELICS.map((r) => r.id)).length === 0);
  // New cards are playable in the engine
  const nc = newDuel({ rivalIndex: 0, seed: 72 });
  nc.player.lanterns = 9; nc.player.maxLanterns = 9;
  nc.player.hand = ['kiln-golem', 'storm-ray', 'harvest-moon'];
  playCard(nc, 'player', 0, { lane: 0 });
  playCard(nc, 'player', 0, { lane: 1 });
  nc.player.lanterns = 9;
  playCard(nc, 'player', 0, {});
  check('new cards play: Kiln Golem Guard, Storm Ray Swift, Harvest Moon buffs',
    nc.player.board[0].guard && nc.player.board[0].atk === 6
    && nc.player.board[1].swift && nc.player.board[1].atk === 5);

  // ---- v5: 48 cards, Sable, 16 relics, Endless Court ----
  check('48-card pool: 16 per element, all with art keys',
    ['ember', 'tide', 'thorn'].every((el) => CARD_POOL.filter((c) => c.el === el).length === 16)
    && CARD_POOL.every((c) => c.art && c.text));
  // Sable: Lantern Reading draws 2 for 2 lanterns, once per turn
  const sb = newDuel({ rivalIndex: 0, seed: 81, heroId: 'sable' });
  sb.player.lanterns = 5;
  const sbHand0 = sb.player.hand.length;
  check('Lantern Reading draws 2 for 2 lanterns',
    useHeroPower(sb, 'player').ok && sb.player.hand.length === sbHand0 + 2
    && sb.player.lanterns === 3);
  check('Lantern Reading is once per turn', !useHeroPower(sb, 'player').ok);
  const sb2 = newDuel({ rivalIndex: 0, seed: 82, heroId: 'sable' });
  sb2.player.lanterns = 9;
  sb2.player.hand = Array(8).fill('cinder-fox');
  check('Lantern Reading refused with a full hand', !canUseHeroPower(sb2, 'player'));
  check('rivals still wield their element power (not Sable)',
    newDuel({ rivalIndex: 2, seed: 83 }).rival.hero.power.kind === 'spark'
    && newDuel({ rivalIndex: 4, seed: 83 }).rival.hero.power.kind === 'blessing');
  // New relics
  const sc = newDuel({ rivalIndex: 0, seed: 84, heroId: 'asha', playerRelics: ['storm-compass'] });
  sc.player.lanterns = 5;
  const scHand0 = sc.player.hand.length;
  check('Storm Compass: hero power also draws a card',
    useHeroPower(sc, 'player').ok && sc.player.hand.length === scHand0 + 1);
  const il = newDuel({ rivalIndex: 0, seed: 85, playerRelics: ['iron-lantern'] });
  check('Iron Lantern: +2 health and 4 shield at duel start',
    il.player.hp === 32 && il.player.maxHp === 32 && il.player.shield === 4);
  const sp = newDuel({ rivalIndex: 0, seed: 86, playerRelics: ['seed-pouch'] });
  sp.player.lanterns = 9; sp.player.maxLanterns = 9;
  sp.player.hand = ['cinder-fox', 'ash-stag'];
  playCard(sp, 'player', 0, { lane: 0 }); // cost 1: seed bonus
  playCard(sp, 'player', 0, { lane: 1 }); // cost 4: no bonus (Harmony x2, no dancer)
  check('Seed Pouch: cheap unit +1/+1, expensive unit unchanged',
    sp.player.board[0].atk === 3 && sp.player.board[0].hp === 2
    && sp.player.board[1].atk === 4 && sp.player.board[1].hp === 5);
  const eb = newDuel({ rivalIndex: 0, seed: 87, playerRelics: ['echo-bell'] });
  eb.player.lanterns = 9; eb.player.maxLanterns = 9; eb.player.hp = 20;
  eb.player.hand = ['cinder-fox', 'lantern-moth', 'ember-dancer'];
  playCard(eb, 'player', 0, { lane: 0 }); // chain 1
  playCard(eb, 'player', 0, { lane: 1 }); // chain 2: no mend yet
  const ebHpAt2 = eb.player.hp;
  playCard(eb, 'player', 0, { lane: 2 }); // chain 3: Echo Bell mends 1
  check('Echo Bell mends 1 at Harmony x3, not at x2',
    ebHpAt2 === 20 && eb.player.hp === 21);
  // New cards are playable in the engine
  const v5c = newDuel({ rivalIndex: 0, seed: 88 });
  v5c.player.lanterns = 9; v5c.player.maxLanterns = 9;
  v5c.player.hand = ['ember-phoenix', 'ancient-willow', 'moonlit-tide'];
  const v5RivalHp = v5c.rival.hp;
  playCard(v5c, 'player', 0, { lane: 0 }); // Phoenix: swift, ping 2
  check('Ember Phoenix: Swift 7/7, pings hero for 2',
    v5c.player.board[0].swift && v5c.player.board[0].ready
    && v5RivalHp - v5c.rival.hp === 2);
  v5c.player.lanterns = 9; v5c.player.hp = 20;
  playCard(v5c, 'player', 0, { lane: 2 }); // Willow: guard, mend 3
  check('Ancient Willow: Guard 4/9, mends 3',
    v5c.player.board[2].guard && v5c.player.board[2].hp === 11 && v5c.player.hp === 23);
  v5c.player.lanterns = 9;
  const v5Hand0 = v5c.player.hand.length;
  playCard(v5c, 'player', 0, {}); // Moonlit Tide: draw 2, shield 3
  check('Moonlit Tide draws 2 and shields 3',
    v5c.player.hand.length === v5Hand0 + 1 && v5c.player.shield === 3);
  const mt = newDuel({ rivalIndex: 0, seed: 89 });
  mt.player.lanterns = 9; mt.player.maxLanterns = 9;
  mt.player.hand = ['meteor-rite'];
  mt.rival.board = [unitAt('ash-stag', 4, 5, false, true), unitAt('koi-squire', 1, 3, false), null];
  playCard(mt, 'player', 0, {});
  check('Meteor Rite scorches all enemy units for 4',
    mt.rival.board[0].hp === 1 && mt.rival.board[1] === null);
  // Endless Court scaling + duel fields
  check('Endless scaling cycles rivals and grows tougher',
    endlessScaling(0).rivalIndex === 0 && endlessScaling(0).hpBonus === 0
    && endlessScaling(9).rivalIndex === 1 && endlessScaling(9).hpBonus === 18
    && endlessScaling(9).skillBonus > endlessScaling(3).skillBonus);
  const en = newDuel({
    rivalIndex: 1, seed: 90, mode: 'endless', streak: 9,
    rivalHpBonus: endlessScaling(9).hpBonus, skillBonus: endlessScaling(9).skillBonus,
  });
  check('Endless duel carries mode, streak and scaled rival health',
    en.mode === 'endless' && en.streak === 9 && en.rival.maxHp === 26 + 18
    && en.skillBonus > 0);
  // v4 save migration: no endlessBest, old hero/relics/deck survive
  const migrated = migrateCampaign({
    cleared: 3, deck: [...STARTER_DECK, 'kiln-golem'], score: 1240,
    heroId: 'corin', relics: ['ember-heart', 'phoenix-feather'],
  });
  check('v4 save migrates: progress kept, endlessBest defaults to 0',
    migrated.cleared === 3 && migrated.deck.length === 25 && migrated.score === 1240
    && migrated.heroId === 'corin' && migrated.relics.length === 2
    && migrated.endlessBest === 0);
  const migratedBad = migrateCampaign({ deck: ['not-a-card'], heroId: 'nobody', relics: ['nope'] });
  check('corrupt save falls back safely (starter deck, Asha, no relics)',
    migratedBad.deck.length === STARTER_DECK.length && migratedBad.heroId === 'asha'
    && migratedBad.relics.length === 0);
  const passed = results.filter((r) => r.startsWith('PASS')).length;
  const report = `LANTERN COURT SELF-TEST: ${passed}/${results.length} passed\n${results.join('\n')}`;
  console.log(report);
  stage.innerHTML = `<div class="panel test-report">${report}</div>`;
  document.title = `test ${passed}/${results.length}`;
}

const shot = params.get('shot');
if (params.get('test') === '1') runSelfTest();
else if (shot === 'duel') shotDuel();
else if (shot === 'title') shotTitle();
else if (shot === 'victory') shotVictory();
else if (shot === 'defeat') shotDefeat();
else render();
