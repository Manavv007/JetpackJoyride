# Delivery tracker

[Design and roadmap](CARPET_PLAN.md) · [External work order](ANTIGRAVITY.md)

PR #1 merged. Phase 2 review branch is studio/realism.

| Work | Owner | State | Evidence |
|---|---|---|---|
| Phase 0 foundation | Codex | MERGED | Vite, Three.js, strict types, formatting, tests, workflow definition, G overlay and grid contract |
| AG-01 | Codex | PROTOTYPE | Integrated locally. No external assignment. Advanced lateral overflow and dedicated performance benchmark remain open |
| Phase 1 | Codex | MERGED | Walk and drag, pickup, stance toggle, swept blade, drain, progress, pause and restart |
| Phase 2 | Codex | REVIEW | Procedural wet surfaces, gloved grips, foam crest, synth sound and two quality modes |

Local checks passed on 21 Dec 2026. Clean npm ci from cache, typecheck, formatting, 11 Vitest cases and Vite build. Chromium software rendering at 850 × 500 on the production build passed mouse and emulated touch pickup, pause, resume, three passes (32%, 67%, 100%) and restart (0%). Hardware FPS, real phones, Safari, Edge, portal and hosted CI remain unverified.

The blade updates on input and walking frames with spatial subdivision. Fixed tick scheduling and richer liquid physics remain future work. Precision uses an elevated camera. Gloves use fixed grip poses. The workshop uses procedural geometry. Full skeletal animation and production art remain open. One sample job, no currency or persistence. No concurrent external implementation should be started.

## Update with every milestone

Record date, branch, SHA or PR, owner, state, commands and results, measured device performance, evidence links, known issues and next action. Keep an explicit list of untested platforms. If a scope decision changes, update the roadmap and affected brief together.

## Current assumptions

Working title, first-person controls, optional precision stance, job counts, economy and performance targets are provisional. Realistic hands-only view, walkable studio, highlighted equipment and no toolbar are core design decisions. Physical devices remain untested. No release or monetisation has been initiated.


## Phase 2 observations · 21 December 2026

Production captures using software WebGL in Chromium at 850 × 500 reached job completion in both quality modes. Recorded animation frame intervals during capture were 116.6 ms median and 166.6 ms p95 on High and 66.6 ms median and 116.6 ms p95 on Lite. Capture overhead and software rendering make these unsuitable as physical GPU benchmarks. The 30 fps target remains unverified on real devices. Check a physical integrated GPU and phone before accepting the performance gate. The demo still covers one tool. Detergent, power washing, rotary brush and extraction remain Phase 3.

## 2.1 cleaning feedback

Indigo Runner uses bound soil and loose mud. Returning the blade loosens dirt in place. Only the far edge drains the sample rug. Residual piles render from the simulation even after release. Progress is measured against initial soil mass, with no 95% auto-completion. The earlier three-stroke benchmark is superseded. Three complete overlapping passes on the test path now give 63.4%, 91.9%, 100%. The new regression interrupts and resumes the first lane.

## 2.2 final traces and wet ridge

Supersedes the strict zero-residue completion rule in 2.1. During the final 5% a pulsing ring locates a dense patch. At 99% only scattered traces qualify for cleanup. At 99.9% the last trace clears unconditionally. The moving and resting mud share one continuous surface derived from the simulation. A half pass still gives no drain credit.

## 2.3 separate walk and clean controls

Mouse movement turns the view without clicking during Walk. Touch players drag to turn. Equipment pickup enters Focus. F or the mode button switches between movement and cleaning, clears captured input and preserves dirt state. The pickup prompt stays fixed while the amber marker tracks the tool.

## Phase 3 · Full wash

Branch studio/full-wash builds on studio/realism at f3901bd. Review after PR #2. The guided job covers seven steps using six tools. The pressure washer returns for rinsing. Equipment automatically returns after every step. Existing Walk and Focus separation, persistent ridges and residue assist remain. In-progress jobs use one versioned local browser checkpoint. No cross-device sync, orders, payments, or SDK in this phase.

Tests cover stage prerequisites, treatment coverage, soil mass, moisture, checkpoint validation and restoration, and the blade transport cases. Browser scenarios include a reload in the middle of detergent application, paused input, lifting and resuming a partial squeegee stroke, completion and restart. Physical mobile and integrated GPU testing remain open.

## 3.1 · Foam bloom

New jobs start on heavy soil with a fictional acid jug and a dedicated foam rinse. Select standard before pickup for the seven-step job. Bubble clusters grow from treated cells, deflate and disappear as foam is removed. Earlier version 1 saves remain standard. PR #3 merged into studio/realism, so this branch includes the full wash changes for main.

## 3.2 · Full completion

Supersedes the coverage and residue shortcuts in earlier versions. Every stage now requires the last untreated cell or the last remaining soil to be removed by the player. Progress rounds down to tenths. The final patch is marked directly on the rug. The completed percentage stays on screen for 800 ms before returning to tool selection. The next checkpoint is saved immediately.

## 3.3 · Wiper contact

Fixed missed rows at fractional pointer boundaries by intersecting each grid row exactly once in travel order. A new forward stroke picks up thin patches immediately under the blade. The last pointer-up position counts and the blade lip reaches the drain. Rub and push hints now distinguish bound and loose dirt. No residue is forgiven. Regression tests cover fractional samples, all corners and a centre patch. An offline Chromium check with two small patches at 99.9% reached 100% and unlocked Rinse.

## Phases 4 and 5 · Studio orders and accessibility

Loom 5.0 builds on 3.5 with six jobs and a shared saved account on this device. The order board handles intake, equipment and settings. Drying uses the air dryer followed by a rack inspection screen. Delivery pays once and selects the next job. No additional forced walks or waits. The last order requires a reverse wash. The perimeter determines both rendering and progress on the round and scalloped designs.

47 Vitest tests including full mask coverage on each rug and repeat, exact drainage and restore, purchases and payment. TypeScript, formatting and production build checked. Use CHROME with npm run smoke for mouse and emulated touch, REPEAT=1 for a silent reduced-motion repeat, and node tests/studio.mjs with GAME_URL for checkpoint and payment tests. The latter seeds finished surfaces to isolate delivery. Physical phones, real hardware performance and portal testing remain in Phase 6.

Browser verification used Chromium software rendering. Mouse and emulated touch completed the default wash. Checkpoint tests paid 120, 105 and 120 credits, purchased the wide blade, reloaded preferences and balance, then paid 300 credits for both heirloom faces. A partial stroke on the scalloped repeat exposed early drain credit. Both shaped rugs now retain tile runoff until it crosses the drain.

## 5.1 · Continuous mouse look

In Walk, a click on the studio or WASD requests Pointer Lock. Relative mouse travel controls yaw and pitch once per mouse event. Focus, Orders and loss of focus release capture. Esc restores the cursor and P opens Orders. Shift allows repositioning and horizontal arrow keys allow continuous yaw even in an embed without lock permission. Sensitivity is stored with the wash. Touch retains drag controls.

Chromium checked real pointer lock, a fixed-coordinate synthetic movement sequence over 360 degrees and back, focus and menu transitions, saved sensitivity and forced lock denial. The test uses the projected tool marker to detect changes to the camera. Hardware mouse feel and portal iframe permissions require host testing.

## Phase 6 · Basic Launch release candidate

SDK v3 adapter in the portal build only. Start after first playable frame, stop during Orders, delivery, hidden tab and focus loss. Muting from the host overrides the saved preference. Shadow maps are reused while walking. No ads. CI now packages the ZIP and tests the extracted archive in a sandboxed iframe.

Local Chromium software rendering ran 49 unit checks. Desktop SDK mock reached the first playable frame in 2.04 s at 1280 × 720 Lite. At 390 × 844 with touch emulation and the SDK request blocked the game was interactive in 1.35 s. The iframe test exercised a stroke, blur, resume and rotation to 844 × 390. These times are local samples and exclude real platform network latency. Release archive has five files, 925668 bytes expanded. The Three.js MIT notice ships with the game. Original procedural meshes and textures, generated tool audio and original generated promo artwork.

Open gates include a real developer portal preview, external player feedback, hardware frame rates, mobile browsers, Safari and Edge. No submission made. Retain commit 9c19464d587642d52f2261bdacc0eb2f3d350f09 as the 5.1 baseline. Both releases use the same browser storage schema. A hosted game cannot read a local file's save.

## 6.0.1 · Portal save selection

The portal requires an explicit progress option. Use HTML5, desktop only, SDK Data and SDK audio muting. This supersedes the local-save-only candidate above. On the portal, SDK initialization precedes the first save read. The adapter never writes a fallback local slot. If initialization fails, a session-only warning is displayed and writes are disabled. Browser tests verified simulated SDK save/restore across reload, no localStorage write, mute, interruptions, portrait touch and blocked SDK play. Final local first-playable samples 1.71 and 1.53 seconds respectively. Six files, 927701 bytes expanded.

The owner confirmed desktop Chrome startup, content rights and independent completion. The upload form was prepared. Live iframe QA, physical performance and publication remain unverified. A concurrent SwiftShader run on the 6.0 build measured 5.99 fps over 60 seconds at Lite 1280 × 720. That environment missed the frame target and does not represent a hardware GPU.

## 6.2 · Studio expansion

The catalogue adds 20 designs to the original six. The equipment shop adds nine permanent upgrades and raises the original three prices. Existing saves retain delivery counts, credits and gear. New purchases require both deliveries and credits. The portal settings from 6.0.1 still apply.

## 7.0 · Shop career

New saves start at the counter. Eight recurring customers bring the existing 26 designs. A saved offer, a three-slot shelf and a pickup ledger link first-person service to wash progress. Both rolling sequences use a curved textile mesh and gloved hands. The storefront and wash room are separate scenes. Portal QA on the live host and independent playtesting of this version are still pending.

## 7.1 · Room visits and studio overview

Use T or the room shortcut to pause the active job and visit the other room. Studio opens a visual overview with profit, order and goodwill cards, pickup slots and an expandable sales breakdown. During a wash, Call selects a shelf order and E settles it at the counter without replacing the active contract. The side visit lasts until returning or reloading. Run tests/travel.mjs with CHROME and GAME_URL set for the browser regression test.

## 7.2 · Customer queue

Two waiting customers remain in the shop behind the person being served. T during washing enables new quotes, bookings and pickup service. The three future contracts are saved independently from the active wash and collection shelf. Accepted quotes become payable only on handover. Customer arrivals are simulated during play, with no offline timers or waiting penalties.
