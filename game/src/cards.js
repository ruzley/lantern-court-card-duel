// Lantern Court card pool: three elements, three courts, one Harmony chain.
// Every card is original to this game; art is drawn from these fields at runtime.

export const ELEMENTS = {
  ember: { name: 'Ember', glyph: '▲', color: '#ff7a59', deep: '#8f2d1d', glow: '#ffb199' },
  tide: { name: 'Tide', glyph: '●', color: '#2fd4c4', deep: '#0c5a63', glow: '#a7f3ea' },
  thorn: { name: 'Thorn', glyph: '◆', color: '#ffc857', deep: '#7a5210', glow: '#ffe3a3' },
};

export const COURTS = [
  { id: 'ember', name: 'Ember Court', boon: 'Ember units here strike for +1' },
  { id: 'tide', name: 'Tide Court', boon: 'Tide units here mend 1 each dawn' },
  { id: 'thorn', name: 'Thorn Court', boon: 'Thorn units here gain +2 health' },
];

// kind: unit | spell. fx keys are interpreted by engine.js playCardEffects.
export const CARD_POOL = [
  { id: 'cinder-fox', name: 'Cinder Fox', el: 'ember', kind: 'unit', cost: 1, atk: 2, hp: 1, art: 'fox', text: 'Swift — may strike at once.', fx: { swift: true } },
  { id: 'lantern-moth', name: 'Lantern Moth', el: 'ember', kind: 'unit', cost: 2, atk: 2, hp: 3, art: 'moth', text: 'On play: deal 1 to the rival hero.', fx: { pingHero: 1 } },
  { id: 'ember-dancer', name: 'Ember Dancer', el: 'ember', kind: 'unit', cost: 3, atk: 4, hp: 3, art: 'dancer', text: '+1 atk per Harmony chain.', fx: { harmonyAtk: true } },
  { id: 'ash-stag', name: 'Ash Stag', el: 'ember', kind: 'unit', cost: 4, atk: 4, hp: 5, art: 'stag', text: 'Guard — foes must face the stag first.', fx: { guard: true } },
  { id: 'pyre-serpent', name: 'Pyre Serpent', el: 'ember', kind: 'unit', cost: 6, atk: 7, hp: 6, art: 'serpent', text: 'On play: scorch all foes for 2.', fx: { scorchAll: 2 } },
  { id: 'nine-lantern-dragon', name: 'Nine-Lantern Dragon', el: 'ember', kind: 'unit', cost: 8, atk: 9, hp: 9, art: 'dragon', text: 'Swift. The court itself holds its breath.', fx: { swift: true } },
  { id: 'spark-rite', name: 'Spark Rite', el: 'ember', kind: 'spell', cost: 2, art: 'flame', text: 'Deal 3 damage to any unit or hero.', fx: { bolt: 3 } },
  { id: 'festival-fire', name: 'Festival Fire', el: 'ember', kind: 'spell', cost: 5, art: 'burst', text: 'Deal 3 damage to all enemy units.', fx: { scorchAll: 3 } },

  { id: 'koi-squire', name: 'Koi Squire', el: 'tide', kind: 'unit', cost: 1, atk: 1, hp: 3, art: 'koi', text: 'On play: draw a card.', fx: { draw: 1 } },
  { id: 'mist-crane', name: 'Mist Crane', el: 'tide', kind: 'unit', cost: 2, atk: 3, hp: 2, art: 'crane', text: 'Swift — may strike at once.', fx: { swift: true } },
  { id: 'tide-oracle', name: 'Tide Oracle', el: 'tide', kind: 'unit', cost: 3, atk: 2, hp: 4, art: 'oracle', text: 'On play: draw 2 cards.', fx: { draw: 2 } },
  { id: 'harbour-turtle', name: 'Harbour Turtle', el: 'tide', kind: 'unit', cost: 4, atk: 2, hp: 8, art: 'turtle', text: 'Guard — a harbour wall with a heartbeat.', fx: { guard: true } },
  { id: 'moon-whale', name: 'Moon Whale', el: 'tide', kind: 'unit', cost: 7, atk: 6, hp: 10, art: 'whale', text: 'On play: mend your hero for 5.', fx: { healHero: 5 } },
  { id: 'still-water', name: 'Still Water', el: 'tide', kind: 'spell', cost: 2, art: 'wave', text: 'Mend your hero for 5 and draw a card.', fx: { healHero: 5, draw: 1 } },
  { id: 'undertow', name: 'Undertow', el: 'tide', kind: 'spell', cost: 3, art: 'swirl', text: 'Deal 2 damage and draw a card.', fx: { bolt: 2, draw: 1 } },
  { id: 'glass-shield', name: 'Glass Shield', el: 'tide', kind: 'spell', cost: 1, art: 'shield', text: 'Your hero gains 5 shield.', fx: { shield: 5 } },

  { id: 'thorn-sprite', name: 'Thorn Sprite', el: 'thorn', kind: 'unit', cost: 1, atk: 2, hp: 2, art: 'sprite', text: 'Small, bright, and entirely unbothered.', fx: {} },
  { id: 'briar-hound', name: 'Briar Hound', el: 'thorn', kind: 'unit', cost: 2, atk: 3, hp: 3, art: 'hound', text: 'On play: your hero gains 2 shield.', fx: { shield: 2 } },
  { id: 'golden-owl', name: 'Golden Owl', el: 'thorn', kind: 'unit', cost: 3, atk: 3, hp: 4, art: 'owl', text: 'On play: light an extra lantern next dawn.', fx: { ramp: 1 } },
  { id: 'court-gardener', name: 'Court Gardener', el: 'thorn', kind: 'unit', cost: 4, atk: 3, hp: 6, art: 'gardener', text: 'On play: mend your hero for 3.', fx: { healHero: 3 } },
  { id: 'elder-treant', name: 'Elder Treant', el: 'thorn', kind: 'unit', cost: 6, atk: 5, hp: 11, art: 'treant', text: 'Guard — older than the court, and patient.', fx: { guard: true } },
  { id: 'bloom-rite', name: 'Bloom Rite', el: 'thorn', kind: 'spell', cost: 3, art: 'bloom', text: 'Give a friendly unit +3/+3.', fx: { buff: 3 } },
  { id: 'lantern-blessing', name: 'Lantern Blessing', el: 'thorn', kind: 'spell', cost: 4, art: 'lanterns', text: 'All your units gain +2/+2. Draw a card.', fx: { buffAll: 2, draw: 1 } },
  { id: 'thicket-snare', name: 'Thicket Snare', el: 'thorn', kind: 'spell', cost: 2, art: 'vines', text: 'Deal 2 damage to a unit and gain 3 shield.', fx: { boltUnit: 2, shield: 3 } },

  // v4 expansion: twelve new cards (36 total), four per element.
  { id: 'ember-imp', name: 'Ember Imp', el: 'ember', kind: 'unit', cost: 1, atk: 1, hp: 1, art: 'imp', text: 'On play: deal 1 to the rival hero.', fx: { pingHero: 1 } },
  { id: 'cinder-archer', name: 'Cinder Archer', el: 'ember', kind: 'unit', cost: 3, atk: 3, hp: 2, art: 'archer', text: 'On play: deal 1 to the rival hero.', fx: { pingHero: 1 } },
  { id: 'kiln-golem', name: 'Kiln Golem', el: 'ember', kind: 'unit', cost: 5, atk: 5, hp: 7, art: 'golem', text: 'Guard — a walking kiln with a heart of coals.', fx: { guard: true } },
  { id: 'wildfire-waltz', name: 'Wildfire Waltz', el: 'ember', kind: 'spell', cost: 4, art: 'wildfire', text: 'Deal 2 to all enemy units. Draw a card.', fx: { scorchAll: 2, draw: 1 } },

  { id: 'pearl-diver', name: 'Pearl Diver', el: 'tide', kind: 'unit', cost: 2, atk: 2, hp: 3, art: 'diver', text: 'On play: draw a card.', fx: { draw: 1 } },
  { id: 'storm-ray', name: 'Storm Ray', el: 'tide', kind: 'unit', cost: 4, atk: 4, hp: 4, art: 'ray', text: 'Swift — rides the harbour storm in.', fx: { swift: true } },
  { id: 'coral-knight', name: 'Coral Knight', el: 'tide', kind: 'unit', cost: 5, atk: 4, hp: 7, art: 'coral', text: 'Guard — sworn to the still sea.', fx: { guard: true } },
  { id: 'tide-shrine', name: 'Tide Shrine', el: 'tide', kind: 'spell', cost: 3, art: 'shrine', text: 'Gain 6 shield and mend your hero for 2.', fx: { shield: 6, healHero: 2 } },

  { id: 'acorn-knight', name: 'Acorn Knight', el: 'thorn', kind: 'unit', cost: 2, atk: 2, hp: 4, art: 'acorn', text: 'Guard — small helm, enormous oath.', fx: { guard: true } },
  { id: 'foxglove-witch', name: 'Foxglove Witch', el: 'thorn', kind: 'unit', cost: 3, atk: 3, hp: 3, art: 'witch', text: 'On play: deal 1 to the rival hero, gain 2 shield.', fx: { pingHero: 1, shield: 2 } },
  { id: 'bramble-bear', name: 'Bramble Bear', el: 'thorn', kind: 'unit', cost: 5, atk: 5, hp: 6, art: 'bear', text: 'On play: mend your hero for 2.', fx: { healHero: 2 } },
  { id: 'harvest-moon', name: 'Harvest Moon', el: 'thorn', kind: 'spell', cost: 4, art: 'harvest', text: 'All your units gain +1/+1. Mend 3.', fx: { buffAll: 1, healHero: 3 } },

  // v5 expansion: twelve more cards (48 total), four per element.
  { id: 'flame-juggler', name: 'Flame Juggler', el: 'ember', kind: 'unit', cost: 2, atk: 2, hp: 2, art: 'juggler', text: 'On play: deal 1 to the rival hero.', fx: { pingHero: 1 } },
  { id: 'cinder-wolf', name: 'Cinder Wolf', el: 'ember', kind: 'unit', cost: 3, atk: 4, hp: 2, art: 'wolf', text: 'Swift — it hunts by lantern-light.', fx: { swift: true } },
  { id: 'ember-phoenix', name: 'Ember Phoenix', el: 'ember', kind: 'unit', cost: 7, atk: 7, hp: 7, art: 'phoenix', text: 'Swift. On play: deal 2 to the rival hero.', fx: { swift: true, pingHero: 2 } },
  { id: 'meteor-rite', name: 'Meteor Rite', el: 'ember', kind: 'spell', cost: 6, art: 'meteor', text: 'Deal 4 damage to all enemy units.', fx: { scorchAll: 4 } },

  { id: 'bubble-sprite', name: 'Bubble Sprite', el: 'tide', kind: 'unit', cost: 1, atk: 1, hp: 2, art: 'bubble', text: 'On play: your hero gains 2 shield.', fx: { shield: 2 } },
  { id: 'harbour-seal', name: 'Harbour Seal', el: 'tide', kind: 'unit', cost: 3, atk: 3, hp: 4, art: 'seal', text: 'On play: draw a card.', fx: { draw: 1 } },
  { id: 'deep-leviathan', name: 'Deep Leviathan', el: 'tide', kind: 'unit', cost: 8, atk: 8, hp: 9, art: 'leviathan', text: 'On play: mend your hero for 4.', fx: { healHero: 4 } },
  { id: 'moonlit-tide', name: 'Moonlit Tide', el: 'tide', kind: 'spell', cost: 3, art: 'moonwave', text: 'Draw 2 cards and gain 3 shield.', fx: { draw: 2, shield: 3 } },

  { id: 'mushroom-sage', name: 'Mushroom Sage', el: 'thorn', kind: 'unit', cost: 2, atk: 1, hp: 4, art: 'mushroom', text: 'On play: light an extra lantern next dawn.', fx: { ramp: 1 } },
  { id: 'golden-hart', name: 'Golden Hart', el: 'thorn', kind: 'unit', cost: 5, atk: 5, hp: 5, art: 'hart', text: 'On play: mend 2 and gain 3 shield.', fx: { healHero: 2, shield: 3 } },
  { id: 'ancient-willow', name: 'Ancient Willow', el: 'thorn', kind: 'unit', cost: 6, atk: 4, hp: 9, art: 'willow', text: 'Guard. On play: mend your hero for 3.', fx: { guard: true, healHero: 3 } },
  { id: 'petal-storm', name: 'Petal Storm', el: 'thorn', kind: 'spell', cost: 3, art: 'petals', text: 'Deal 3 damage to a unit. Draw a card.', fx: { boltUnit: 3, draw: 1 } },
];

export const cardById = (id) => CARD_POOL.find((c) => c.id === id);

// Lantern Fusion titles: two same-element units merge into one evolved unit
// wearing the element's fusion title (components stay listed beneath it).
export const FUSION_TITLES = {
  ember: 'Phoenix Herald',
  tide: 'Tide Leviathan',
  thorn: 'Briar Titan',
};

// The deck every duelist starts the campaign with; draft rewards are added to it.
export const STARTER_DECK = [
  'cinder-fox', 'cinder-fox', 'koi-squire', 'koi-squire', 'thorn-sprite', 'thorn-sprite',
  'lantern-moth', 'mist-crane', 'briar-hound', 'spark-rite', 'glass-shield',
  'ember-dancer', 'tide-oracle', 'golden-owl', 'ash-stag', 'harbour-turtle',
  'court-gardener', 'still-water', 'undertow', 'thicket-snare',
  'pyre-serpent', 'elder-treant', 'bloom-rite', 'lantern-blessing',
];

// Eight rivals of the night court, weakest to the Lantern Sovereign.
export const RIVALS = [
  { name: 'Pip the Lamplighter', title: 'Keeper of the First Step', el: 'thorn', hp: 24, skill: 0.25, hue: '#ffc857', symbol: '◆', look: 'lamplighter', taunt: 'Mind the steps, duelist. The lanterns bite.' },
  { name: 'Sister Brine', title: 'Voice of the Harbour Bell', el: 'tide', hp: 26, skill: 0.35, hue: '#2fd4c4', symbol: '●', look: 'brine', taunt: 'The tide always collects what it is owed.' },
  { name: 'Captain Cinder', title: 'Master of the Ember Court', el: 'ember', hp: 28, skill: 0.45, hue: '#ff7a59', symbol: '▲', look: 'cinder', taunt: 'Play fast. I burn faster.' },
  { name: 'Mira of the Tide Court', title: 'Reader of Drowned Letters', el: 'tide', hp: 30, skill: 0.55, hue: '#57b8ff', symbol: '●', look: 'mira', taunt: 'I have read your hand in the harbour water.' },
  { name: 'Old Man Briar', title: 'Gardener of the Ninth Hedge', el: 'thorn', hp: 32, skill: 0.62, hue: '#9be15d', symbol: '◆', look: 'briar', taunt: 'Everything here grows teeth, eventually.' },
  { name: 'The Ash Twins', title: 'Two Flames, One Shadow', el: 'ember', hp: 34, skill: 0.7, hue: '#ff5d8f', symbol: '▲', look: 'twins', taunt: 'We finish each other\u2019s duels.' },
  { name: 'Admiral Moonwhale', title: 'Sovereign of the Still Sea', el: 'tide', hp: 36, skill: 0.8, hue: '#8f7bff', symbol: '●', look: 'admiral', taunt: 'The sea does not hurry. Neither do I.' },
  { name: 'The Lantern Sovereign', title: 'Ruler of the Nine Lanterns', el: 'ember', hp: 40, skill: 0.92, hue: '#ffd166', symbol: '✦', look: 'sovereign', taunt: 'Nine lanterns burn for me. None for you.' },
];

// Four playable heroes. Each brings an active hero power (once per turn,
// paid in lanterns); rivals wield the power of their own element. Sable, the
// Lantern Keeper, belongs to no court — her power reads the court itself.
export const HEROES = [
  {
    id: 'asha', name: 'Asha', title: 'the Ember Duelist', el: 'ember',
    hue: '#ff7a59', symbol: '▲', look: 'hero-ember',
    power: { kind: 'spark', name: 'Ember Spark', icon: '▲', cost: 2, text: 'Deal 2 damage to the rival hero.' },
  },
  {
    id: 'corin', name: 'Corin', title: 'of the Tide Court', el: 'tide',
    hue: '#2fd4c4', symbol: '●', look: 'hero-tide',
    power: { kind: 'mend', name: 'Tide Mend', icon: '●', cost: 2, text: 'Mend your hero for 3.' },
  },
  {
    id: 'wren', name: 'Wren', title: 'the Thorn Warden', el: 'thorn',
    hue: '#ffc857', symbol: '◆', look: 'hero-thorn',
    power: { kind: 'blessing', name: 'Briar Blessing', icon: '◆', cost: 2, text: 'All your units gain +1/+1.' },
  },
  {
    id: 'sable', name: 'Sable', title: 'the Lantern Keeper', el: 'thorn',
    hue: '#ffd166', symbol: '✦', look: 'hero-lantern', tag: '✦ LANTERN',
    power: { kind: 'draw', name: 'Lantern Reading', icon: '✦', cost: 2, text: 'Draw 2 cards.' },
  },
];
export const heroById = (id) => HEROES.find((h) => h.id === id) || HEROES[0];
export const heroForElement = (el) => HEROES.find((h) => h.el === el) || HEROES[0];

// Sixteen relics: passive artefacts drafted after each victory (1 of 3) and
// carried through the whole campaign. fx keys are interpreted by engine.js.
// Rivals from step 4 upward carry one too (see RIVAL_RELICS).
export const RELICS = [
  { id: 'ember-heart', name: 'Ember Heart', icon: '♥', el: 'ember', text: 'Your hero starts each duel with +6 health.' },
  { id: 'tide-pearl', name: 'Tide Pearl', icon: '●', el: 'tide', text: 'Draw 1 extra card at the start of each duel.' },
  { id: 'thorn-crown', name: 'Thorn Crown', icon: '♛', el: 'thorn', text: 'Three crowns at dawn mend 4 instead of 2.' },
  { id: 'phoenix-feather', name: 'Phoenix Feather', icon: '✦', el: 'ember', text: 'Your Lantern Fusions gain +1/+1.' },
  { id: 'harmony-bell', name: 'Harmony Bell', icon: '♪', el: 'tide', text: 'Harmony chains of 2+ grant +1 extra power.' },
  { id: 'lantern-oil', name: 'Lantern Oil', icon: '☀', el: 'thorn', text: 'Start each duel with 1 extra lantern lit.' },
  { id: 'glass-aegis', name: 'Glass Aegis', icon: '⬡', el: 'tide', text: 'Start each duel with 6 shield.' },
  { id: 'koi-charm', name: 'Koi Charm', icon: '≈', el: 'tide', text: 'Your mending effects restore +2 more.' },
  { id: 'briar-boots', name: 'Briar Boots', icon: '♣', el: 'thorn', text: 'Units you place gain +1 health.' },
  { id: 'ember-blade', name: 'Ember Blade', icon: '⚔', el: 'ember', text: 'Units you place gain +1 attack.' },
  { id: 'moon-mirror', name: 'Moon Mirror', icon: '☾', el: 'tide', text: 'Your hero power costs 1 less lantern.' },
  { id: 'dragon-hoard', name: 'Dragon Hoard', icon: '♦', el: 'ember', text: 'Gain 3 shield at every dawn.' },
  { id: 'storm-compass', name: 'Storm Compass', icon: '➤', el: 'tide', text: 'Your hero power also draws a card.' },
  { id: 'iron-lantern', name: 'Iron Lantern', icon: '♜', el: 'ember', text: 'Start each duel with +2 health and 4 shield.' },
  { id: 'seed-pouch', name: 'Seed Pouch', icon: '✿', el: 'thorn', text: 'Units costing 2 or less gain +1/+1 when placed.' },
  { id: 'echo-bell', name: 'Echo Bell', icon: '♫', el: 'thorn', text: 'Harmony chains of 3+ mend your hero for 1.' },
];
export const relicById = (id) => RELICS.find((r) => r.id === id);

// The relic each rival carries into the duel (steps 1–3 carry none).
export const RIVAL_RELICS = [
  null, null, null, 'tide-pearl', 'briar-boots', 'ember-blade', 'koi-charm', 'phoenix-feather',
];

export const DIFFICULTIES = {
  casual: { name: 'Casual', rivalHp: -4, skill: -0.18, score: 1 },
  court: { name: 'Court', rivalHp: 0, skill: 0, score: 2 },
  champion: { name: 'Champion', rivalHp: 6, skill: 0.12, score: 3 },
};
