import * as T from "three";
import "./style.css";
import { scene, camera, blade, stand, glow, box, refresh } from "./world";
import { fixture, result, scratch } from "./sim/contracts";
import { stepBlade } from "./sim/blade";
const el = (id: string) => document.getElementById(id)!;
const pick = el("pick"),
  mode = el("mode"),
  stick = el("stick"),
  dialog = document.querySelector("dialog")!,
  hint = document.querySelector("footer")!;
const renderer = new T.WebGLRenderer({ antialias: true });
const canvas = renderer.domElement;
document.body.prepend(canvas);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const start = new T.Vector3(0, 1.58, 3.36),
  dock = blade.position.clone(),
  player = start.clone();
let yaw = 0,
  pitch = 0.44,
  held = false,
  focus = false,
  done = false,
  grid = fixture(),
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
let audio: AudioContext | undefined, gain: GainNode | undefined;
function unlock() {
  if (!audio) {
    audio = new AudioContext();
    gain = audio.createGain();
    gain.gain.value = 0;
    gain.connect(audio.destination);
    const buf = audio.createBuffer(1, 24000, 24000);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() - 0.5;
    const src = audio.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = audio.createBiquadFilter();
    filter.frequency.value = 950;
    src.connect(filter).connect(gain);
    src.start();
  }
  void audio.resume();
}
function sound(v: number) {
  if (audio && gain)
    gain.gain.setTargetAtTime(muted ? 0 : v, audio.currentTime, 0.035);
}
el("audio").onclick = () => {
  muted = !muted;
  sound(0);
  el("audio").textContent = muted ? "Sound off" : "Sound on";
};
const hand = new T.Group();
scene.add(hand);
box(0, 0, 0, 0.095, 0.14, 0.12, 0x163e45, hand);
for (let i = 0; i < 4; i++)
  box(
    -0.04,
    0.045 - i * 0.03,
    0,
    0.056,
    0.028,
    0.108,
    0x255761,
    hand,
    true,
  ).rotation.x = Math.PI / 2;
box(0.065, -0.07, 0.04, 0.13, 0.18, 0.13, 0xc48e43, hand, true).rotation.z =
  0.6;
const wave = box(0, 0, 0, 0.66, 0.085, 0.075, 0x80502b);
wave.visible = hand.visible = false;
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = focus
    ? Math.max(59, (2 * Math.atan(0.51 / camera.aspect) * 180) / Math.PI)
    : 65;
  camera.updateProjectionMatrix();
}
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
let discharged = 0,
  strokeTime = -1;
const runoff = Array.from({ length: 28 }, () => {
  const m = box(0, 0.026, 0, 0.035, 0.012, 0.085, 0x835b39, scene, true);
  m.visible = false;
  return m;
});
let drop = 0;
const total = grid.slurry.reduce((a, b) => a + b, 0);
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
  last.copy(hit);
  wave.visible = r.volume > 0;
  sound(wave.visible ? 0.32 : 0);
  if (!wave.visible) return;
  strokeTime = performance.now();
  wave.scale.y = 0.04 + Math.min(0.09, r.volume * 0.00006);
  if (r.slurry > 0 && hit.z < -1.45) {
    for (let i = 0; i < 12; i++) {
      const m = runoff[drop++ % runoff.length];
      m.visible = true;
      m.position.set(hit.x + (i - 5.5) * 0.055, 0.046, -1.54);
      m.userData.speed = 0.44 + 0.32 * Math.abs(Math.sin(i * 41));
    }
  }
  dirty = true;
  discharged += r.slurry;
  const fraction = discharged / total;
  progress(fraction >= 0.95 ? 100 : Math.floor(fraction * 100));
  if (fraction >= 0.95) {
    done = true;
    grid.slurry.fill(0);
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
  sound(0);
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
    ? "Drag from the near fringe up to the drain"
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
    grid = fixture();
    for (const m of runoff) m.visible = false;
    dirty = true;
    held = focus = done = false;
    player.copy(start);
    pitch = 0.44;
    yaw = discharged = 0;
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
  if (held && tip(px, py)) last.copy(hit);
  else last.y = -1;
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
    sound(0);
  }
};
const clock = new T.Clock();
change();
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.05, clock.getDelta());
  if (dialog.open && !dirty) return;
  if (performance.now() - strokeTime > 120 && wave.visible) {
    sound(0);
    wave.visible = false;
  }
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
    hand.position
      .set(0.035, 1.12, 0)
      .applyQuaternion(blade.quaternion)
      .add(blade.position);
    hand.quaternion.copy(blade.quaternion);
    wave.rotation.y = focus ? 0 : yaw;
    wave.position.set(0, 0.04, -0.07).applyQuaternion(wave.quaternion).add(hit);
  }
  if (dirty) {
    refresh(grid, overlay);
    dirty = false;
  }
  renderer.render(scene, camera);
});
