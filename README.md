# Lantern Court — Duel of the Nine Lanterns

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ruzley/lantern-court-card-duel/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ruzley/lantern-court-card-duel/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

An original, fully offline card-duelling game for the desktop browser, built for the
[make.fun "Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000)
([competition page](https://make.fun/c/best-card-game-20261218-0000)).

Eight rivals hold the steps of a night court strung with paper lanterns. You are the Guest
Duelist: climb from Pip the Lamplighter to the Lantern Sovereign, one duel at a time.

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
- **Court crowns ♛.** Rule a court with the stronger standing unit. Hold all three crowns at
  dawn and the court rewards you: draw a card and mend 2.
- **Court boons.** Ember units strike for +1 in the Ember Court, Tide units mend in the Tide
  Court, Thorn units gain +2 health in the Thorn Court.
- **Campaign + draft.** Beat a rival, earn stars and score, then draft 1 of 3 reward cards into
  your deck for the duels ahead. Lose, and the court keeps your deck — climb again.
- **Difficulty:** Casual, Court or Champion changes rival health and AI sharpness.

## Controls

- Mouse: click a hand card, then click a glowing court or target. Click a ready unit to strike.
- Keyboard: `1`–`8` select a hand card, `Enter` ends the turn, `Esc` deselects, `M` mutes.
- Sound is a tiny WebAudio synth (plucked strings and lantern chimes); no audio files.

## Running it

Serve `game/` with any static server, or from the repository root:

```sh
node serve.ts   # then open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network requests, no external
assets. Every card illustration is a procedural inline SVG; fonts are system fonts.

Screenshot states used for `screenshots/`: `?shot=duel`, `?shot=title`, `?shot=victory`,
`?shot=defeat`. An engine self-test (25 assertions: opening hands, Harmony chains, Guard
redirection, crowns, telegraphed rival intent executed/foiled, AI turns, win/lose, draft)
runs at `?test=1`.

## Source layout

- `game/src/cards.js` — the 24-card pool, three elements, three courts, eight rivals.
- `game/src/engine.js` — duel rules: turns, lantern energy, Harmony, crowns, combat, rival AI + telegraphed intent.
- `game/src/render.js` — title/campaign, duel table, victory/draft and defeat screens.
- `game/src/art.js` — procedural SVG creature art (one readable face per card), a distinct
  portrait for each of the eight rivals, hero medallions, the night-court backdrop.
- `game/src/audio.js` — WebAudio synth sound effects.
- `game/src/main.js` — controller, campaign progress, input, screenshot and self-test states.
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` with the vendored `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
