# Antigravity work order AG-01

Status — waiting for Phase 0. This is a handoff for an external coding session. No autonomous agent is running.

## Start prompt

Read CARPET_PLAN.md, STATUS.md and this file on the current main branch. Work only if STATUS.md marks AG-01 READY and names you as owner. Confirm the base commit and the transport interface exist. If either is missing, return a blocker and do not scaffold a competing app. Start branch ag/01-blade-transport from the recorded base. Keep this brief open across sessions. Re-read it after context resets. Finish only AG-01 and return a reviewable PR or patch.

## Responsibility and boundaries

Codex owns the application, contracts, clock, world-to-grid conversion, active mask, visuals, integration, review and release. Your only writable paths are src/sim/blade/** and tests/sim/blade/**. Do not change shared types, dependencies, CI, platform integration, art, progression or project status. No production pushes, merges or unrelated refactors. If a shared change is essential, report the smallest proposed interface change with a failing example.

The player must see dirty liquid gather ahead of a real rubber edge while clean fibres emerge behind it. A simple erase brush fails this task. The model must be independent of rendering and usable on low-power devices.

## Phase 0 interface to freeze with Codex

Codex supplies src/sim/contracts.ts, fixture builders and a reference test command. Use the checked-in contract if details change. Expected export is stepBlade(grid, stroke, scratch, result) from src/sim/blade/index.ts. Grid uses row-major Float32Array water and slurry quantities and a Uint8Array active mask. Cell centres are at half integers. Positive x goes right, positive y goes toward the default drain. Stroke supplies previous and current blade centre in cell units, unit forward normal, half width, contact and fixed dt in seconds. Result reports this step's outgoing water and slurry, affected bounds and displaced volume for rendering. Caller reuses result and scratch storage. Do not mutate mask, contact input or unrelated channels.

## Implementation sequence

1. Read fixtures and write failing tests for a straight pass, lift and boundary discharge. Record observed baseline.
2. Project movement onto the forward normal. Ignore lifted, stationary, reverse and purely tangential travel. Sweep a finite-width segment with substeps no greater than half a cell of travel. Cover diagonal motion without gaps.
3. Transfer available material ahead of the blade, keeping water and dirt separately accounted. Use scratch deltas to prevent traversal-order bias. Allow controlled lateral overflow. Report material crossing the active boundary once. Never deposit in inactive cells or teleport across holes.
4. Check concentrated slurry, clean water, tiny grids, corner clips and very fast passes. Avoid heap allocation inside the tick. Document any numerical tolerance and tuning constants.
5. Benchmark a seeded 128 × 192 grid after warmup over 1,000 representative steps. Record environment, median and p95. Aim below 2 ms p95 on the declared development machine. Report misses honestly. Do not lower quality or hide failures to meet the target.

## Evidence required

- Closed interior pass conserves each quantity. For open edges, remaining plus discharged equals original within max(0.00001, 0.0001 × initial quantity). All cells remain finite and nonnegative.
- A normal pass reduces material behind and increases it ahead. Untouched distant cells are unchanged. No change on empty, lifted, stationary or backwards strokes. No double-discharge on a repeated empty pass.
- Replay identical inputs twice with equal outputs. Test mirrored strokes, circular mask, irregular outline, thin strip and a hole. Compare the same straight path split across different input sample counts and explain deviations. Test the final column and bottom row explicitly.
- Run npm ci, npm run typecheck, npm run lint, npm test and npm run build once Phase 0 provides them. Report exact commands, results and anything skipped. Do not claim a visual review of an unintegrated kernel.

## Handoff and recovery

At each pause, leave a PR draft or session checkpoint with base SHA, current branch and head, completed tests, remaining failures and next smallest action. On resume inspect git status and diff first. Never discard unfamiliar changes. If another agent has already implemented the kernel, stop and report the collision.

PR title — AG-01 Move slurry ahead of a swept blade. Include summary, changed paths, assumptions, before/after numeric fixture, mass balance, benchmark, known issues and reproduction steps. Codex reviews the diff, reruns checks and validates in-game footage before accepting. No additional task is implied. Future isolated candidates include rug-mask generation and save migration tests, each requiring its own approved contract and work order.
