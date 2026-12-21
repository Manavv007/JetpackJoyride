import type { Grid, Stroke, Result } from "../contracts";
// Sweep the strip crossed by cell centres. Stage destination indices before
// transferring, so a diagonal stroke never transports a cell twice per substep.
export function stepBlade(g: Grid, s: Stroke, tmp: Int32Array, r: Result) {
  r.water = r.slurry = r.volume = 0;
  r.minX = r.minY = Infinity;
  r.maxX = r.maxY = -1;
  const dx = s.x - s.x0,
    dy = s.y - s.y0,
    { nx, ny, halfWidth: b } = s,
    forward = dx * nx + dy * ny;
  if (!s.contact || forward === 0 || s.dt <= 0) return;
  // A return rub loosens fibres but never pulls the pile back down the rug.
  const rub = forward < 0;
  if (rub && !g.bound) return;
  const sign = rub ? -1 : 1;
  const n = Math.ceil(Math.hypot(dx, dy) * 2),
    { w, h, active, water, slurry } = g;
  const sx = Math.round(nx),
    sy = Math.round(ny);
  for (let k = 1; k <= n; k++) {
    const x = s.x0 + (dx * k) / n,
      y = s.y0 + (dy * k) / n;
    let count = 0;
    const ex = Math.abs(ny) * b + 1,
      ey = Math.abs(nx) * b + 1;
    for (let j = Math.max(0, Math.floor(y - ey)); j < Math.min(h, y + ey); j++)
      for (
        let i = Math.max(0, Math.floor(x - ex));
        i < Math.min(w, x + ex);
        i++
      ) {
        const u = i + 0.5 - x,
          v = j + 0.5 - y,
          d = sign * (u * nx + v * ny),
          p = j * w + i;
        if (
          !active[p] ||
          d >= 0 ||
          d < -Math.abs(forward) / n ||
          Math.abs(v * nx - u * ny) > b
        )
          continue;
        tmp[count++] = p;
      }
    for (let t = 0; t < count; t++) {
      const p = tmp[t],
        i = p % w,
        j = Math.floor(p / w),
        a = i + sx,
        c = j + sy,
        q = c * w + a;
      r.minX = Math.min(r.minX, i);
      r.maxX = Math.max(r.maxX, i);
      r.minY = Math.min(r.minY, j);
      r.maxY = Math.max(r.maxY, j);
      if (g.bound) {
        const freed = Math.min(g.bound[p], rub ? 0.115 : 0.235);
        g.bound[p] -= freed;
        slurry[p] += freed;
        if (rub) {
          r.volume += freed;
          continue;
        }
        // Only the back edge connects to the drain. Retain lateral spills.
        if (c < h && (a < 0 || a >= w || c < 0 || !active[q])) {
          r.volume += freed;
          continue;
        }
      }
      r.volume += slurry[p];
      if (a < 0 || a >= w || c < 0 || c >= h || !active[q]) {
        r.water += water[p];
        r.slurry += slurry[p];
      } else {
        water[q] += water[p];
        slurry[q] += slurry[p];
        r.minX = Math.min(r.minX, a);
        r.maxX = Math.max(r.maxX, a);
        r.minY = Math.min(r.minY, c);
        r.maxY = Math.max(r.maxY, c);
      }
      water[p] = slurry[p] = 0;
      if (g.foam) g.foam[p] = Math.min(0.09, g.foam[p]);
    }
  }
}
