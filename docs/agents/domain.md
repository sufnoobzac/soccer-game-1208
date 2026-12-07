# Domain docs

**Layout:** single-context (one game product, one glossary, one ADR tree).

## Where things live

| Artifact | Location |
|----------|----------|
| Glossary | `GLOSSARY.md` at the repository root |
| ADRs     | `docs/adr/` (`NNNN-short-title.md`) |

There is no `GLOSSARY-MAP.md`; all domain terms for this repo are defined in the root glossary.

## Rules for agents

1. Before changing match rules, controls, or scoring, read `GLOSSARY.md` and use its terms consistently in code, issues, and ADRs.
2. For non-trivial design choices (engine choice, simulation model, UI flow), add or update an ADR in `docs/adr/` instead of only commenting in code.
3. When an ADR supersedes another, mark the old ADR **Superseded by** the new number; do not delete historical ADRs.
4. Legacy names: if `CONTEXT.md` or `CONTEXT-MAP.md` appear in old branches, treat them as renamed to `GLOSSARY.md` / `GLOSSARY-MAP.md` per this layout.

## ADR filename convention

Use zero-padded four-digit sequence numbers: `0001-record-architecture-decisions.md`, `0002-use-canvas-2d.md`, etc.