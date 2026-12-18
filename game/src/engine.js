// Lantern Court duel engine: turns, lantern energy, Harmony chains, Lantern
// Fusion, court crowns, combat and the rival AI. Pure state transitions — rendering lives
// in render.js, input in main.js, so every rule here is unit-testable.

import {
  CARD_POOL, COURTS, FUSION_TITLES, RELICS, RIVALS, RIVAL_RELICS, STARTER_DECK,
  cardById, heroById, heroForElement,
} from './cards.js';

let uidCounter = 1;
export const nextUid = () => uidCounter++;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(deck, rng) {
  const a = [...deck];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function freshSide(name, hp, deckIds, rng, hero, relics = []) {
  return {
    name, hp, maxHp: hp, shield: 0, hero, relics: [...relics], powerUsed: false,
    deck: shuffle(deckIds, rng), hand: [], discard: [],
    board: [null, null, null], // one unit per court
    lanterns: 0, maxLanterns: 0, ramp: 0,
  };
}

export const hasRelic = (side, id) => side.relics.includes(id);

// Relics that shape the duel before the first dawn.
function applyStartRelics(side) {
  if (hasRelic(side, 'ember-heart')) { side.hp += 6; side.maxHp += 6; }
  if (hasRelic(side, 'iron-lantern')) { side.hp += 2; side.maxHp += 2; side.shield += 4; }
  if (hasRelic(side, 'glass-aegis')) side.shield += 6;
  if (hasRelic(side, 'lantern-oil')) side.maxLanterns += 1;
}

// Endless Court: survive rival after rival; each streak step cycles the
// eight rivals again, tougher (+2 health) and sharper (+0.03 skill) each time.
export function endlessScaling(streak) {
  return {
    rivalIndex: streak % RIVALS.length,
    hpBonus: streak * 2,
    skillBonus: Math.min(0.35, streak * 0.03),
  };
}

export function rivalDeck(rivalIndex, rng) {
  // Rivals lean into their element and grow heavier up the court steps.
  const rival = RIVALS[rivalIndex];
  const themed = CARD_POOL.filter((c) => c.el === rival.el).map((c) => c.id);
  const others = CARD_POOL.filter((c) => c.el !== rival.el).map((c) => c.id);
  const deck = [];
  for (let i = 0; i < 14; i++) deck.push(themed[Math.floor(rng() * themed.length)]);
  for (let i = 0; i < 10; i++) deck.push(others[Math.floor(rng() * others.length)]);
  if (rivalIndex >= 4) deck.push('nine-lantern-dragon', 'moon-whale');
  if (rivalIndex >= 6) deck.push('festival-fire', 'lantern-blessing');
  return deck;
}

export function newDuel({
  rivalIndex = 0, difficulty = 'court', playerDeck = STARTER_DECK, seed = 7,
  heroId = 'asha', playerRelics = [], mode = 'campaign', streak = 0,
  rivalHpBonus = 0, skillBonus = 0,
} = {}) {
  const rng = makeRng(seed);
  const rival = RIVALS[rivalIndex];
  const diff = { casual: -4, court: 0, champion: 6 }[difficulty] ?? 0;
  const hero = heroById(heroId);
  const rivalRelic = RIVAL_RELICS[rivalIndex];
  const state = {
    rivalIndex, difficulty, seed, rng, mode, streak, skillBonus,
    round: 1, turn: 'player', phase: 'play', // play | won | lost
    player: freshSide(`${hero.name}, ${hero.title}`, 30, playerDeck, rng, hero, playerRelics),
    rival: freshSide(rival.name, Math.max(16, rival.hp + diff + rivalHpBonus), rivalDeck(rivalIndex, rng), rng,
      heroForElement(rival.el), rivalRelic ? [rivalRelic] : []),
    harmony: { chain: 0, lastEl: null, best: 0 },
    log: [], selected: null, targetMode: null, score: 0, crowns: [null, null, null], intent: null,
    fusionCount: { player: 0, rival: 0 }, lastFusion: null,
  };
  applyStartRelics(state.player);
  applyStartRelics(state.rival);
  drawCards(state, state.player, hasRelic(state.player, 'tide-pearl') ? 6 : 5);
  drawCards(state, state.rival, hasRelic(state.rival, 'tide-pearl') ? 6 : 5);
  beginTurn(state, 'player');
  logLine(state, `${rival.name} awaits across the three courts.`);
  return state;
}

export function logLine(state, text) {
  state.log.unshift(text);
  if (state.log.length > 7) state.log.pop();
}

export function drawCards(state, side, n) {
  for (let i = 0; i < n; i++) {
    if (side.deck.length === 0) {
      side.deck = shuffle(side.discard, state.rng);
      side.discard = [];
      if (side.deck.length === 0) return;
    }
    if (side.hand.length < 8) side.hand.push(side.deck.pop());
  }
}

export function beginTurn(state, who) {
  const side = state[who];
  state.turn = who;
  side.maxLanterns = Math.min(9, side.maxLanterns + 1 + side.ramp);
  side.ramp = 0;
  side.lanterns = side.maxLanterns;
  side.powerUsed = false;
  if (hasRelic(side, 'dragon-hoard')) side.shield += 3;
  for (const unit of side.board) if (unit) unit.ready = true;
  // Tide Court boon: a Tide unit standing there mends at dawn.
  const tideUnit = side.board[1];
  if (tideUnit && tideUnit.el === 'tide') tideUnit.hp = Math.min(tideUnit.maxHp, tideUnit.hp + 1);
  state.harmony = { chain: 0, lastEl: null, best: state.harmony.best };
  if (state.round > 1 || who === 'rival') drawCards(state, side, 1);
  updateCrowns(state);
  // Telegraph: at the start of the player's turn the rival's next move is
  // declared openly, so the player can answer it (kill the striker, raise a
  // Guard, heal past lethal). rivalTakeTurn executes it first if it can.
  if (who === 'player' && state.phase === 'play') state.intent = computeIntent(state);
}

export function updateCrowns(state) {
  // A court is crowned by the side whose unit stands there unopposed or stronger.
  state.crowns = [0, 1, 2].map((lane) => {
    const p = state.player.board[lane];
    const r = state.rival.board[lane];
    if (p && (!r || p.atk + p.hp > r.atk + r.hp)) return 'player';
    if (r && (!p || r.atk + r.hp > p.atk + p.hp)) return 'rival';
    return null;
  });
}

export function crownCount(state, who) {
  return state.crowns.filter((c) => c === who).length;
}

function damageHero(state, side, amount, source) {
  const blocked = Math.min(side.shield, amount);
  side.shield -= blocked;
  side.hp -= amount - blocked;
  logLine(state, `${source} hits ${side.name} for ${amount}${blocked ? ` (${blocked} shielded)` : ''}.`);
  checkEnd(state);
}

function damageUnit(state, owner, lane, amount, source) {
  const unit = owner.board[lane];
  if (!unit) return;
  unit.hp -= amount;
  unit.flash = 'hurt';
  logLine(state, `${source} wounds ${unit.name} for ${amount}.`);
  if (unit.hp <= 0) {
    owner.discard.push(...(unit.fusedFromIds || [unit.id]));
    owner.board[lane] = null;
    logLine(state, `${unit.name} gutters out like a spent lantern.`);
  }
  updateCrowns(state);
}

export function checkEnd(state) {
  if (state.phase !== 'play') return;
  if (state.rival.hp <= 0) {
    state.phase = 'won';
    state.score = Math.max(100, state.player.hp * 40 + crownCount(state, 'player') * 150 + state.harmony.best * 60 - state.round * 10);
  } else if (state.player.hp <= 0) {
    state.phase = 'lost';
    state.score = Math.max(0, crownCount(state, 'player') * 100 + state.harmony.best * 40);
  }
}

// Playing a card of the same element as the previous card this turn extends
// the Harmony chain; the chain strengthens spells and Ember Dancers.
export function noteHarmony(state, el) {
  if (state.harmony.lastEl === el) state.harmony.chain += 1;
  else state.harmony.chain = 1;
  state.harmony.lastEl = el;
  state.harmony.best = Math.max(state.harmony.best, state.harmony.chain);
  return state.harmony.chain;
}

export function canPlay(state, who, cardId) {
  const side = state[who];
  const card = cardById(cardId);
  if (!card || state.phase !== 'play' || state.turn !== who) return false;
  if (card.cost > side.lanterns) return false;
  if (card.kind === 'unit' && side.board.every(Boolean)
    && !side.board.some((u) => fusionPreview(u, card))) return false;
  return true;
}


// ---- Hero powers ----
// Each hero's active power: once per turn, paid in lanterns. Rivals wield
// the power of their element (Ember Spark / Tide Mend / Briar Blessing).
export function heroPowerCost(side) {
  return Math.max(1, side.hero.power.cost - (hasRelic(side, 'moon-mirror') ? 1 : 0));
}

export function canUseHeroPower(state, who) {
  const side = state[who];
  if (state.phase !== 'play' || state.turn !== who || side.powerUsed) return false;
  if (side.lanterns < heroPowerCost(side)) return false;
  if (side.hero.power.kind === 'blessing' && !side.board.some(Boolean)) return false;
  if (side.hero.power.kind === 'draw' && side.hand.length >= 8) return false;
  return true;
}

export function useHeroPower(state, who) {
  const side = state[who];
  const foe = who === 'player' ? state.rival : state.player;
  if (!canUseHeroPower(state, who)) return { ok: false };
  const power = side.hero.power;
  side.lanterns -= heroPowerCost(side);
  side.powerUsed = true;
  logLine(state, `${side.name.split(',')[0]} unleashes ${power.name}!`);
  if (power.kind === 'spark') {
    damageHero(state, foe, 2, power.name);
  } else if (power.kind === 'mend') {
    const amount = 3 + (hasRelic(side, 'koi-charm') ? 2 : 0);
    side.hp = Math.min(side.maxHp, side.hp + amount);
    logLine(state, `${power.name} mends ${amount}.`);
  } else if (power.kind === 'blessing') {
    for (const u of side.board) if (u) { u.atk += 1; u.hp += 1; u.maxHp += 1; u.flash = 'buffed'; }
    logLine(state, `${power.name}: every ally grows +1/+1.`);
  } else if (power.kind === 'draw') {
    drawCards(state, side, 2);
    logLine(state, `${power.name}: two cards rise from the court.`);
  }
  if (hasRelic(side, 'storm-compass')) {
    drawCards(state, side, 1);
    logLine(state, 'Storm Compass points to another card.');
  }
  updateCrowns(state);
  checkEnd(state);
  return { ok: true };
}

// ---- Lantern Fusion ----
// Play a unit onto a court already holding your own unit of the SAME element
// and the two fuse into one evolved unit wearing the element's fusion title.
// Balance (the "fusion tax"): the fused unit keeps the stronger partner's
// attack/health in full plus HALF (rounded up) of the weaker partner's, so
// fusing is a tempo/keyword play, not free stats. It inherits Swift and Guard
// from either partner, counts as one unit, may strike the turn it fuses only
// if it inherited Swift, and a fused unit cannot fuse again.
export function fusionPreview(boardUnit, card, lane = -1, harmonyBonus = 0, feather = false) {
  if (!boardUnit || !card || card.kind !== 'unit') return null;
  if (boardUnit.fused || boardUnit.el !== card.el) return null;
  const incomingAtk = card.atk + (card.fx.harmonyAtk ? harmonyBonus : 0);
  const courtHp = lane === 2 && card.el === 'thorn' ? 2 : 0; // Thorn Court boon
  const incomingHp = card.hp + courtHp;
  const featherBonus = feather ? 1 : 0; // Phoenix Feather relic
  const atk = Math.max(boardUnit.atk, incomingAtk)
    + Math.ceil(Math.min(boardUnit.atk, incomingAtk) / 2) + featherBonus;
  const hp = boardUnit.hp + Math.ceil(incomingHp / 2) + featherBonus;
  const maxHp = Math.max(boardUnit.maxHp, incomingHp)
    + Math.ceil(Math.min(boardUnit.maxHp, incomingHp) / 2) + featherBonus;
  return {
    name: FUSION_TITLES[card.el],
    from: [boardUnit.name, card.name],
    atk, hp: Math.min(hp, maxHp), maxHp,
    guard: Boolean(boardUnit.guard || card.fx.guard),
    swift: Boolean(boardUnit.swift || card.fx.swift),
  };
}

export function fuseUnits(state, who, lane, card, harmonyBonus = 0) {
  const side = state[who];
  const boardUnit = side.board[lane];
  const preview = fusionPreview(boardUnit, card, lane, harmonyBonus, hasRelic(side, 'phoenix-feather'));
  if (!preview) return null;
  // The stronger partner lends its face; the other rides as a medallion.
  const incomingAtk = card.atk + (card.fx.harmonyAtk ? harmonyBonus : 0);
  const cardLeads = incomingAtk > boardUnit.atk;
  const fused = {
    uid: nextUid(),
    id: cardLeads ? card.id : boardUnit.id,
    partnerId: cardLeads ? boardUnit.id : card.id,
    name: preview.name, el: card.el,
    art: cardLeads ? card.art : boardUnit.art,
    atk: preview.atk, hp: preview.hp, maxHp: preview.maxHp,
    ready: preview.swift, guard: preview.guard, swift: preview.swift,
    fused: true, fusedFrom: preview.from,
    fusedFromIds: [boardUnit.id, card.id], flash: 'fused',
  };
  side.board[lane] = fused;
  state.fusionCount[who] += 1;
  state.lastFusion = { who, lane, name: fused.name, from: preview.from, atk: fused.atk, hp: fused.hp };
  logLine(state, `FUSION! ${preview.from[0]} ✦ ${preview.from[1]} → ${fused.name} ${fused.atk}/${fused.hp}!`);
  updateCrowns(state);
  return fused;
}

// target: { lane } for units (empty court, or fuse onto a same-element ally)
// and targeted spells, { hero: 'player'|'rival' } for bolts.
export function playCard(state, who, handIndex, target = {}) {
  const side = state[who];
  const foe = who === 'player' ? state.rival : state.player;
  const foeKey = who === 'player' ? 'rival' : 'player';
  const cardId = side.hand[handIndex];
  const card = cardById(cardId);
  if (!card || !canPlay(state, who, cardId)) return { ok: false, why: 'cannot play' };
  const fusing = card.kind === 'unit' && target.lane != null && Boolean(side.board[target.lane]);
  if (card.kind === 'unit' && target.lane == null) return { ok: false, why: 'no court chosen' };
  if (fusing && !fusionPreview(side.board[target.lane], card, target.lane)) {
    return { ok: false, why: 'court occupied' };
  }
  side.hand.splice(handIndex, 1);
  side.lanterns -= card.cost;
  const chain = noteHarmony(state, card.el);
  const bonus = Math.max(0, chain - 1)
    + (chain >= 2 && hasRelic(side, 'harmony-bell') ? 1 : 0);
  logLine(state, `${side.name} plays ${card.name}${chain > 1 ? ` — Harmony ×${chain}!` : ''}`);
  if (chain >= 3 && hasRelic(side, 'echo-bell') && side.hp < side.maxHp) {
    side.hp += 1;
    logLine(state, 'Echo Bell mends 1.');
  }

  let fusedUnit = null;
  if (card.kind === 'unit' && fusing) {
    fusedUnit = fuseUnits(state, who, target.lane, card, bonus);
  } else if (card.kind === 'unit') {
    const bootsHp = hasRelic(side, 'briar-boots') ? 1 : 0;
    const seedBonus = hasRelic(side, 'seed-pouch') && card.cost <= 2 ? 1 : 0;
    const unit = {
      uid: nextUid(), id: card.id, name: card.name, el: card.el, art: card.art,
      atk: card.atk + (card.fx.harmonyAtk ? bonus : 0) + (hasRelic(side, 'ember-blade') ? 1 : 0) + seedBonus,
      hp: card.hp + bootsHp + seedBonus, maxHp: card.hp + bootsHp + seedBonus,
      ready: Boolean(card.fx.swift), guard: Boolean(card.fx.guard),
      swift: Boolean(card.fx.swift), flash: 'born',
    };
    if (target.lane === 2 && card.el === 'thorn') { unit.hp += 2; unit.maxHp += 2; }
    side.board[target.lane] = unit;
  } else {
    side.discard.push(card.id);
  }

  const fx = card.fx;
  if (fx.pingHero) damageHero(state, foe, fx.pingHero + bonus, card.name);
  if (fx.scorchAll) for (let lane = 0; lane < 3; lane++) if (foe.board[lane]) damageUnit(state, foe, lane, fx.scorchAll + bonus, card.name);
  if (fx.bolt) {
    if (target.hero) damageHero(state, target.hero === foeKey ? foe : side, fx.bolt + bonus, card.name);
    else if (target.lane != null && foe.board[target.lane]) damageUnit(state, foe, target.lane, fx.bolt + bonus, card.name);
    else damageHero(state, foe, fx.bolt + bonus, card.name);
  }
  if (fx.boltUnit && target.lane != null && foe.board[target.lane]) damageUnit(state, foe, target.lane, fx.boltUnit + bonus, card.name);
  if (fx.healHero) {
    const amount = fx.healHero + (hasRelic(side, 'koi-charm') ? 2 : 0);
    side.hp = Math.min(side.maxHp, side.hp + amount);
    logLine(state, `${side.name} mends ${amount}.`);
  }
  if (fx.shield) side.shield += fx.shield;
  if (fx.draw) drawCards(state, side, fx.draw);
  if (fx.ramp) side.ramp += fx.ramp;
  if (fx.buff && target.lane != null && side.board[target.lane]) {
    const u = side.board[target.lane];
    u.atk += fx.buff; u.hp += fx.buff; u.maxHp += fx.buff; u.flash = 'buffed';
  }
  if (fx.buffAll) for (const u of side.board) if (u) { u.atk += fx.buffAll; u.hp += fx.buffAll; u.maxHp += fx.buffAll; u.flash = 'buffed'; }
  updateCrowns(state);
  checkEnd(state);
  return { ok: true, chain, fused: Boolean(fusedUnit), fusion: fusedUnit };
}

// A ready unit strikes across its court: the opposing unit, or the hero
// behind an empty court. A Guard anywhere must be faced before the hero.
export function unitStrike(state, who, lane) {
  const side = state[who];
  const foe = who === 'player' ? state.rival : state.player;
  const unit = side.board[lane];
  if (!unit || !unit.ready || state.phase !== 'play' || state.turn !== who) return { ok: false };
  const courtBonus = lane === 0 && unit.el === 'ember' ? 1 : 0;
  const power = unit.atk + courtBonus;
  unit.ready = false;
  unit.flash = 'struck';
  const guardLane = foe.board.findIndex((u) => u && u.guard);
  const defender = foe.board[lane];
  if (defender) {
    const back = defender.atk + (lane === 0 && defender.el === 'ember' ? 1 : 0);
    damageUnit(state, foe, lane, power, unit.name);
    if (side.board[lane]) damageUnit(state, side, lane, back, defender.name);
  } else if (guardLane >= 0) {
    damageUnit(state, foe, guardLane, power, unit.name);
    logLine(state, `${unit.name} is turned aside by the Guard.`);
  } else {
    damageHero(state, foe, power, unit.name);
  }
  updateCrowns(state);
  checkEnd(state);
  return { ok: true };
}

export function endTurn(state) {
  if (state.phase !== 'play') return;
  if (state.turn === 'player') {
    beginTurn(state, 'rival');
  } else {
    state.round += 1;
    beginTurn(state, 'player');
    // Holding all three crowns at dawn: the court itself rewards you.
    if (crownCount(state, 'player') === 3) {
      const mend = hasRelic(state.player, 'thorn-crown') ? 4 : 2;
      drawCards(state, state.player, 1);
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + mend);
      logLine(state, `Three crowns at dawn — the court draws you a card and mends ${mend}.`);
    }
  }
}


// ---- Rival intent (telegraphed next move) ----
// Decided from the real board/hand at the start of the player's turn and
// executed first on the rival's turn unless the player foils it.
export function computeIntent(state) {
  const rival = state.rival;
  const player = state.player;
  const guardLane = player.board.findIndex((u) => u && u.guard);
  // Strongest strike available next turn (units ready again at rival dawn).
  let strike = null;
  for (let lane = 0; lane < 3; lane++) {
    const unit = rival.board[lane];
    if (!unit) continue;
    const power = unit.atk + (lane === 0 && unit.el === 'ember' ? 1 : 0);
    const hitsHero = !player.board[lane] && guardLane < 0;
    const lethal = hitsHero && power >= player.hp + player.shield;
    const score = power + (hitsHero ? 3 : 0) + (lethal ? 100 : 0);
    if (!strike || score > strike.score) {
      strike = {
        kind: 'strike', lane, uid: unit.uid, unitName: unit.name, power, hitsHero, lethal, score,
        text: `${unit.name} will strike the ${COURTS[lane].name} for ${power}${hitsHero ? ' — straight at you!' : ''}`,
      };
    }
  }
  // Heaviest card the rival could afford next dawn (lanterns grow by one).
  const nextLanterns = Math.min(9, rival.maxLanterns + 1 + rival.ramp);
  const playable = rival.hand.map(cardById).filter((c) => c && c.cost <= nextLanterns)
    .filter((c) => c.kind !== 'unit' || rival.board.some((u) => !u || fusionPreview(u, c)))
    .sort((a, b) => b.cost - a.cost)[0];
  const play = playable ? {
    kind: 'play', cardId: playable.id, cardName: playable.name, cost: playable.cost,
    text: `${rival.name.split(' ')[0]} is preparing ${playable.name} (${playable.cost} lanterns)`,
  } : null;
  // A real strike (or lethal) is telegraphed over a card; otherwise the
  // coming card is the threat worth answering.
  if (strike && (strike.lethal || strike.power >= 4 || !play)) return strike;
  if (play) return play;
  if (strike) return strike;
  return { kind: 'gather', text: `${rival.name.split(' ')[0]} gathers lanterns and watches you` };
}

export function intentFoiled(state) {
  const intent = state.intent;
  if (!intent) return false;
  if (intent.kind === 'strike') return state.rival.board[intent.lane]?.uid !== intent.uid;
  if (intent.kind === 'play') return !state.rival.hand.includes(intent.cardId);
  return false;
}

// Execute the telegraphed move first; returns true if it went ahead.
function executeIntent(state, skill) {
  const intent = state.intent;
  state.intent = null;
  if (!intent || intent.kind === 'gather' || state.phase !== 'play') return false;
  if (intent.kind === 'strike') {
    const unit = state.rival.board[intent.lane];
    if (unit && unit.uid === intent.uid && unit.ready) {
      logLine(state, `As telegraphed: ${intent.unitName} strikes!`);
      unitStrike(state, 'rival', intent.lane);
      return true;
    }
    logLine(state, `The telegraphed strike is foiled — ${intent.unitName} is gone.`);
    return false;
  }
  if (intent.kind === 'play') {
    const idx = state.rival.hand.indexOf(intent.cardId);
    if (idx >= 0 && canPlay(state, 'rival', intent.cardId)) {
      const card = cardById(intent.cardId);
      let target = {};
      if (card.kind === 'unit') {
        target.lane = rivalUnitLane(state, card);
        if (target.lane == null) return false;
      } else if (card.fx.bolt || card.fx.boltUnit) {
        const threats = [0, 1, 2].filter((lane) => state.player.board[lane]);
        if (threats.length && (card.fx.boltUnit || state.rng() < skill + 0.2)) {
          target.lane = threats.sort((a, b) => state.player.board[b].atk - state.player.board[a].atk)[0];
        } else target.hero = 'player';
      } else if (card.fx.buff) {
        const mine = [0, 1, 2].filter((lane) => state.rival.board[lane]);
        if (!mine.length) return false;
        target.lane = mine[0];
      }
      logLine(state, `As telegraphed: ${intent.cardName} arrives!`);
      playCard(state, 'rival', idx, target);
      return true;
    }
    logLine(state, `The prepared ${intent.cardName} never comes — intent foiled.`);
    return false;
  }
  return false;
}

// Where the rival puts a unit: its home court if empty, any empty court,
// otherwise a same-element ally it can fuse onto.
function rivalUnitLane(state, card) {
  const board = state.rival.board;
  const empty = [0, 1, 2].filter((lane) => !board[lane]);
  const home = empty.find((lane) => lane === { ember: 0, tide: 1, thorn: 2 }[card.el]);
  if (home != null) return home;
  if (empty.length) return empty[0];
  const fuseLane = [0, 1, 2].find((lane) => fusionPreview(board[lane], card, lane));
  return fuseLane ?? null;
}

// The rival AI: fuse when a same-element pair begs for it, chain its element
// for Harmony, fill courts, remove threats, then strike. Skill scales how
// often it takes the greedy best line.
export function rivalTakeTurn(state, skill = 0.5) {
  const rival = state.rival;
  executeIntent(state, skill);
  // Lantern Fusion: the rival merges its best same-element pair once a turn.
  if (state.phase === 'play' && state.rng() < skill + 0.3) {
    let bestFusion = null;
    rival.hand.forEach((id, i) => {
      const card = cardById(id);
      if (!card || !canPlay(state, 'rival', id)) return;
      for (let lane = 0; lane < 3; lane++) {
        const preview = fusionPreview(rival.board[lane], card, lane);
        if (preview && (!bestFusion || preview.atk + preview.hp > bestFusion.power)) {
          bestFusion = { i, lane, power: preview.atk + preview.hp };
        }
      }
    });
    if (bestFusion) playCard(state, 'rival', bestFusion.i, { lane: bestFusion.lane });
  }
  let guard = 0;
  while (state.phase === 'play' && guard++ < 12) {
    const playable = rival.hand
      .map((id, i) => ({ id, i, card: cardById(id) }))
      .filter(({ id }) => canPlay(state, 'rival', id));
    if (!playable.length) break;
    playable.sort((a, b) => {
      const harmonyA = a.card.el === state.harmony.lastEl ? 3 : 0;
      const harmonyB = b.card.el === state.harmony.lastEl ? 3 : 0;
      return (b.card.cost + harmonyB) - (a.card.cost + harmonyA);
    });
    const pick = state.rng() < skill ? playable[0] : playable[Math.floor(state.rng() * playable.length)];
    const card = pick.card;
    let target = {};
    if (card.kind === 'unit') {
      target.lane = rivalUnitLane(state, card);
      if (target.lane == null) break;
    } else if (card.fx.bolt || card.fx.boltUnit) {
      const threats = [0, 1, 2].filter((lane) => state.player.board[lane]);
      if (threats.length && (card.fx.boltUnit || state.rng() < skill + 0.2)) {
        target.lane = threats.sort((a, b) => state.player.board[b].atk - state.player.board[a].atk)[0];
      } else target.hero = 'player';
    } else if (card.fx.buff) {
      const mine = [0, 1, 2].filter((lane) => rival.board[lane]);
      if (!mine.length) break;
      target.lane = mine[0];
    }
    const before = rival.hand.length;
    playCard(state, 'rival', pick.i, target);
    if (rival.hand.length === before) break;
  }
  // Hero power: spark with leftover lanterns, mend when hurt, bless a board.
  if (state.phase === 'play' && canUseHeroPower(state, 'rival')) {
    const kind = rival.hero.power.kind;
    const units = rival.board.filter(Boolean).length;
    const wants = kind === 'spark'
      || (kind === 'mend' && rival.hp <= rival.maxHp - 4)
      || (kind === 'draw' && rival.hand.length <= 5)
      || (kind === 'blessing' && (units >= 2 || state.rng() < skill));
    if (wants) useHeroPower(state, 'rival');
  }
  for (let lane = 0; lane < 3; lane++) {
    if (state.phase !== 'play') break;
    if (rival.board[lane]?.ready) unitStrike(state, 'rival', lane);
  }
  if (state.phase === 'play') endTurn(state);
}

export function draftChoices(state, n = 3) {
  const pool = CARD_POOL.filter((c) => c.cost >= 2);
  const picks = [];
  while (picks.length < n) {
    const c = pool[Math.floor(state.rng() * pool.length)];
    if (!picks.includes(c.id)) picks.push(c.id);
  }
  return picks;
}

// Relic draft after a victory: 1 of 3 relics you do not already carry.
export function relicDraftChoices(state, owned = [], n = 3) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  const picks = [];
  while (picks.length < Math.min(n, pool.length)) {
    const r = pool[Math.floor(state.rng() * pool.length)];
    if (!picks.includes(r.id)) picks.push(r.id);
  }
  return picks;
}

export function starsFor(state) {
  if (state.phase !== 'won') return 0;
  if (state.player.hp >= 20) return 3;
  if (state.player.hp >= 10) return 2;
  return 1;
}
