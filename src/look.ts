// Locked mouse events give relative travel even while screen coordinates stay
// fixed. Only one input path may rotate the camera for a given movement.
export function mouseLook(
  canvas: HTMLCanvasElement,
  walking: () => boolean,
  turn: (dx: number, dy: number) => void,
) {
  const locked = () => document.pointerLockElement === canvas;
  let wanted = false,
    pending = false,
    free = false,
    blocked = false;
  let origin: { x: number; y: number } | undefined;
  function reset() {
    origin = undefined;
  }
  function failed() {
    pending = false;
    if (wanted && !locked()) {
      blocked = true;
      free = false;
      reset();
    }
  }
  function request() {
    if (!walking() || locked() || pending) return;
    wanted = pending = true;
    free = false;
    reset();
    try {
      const result = canvas.requestPointerLock();
      result?.catch(failed);
    } catch {
      failed();
    }
  }
  function release() {
    wanted = false;
    reset();
    if (locked()) document.exitPointerLock();
  }
  document.addEventListener("pointerlockerror", failed);
  document.addEventListener("pointerlockchange", () => {
    pending = false;
    reset();
    if (locked()) {
      if (!wanted || !walking()) {
        release();
        return;
      }
      blocked = false;
    } else if (wanted) {
      // Escape returns a stable cursor for clicking the HUD.
      free = true;
      wanted = false;
    }
    document.body.classList.toggle("looking", locked());
  });
  document.addEventListener("mousemove", (e) => {
    if (locked() && wanted && walking() && !e.shiftKey)
      turn(e.movementX, e.movementY);
  });
  canvas.addEventListener("pointerenter", reset);
  canvas.addEventListener("pointerleave", reset);
  function hover(e: PointerEvent) {
    if (locked() || pending || free || !walking()) return;
    if (origin && !e.shiftKey) turn(e.clientX - origin.x, e.clientY - origin.y);
    origin = { x: e.clientX, y: e.clientY };
  }
  function prompt() {
    if (locked()) return "WASD · Walk   /   Esc · Cursor   /   P · Orders";
    if (blocked) return "← → · Turn   /   Hold Shift to reposition mouse";
    return "Click studio or use WASD for 360° look";
  }
  return { request, release, hover, locked, prompt };
}
