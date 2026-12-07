# Glossary

Domain terms for the **best soccer game** make.fun entry. Expand this file as design decisions land (e.g. after `/grill-me`).

| Term | Definition |
|------|------------|
| **Entry** | Everything handed in by `main.ts`: `game/`, `screenshots/`, and generated `dossier.json`. |
| **Game** | Static files under `game/` served from `game/index.html`; no build step; no network loads at runtime. |
| **Hand-in** | Copy `game/` and `screenshots/` to output and write `dossier.json` via `buildDossier` from `vendor/makefun-game.ts` (unchanged). |
| **Match** | A playable soccer session from kickoff to a defined end condition (scoreboard and clock included). |
| **Screenshot set** | Three or four PNG/JPEG images in `screenshots/`; first by filename is the cover. |