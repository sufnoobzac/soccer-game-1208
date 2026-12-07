# Dusk Harbor vs Ember Valley — implementation spec

Arcade 5-a-side top-down soccer for make.fun **best soccer game**. Static `game/` sources, `main.ts` hand-in unchanged kit library.

## Milestone 1 — Playable loop (deadline 2026-12-07T21:00Z)

- [x] Title menu: 1P vs AI (default) / local 2P, Easy/Normal/Hard, match 1/2/3 min (default 2)
- [x] Dusk pitch: striped grass, stands gradient, crowd dots, stadium shadows (shading only, top-down)
- [x] Two teams × 5 (4 outfield + GK): **Dusk Harbor FC** (teal) vs **Ember Valley** (coral), simple crests
- [x] Ball, goals, kickoff after scores, match clock + scoreboard HUD (crests, mute icon)
- [x] P1 WASD, Space pass / hold shot + power bar, Shift switch (attack) / slide (defend), auto-switch nearest
- [x] P2 arrows, Enter pass/shot, Right Shift
- [x] Match ends at 0:00 → full-time screen (score, shots, possession) → menu
- [x] Push playable commit to `main` (`fe3cf8a`)

## Milestone 2 — AI, juice, art polish

- [x] AI: positioning roles, passing when open — presser only chases; difficulty tweaks reaction, pass rate, ~5% speed
- [x] Juice: ball trail, kick sounds, camera shake on hard shots
- [x] Goal moment: confetti, flash, GOAL banner, crowd swell (WebAudio noise bed)
- [x] WebAudio: kick, whistle, crowd, menu jingle; **M** and HUD speaker mute
- [x] Visual polish: dusk palette, kits, HUD, menu hover

## Milestone 3 — Ship-ready entry

- [x] Four screenshots (`screenshots/`): title, play, goal, full time — staged via `?shot=` + headless Chrome (`scripts/capture-screenshots.mjs`)
- [x] `MAKEFUN_OUTPUT_DIR=out node main.ts` → valid `dossier.json` (identical across two runs)
- [x] `node scripts/validate-local.mjs` local dossier check
- [x] `shots.json` updated; staging documented in `game/index.html` and `game/src/shots.js`