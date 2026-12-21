# Loom · Wash Bay 01

First playable prototype for [Carpet Restoration Simulator](CARPET_PLAN.md). The art is a procedural blockout. A WebGL2 browser and landscape orientation are recommended.

### Play locally

Use Node.js 24. Run `npm ci` and `npm run dev` from the repository root. Open the local URL printed by Vite. For a static build run `npm run build` and serve dist over HTTP.

- Walk with WASD or the touch pad. Move the mouse freely to turn, or drag on touchscreens. Take the highlighted squeegee with E or tap its label.
- Precision view opens automatically. Drag from just below the near fringe up past the far edge. Release before starting the next pass. Overlap your passes. The percentage tracks mud pushed off the rug. Sweep missed patches toward the drain.
- F or the lower right button switches between walking and precision. Only Focus accepts cleaning strokes. Walk puts the blade away. Switching cancels any held stroke. Escape pauses. G toggles a grid overlay for debugging.
- Rub back and forth to loosen embedded dirt. Partial strokes leave ridges that must reach the far drain. A ring marks remaining patches in the last 5%. Isolated traces clear at 99% and the last 0.1% is automatically rinsed. Clean again resets the session.

### Check locally

Run npm run typecheck, npm run lint (formatting), npm test and npm run build. Install the test browser with npx playwright-core install chromium or point CHROME at an existing executable. Run npm run smoke to exercise the production build with mouse and touch emulation. The test captures mid.png locally.

### Scope

No external game assets or services. All meshes, patterns and sound are generated locally. The simulation uses a 128 × 192 surface and swept blade events. The visual drain effect is illustrative. This build has no persistence, monetisation or SDK. See [status](STATUS.md).

### Phase 2

Use Pause → Quality to switch between High and Lite. Lite caps the drawing buffer and disables dynamic shadows. Append `?quality=lite` to start in Lite. The blade transports slurry on the CPU. A 128 × 192 texture carries the dirt and water fields to the GPU. Procedural shading, a deforming foam crest and synthetic scrape, wash and drain layers respond to movement.

After building, install Chromium and FFmpeg with `npx playwright-core install chromium ffmpeg`. Run `npm run capture` for a silent browser recording in captures/ and frame interval statistics. Set LITE=1 for the lower-cost version. Run npm run smoke with GAME_URL set to a file URL to check a standalone export.
