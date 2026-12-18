# Lantern Court — Duel of the Nine Lanterns

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ruzley/lantern-court-card-duel/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ruzley/lantern-court-card-duel/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

An original, fully offline card-duelling game for the desktop browser, built for the
[make.fun "Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000)
([competition page](https://make.fun/c/best-card-game-20261218-0000)).

**48 cards · 4 heroes · 16 relics · 8 rivals · 2 modes.** Eight rivals hold the steps of a
night court strung with paper lanterns. Choose your hero — Asha the Ember Duelist, Corin of
the Tide Court, Wren the Thorn Warden, or Sable the Lantern Keeper — and climb from Pip the
Lamplighter to the Lantern Sovereign, drafting relics and cards after every victory. Or enter
the **Endless Court**: survival streaks against ever-stronger rivals.

## How to play

- **Lanterns are energy.** One more lantern lights each dawn, up to nine. Cards cost lanterns.
- **Three courts, three elements.** Ember ▲, Tide ● and Thorn ◆ each have a court (lane).
  A unit strikes across its own court — the opposing unit, or the hero behind an empty court.
  A **Guard** anywhere must be faced before the hero can be struck.
- **Harmony ×N** is the signature mechanic: play cards of the same element in a row within a
  turn and the chain grows. Spells and Ember Dancers gain +1 power per chain link, so the order
  you play a hand matters as much as the cards in it.
- **Rival Intent ⚠.** At the start of your turn the rival's next move is telegraphed openly —
  which unit will strike which court for how much, or which heavy card is being prepared.
  Answer it now (remove the striker, raise a Guard, mend past lethal) or watch it happen:
  the rival executes the telegraphed move first on their turn unless you foil it.
- **Lantern Fusion ✦.** Play a unit onto a court already holding your own unit of the
  **same element** and the two merge into one evolved unit — Ember pairs become a
  **Phoenix Herald**, Tide a **Tide Leviathan**, Thorn a **Briar Titan**. The fused unit
  keeps the stronger partner's attack/health plus half the weaker partner's (the fusion
  tax), inherits **Swift** and **Guard** from either partner, and may strike the turn it
  fuses only if it inherited Swift. A fused unit cannot fuse again. The court previews
  the exact result ("✦ FUSE ✦ → Briar Titan 4/6") before you commit — and rivals fuse too.
- **Court crowns ♛.** Rule a court with the stronger standing unit. Hold all three crowns at
  dawn and the court rewards you: draw a card and mend 2.
- **Court boons.** Ember units strike for +1 in the Ember Court, Tide units mend in the Tide
  Court, Thorn units gain +2 health in the Thorn Court.
- **Hero powers ⚡.** Each of the 4 heroes brings an active power, once per turn for
  2 lanterns: **Ember Spark** (deal 2 to the rival hero), **Tide Mend** (mend 3),
  **Briar Blessing** (all your units +1/+1), or Sable's **Lantern Reading** (draw 2 cards).
  Rivals wield their element's power too — and the Rival Intent banner warns you when
  it is ready.
- **Relics ✦.** Sixteen passive artefacts — Ember Heart (+6 health), Phoenix Feather
  (fusions +1/+1), Harmony Bell (stronger chains), Moon Mirror (cheaper hero power),
  Dragon Hoard (shield every dawn), Storm Compass (hero power draws a card), Echo Bell
  (Harmony ×3 mends), Seed Pouch (cheap units +1/+1), Iron Lantern and more. Win a duel and draft **1 of 3 relics**
  (yours for the whole campaign) **and 1 of 3 cards**. Rivals from step 4 carry a
  relic of their own, shown beside their portrait.
- **48-card pool.** Sixteen cards per element, each with its own procedural illustration,
  all reachable through the draft and rival decks — from Bubble Sprite and Mushroom Sage
  to the Ember Phoenix, Deep Leviathan, Ancient Willow and Meteor Rite.
- **Campaign + draft.** Beat a rival, earn stars and score, then draft your relic and
  card for the duels ahead. Lose, and the court keeps your deck and relics — climb again.
- **∞ Endless Court.** A survival mode: rivals cycle the eight steps, each streak step
  adding +2 rival health and sharper AI. Draft after every win, climb until you fall,
  and chase your saved best streak.
- **Difficulty:** Casual, Court or Champion changes rival health and AI sharpness.

## Controls

- Mouse: click a hand card, then click a glowing court or target — a court holding a
  same-element ally shows its ✦ FUSE ✦ preview. Click a ready unit to strike. Click the
  glowing hero-power button (or press `H`) to unleash it. Pick your hero on the title
  screen; after a victory, click one relic and one card to draft both.
- Keyboard: `1`–`8` select a hand card, `H` hero power, `Enter` ends the turn,
  `Esc` deselects, `M` mutes.
- Sound is a tiny WebAudio synth (plucked strings and lantern chimes); no audio files.

## Running it

Serve `game/` with any static server, or from the repository root:

```sh
node serve.ts   # then open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network requests, no external
assets. Every card illustration is a procedural inline SVG; fonts are system fonts.

Screenshot states used for `screenshots/`: `?shot=duel`, `?shot=title`, `?shot=victory`,
`?shot=defeat`. An engine self-test (77 assertions: opening hands, Harmony chains, Lantern Fusion
same/different element, fusion stat math, keyword inheritance, AI fusion, Guard
redirection, crowns, telegraphed rival intent executed/foiled, AI turns, win/lose, draft,
all 4 hero powers, rival hero-power AI, every relic effect, relic draft rules, the
48-card pool, Endless Court scaling, v4 save migration) runs at `?test=1`.

## Source layout

- `game/src/cards.js` — the 48-card pool, three elements, three courts, four heroes
  with active powers, sixteen relics, eight rivals.
- `game/src/engine.js` — duel rules: turns, lantern energy, Harmony, Lantern Fusion
  (`fusionPreview` / `fuseUnits`), hero powers (`useHeroPower`), relic effects, crowns,
  combat, rival AI + telegraphed intent, Endless Court scaling (`endlessScaling`).
- `game/src/render.js` — title/hero choice/campaign + Endless Court mode, duel table with
  hero-power button and relic shelf, victory relic+card draft and defeat screens.
- `game/src/art.js` — procedural SVG creature art (one readable face per card), distinct
  portraits for the eight rivals and four heroes, hero medallions, the night-court backdrop.
- `game/src/audio.js` — WebAudio synth sound effects.
- `game/src/main.js` — controller, campaign + Endless Court progress (with save migration),
  input, screenshot and self-test states.
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` with the vendored `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
