# Delivery tracker

[Design and roadmap](CARPET_PLAN.md) · [External work order](ANTIGRAVITY.md)

Planning complete. No playable build yet. Main is the integration branch. Use short-lived feature branches and one reviewable PR per milestone. Preserve unrelated repository contents.

| Work | Owner | State | Next evidence |
|---|---|---|---|
| Phase 0 foundation | Codex | NEXT | Install, checks, grey room, fixture and frozen transport interface |
| AG-01 blade transport | Unassigned | WAITING | Phase 0 merge and explicit assignment |
| Phase 1 first stroke | Codex | WAITING | Browser recording of pickup through restart |
| Phases 2–7 | Codex | PLANNED | See roadmap gates |

## Dispatch rule

After foundation merges, record the merged base SHA here and assign AG-01 to exactly one implementer. If Antigravity is connected, mark READY and give it ANTIGRAVITY.md. Otherwise Codex implements the same contract and tests. Never run competing implementations. Codex can build interaction and rendering against synthetic fixtures while transport is in progress.

## Update with every milestone

Record date, branch, SHA or PR, owner, state, commands and results, measured device performance, evidence links, known issues and next action. Keep an explicit list of untested platforms. If a scope decision changes, update the roadmap and affected brief together.

## Current assumptions

Working title, first-person controls, optional precision stance, job counts, economy and performance targets are provisional. Realistic hands-only view, walkable studio, highlighted equipment and no toolbar are core design decisions. All devices remain untested. No release or monetisation has been initiated.
