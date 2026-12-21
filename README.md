# Loom · Wash Bay 01

Phase 3.1 prototype for [Carpet Restoration Simulator](CARPET_PLAN.md). The art is a procedural blockout. A WebGL2 browser and landscape orientation are recommended.

### Play locally

Use Node.js 24. Run `npm ci` and `npm run dev` from the repository root. Open the local URL printed by Vite. For a static build run `npm run build` and serve dist over HTTP.

- Walk with WASD or the touch pad. Move the mouse freely to turn, or drag on touchscreens. Take the highlighted tool with E or tap its label.
- Precision view opens automatically. Drag from just below the near fringe up past the far edge. Release before starting the next pass. Overlap your passes. The percentage shows progress for the current step. During squeegeeing it tracks mud pushed toward the drain. Sweep missed patches toward the drain.
- F or the lower right button switches between walking and precision. Only Focus accepts cleaning strokes. Walk puts the blade away. Switching cancels any held stroke. Escape pauses. G toggles a grid overlay for debugging.
- Rub back and forth to loosen embedded dirt. Partial strokes leave ridges that must reach the far drain. A ring marks remaining patches in the last 5%. Even a single speck stays marked until it reaches the drain. Clean again resets the session.

### Full wash

Start with Heavy soil for the nine-step game. Pour the fictional Fizz Acid over the dirty rug and clear its foam with the washer. The following seven steps are shared with Standard. Switch soil modes before taking the first tool. Existing saves resume their original sequence. The treatment is a game effect only.

1. Wet the dry rug with the blue pressure washer.
2. Cover the damp fibres with detergent from the white sprayer.
3. Move the rotary scrubber across the foam to release embedded dirt.
4. Push the collected mud into the drain with the squeegee. Use repeated strokes where needed.
5. Take the blue washer again and rinse away the remaining suds.
6. Use the extractor to remove standing water.
7. Pass the dryer over the darker damp areas and choose Clean again to restart.

Every completed step returns the equipment and highlights the next pickup. The progress bar resets for each new step. Each tool requires full coverage. The last patch stays marked and the bar shows 100% before the next pickup. If you exit Focus, press F or tap Focus to return. After a reload, take the indicated tool to continue the saved stage.

One localStorage slot saves the job after an input pause, between steps, on pause and on page exit. Keep using the same URL and browser profile. Browsers can restrict local file storage. If the session-only warning appears, use the HTTP version for persistence. Completion removes the checkpoint.

### Check locally

Run npm run typecheck, npm run lint (formatting), npm test and npm run build. Install the test browser with npx playwright-core install chromium or point CHROME at an existing executable. Run npm run smoke to exercise the production build with mouse and touch emulation. The test captures studio.png and stage screenshots locally.

### Scope

No external game assets or services. All meshes, patterns and sound are generated locally. The simulation uses a 128 × 192 surface and swept blade events. The visual drain effect is illustrative. This build saves one local job. Monetisation and SDK work remain planned. See [status](STATUS.md).

### Phase 2

Use Pause → Quality to switch between High and Lite. Lite caps the drawing buffer and disables dynamic shadows. Append `?quality=lite` to start in Lite. The blade transports slurry on the CPU. A 128 × 192 texture carries the dirt and water fields to the GPU. Procedural shading, a deforming foam crest and synthetic scrape, wash and drain layers respond to movement.

After building, install Chromium and FFmpeg with `npx playwright-core install chromium ffmpeg`. Run `npm run capture` for a silent browser recording in captures/ using the heavy-soil smoke test in Lite mode. Run npm run smoke with GAME_URL set to a file URL to check a standalone export.
