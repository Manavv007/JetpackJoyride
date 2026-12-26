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
  // In Focus the blade always faces the drain. Visit each crossed row
  // exactly once, including the start and excluding the end. Subtracting
  // fractional step lengths from cell centres can leave gaps at the joins.
  const straight = nx === 0 && ny === 1;
  for (let k = 1; k <= (straight ? 1 : n); k++) {
    const x = s.x0 + (dx * k) / n,
      y = s.y0 + (dy * k) / n;
    let count = 0;
    if (straight) {
      for (let j = rub ? h - 1 : 0; j >= 0 && j < h; j += sign) {
        const center = j + 0.5;
        if (
          rub ? center > s.y0 || center <= s.y : center < s.y0 || center >= s.y
        )
          continue;
        const axis = s.x0 + dx * ((center - s.y0) / dy);
        const lo = Math.max(0, Math.ceil(axis - b - 0.5));
        const hi = Math.min(w - 1, Math.floor(axis + b - 0.5));
        for (let i = lo; i <= hi; i++)
          if (g.bound || active[j * w + i]) tmp[count++] = j * w + i;
      }
    } else {
      const ex = Math.abs(ny) * b + 1,
        ey = Math.abs(nx) * b + 1;
      for (
        let j = Math.max(0, Math.floor(y - ey));
        j < Math.min(h, y + ey);
        j++
      )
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
        const freed = Math.min(
          g.bound[p],
          rub ? 0.115 : s.power ? 0.329 : 0.235,
        );
        g.bound[p] -= freed;
        slurry[p] += freed;
        if (rub) {
          r.volume += freed;
          continue;
        }
        // The floor beside a shaped rug carries runoff toward the same drain.
        if (!straight && c < h && (a < 0 || a >= w || c < 0 || !active[q])) {
          r.volume += freed;
          continue;
        }
      }
      r.volume += slurry[p];
      if (
        a < 0 ||
        a >= w ||
        c < 0 ||
        c >= h ||
        (!(straight && g.bound) && !active[q])
      ) {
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

// Let the leading lip catch small residues under the blade, including
// embedded soil or a thin ridge just behind the point where a drag starts.
export function contactStart(g: Grid, x: number, y: number, halfWidth: number) {
  const row = Math.min(g.h - 1, Math.floor(y));
  let start = y;
  for (let j = row; j >= Math.max(0, row - 9); j--) {
    for (
      let i = Math.max(0, Math.ceil(x - halfWidth - 0.5));
      i < g.w && i + 0.5 <= x + halfWidth;
      i++
    ) {
      const p = j * g.w + i;
      if (g.slurry[p] > 0 || g.bound?.[p]) {
        start = Math.min(start, j);
        break;
      }
    }
  }
  return start;
}
