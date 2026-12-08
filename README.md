# soccer-game-1208

**Harbor Flare Five** — an original arcade 5-a-side soccer game for the [make.fun best soccer game](https://make.fun) bounty.

## Play locally

```bash
node serve.ts
```

Open http://localhost:8080 in desktop Chrome. Everything under `game/` is offline static files (no network).

## Features

- **Teams:** Dusk Harbor FC (teal) vs Ember Valley (coral), five players each with named squads and shirt numbers.
- **Modes:** 1P vs AI (difficulty affects AI reaction, passing, and speed) or local 2P.
- **Controls:** WASD move, Space tap pass / hold charged shot with power bar, Shift to switch when attacking or slide tackle when defending; P2 uses arrows + Enter + Right Shift. **M** or HUD speaker toggles mute.
- **Match:** 1–3 minute halves, kickoff after goals, scoreboard with crests and clock, full-time stats (shots, possession bars, man of the match).
- **Presentation:** Dusk stadium with crowd band, ad boards, floodlight pools, long shadows, detailed pitch markings and 3D-style goals, top-down player sprites with run animation, goal confetti and scorer banner.
- **Audio:** Synthesized Web Audio kicks, whistle, crowd bed, and menu jingle.
- **Hand-in:** `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`, `screenshots/`, and writes `dossier.json` via the kit’s `vendor/makefun-game.ts` (unchanged).

## Screenshots

Regenerate with the dev server running:

```bash
node scripts/capture-screenshots.mjs
```

Optional staging for captures: `?shot=title|play|goal|fulltime` (same engine render path; see `game/src/shots.js`).

## Claim

Wallet claim: `.makefun/owner.json`