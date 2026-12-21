import { ridge } from "./ridge";
import * as T from "three";
import "./style.css";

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
  finishCheck,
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
const marker = document.createElement("div");
marker.id = "tool-marker";
marker.hidden = true;
document.body.append(marker);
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
scene.add(ridge);
hand.visible = false;
const target = new T.Mesh(
  new T.RingGeometry(0.107, 0.126, 48),
  new T.MeshBasicMaterial({
    color: 0xffce64,
    depthTest: false,
    transparent: true,
  }),
);
target.rotation.x = -Math.PI / 2;
target.renderOrder = 5;
target.visible = false;
scene.add(target);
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
  if (!focus) return false;
  hit.x = clamp(hit.x, -1, 1);
  hit.z = clamp(hit.z, -1.57, 1.57);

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
  if (!focus || !held || done || dialog.open) return;
  stepBlade(
    grid,
    {
      x0: (last.x + 1) * 64,
      y0: (1.5 - last.z) * 64,
      x: (hit.x + 1) * 64,
      y: (1.5 - hit.z) * 64,
      nx: 0,
      ny: 1,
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

  last.copy(hit);

  const load = Math.min(1, r.volume / 2000);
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
  const { percent, spot } = finishCheck(grid, total);
  progress(percent);
  target.visible = spot >= 0;
  if (target.visible) {
    target.position.set(
      ((spot % 128) + 0.5) / 64 - 1,
      0.05,
      1.5 - (Math.floor(spot / 128) + 0.5) / 64,
    );
    if (focus) hint.textContent = "Sweep the marked patch toward the drain";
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
let lookOrigin = false;
function release() {
  lookOrigin = false;
  last.y = -1;
  for (const id of [drag, joy]) {
    if (id < 0) continue;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    if (stick.hasPointerCapture(id)) stick.releasePointerCapture(id);
  }
  drag = joy = -1;
  jx = jy = 0;
  keys.clear();
  audio?.stop();
}
function change() {
  release();
  resize();
  view();
  stand.visible = !held;
  blade.visible = !held || focus;
  hand.visible = held && focus;
  if (held) marker.hidden = true;
  if (focus) {
    px = innerWidth * 0.5;
    py = innerHeight * 0.81;
  }
  mode.hidden = !held;
  mode.textContent = focus ? "F · Walk" : "F · Focus";
  stick.hidden = focus || !navigator.maxTouchPoints;
  hint.textContent = focus
    ? target.visible
      ? "Sweep the marked patch toward the drain"
      : "Rub back and forth · Push mud into the drain"
    : held
      ? navigator.maxTouchPoints
        ? "Drag to look · Tap Focus to clean"
        : "Move mouse to look · F to clean"
      : navigator.maxTouchPoints
        ? "Move with pad · Drag to look"
        : "WASD to walk · Move mouse to look";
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
  if (!focus) keys.add(e.code);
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
  if (
    drag !== -1 ||
    dialog.open ||
    e.button !== 0 ||
    (!focus && e.pointerType === "mouse")
  )
    return;
  drag = e.pointerId;
  canvas.setPointerCapture(drag);
  px = e.clientX;
  py = e.clientY;
  if (focus && held && tip(px, py)) {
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
canvas.onpointerenter = canvas.onpointerleave = () => {
  lookOrigin = false;
};
canvas.onpointermove = (e) => {
  if (dialog.open || done) return;
  if (!focus) {
    const mouse = e.pointerType === "mouse";
    if (!mouse && drag !== e.pointerId) return;
    if (!mouse || lookOrigin) {
      yaw -= (e.clientX - px) * 0.004;
      pitch = clamp(pitch + (e.clientY - py) * 0.004, -0.85, 1.48);
      view();
    }
    lookOrigin = mouse;
  } else {
    if (drag !== -1 && drag !== e.pointerId) return;
    if (drag === e.pointerId && held) {
      if (tip(e.clientX, e.clientY)) {
        if (last.y > 0) sweep();
        else last.copy(hit);
      } else last.y = -1;
    }
  }
  px = e.clientX;
  py = e.clientY;
};
canvas.onlostpointercapture = (e) => {
  if (e.pointerId === drag) {
    drag = -1;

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
  if (!focus && !dialog.open) {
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
    marker.hidden = p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1;
    marker.style.left = ((p.x + 1) * innerWidth) / 2 + "px";
    marker.style.top = ((1 - p.y) * innerHeight) / 2 + "px";
    // Keep the pickup button reachable while mouse movement turns the view.
    pick.hidden = !can && marker.hidden;
    pick.style.left = "50%";
    pick.style.top = "73%";
    pick.textContent = can ? "E  ·  Take squeegee" : "Move closer";
    glow.intensity = 2 + Math.sin(clock.elapsedTime * 3);
  } else if (focus && !done && tip(px, py)) {
    blade.position.copy(hit);
    blade.position.y += drag === -1 ? 0.09 : 0;
    blade.rotation.set(1.12, 0, 0, "YXZ");
  }
  if (target.visible)
    target.scale.setScalar(1 + 0.1 * Math.sin(clock.elapsedTime * 4));
  if (dirty) {
    refresh(grid, overlay);
    dirty = false;
  }
  renderer.render(scene, camera);
});
