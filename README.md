# Loom · Wash Bay 01

First playable prototype for [Carpet Restoration Simulator](CARPET_PLAN.md). The art is a procedural blockout. A WebGL2 browser and landscape orientation are recommended.

### Play locally

Use Node.js 24. Run `npm ci` and `npm run dev` from the repository root. Open the local URL printed by Vite. For a static build run `npm run build` and serve dist over HTTP.

- Walk with WASD or the touch pad. Drag to turn. Take the highlighted squeegee with E or tap its label.
- Precision view opens automatically. Drag from just below the near fringe up past the far edge. Release before starting the next pass. Overlap your passes. The percentage tracks mud pushed off the rug. Sweep missed patches toward the drain.
- F or the lower right button switches between walking and precision. In walk mode hold the blade down and advance with W. Escape pauses. G toggles a grid overlay for debugging.
- After 95% removal a small cleanup assist finishes the rug. Clean again resets the session.

### Check locally

Run npm run typecheck, npm run lint (formatting), npm test and npm run build. Install the test browser with npx playwright-core install chromium or point CHROME at an existing executable. Run npm run smoke to exercise the production build with mouse and touch emulation. The test captures mid.png locally.

### Scope

No external game assets or services. All meshes, patterns and sound are generated locally. The simulation uses a 128 × 192 surface and swept blade events. The visual drain effect is illustrative. This build has no persistence, monetisation or SDK. See [status](STATUS.md).
