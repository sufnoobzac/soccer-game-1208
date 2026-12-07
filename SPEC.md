# Dusk Harbor vs Ember Valley — implementation spec

Arcade 5-a-side top-down soccer for make.fun **best soccer game**. Static `game/` sources, `main.ts` hand-in unchanged kit library.

## Milestone 1 — Playable loop (deadline 2026-12-07T21:00Z)

- [ ] Title menu: 1P vs AI (default) / local 2P, Easy/Normal/Hard, match 1/2/3 min (default 2)
- [ ] Dusk pitch: striped grass, stands gradient, crowd dots, stadium shadows (shading only, top-down)
- [ ] Two teams × 5 (4 outfield + GK): **Dusk Harbor FC** (teal) vs **Ember Valley** (coral), simple crests
- [ ] Ball, goals, kickoff after scores, match clock + scoreboard HUD (crests, mute icon placeholder)
- [ ] P1 WASD, Space pass / hold shot + power bar, Shift switch (attack) / slide (defend), auto-switch nearest
- [ ] P2 arrows, Enter pass/shot, Right Shift
- [ ] Match ends at 0:00 → full-time screen (score, shots, possession) → menu
- [ ] Push playable commit to `main`

## Milestone 2 — AI, juice, art polish

- [ ] AI: positioning roles, passing when open — not universal ball chase; difficulty tweaks reaction, pass accuracy, ~5% speed
- [ ] Juice: ball trail, kick sounds, camera shake on hard shots
- [ ] Goal moment: confetti, flash, GOAL banner, crowd swell
- [ ] WebAudio: kick, whistle, crowd, menu jingle; **M** and HUD speaker mute
- [ ] Visual polish pass on kits, pitch, HUD

## Milestone 3 — Ship-ready entry

- [ ] Four screenshots (`screenshots/`): title, open play, goal celebration, full time — real engine renders
- [ ] Optional `?shot=` staging only through normal sim/render (document in source if used)
- [ ] `MAKEFUN_OUTPUT_DIR=out node main.ts` → valid `dossier.json`
- [ ] Run local gate checks (parses, dossier match, references) / kit CLI if present
- [ ] Update `GLOSSARY.md` terms; final push `main`