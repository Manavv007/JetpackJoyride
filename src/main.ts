import { piles } from "./surface";
import * as T from "three";
import "./style.css";
import { crest } from "./equipment";
import { washAudio } from "./sound";
import {
  scene,
  camera,
  blade,
  hand,
  reflections,
  stand,
  glow,
  box,
  refresh,
} from "./world";
import {
  runner,
  remaining,
  drainedPercent,
  result,
  scratch,
} from "./sim/contracts";
import { stepBlade } from "./sim/blade";
const el = (id: string) => document.getElementById(id)!;
const pick = el("pick"),
  mode = el("mode"),
  stick = el("stick"),
  dialog = document.querySelector("dialog")!,
  hint = document.querySelector("footer")!;
let lite = new URLSearchParams(location.search).get("quality") === "lite";
const renderer = new T.WebGLRenderer({ antialias: true });
const canvas = renderer.domElement;
document.body.prepend(canvas);
renderer.shadowMap.enabled = !lite;
renderer.shadowMap.type = T.PCFSoftShadowMap;
reflections(renderer);
const start = new T.Vector3(0, 1.58, 3.36),
  dock = blade.position.clone(),
  player = start.clone();
let yaw = 0,
  pitch = 0.36,
  held = false,
  focus = false,
  done = false,
  grid = runner(),
  overlay = false,
  muted = false;
const tmp = scratch(grid),
  r = result(),
  keys = new Set<string>();
let drag = -1,
  joy = -1,
  jx = 0,
  jy = 0,
  px = 0,
  py = 0,
  dirty = true;
const clamp = T.MathUtils.clamp;
let audio: ReturnType<typeof washAudio> | undefined;
function unlock() {
  if (window.AudioContext) {
    audio ??= washAudio();
    audio.resume();
  }
}
el("audio").onclick = () => {
  muted = !muted;
  audio?.stop();
  el("audio").textContent = muted ? "Sound off" : "Sound on";
};
const { group: wave, update: updateWave } = crest();
scene.add(wave);
scene.add(piles);
let load = 0;
wave.visible = hand.visible = false;
function resize() {
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      lite ? 0.72 : 1.5,
      Math.sqrt((lite ? 480000 : 2073600) / (innerWidth * innerHeight)),
    ),
  );
  el("quality").textContent = lite ? "Quality · Lite" : "Quality · High";
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = focus
    ? Math.max(59, (2 * Math.atan(0.51 / camera.aspect) * 180) / Math.PI)
    : 65;
  camera.updateProjectionMatrix();
}
el("quality").onclick = () => {
  lite = !lite;
  renderer.shadowMap.enabled = !lite;
  scene.traverse((o) => {
    if (o instanceof T.Mesh) o.material.needsUpdate = true;
  });
  resize();
  dirty = true;
};
window.onresize = resize;
resize();
function view() {
  if (focus) {
    camera.position.set(0, 3.48, 1.58);
    camera.rotation.set(-1.146, 0, 0);
  } else {
    camera.position.copy(player);
    camera.rotation.set(-pitch, yaw, 0, "YXZ");
  }
  camera.updateMatrixWorld();
}
const last = new T.Vector3(),
  hit = new T.Vector3(),
  ray = new T.Raycaster(),
  plane = new T.Plane(new T.Vector3(0, 1, 0), -0.04);
function tip(x: number, y: number) {
  ray.setFromCamera(
    new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
    camera,
  );
  if (!ray.ray.intersectPlane(plane, hit)) return false;
  if (focus) {
    hit.x = clamp(hit.x, -1, 1);
    hit.z = clamp(hit.z, -1.57, 1.57);
  } else if (hit.distanceTo(player) > 3) return false;
  return true;
}
let strokeTime = -1;
const runoff = Array.from({ length: 28 }, () => {
  const m = box(0, 0.026, 0, 0.035, 0.012, 0.085, 0x835b39, scene, true);
  m.visible = false;
  return m;
});
let drop = 0;
const total = remaining(grid);
function sweep() {
  stepBlade(
    grid,
    {
      x0: (last.x + 1) * 64,
      y0: (1.5 - last.z) * 64,
      x: (hit.x + 1) * 64,
      y: (1.5 - hit.z) * 64,
      nx: focus ? 0 : -Math.sin(yaw),
      ny: focus ? 1 : Math.cos(yaw),
      halfWidth: 22,
      dt: 1 / 30,
      contact: true,
    },
    tmp,
    r,
  );
  const speed = Math.min(
    1,
    (last.distanceTo(hit) * 1000) /
      Math.max(5, performance.now() - strokeTime) /
      2,
  );
  const pushing = hit.z < last.z;
  last.copy(hit);
  wave.visible = pushing && r.volume > 0 && hit.z > -1.5;
  load = Math.min(1, r.volume / 2000);
  if (r.volume > 0 && !muted) audio?.play(speed, load, r.slurry > 0);
  if (r.volume <= 0) return;
  strokeTime = performance.now();

  if (r.slurry > 0 && hit.z < -1.45) {
    for (let i = 0; i < 12; i++) {
      const m = runoff[drop++ % runoff.length];
      m.visible = true;
      m.position.set(hit.x + (i - 5.5) * 0.055, 0.046, -1.54);
      m.userData.speed = 0.44 + 0.32 * Math.abs(Math.sin(i * 41));
    }
  }
  dirty = true;
  const percent = drainedPercent(grid, total);
  progress(percent);
  if (focus && percent >= 95 && percent < 100) {
    let best = 0,
      spot = 0;
    for (let i = 0; i < grid.bound.length; i++) {
      const dirt = grid.bound[i] + grid.slurry[i];
      if (dirt > best) {
        best = dirt;
        spot = i;
      }
    }
    const lane = ["left", "middle", "right"][
      Math.floor(((spot % 128) * 3) / 128)
    ];
    hint.textContent =
      "Remaining dirt · Sweep the " + lane + " lane from fringe to drain";
  }
  if (percent === 100) {
    done = true;
    release();
    blade.visible = hand.visible = false;
    popup();
  }
}
function progress(n: number) {
  el("percent").textContent = n + "%";
  document.querySelector("i")!.style.width = n + "%";
}
function release() {
  drag = joy = -1;
  jx = jy = 0;
  keys.clear();
  audio?.stop();
  wave.visible = false;
}
function change() {
  release();
  resize();
  view();
  stand.visible = !held;
  mode.hidden = !held;
  mode.textContent = focus ? "F · Walk" : "F · Focus";
  stick.hidden = focus || !navigator.maxTouchPoints;
  hint.textContent = focus
    ? "Rub back and forth · Push mud into the drain"
    : held
      ? "Hold to push · F for precision view"
      : navigator.maxTouchPoints
        ? "Move with pad · Drag to look"
        : "WASD to walk · Drag to look";
}
function take() {
  if (!held && !pick.hidden && player.distanceTo(dock) < 3.25 && !dialog.open) {
    held = focus = true;
    unlock();
    pick.hidden = true;
    glow.visible = false;
    px = innerWidth * 0.5;
    py = innerHeight * 0.81;
    hand.visible = true;
    change();
  }
}
pick.onclick = take;
mode.onclick = () => {
  focus = !focus;
  change();
};
function popup() {
  release();
  dialog.querySelector("h1")!.textContent = done ? "Rug restored" : "Paused";
  dialog.querySelector("p")!.textContent = done
    ? "Indigo runner · 100% clean"
    : "Wash bay 01";
  el("again").textContent = done ? "Clean again" : "Resume";
  dialog.showModal();
}
el("pause").onclick = popup;
el("again").onclick = () => {
  dialog.close();
  if (done) {
    grid = runner();
    for (const m of runoff) m.visible = false;
    dirty = true;
    held = focus = done = false;
    player.copy(start);
    pitch = 0.36;
    yaw = 0;
    blade.visible = glow.visible = true;
    hand.visible = false;
    blade.position.copy(dock);
    blade.rotation.set(0, 0, 0);
    progress(0);
    change();
  }
};
dialog.oncancel = (e) => {
  e.preventDefault();
  if (!done) dialog.close();
};
window.onblur = () => {
  if (!dialog.open) popup();
};
window.onkeydown = (e) => {
  if (dialog.open || e.repeat) return;
  keys.add(e.code);
  if (e.code === "KeyE") take();
  if (e.code === "KeyF" && held) mode.click();
  if (e.code === "Escape") popup();
  if (e.code === "KeyG") {
    overlay = !overlay;
    dirty = true;
  }
};
window.onkeyup = (e) => keys.delete(e.code);
stick.onpointerdown = (e) => {
  joy = e.pointerId;
  stick.setPointerCapture(joy);
};
stick.onpointermove = (e) => {
  if (e.pointerId === joy) {
    const b = stick.getBoundingClientRect();
    jx = clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1);
    jy = clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1, 1);
  }
};
stick.onlostpointercapture = () => {
  joy = -1;
  jx = jy = 0;
};
canvas.onpointerdown = (e) => {
  if (drag !== -1 || dialog.open) return;
  drag = e.pointerId;
  canvas.setPointerCapture(drag);
  px = e.clientX;
  py = e.clientY;
  if (held && tip(px, py)) {
    last.copy(hit);
    // Allow starting a little ahead of a ridge, without swiping the rug twice.
    if (focus) {
      const row = Math.min(191, Math.floor((1.5 - hit.z) * 64));
      const col = Math.round((hit.x + 1) * 64);
      for (let y = row; y >= Math.max(0, row - 5); y--) {
        for (let x = Math.max(0, col - 22); x < Math.min(128, col + 22); x++) {
          if (grid.slurry[y * 128 + x] > 1) last.z = 1.5 - y / 64;
        }
      }
    }
  } else last.y = -1;
};
canvas.onpointermove = (e) => {
  if (drag === e.pointerId) {
    if (!focus) {
      yaw -= (e.clientX - px) * 0.005;
      pitch = clamp(pitch + (e.clientY - py) * 0.005, -0.85, 1.48);
      view();
    }
    if (held && tip(e.clientX, e.clientY)) {
      if (last.y > 0) sweep();
      else last.copy(hit);
    } else last.y = -1;
  }
  px = e.clientX;
  py = e.clientY;
};
canvas.onlostpointercapture = (e) => {
  if (e.pointerId === drag) {
    drag = -1;
    wave.visible = false;
    audio?.stop();
  }
};
const clock = new T.Clock();
change();
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.05, clock.getDelta());
  if (dialog.open && !dirty) return;
  for (const m of runoff)
    if (m.visible) {
      m.position.z -= dt * m.userData.speed;
      m.visible = m.position.z > -1.75;
    }
  if (!focus) {
    const x = Number(keys.has("KeyD")) - Number(keys.has("KeyA")) + jx,
      z = Number(keys.has("KeyS")) - Number(keys.has("KeyW")) + jy;
    const speed = (dt * 2.2) / Math.max(1, Math.hypot(x, z));
    player.x = clamp(
      player.x + speed * (x * Math.cos(yaw) + z * Math.sin(yaw)),
      -3.64,
      3.64,
    );
    player.z = clamp(
      player.z + speed * (z * Math.cos(yaw) - x * Math.sin(yaw)),
      -3.78,
      4.64,
    );
  }
  view();
  if (!held) {
    const p = dock.clone();
    p.y = 1.06;
    p.project(camera);
    const can = player.distanceTo(dock) < 3.25;
    pick.hidden = p.z > 1 || Math.abs(p.x) > 1.7 || Math.abs(p.y) > 1;
    pick.style.left =
      clamp(((p.x + 1) * innerWidth) / 2, 87, innerWidth - 87) + "px";
    pick.style.top =
      clamp(((1 - p.y) * innerHeight) / 2, 95, innerHeight - 75) + "px";
    pick.textContent = can ? "E  ·  Take squeegee" : "Move closer";
    glow.intensity = 2 + Math.sin(clock.elapsedTime * 3);
  } else if (!done) {
    if (!tip(px, py)) {
      hit.set(0, -0.65, -1.1).applyMatrix4(camera.matrixWorld);
      last.y = -1;
    } else if (
      drag !== -1 &&
      !focus &&
      last.y > 0 &&
      last.distanceTo(hit) > 0.001
    )
      sweep();
    blade.position.copy(hit);
    blade.position.y += drag === -1 ? 0.09 : 0;
    blade.rotation.set(focus ? 1.12 : 0.88, focus ? 0 : yaw, 0, "YXZ");
    if (wave.visible)
      updateWave(Math.min(performance.now(), strokeTime + 180) * 0.001, load);
    wave.rotation.y = focus ? 0 : yaw;
    wave.position
      .set(0, 0.024, -0.065)
      .applyQuaternion(wave.quaternion)
      .add(hit);
  }
  if (dirty) {
    refresh(grid, overlay);
    dirty = false;
  }
  renderer.render(scene, camera);
});
