# Triage labels

The `triage` skill applies these GitHub labels. Each label string is exactly the canonical role name (no namespace prefix).

| Canonical role   | GitHub label        |
|------------------|---------------------|
| needs triage     | `needs-triage`      |
| needs info       | `needs-info`        |
| ready for agent  | `ready-for-agent`   |
| ready for human  | `ready-for-human`   |
| wontfix          | `wontfix`           |

Create missing labels with:

```bash
gh label create "needs-triage" --description "Not yet classified" --color "ededed"
gh label create "needs-info" --description "Waiting on more information" --color "d4c5f9"
gh label create "ready-for-agent" --description "Ready for an agent to implement" --color "0e8a16"
gh label create "ready-for-human" --description "Needs a human decision or review" --color "fbca04"
gh label create "wontfix" --description "Will not be addressed" --color "ffffff"
```