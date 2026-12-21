# Delivery tracker

[Design and roadmap](CARPET_PLAN.md) · [External work order](ANTIGRAVITY.md)

Phases 0 and 1 implemented together on studio/first-stroke for review.

| Work | Owner | State | Evidence |
|---|---|---|---|
| Phase 0 foundation | Codex | REVIEW | Vite, Three.js, strict types, formatting, tests, workflow definition, G overlay and grid contract |
| AG-01 | Codex | PROTOTYPE | Integrated locally. No external assignment. Advanced lateral overflow and dedicated performance benchmark remain open |
| Phase 1 | Codex | REVIEW | Walk and drag, pickup, stance toggle, swept blade, drain, progress, pause and restart |
| Phase 2 | Codex | NEXT | Production materials, hand rigs, wet shading, foam, calibrated audio and device profiles |

Local checks passed on 21 Dec 2026. Clean npm ci from cache, typecheck, formatting, 11 Vitest cases and Vite build. Chromium software rendering at 850 × 500 on the production build passed mouse and emulated touch pickup, pause, resume, three passes (32%, 67%, 100%) and restart (0%). Hardware FPS, real phones, Safari, Edge, portal and hosted CI remain unverified.

The blade updates on input and walking frames with spatial subdivision. Fixed tick scheduling and richer liquid physics remain future work. Precision uses an elevated camera. Hands and workshop are geometric placeholders. One sample job, no currency or persistence. No concurrent external implementation should be started.

## Update with every milestone

Record date, branch, SHA or PR, owner, state, commands and results, measured device performance, evidence links, known issues and next action. Keep an explicit list of untested platforms. If a scope decision changes, update the roadmap and affected brief together.

## Current assumptions

Working title, first-person controls, optional precision stance, job counts, economy and performance targets are provisional. Realistic hands-only view, walkable studio, highlighted equipment and no toolbar are core design decisions. Physical devices remain untested. No release or monetisation has been initiated.
