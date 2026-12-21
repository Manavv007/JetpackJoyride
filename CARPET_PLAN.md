# Carpet Restoration Simulator

Working title · Original first-person browser game · CrazyGames · Planning revision 1

[Antigravity assignment](ANTIGRAVITY.md) · [Delivery tracker](STATUS.md)

## Product direction

A player walks into a sunlit rug workshop, takes a real tool off its hook and uncovers a pattern nobody could see under the mud. The signature moment is one uninterrupted squeegee stroke. A dirty wave builds against the rubber, spills off the fringe and travels to a drain. Behind the blade a wet, sharply detailed strip of colour appears. If that feels good enough to repeat with no points or quest text, expand the game.

Locked by the creative brief — realistic materials and proportions, first-person hands only, walkable studio, equipment stored in the world, subtle step-by-step highlights, no inventory toolbar. Proposed defaults — relaxing solo play, landscape, desktop first with touch designed from day one, optional precision stance, no timers or energy, no paid infrastructure. The repository name is incidental. Keep the game identity independent.

## The first playable minute

- Start in control facing a muddy rug already laid out beside a drain. A squeegee is within two steps, outlined softly against a dark tool wall. A small label reads “Take squeegee” with the current input glyph. No account, cinematic, shop or long tutorial.
- Aim near the grip and interact. A gloved hand lifts it, the second settles on the shaft. A wet reflection and a tiny exposed patch of navy give the player a reason to try a stroke.
- Hold use and walk forward or drag in precision stance. Blade contact compresses the pile. Sound changes from gritty resistance to a rubber squeak. Dirty water curls around the blade ends. Pulling back lifts the blade for the return stroke.
- After a few passes, the view eases back for a short skippable before/after reveal from the same angle. Finish the small sample job, earn the first payout and see the next rolled carpet. The next job teaches the washer.
- First-play targets to validate with new players — first effective stroke within 15 seconds of control, first reward within 90 seconds. Measure confusion and missed pickups before adding more prompts.

## Floor plan and interaction

Prototype an 8 × 10 metre workshop. Centre a 2 × 3 m rug in a recessed tiled bay, with clear walking space on every side. Put a grated drain along the far edge. The left wall holds hose, detergent and squeegee in process order. Park powered tools in marked bays on the right. Separate incoming rolls by the shutter from finished rolls at the drying rack. Place a job board beside the exit. Maintain sight lines and avoid hose collision traps. Expand only after timing walking routes.

| Intent | Desktop proposal | Touch proposal |
|---|---|---|
| Walk and look | WASD and mouse, drag-look fallback | Left thumb stick and right drag |
| Take, dock, unroll or deliver | E at an eligible object | Tap contextual prompt |
| Work | Hold primary button | Hold use or drag on rug in stance |
| Toggle precision stance | F | Small focus button |
| Pause or release | Escape | Pause icon |

Use a short centre ray with a forgiving grip volume, distance limit and occlusion check. Only the next useful tool pulses. Fade to a steady outline on approach. Pair colour with text and shape. If the player looks away for several seconds, show a discreet direction cue. Wrong tool attempts explain the next action. Allow direct swaps at stands, returning the old tool automatically. Make deliberate docking optional. No arbitrary tool drops, lost equipment or walks back solely to advance a tutorial.

Precision stance smoothly pitches down, limits sway and maps drag to a reachable floor patch. Preserve heading on exit. Keep walking available. Clamp tool reach and lift it outside contact. Offer adjustable sensitivity, reduced motion, no head bob by default, left-handed touch layout, separate sound sliders and persistent hints. Release all held inputs and quiet audio on blur, pause or pointer-lock loss. Require intentional resume.

## Full job design

| Stage | Physical response | Completion evidence |
|---|---|---|
| Receive and unroll | Hands carry a roll to the bay, fabric unfurls | Valid placement and usable face exposed |
| Prewash | Fan jet breaks crust, darkens pile, creates runoff | Loose soil removed across active area |
| Soap | Detergent wets fibres and gathers in bubbly streaks | Required dirty zones treated |
| Rotary scrub | Rotating head agitates suds, turning them brown | Embedded soil transferred to slurry |
| Squeegee | Swept blade transports slurry toward edges | Residual slurry below target |
| Rinse | Jet thins remaining suds and reveals pattern | Soap and loose mud below limits |
| Extract and dry | Vacuum leaves groomed tracks, rack finishes drying | Moisture falls to target |
| Inspect and deliver | Compare matching views, roll up and invoice | Payout issued once, next order available |

Each job declares a subset of stages. Skip unnecessary operations. Sample jobs introduce one new action at a time. Later commissions can include a second side, stubborn local stains or a second wash. Never require a whole repeat cycle for one spot. Start tuning around 95% useful coverage with a residual dirt limit and assist on isolated tiny specks. Exclude holes, floor and unreachable fringe. Inspection briefly reveals missed patches. Repeatedly treating one clean point cannot finish the job.

### Content and economy

1. Training runner — single squeegee reveal.
2. Navy floral rectangle — washer and blade, strong contrast.
3. Round medallion — curved edge control, introduce detergent.
4. Deep pile ivory rug — rotary agitation and extraction.
5. Irregular colourful mosaic — perimeter, multiple soil types and hidden colours.
6. Premium two-sided heirloom — flip, inspect and restore both faces.

Use original designs inspired by the cleaning processes in the references. Vary pattern, grime placement, pile, contour, stain and treatment sequence. Keep each seed reproducible. Start with three complete jobs for playtesting and expand to six authored jobs plus repeatable variants if players want another order.

Show payment at delivery. Start with a base fee and optional thoroughness bonus. Tune the first upgrade to cost about two ordinary jobs. Offer wider blades, selectable spray fans and quieter extractors alongside storage, lighting and workshop finishes. Preserve narrow tools for precision. No required purchase, debt, random paid rewards or real-time waits. Introduce a second bay only if testing shows the walk remains enjoyable.

## Realism and production

- Reference natural daylight from a side window, cool fill from overhead strips, neutral tiles, brushed steel, worn rubber, glove seams and a saturated woven rug. Preserve detail in both dark mud and white foam. Avoid cartoon sparkles, thick outlines and permanent floating icons.
- Build metre-scale meshes in Blender. Export glTF with grip sockets, blade contact points, nozzle axes and parking anchors. Rig gloved hands with authored grip poses and two-hand constraints. Test wrist alignment, wall clipping and field of view at multiple aspect ratios. Use simple hose curves with slack before attempting a physics rope.
- Give the rug a backing mesh, thick edge and fringe. Use original colour maps, fibre normals, directional sheen, roughness and wet darkening. Reserve actual strands for close edges. Bake static illumination and contact shadows, add one scalable moving shadow. Use reflection probes and local wet highlights.
- Mix original or licensed recordings for motor start, steady load, release, spray impacts, bubbles, blade drag, drain and quiet room tone. Drive volume and timbre by speed, material and slurry. Avoid repeated pops and loop seams. No music by default. Provide visual feedback with sound disabled.
- Start with original placeholders. Track source URL, creator, licence, attribution, edits and redistribution rights for every external asset, including audio and fonts. Use only assets cleared for public repo distribution. Keep private reels, unlicensed material and credentials out of Git. Review art at actual gameplay distance.

## Technical design

Proposed free stack — TypeScript strict, Vite, Three.js WebGL2, Web Audio, Vitest and Playwright. Use a static distribution with relative asset URLs. Keep a lockfile. No backend for the initial game. Use simple capsule versus room colliders and raycasts. Add a physics dependency only for demonstrated needs.

| Boundary | Responsibility |
|---|---|
| src/core | Clock, lifecycle, input actions, quality settings and diagnostics |
| src/world | Workshop, collisions, camera, interaction and tool sockets |
| src/tools | Equip and release, hands, tool contact and sound parameters |
| src/sim | Pure surface state, treatment kernels and metrics |
| src/render | Materials, texture uploads, lighting, particles and quality tiers |
| src/jobs | Data-driven orders, transitions, rewards and recovery |
| src/platform | Storage, SDK adapter, visibility and audio focus |
| src/ui | Context hints, accessible settings, results and job board |

### Cleaning model

Prototype a CPU grid of 128 × 192 cells for a rectangular rug. Store typed arrays for active mask, bound soil, loose slurry, water, soap and agitation. Keep the pattern immutable. Map world contact into rug coordinates. At a fixed 30 Hz step, sweep between previous and current contact to avoid holes at low frame rates. Break the sweep on lift, pause, teleport or tool swap. Render independently with interpolation.

Washer transfers dirt into mobile liquid. Soap and agitation increase release. A blade moves loose liquid in its travel direction and accumulates it against the leading edge. Let excess spill sideways. Track outgoing material at boundaries and feed a cheaper floor flow toward drains. Extraction removes remaining moisture. Clamp finite quantities, conserve transported mass and record drained material. Compute progress from the simulation independently of decorative effects.

Upload changed cells as packed textures. Blend between clean, wet, muddy and foamy materials. Animate a small ridge mesh along the blade from sampled displaced volume. Pool splash droplets and foam clusters. Use normal map motion for fine ripples. This approximates shallow flow. If CPU cost is excessive, profile active tiles and reduce tick rate or resolution before considering GPU simulation. Keep a deterministic reference implementation for regression tests.

### Progress and recovery

Use a versioned profile with order seed, active stage, compressed surface checkpoint, equipment, settings, balance and completed transaction IDs. Checkpoint at stage changes and periodically during work. Keep a previous good snapshot. Validate ranges and migrate old versions. Commit payout and completion together. Test reload during delivery, disabled storage, corrupted data and a second tab. Provide a session-only warning when persistence is unavailable. Abstract local IndexedDB and platform persistence. Verify actual platform save limits and sync behaviour before shipping. Never silently overwrite a newer profile.

## Delivery sequence

Each phase ends in a playable build or verifiable deliverable. Start the next dependent phase only after recording evidence in STATUS.md.

| Phase | Lead work | Exit test |
|---|---|---|
| 0 · Foundation | Codex scaffolds app, scripts, CI, grey room, fixture and simulation contract | Clean install, typecheck, tests, build and browser smoke pass. One rug and coordinate overlay visible |
| 1 · First stroke | Codex builds walk, grip, stance, blade and reveal. Antigravity may implement the isolated transport kernel | Pick up, push, lift, drain, finish and restart with mouse and touch. Inspect slow, fast and diagonal passes |
| 2 · Realism test | One production rug, hand pair, blade, wet floor, foam, audio and lighting | Capture 15 seconds of uninterrupted play, check before/after and profile weakest test hardware. Rework here if the reveal feels flat |
| 3 · Full wash | Add washer, soap, rotary, rinse, extraction, guided swaps and saved stages | A fresh player completes a job without developer help. Reload mid-job preserves work |
| 4 · Studio and orders | Intake, racks, drying, delivery, board, first three jobs, economy and upgrades | Complete three different orders, purchase upgrade, reopen and verify balance and unlocks |
| 5 · Content and accessibility | Remaining rugs, irregular masks, repeat orders, touch polish, settings and quality tiers | No unreachable patches, misplaced prompts or missing touch actions. Repeat a job with sound and motion cues disabled |
| 6 · Release candidate | SDK adapter, package audit, device tests, portal preview, original cover and gameplay captures | Release checklist passes. Record build SHA, exceptions and rollback package. Owner handles publication |
| 7 · Live iteration | Review playtest and portal results. Address first-session friction before adding jobs or monetisation | Compare completion and second-job starts to prior build. Recheck full launch requirements if selected |

## Quality and release gates

Internal targets, subject to measured feasibility — 60 fps on mainstream desktop, steady 30 fps on low settings on integrated graphics and supported phones. Test the Latitude 5400 class at 720p and a physical midrange Android phone. Include Chrome, Edge, Safari where supported, a 4 GB Chromebook and a touch-capable Windows laptop. Record actual hardware and mark untested devices. Target first playable transfer under 15 MB and initial Basic package under 45 MB. Measure cold cache. Stream later jobs after first interaction. Use compressed textures, shared meshes and capped pixel ratio. Reduce shadows, reflections and particles first. Preserve the clean trail and input responsiveness.

- CI on each PR — clean install, typecheck, lint, deterministic tests, build, asset size report and smoke test. Browser scenarios cover focus loss, blocked pointer lock, resize, held inputs, swaps, completion and resume.
- At art milestones record identical seeded camera views at start, mid-stroke and finish. Check edge leaks, blade alignment, foam shimmer, contrast and motion sickness. Profile frame-time percentiles during the busiest 60 seconds. Run ten job resets to detect leaked textures, listeners and audio nodes.
- Test at least five new players. Record time to first stroke, failed interactions, stage exits, first completion, desire to replay and second order starts. If fewer than four finish unaided, fix the observed obstruction and repeat. These are design targets, not forecasts.
- Block release for crashes, save loss, duplicate payments, stuck jobs, broken input, unlicensed assets or failing portal checks. Keep a last-known-good build and test save compatibility before rollback.

### CrazyGames checklist

Recheck [requirements](https://docs.crazygames.com/requirements/intro/) and [technical guidance](https://docs.crazygames.com/requirements/technical/) at packaging. Test in the actual preview iframe with relative paths, focus changes, audio unlock, resizing and network failures. Verify file count, total package, initial transfer and supported orientations against current portal rules.

Basic Launch has no ads. Plan an SDK wrapper with a local mock, honest gameplay start at actual control and stop/resume around interruptions. Keep play available if optional services fail. For Full Launch verify mandatory SDK integration, data and account handling where applicable, settings, audio and event sequencing. Only then consider optional rewarded cosmetics or a bonus after delivery. Never interrupt a stroke. Test cancelled, unavailable, duplicate and completed callbacks with idempotent rewards. Use approved platform services only. Submit actual gameplay footage and clearly distinguish concept art from builds.
