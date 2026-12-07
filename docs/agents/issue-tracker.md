# Issue tracker

Work for this repository is tracked in **GitHub Issues** on [sufnoobzac/soccer-game-1208](https://github.com/sufnoobzac/soccer-game-1208).

## Creating and updating issues

From the repository root, use the GitHub CLI:

```bash
gh issue create --title "…" --body "…"
gh issue list
gh issue view <number>
gh issue edit <number> --add-label "ready-for-agent"
```

Skills such as `to-tickets`, `triage`, and `to-spec` read and write issues through this workflow unless a task says otherwise.

## Pull requests as a request surface

**off** — external PRs are not treated as part of the triage queue by default. Flip this flag here if you want PRs in that queue.