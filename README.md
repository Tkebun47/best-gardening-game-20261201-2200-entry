# KEBUN SENJA — A Cozy Gardening Game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Tkebun47/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Tkebun47/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Play it here: https://make.fun/r/85mwn9zn

An original gardening game built for the make.fun competition
[best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200)
("Make the best gardening game"). It runs in a desktop browser from static
files — no build step, no network requests, no external assets.

## The game

You tend a small garden at the edge of dusk — 12 beds, 20 days, 4 seasons.
Plant seeds, carry water from the well, pull the weeds, and harvest before
the season turns.

- **Four crops, four schedules.** Bayam (2 days, cheap) · Cabai (3 days) ·
  Stroberi (4 days) · Labu (5 days, dearest). Fast and cheap or slow and
  rich — pick your pay-off.
- **Seasons matter.** Every season has a favourite crop: it grows 50%
  faster and sells for +50% coins. Plant it now, or save the bed for the
  next season's favourite?
- **Water carries between days.** Soil moisture drains a little every day;
  a thirsty bed does not grow. The can holds 8 waters — refill it at the
  well when it runs dry.
- **Weeds appear.** An untended bed sprouts weeds that block growth until
  you pull them out.
- **A season ends cleanly.** Every 5 days a summary shows what the season
  earned, then the next season begins. After 20 days the final harvest
  shows your score.

## Controls

| Key | Action |
| --- | ------ |
| 1–4 | Pick a seed (Bayam / Cabai / Stroberi / Labu) |
| C | Switch tool: water can / plant |
| Click a bed | Plant, water, or harvest (ready crops) |
| Click a weed (!) | Pull it out |
| Click the well | Refill the watering can |
| B or +1 button | Buy one more seed |
| Enter | End the day (or continue) |
| P | Pause |
| M | Mute |
| R | Instant restart |

## Screenshots

The four screenshots in `screenshots/` are real renders of the game's own
code, staged deterministically with `?shot=start|planting|growth|harvest&seed=1`
(see `shots.json`).

## Play locally

```sh
node serve.ts
# open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
