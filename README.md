# Loom · Wash Bay 01

Loom 7.2 release candidate for [Carpet Restoration Simulator](CARPET_PLAN.md). The art is a procedural blockout. A WebGL2 browser and landscape orientation are recommended.

### Play locally

Use Node.js 24. Run `npm ci` and `npm run dev` from the repository root. Open the local URL printed by Vite. For a static build run `npm run build` and serve dist over HTTP.

- Walk with WASD or the touch pad. Click the studio floor once or press a movement key to engage continuous mouse look. Turn without holding a button. Esc frees the cursor and P opens Orders. The mouse sensitivity slider in Orders saves a speed from 25% to 200%. When pointer lock is unavailable, hold Shift while repositioning the cursor, or turn with the left and right arrow keys. Drag to look on touchscreens. Take the highlighted tool with E or tap its label.
- Precision view opens automatically. Drag from just below the near fringe up past the far edge. Release before starting the next pass. Overlap your passes. The percentage shows progress for the current step. During squeegeeing it tracks mud pushed toward the drain. Sweep missed patches toward the drain.
- F or the lower right button switches between walking and precision. Only Focus accepts cleaning strokes. Walk puts the blade away. Switching cancels any held stroke. Escape pauses when the mouse is already free. G toggles a grid overlay for debugging.
- Rub back and forth to loosen embedded dirt. Partial strokes leave ridges that must reach the far drain. A ring marks remaining patches in the last 5%. Even a single speck stays marked until it reaches the drain.

### Running the shop

Two customers wait behind the counter guest with their rugs. During cleaning, use T and E to negotiate another booking. Accept up to three future jobs, separately from the three pickup spaces. The Studio overview shows their order and contract values. After storing the current job, select Start to unroll the oldest reservation. When pickup storage is full, settle a pickup first. The booking queue and counteroffer persist on reload.

Use **T** or the top room button to visit the other room and return. Studio → Overview displays the current job and pickup slots. Choose Call on a stored ticket during a wash, then E to hand it back. T postpones pickup. Reload resumes the main task.

New games open at the counter. Approach the customer and use E or the amber button. Select a quote with the mouse or number keys 1–3. Premium can win immediately, lead to a counteroffer or lose the sale. Fair covers supplies and the usual order fee. Community reduces the margin and builds four goodwill points. Goodwill raises premium acceptance by up to 18 percentage points. A customer’s decision persists through reloads.

Accept a job and press E to unroll the rug. Finish all cleaning stages, including the reverse of Royal Archive. Choose **Pack for pickup**, press E to roll up the rug and use E at the shelf to store it. Call the owner or serve another visitor. Up to three tickets can wait on the shelf. At the counter, E returns the order and adds the profit to your wallet. Only paid deliveries count for equipment. The Orders panel shows earnings, supplies, lost sales and inventory.

Existing saves resume in practice. At the start of a fresh practice order, choose **Orders → Open the storefront**. To return to practice, open Orders before greeting a visitor. For isolated wash tests use a fresh browser profile with `?practice&quality=lite`.

### Practice orders

Open Orders or press Escape to select a rug before the first stroke. A started order stays assigned until delivery. Indigo Runner remains the default. All 26 rugs are available immediately across five pages. Repeat orders change the dirt distribution. Sun Court and Glass Orchard follow the curved perimeter. Push runoff on the tiles beside a curved edge all the way to the drain.

Heavy soil adds 25 credits. Royal Archive needs a second wash on the reverse before payment. The inspection screen represents the drying rack. Deliver to collect the quoted amount and load the next job. Reopen Orders to change it. Purchased upgrades can be switched on and off for free. Open Orders → Equipment to browse 12 upgrades costing 225–850 credits. Deliveries unlock purchases, including repeat orders. The quiet extractor unlocks after one delivery, the wide blade and jet after two, and the final rinse manifold after 15. Each card shows the remaining deliveries or credits needed. Existing purchases carry forward.

Use Orders → Settings for reduced motion, sound and render quality. Reduced motion stops foam animation, target pulsing, rotor animation and runoff droplets. The standalone ZIP includes the game and audio. Extract and open the HTML file.

### Full wash

Start with Heavy soil for the nine-step game. Pour the fictional Fizz Acid over the dirty rug and clear its foam with the washer. The following seven steps are shared with Standard. Switch soil modes before taking the first tool. Existing saves resume their original sequence. The treatment is a game effect only.

1. Wet the dry rug with the blue pressure washer.
2. Cover the damp fibres with detergent from the white sprayer.
3. Move the rotary scrubber across the foam to release embedded dirt.
4. Push the collected mud into the drain with the squeegee. Use repeated strokes where needed.
5. Take the blue washer again and rinse away the remaining suds.
6. Use the extractor to remove standing water.
7. Pass the dryer over the darker damp areas and inspect the finished rug. Deliver it to receive credits.

Every completed step returns the equipment and highlights the next pickup. The progress bar resets for each new step. Each tool requires full coverage. The last patch stays marked and the bar shows 100% before the next pickup. If you exit Focus, press F or tap Focus to return. After a reload, take the indicated tool to continue the saved stage.

Outside CrazyGames, one localStorage slot saves the job after an input pause, between steps, on pause and on page exit. Keep using the same URL and browser profile. Browsers can restrict local file storage. If the session-only warning appears, use the HTTP version for persistence. The checkpoint includes the active order, delivery counts, balance, upgrade ownership and settings. The same URL can resume legacy wash saves.

### Check locally

Run npm run typecheck, npm run lint (formatting), npm test and npm run build. Install the test browser with npx playwright-core install chromium or point CHROME at an existing executable. With the dev server running, use node tests/camera.mjs to check pointer lock and the fallback. Run npm run smoke to exercise the production build with mouse and touch emulation. The test captures studio.png and stage screenshots locally.

### Scope

No external game assets or services. Procedural geometry and patterns, with seven bundled generated audio loops. The simulation uses a 128 × 192 surface and swept blade events. The visual drain effect is illustrative. This build saves one local job. The portal ZIP requests the official CrazyGames SDK v3. The normal web build stays independent of the SDK. The CrazyGames build uses SDK Data for saves. No ads. See [status](STATUS.md).

### Phase 2

Use Pause → Quality to switch between High and Lite. Lite caps the drawing buffer and disables dynamic shadows. Append `?quality=lite` to start in Lite. The blade transports slurry on the CPU. A 128 × 192 texture carries the dirt and water fields to the GPU. Procedural shading, a deforming foam crest and synthetic scrape, wash and drain layers respond to movement.

After building, install Chromium and FFmpeg with `npx playwright-core install chromium ffmpeg`. Run `npm run capture` for a silent browser recording in captures/ using the heavy-soil smoke test in Lite mode. With the dev server running, use node tests/camera.mjs to check pointer lock and the fallback. Run npm run smoke with GAME_URL set to a file URL to check a standalone export.

### Basic Launch build

Run `npm run package` with zip and unzip available. The release directory receives separate CrazyGames and Web ZIPs. Only the CrazyGames ZIP activates the platform adapter. The audit checks relative asset references, archive integrity, file count, paths and an internal 15 MB budget. Use `node tests/portal.mjs` after packaging for an isolated iframe with simulated platform settings and a second pass with blocked SDK access.

Set CHROME to your Chromium executable. With the Vite dev server running, use `node tests/profile.mjs` for ten order changes and a 60-second render sample. Run `node scripts/reel.mjs` for 240 selected gameplay frames at a fixed 15 Hz simulation clock, excluding menus and secondary passes. GAME_URL can override the dev URL.

Before publishing, complete the actual developer portal checks and hardware tests listed in STATUS.md. No sign-in, ads or remote save migration are part of the Basic Launch build.
