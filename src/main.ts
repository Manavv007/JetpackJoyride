import { boutique, rollSheet } from "./storefront";
import {
  clients,
  prospect,
  reserve,
  startReserved,
  stock,
  collect,
  offer,
  bid,
  settle,
  shelfSale,
  type Phase,
} from "./business";
import { storage, connectPortal, platform } from "./platform";
import { bubbles, tickBubbles, rebuildBubbles } from "./bubbles";
import { place, fitGear } from "./tools";
import { fresh, decode, encode, measure, apply, advance, stages } from "./wash";
import {
  orders,
  studio,
  deliver,
  toggle,
  migrate,
  deliveries,
  upgrades,
  payout,
} from "./orders";
import { rug, fringe, dress, previews, blade } from "./world";
let shop = studio();
const variant = () => shop.delivered[shop.id] + Number(shop.back);
const slot = "loom.runner.3";
let storageOK = true;
let readFailed = false;
function restore() {
  try {
    const raw = storage().getItem(slot);
    if (raw) {
      const value = JSON.parse(raw);
      if (Array.isArray(value)) {
        shop.book.phase = "free";
        return decode(raw);
      }
      const s = migrate(value.shop);
      if (
        !Number.isInteger(s.id) ||
        !orders[s.id] ||
        !Number.isSafeInteger(s.credits) ||
        s.credits < 0
      )
        throw Error("Invalid order");
      const restored = decode(
        value.wash,
        s.id,
        s.delivered[s.id] + Number(s.back),
      );
      shop = s;
      return restored;
    }
  } catch {
    readFailed = true;
    storageOK = false;
  }
  return fresh(true);
}
let timer = 0;
function save() {
  if (readFailed) return;
  clearTimeout(timer);
  try {
    storage().setItem(slot, JSON.stringify({ shop, wash: encode(grid) }));
    storageOK = true;
  } catch {
    storageOK = false;
  }
  el("storage").hidden = storageOK;
}
function queueSave() {
  clearTimeout(timer);
  timer = window.setTimeout(save, 450);
}
window.addEventListener("pagehide", save);
import { ridge } from "./ridge";
import * as T from "three";
import "./style.css";

import { washAudio } from "./sound";
import { scene, camera, reflections, stand, glow, box, refresh } from "./world";
import { result, scratch } from "./sim/contracts";
import { stepBlade, contactStart } from "./sim/blade";
const el = (id: string) => document.getElementById(id)!;
const pick = el("pick"),
  mode = el("mode"),
  stick = el("stick"),
  dialog = document.querySelector("dialog")!,
  hint = document.querySelector("footer")!;
let lite = new URLSearchParams(location.search).get("quality") === "lite";
const finePointer = matchMedia("(any-pointer: fine)");
const renderer = new T.WebGLRenderer({ antialias: true });
const canvas = renderer.domElement;
document.body.prepend(canvas);
const marker = document.createElement("div");
marker.id = "tool-marker";
marker.hidden = true;
document.body.append(marker);
renderer.shadowMap.enabled = !lite;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.type = T.PCFSoftShadowMap;
reflections(renderer);
const start = new T.Vector3(0, 1.58, 3.36),
  player = start.clone();
let yaw = 0,
  pitch = 0.36,
  held = false,
  focus = false,
  done = false,
  grid = restore(),
  overlay = false,
  muted = shop.mute;
if (
  new URLSearchParams(location.search).has("practice") &&
  shop.book.phase === "visit"
)
  shop.book.phase = "free";
done = grid.stage === 6 && measure(grid).percent === 100;
lite = lite || shop.lite;
renderer.shadowMap.enabled = !lite;
dress(shop.id, shop.back);
el("audio").textContent = muted ? "Sound off" : "Sound on";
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
let forcedMute = false;
const host = platform((value) => {
  forcedMute = value;
  if (value) audio?.stop();
  for (const id of ["quiet", "audio"]) {
    const button = el(id) as HTMLButtonElement;
    button.disabled = value;
    button.textContent = value
      ? "Platform muted"
      : muted
        ? "Sound off"
        : "Sound on";
  }
});
connectPortal(host);
el("audio").onclick = () => {
  if (forcedMute) return;
  muted = !muted;
  shop.mute = muted;
  save();
  audio?.stop();
  el("audio").textContent = muted ? "Sound off" : "Sound on";
};
scene.add(ridge, bubbles);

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
  dirty = true;
  camera.aspect = innerWidth / innerHeight;
  camera.fov = focus
    ? Math.max(59, (2 * Math.atan(0.51 / camera.aspect) * 180) / Math.PI)
    : 65;
  camera.updateProjectionMatrix();
}
el("quality").onclick = () => {
  lite = !lite;
  shop.lite = lite;
  save();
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
let strokeTime = -1,
  newContact = false;
const runoff = Array.from({ length: 28 }, () => {
  const m = box(0, 0.026, 0, 0.035, 0.012, 0.085, 0x835b39, scene, true);
  m.visible = false;
  return m;
});
let drop = 0;
let active = place(grid.stage, false, false);
let dock = active.base;
function readout() {
  const { percent, spot } = measure(grid, shop.enabled[7]);
  progress(percent);
  target.visible = spot >= 0;
  if (spot >= 0)
    target.position.set(
      ((spot % 128) + 0.5) / 64 - 1,
      0.05,
      1.5 - (Math.floor(spot / 128) + 0.5) / 64,
    );
  if (focus)
    hint.textContent =
      spot >= 0
        ? grid.stage === 3
          ? grid.bound[spot] > 0
            ? "Rub the marked fibres, then push to the drain"
            : "Start on the ring and push to the drain"
          : "Cover the marked patch"
        : stages[grid.stage][2];
  return percent;
}
let completedUntil = 0;
function finishStroke() {
  dirty = true;
  if (readout() !== 100) {
    queueSave();
    return;
  }
  release();
  if (advance(grid)) {
    // Save the next stage immediately but display the completed pass first.
    completedUntil = performance.now() + 800;
    active.root.visible = false;
    mode.hidden = true;
    hint.textContent = "100% complete · Next up, " + stages[grid.stage][0];
  } else {
    done = true;
    active.root.visible = false;
    popup();
  }
  save();
}
function sweep() {
  if (completedUntil || !focus || !held || done || dialog.open) return;
  if (grid.stage !== 3) {
    apply(
      grid,
      (last.x + 1) * 64,
      (1.5 - last.z) * 64,
      (hit.x + 1) * 64,
      (1.5 - hit.z) * 64,
      shop.enabled,
    );
    last.copy(hit);
    if (!forcedMute && !muted) audio?.tool(grid.stage, shop.enabled[2]);
    finishStroke();
    return;
  }
  if (newContact) {
    if (hit.z === last.z) {
      last.x = hit.x;
      return;
    }
    if (hit.z < last.z)
      last.z =
        1.5 -
        contactStart(
          grid,
          (last.x + 1) * 64,
          (1.5 - last.z) * 64,
          shop.enabled[0] ? 30 : 22,
        ) /
          64;
    newContact = false;
  }
  stepBlade(
    grid,
    {
      x0: (last.x + 1) * 64,
      y0: (1.5 - last.z) * 64,
      x: (hit.x + 1) * 64,
      y: hit.z < last.z && hit.z < -1.47 ? 192.5 : (1.5 - hit.z) * 64,
      nx: 0,
      ny: 1,
      power: shop.enabled[10],
      halfWidth: shop.enabled[0] ? 30 : 22,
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
  if (r.volume > 0 && !forcedMute && !muted)
    audio?.play(speed, load, r.slurry > 0);
  if (r.volume <= 0) return;
  strokeTime = performance.now();

  if (!shop.still && r.slurry > 0 && hit.z < -1.45) {
    for (let i = 0; i < 12; i++) {
      const m = runoff[drop++ % runoff.length];
      m.visible = true;
      m.position.set(hit.x + (i - 5.5) * 0.055, 0.046, -1.54);
      m.userData.speed = 0.44 + 0.32 * Math.abs(Math.sin(i * 41));
    }
  }
  finishStroke();
}
function progress(n: number) {
  el("percent").textContent = n + "%";
  document.querySelector("i")!.style.width = n + "%";
}
import { mouseLook } from "./look";
const speedControl = el("sensitivity") as HTMLInputElement;
shop.sensitivity ??= 100;
speedControl.value = String(shop.sensitivity);
el("speed").textContent = speedControl.value + "%";
speedControl.oninput = () => {
  shop.sensitivity = Number(speedControl.value);
  el("speed").textContent = speedControl.value + "%";
  queueSave();
};
function rotate(dx: number, dy: number, scale: number) {
  if (deskOpen || (!away && !inBay() && !walking())) return;
  yaw -= dx * scale;
  pitch = clamp(pitch + dy * scale, -0.85, 1.48);
  view();
}
const look = mouseLook(
  canvas,
  () =>
    !deskOpen &&
    (away || inBay() || walking()) &&
    !focus &&
    !done &&
    !dialog.open &&
    !completedUntil,
  (dx, dy) => rotate(dx, dy, (0.004 * shop.sensitivity) / 100),
);

function release() {
  look.release();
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
  stand.visible = false;
  active = place(grid.stage, held, focus);
  blade.scale.x = shop.enabled[0] ? 30 / 22 : 1;
  fitGear(shop.enabled, grid.stage);
  dock = active.base;
  glow.position.set(dock.x, 1.05, dock.z + 0.15);
  document.querySelector("header small")!.textContent = stages[grid.stage][0];
  el("step").textContent = grid.heavy
    ? ((grid.stage + 2) % 9) + 1 + " / 9"
    : grid.stage + 1 + " / 7";
  el("soil").hidden =
    away ||
    book.phase !== "free" ||
    shop.back ||
    held ||
    grid.stage !== (grid.heavy ? 7 : 0) ||
    grid.coverage.some(Boolean);
  el("soil").textContent = grid.heavy
    ? "Heavy soil · Switch to standard"
    : "Standard · Switch to heavy soil";

  el("storage").hidden = storageOK;
  if (held) pick.hidden = marker.hidden = true;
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
  readout();
}
function take() {
  if (away) {
    if (deskOpen) return;
    if (caller) {
      const net = shelfSale(book, caller.visit);
      if (net) {
        shop.credits += net;
        shop.delivered[caller.id]++;
      }
      caller = undefined;
      deskMessage = "Collected · +" + net + " cr";
      save();
      front.innerHTML =
        "<small>ORDER COLLECTED</small>+" +
        net +
        " cr · " +
        shop.credits +
        " cr balance";
      return;
    }
    if (workplace()) {
      greet();
      return;
    }
    popup();
    el("equipment").click();
    return;
  }
  if (!inBay()) {
    interact();
    return;
  }
  if (!held && !pick.hidden && player.distanceTo(dock) < 3.25 && !dialog.open) {
    held = focus = true;
    unlock();
    pick.hidden = true;
    glow.visible = false;
    px = innerWidth * 0.5;
    py = innerHeight * 0.81;

    change();
  }
}
pick.onclick = take;
el("soil").onclick = () => {
  if (held || grid.coverage.some(Boolean)) return;
  grid = fresh(!grid.heavy, shop.id, variant());
  dirty = true;
  change();
  save();
};
mode.onclick = (event) => {
  focus = !focus;
  change();
  if (!focus && (event as PointerEvent).pointerType === "mouse") look.request();
};
function loadOrder(heavy: boolean) {
  grid = fresh(heavy, shop.id, variant());
  dress(shop.id, shop.back);
  for (const m of runoff) m.visible = false;
  dirty = true;
  held = focus = done = false;
  completedUntil = 0;
  player.copy(start);
  pitch = 0.36;
  yaw = 0;
  glow.visible = true;
  target.visible = false;
  dialog.close();
  change();
  save();
}
let page = 0,
  tab = 0;
const tabs = ["carpets", "equipment", "preferences", "overview"];
tabs.forEach(
  (id, i) =>
    (el(id).onclick = () => {
      tab = i;
      page = i === 0 ? Math.floor(shop.id / 6) : 0;
      board();
    }),
);
el("prev").onclick = () => {
  page--;
  board();
};
el("next").onclick = () => {
  page++;
  board();
};
function board() {
  const order = orders[shop.id];
  const flip = shop.id === 5 && !shop.back;
  const busy =
    away ||
    book.phase !== "free" ||
    shop.back ||
    done ||
    grid.stage !== (grid.heavy ? 7 : 0) ||
    grid.coverage.some(Boolean);
  dialog.querySelector("h1")!.textContent = done
    ? flip
      ? "Front restored"
      : "Ready for delivery"
    : "Studio orders";
  dialog.querySelector("p")!.textContent =
    order.name +
    (shop.back ? " · Reverse" : "") +
    " · " +
    (done
      ? "Drying rack · 100% clean"
      : busy
        ? "In progress · Finish to switch"
        : "Choose a rug to start");
  const free = book.phase === "free";
  el("career").textContent = free
    ? "Open the storefront"
    : "Switch to practice orders";
  overview();
  el("career").hidden = away || tab !== 3 || !(book.phase === "visit" || !busy);
  dialog.querySelector("p")!.hidden = tab === 3;
  if (tab === 3) dialog.querySelector("h1")!.textContent = "My studio";
  if (!free && !done)
    dialog.querySelector("p")!.textContent =
      order.name +
      " · " +
      (book.price
        ? "Contract " + book.price + " cr"
        : "Customer at the counter") +
      " · Catalogue preview";
  el("wallet").textContent = shop.credits + " credits";
  el("again").textContent = done
    ? flip
      ? "Flip rug"
      : "Deliver +" + payout(shop, grid.heavy) + " · Next order"
    : "Resume";
  if (!free && done && !flip) el("again").textContent = "Pack for pickup";
  if (away) el("again").textContent = "Resume";
  el("motion").textContent = shop.still ? "Motion · Reduced" : "Motion · Full";
  el("quiet").textContent = forcedMute
    ? "Platform muted"
    : muted
      ? "Sound off"
      : "Sound on";
  const list = el("jobs");
  const count = deliveries(shop);
  const pages = Math.ceil((tab === 0 ? orders.length : upgrades.length) / 6);
  const hasPages = tab === 1 || (!done && tab === 0);
  tabs.forEach((id, i) =>
    el(id).setAttribute("aria-pressed", String(i === tab)),
  );
  el("carpets").textContent = done ? "Receipt" : "Carpets · " + orders.length;
  el("equipment").textContent =
    "Equipment · " + shop.owned.filter(Boolean).length + "/" + upgrades.length;
  el("settings").hidden = tab !== 2;
  el("shop").hidden = tab !== 1;
  el("pager").hidden = !hasPages;
  el("prev").toggleAttribute("disabled", page === 0);
  el("next").toggleAttribute("disabled", page >= pages - 1);
  el("page").textContent = page + 1 + " / " + pages;
  if (tab === 1) {
    dialog.querySelector("h1")!.textContent = "Equipment shop";
    dialog.querySelector("p")!.textContent =
      count + " delivered · Buy once, switch on or off for free.";
  } else if (tab === 2) {
    dialog.querySelector("h1")!.textContent = "Settings";
    dialog.querySelector("p")!.textContent =
      "Audio, graphics and mouse controls";
  }
  list.hidden = done || tab !== 0;
  el("rack").hidden = !done || tab !== 0;
  if (done) {
    const img = el("finished") as HTMLImageElement;
    img.src = shop.back ? previews[orders.length] : previews[shop.id];
    img.alt = order.name;
    el("ticket").textContent = flip
      ? "Wash the reverse to collect payment"
      : free
        ? payout(shop, grid.heavy) + " credits on delivery"
        : book.price + " cr due at pickup";
  }
  list.replaceChildren();
  orders.forEach((o, i) => {
    if (tab !== 0 || Math.floor(i / 6) !== page) return;
    const button = document.createElement("button");
    button.disabled = busy;
    button.setAttribute("aria-pressed", String(i === shop.id));
    const heavy =
      i === shop.id ? (shop.back ? shop.frontHeavy : grid.heavy) : o.heavy;
    button.innerHTML =
      '<img alt="" src="' +
      previews[i] +
      '"><section>' +
      o.name +
      "<em>" +
      o.style +
      "</em><span>" +
      (o.fee + (heavy ? 25 : 0)) +
      " cr · " +
      (heavy ? "Heavy" : "Standard") +
      "</span><em>" +
      (shop.delivered[i] ? "Delivered × " + shop.delivered[i] : "New order") +
      "</em></section>";
    button.onclick = () => {
      shop.id = i;
      loadOrder(heavy);
    };
    list.append(button);
  });
  const store = el("shop");
  store.replaceChildren();
  upgrades.forEach(([label, cost, level, info], i) => {
    if (tab !== 1 || Math.floor(i / 6) !== page) return;
    const b = document.createElement("button");
    const owned = shop.owned[i],
      on = shop.enabled[i];
    const left = level - count;
    const state = owned
      ? on
        ? "Equipped"
        : "Equip"
      : left > 0
        ? left + " more " + (left === 1 ? "delivery" : "deliveries")
        : shop.credits < cost
          ? cost - shop.credits + " cr short"
          : "Buy now";
    b.className = owned
      ? on
        ? "equipped"
        : "owned"
      : left > 0
        ? "locked"
        : "";
    b.disabled = !owned && (left > 0 || shop.credits < cost);
    b.innerHTML =
      "<section>" +
      label +
      "<em>" +
      info +
      "</em></section><span>" +
      (owned ? "Owned" : cost + " cr") +
      "</span><div>" +
      state +
      "</div>";
    b.onclick = () => {
      toggle(shop, i);
      blade.scale.x = shop.enabled[0] ? 30 / 22 : 1;
      fitGear(shop.enabled, grid.stage);
      dirty = true;
      readout();
      save();
      board();
    };
    store.append(b);
  });
}
function popup() {
  if (completedUntil) return;
  save();
  release();
  tab = done && !away ? 0 : 3;
  page = Math.floor(shop.id / 6);
  board();
  dialog.scrollTop = 0;
  host.active(false);
  dialog.showModal();
}
el("pause").onclick = popup;
el("motion").onclick = () => {
  shop.still = !shop.still;
  dirty = true;
  save();
  board();
};
el("quiet").onclick = () => {
  el("audio").click();
  board();
};
el("again").onclick = () => {
  if (!done || away) {
    dialog.close();
    return;
  }
  if (book.phase === "wash" && !(shop.id === 5 && !shop.back)) {
    enter("roll");
    return;
  }
  deliver(shop, grid.heavy);
  if (!shop.back && beginBooking()) return;
  loadOrder(shop.back ? false : orders[shop.id].heavy);
};
dialog.oncancel = (e) => {
  e.preventDefault();
  if (!done || away) dialog.close();
};
function interrupt() {
  host.active(false);
  release();
  if (completedUntil) {
    completedUntil = 0;
    held = focus = false;
    glow.visible = true;
    change();
  }
  if (!dialog.open) popup();
}
window.onblur = interrupt;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) interrupt();
});
window.addEventListener("pagehide", () => host.active(false));
window.addEventListener("touchend", () => {
  if (audio && !forcedMute && !muted) audio.resume();
});
window.onkeydown = (e) => {
  if (e.code === "KeyT" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    commute();
    return;
  }
  if (completedUntil || dialog.open || e.repeat) return;
  if (!talk.hidden && /^Digit[123]$/.test(e.code)) {
    talk.querySelectorAll("button")[Number(e.key) - 1]?.click();
    return;
  }
  if (!focus) keys.add(e.code);
  if (e.code === "KeyE") take();
  if (e.code === "KeyF" && held) {
    mode.click();
    if (!focus) look.request();
  }
  if (
    !focus &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    ["KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)
  )
    look.request();
  if (e.code === "KeyP") popup();
  if (e.code === "Escape" && !look.locked()) {
    e.preventDefault();
    popup();
  }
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
  if (!focus && e.pointerType === "mouse" && e.button === 0) {
    if (look.locked()) {
      if (held) mode.click();
      else take();
    } else look.request();
    return;
  }
  if (completedUntil || drag !== -1 || dialog.open || e.button !== 0) return;
  drag = e.pointerId;
  canvas.setPointerCapture(drag);
  px = e.clientX;
  py = e.clientY;
  if (focus && held && tip(px, py)) {
    last.copy(hit);
    if (grid.stage !== 3) {
      sweep();
      return;
    }
    newContact = true;
  } else {
    last.y = -1;
    audio?.stop();
  }
};
canvas.onpointermove = (e) => {
  if (dialog.open || (done && !away) || look.locked()) return;
  if (!focus) {
    if (e.pointerType === "mouse") {
      look.hover(e);
      return;
    }
    if (drag !== e.pointerId) return;
    rotate(e.clientX - px, e.clientY - py, 0.004);
  } else {
    if (drag !== -1 && drag !== e.pointerId) return;
    if (drag === e.pointerId && held) {
      if (tip(e.clientX, e.clientY)) {
        if (last.y > 0) sweep();
        else last.copy(hit);
      } else {
        last.y = -1;
        audio?.stop();
      }
    }
  }
  px = e.clientX;
  py = e.clientY;
};
canvas.onpointerup = (e) => {
  if (
    e.pointerId === drag &&
    held &&
    focus &&
    !done &&
    !completedUntil &&
    last.y > 0 &&
    tip(e.clientX, e.clientY) &&
    last.distanceToSquared(hit) > 1e-12
  )
    sweep();
};
canvas.onlostpointercapture = (e) => {
  if (e.pointerId === drag) {
    drag = -1;

    audio?.stop();
  }
};
const book = shop.book,
  front = el("front"),
  talk = el("talk"),
  header = document.querySelector("header")!;
const store = boutique();
const inBay = () => book.phase === "wash" || book.phase === "free";
const rolling = () => book.phase === "roll" || book.phase === "unroll";
const walking = () => ["visit", "store", "pickup"].includes(book.phase);
const estimate = () =>
  offer(book, shop.id, shop.back ? shop.frontHeavy : grid.heavy);
let winding = false,
  amount = 0;
function enter(phase: Phase) {
  pick.hidden = true;
  release();
  book.phase = phase;
  if (phase === "visit") book.nextRug = shop.id;
  winding = false;
  amount = 0;
  focus = held = done = false;
  dialog.close();
  player.set(0, 1.58, 1.55);
  yaw = 0;
  pitch = 0.17;
  if (phase === "store" || phase === "stored") {
    player.set(2.95, 1.58, 1.7);
    pitch = 0.14;
  }
  if (inBay()) {
    player.copy(start);
    pitch = 0.36;
  }
  dirty = true;
  change();
  layout();
  save();
}
function nextVisitor() {
  if (beginBooking()) return;
  const resumeCounter = book.bargaining;
  book.bargaining = false;
  book.visit = ++book.sequence;
  book.price = book.bonus = 0;
  shop.id = (book.nextRug + 1) % orders.length;
  shop.back = shop.frontHeavy = false;
  loadOrder(orders[shop.id].heavy);
  enter(resumeCounter ? "counter" : "visit");
}
function layout() {
  locationUI();
  header.hidden = !inBay();
  hint.hidden = false;
  front.hidden = inBay();
  talk.hidden = true;
  rollSheet(null, shop.id);
  if (inBay()) return;
  const p = book.phase,
    o = estimate(),
    [name, job, line] = o.customer;
  const order = orders[shop.id],
    soil = grid.heavy ? "Deep clean" : "Standard";
  marker.hidden = mode.hidden = el("soil").hidden = true;
  target.visible = glow.visible = false;
  pick.hidden = hint.hidden = !walking() && !rolling();
  stick.hidden = !walking() || !navigator.maxTouchPoints;
  front.innerHTML =
    "<small>LOOM &nbsp; / &nbsp; DAY " +
    (1 + Math.floor(book.sequence / 4)) +
    " &nbsp; · &nbsp; " +
    shop.credits +
    " CR</small>" +
    order.name +
    " · " +
    (book.price ? book.price + " cr" : soil) +
    (p === "quote" || p === "counter"
      ? " · " + book.reputation + " goodwill"
      : "");
  if (rolling()) {
    focus = true;
    resize();
    view();
    rollSheet(p === "roll" ? 1 : 0, shop.id);
    hint.textContent = "Watch the fringe · E or tap to begin";
    return;
  }
  if (walking()) return;
  talk.hidden = false;
  const card = (title: string, text: string) => {
    talk.innerHTML =
      '<img alt="" src="' +
      previews[shop.id] +
      '"><small>' +
      name +
      " · " +
      job +
      "</small>" +
      title +
      "<p>" +
      text +
      "</p><article></article>";
  };
  const action = (
    title: string,
    detail: string,
    fn: () => void,
    best = false,
  ) => {
    const b = document.createElement("button");
    b.innerHTML = title + (detail ? "<span>" + detail + "</span>" : "");
    b.classList.toggle("best", best);
    b.onclick = fn;
    talk.querySelector("article")!.append(b);
  };
  const profit = (n: number) => "+" + (n - o.supplies) + " cr profit";
  if (p === "quote" || p === "counter") {
    const counter = p === "counter";
    card(
      order.name +
        " · " +
        soil +
        (shop.id === 5 ? " · Both sides" : "") +
        " · " +
        o.supplies +
        " cr supplies",
      counter
        ? "“That’s over my budget. Could we settle on " +
            o.counter +
            " credits?”"
        : "“" + line + "”",
    );
    if (counter)
      action(
        "Hold at " + o.premium + " cr",
        "Final offer · May walk away",
        () => negotiate("insist"),
      );
    else
      action(
        "Premium · " + o.premium + " cr",
        profit(o.premium) + " · " + o.chance + "% accept",
        () => negotiate("premium"),
      );
    action(
      counter ? "Accept · " + o.counter + " cr" : "Fair · " + o.fair + " cr",
      profit(counter ? o.counter : o.fair) +
        " · Guaranteed · +" +
        (counter ? 1 : 2) +
        " goodwill",
      () => negotiate(counter ? "counter" : "fair"),
      true,
    );
    action(
      "Community · " + o.community + " cr",
      profit(o.community) + " · +4 goodwill",
      () => negotiate("community"),
    );
  } else if (p === "lost") {
    card(
      "Customer left · No charge",
      "“I’ll have to try somewhere else. Thanks anyway.”",
    );
    action(nextLabel("Welcome next customer"), "", nextVisitor);
  } else if (p === "signed") {
    card(
      "Agreed · " + book.price + " cr · " + profit(book.price),
      book.bonus === 4
        ? "“That really helps. I’ll tell my neighbours about you!”"
        : "“Deal. Let me know when it’s ready to collect.”",
    );
    action("Take rug to wash bay", "", () => enter("unroll"));
  } else if (p === "stored") {
    card(
      "Inventory · Pickup shelf 01",
      "Ticket #" +
        (book.visit + 1) +
        " · " +
        order.name +
        " · Clean, rolled and ready · " +
        book.price +
        " cr due",
    );
    if (book.shelf.length < 3)
      action(
        nextLabel("Serve next customer"),
        3 - book.shelf.length + " shelf spaces free",
        nextVisitor,
      );
  } else if (p === "paid") {
    card(
      "Paid · " +
        book.price +
        " cr − " +
        o.supplies +
        " cr supplies · " +
        profit(book.price),
      "“It looks like new!” · +" +
        book.bonus +
        " goodwill · " +
        book.reputation +
        " total · " +
        book.paid +
        " shop deliveries",
    );
    action(nextLabel("Welcome next customer"), "", nextVisitor);
  }
  if (["paid", "lost", "stored"].includes(p)) {
    const a = talk.querySelector("article")!;
    for (let i = book.shelf.length - 1; i >= 0; i--) {
      const t = book.shelf[i];
      action(
        "Call " +
          clients[t.visit % clients.length][0] +
          " · " +
          t.price +
          " cr",
        orders[t.id].name + " · Pickup",
        () => {
          const ticket = collect(book, i);
          if (!ticket) return;
          shop.id = ticket.id;
          shop.back = shop.frontHeavy = false;
          loadOrder(ticket.heavy);
          enter("pickup");
        },
      );
      a.prepend(a.lastElementChild!);
    }
  }
}
function negotiate(choice: Parameters<typeof bid>[2]) {
  bid(book, estimate(), choice);
  enter(book.phase);
}
function interact() {
  if (dialog.open || pick.hidden) return;
  if (rolling()) {
    winding = true;
    return;
  }
  if (book.phase === "visit") enter("quote");
  else if (book.phase === "store") {
    stock(book, shop.id, shop.back ? shop.frontHeavy : grid.heavy);
    enter(book.phase);
  } else if (book.phase === "pickup") {
    shop.credits += settle(
      book,
      shop.id,
      shop.back ? shop.frontHeavy : grid.heavy,
    );
    shop.delivered[shop.id]++;
    shop.back = shop.frontHeavy = false;
    loadOrder(orders[shop.id].heavy);
    enter("paid");
  }
}
function retail(dt: number) {
  const p = book.phase;
  pick.style.left = "50%";
  pick.style.top = "74%";
  if (rolling()) {
    if (winding && !dialog.open)
      amount = Math.min(1, amount + (shop.still ? 1 : dt / 2.4));
    const t = amount * amount * (3 - 2 * amount);
    rollSheet(p === "roll" ? 1 - t : t, shop.id);
    pick.hidden = winding;
    pick.textContent =
      p === "roll" ? "E · Roll up clean rug" : "E · Unroll dirty rug";
    if (winding)
      hint.textContent =
        (p === "roll" ? "Rolling up" : "Unrolling") +
        " · " +
        Math.round(amount * 100) +
        "%";
    if (amount === 1) {
      if (p === "roll") enter("store");
      else enter("wash");
      return;
    }
    if (dirty) {
      refresh(grid, false);
      rebuildBubbles(grid);
      dirty = false;
    }
    renderer.render(scene, camera);
  } else {
    if (walking()) {
      const x = p === "store" ? 2.95 : 0;
      player.x = clamp(player.x, -3.5, 3.55);
      player.z = clamp(player.z, 0.52, 3.55);
      view();
      const dx = x - player.x,
        dz = -0.6 - player.z;
      const close = Math.hypot(dx, dz) < 2.85;
      const facing =
        -dx * Math.sin(yaw) - dz * Math.cos(yaw) > 0.56 * Math.hypot(dx, dz);
      pick.hidden = !close || !facing;
      pick.textContent =
        p === "store"
          ? "E · Store on shelf 01"
          : p === "pickup"
            ? "E · Return rug & collect " + book.price + " cr"
            : "E · Greet " + estimate().customer[0];
      hint.textContent = !facing
        ? "Turn toward " + (p === "store" ? "the pickup shelf" : "the counter")
        : !close
          ? "Walk closer to interact"
          : "WASD to walk · " +
            (p === "store" ? "Clean rug in hand" : "Serve at the counter");
    } else {
      camera.position.set(
        p === "stored" ? 2.95 : 0,
        1.5,
        p === "stored" ? 1.8 : 0.78,
      );
      camera.rotation.set(-0.18, 0, 0);
    }
    store.tick(book, shop.id, dialog.open ? 0 : dt, shop.still);
    renderer.render(store.room, camera);
  }
  host.active(!dialog.open && !document.hidden);
}
el("career").onclick = () => {
  if (book.phase === "free") {
    if (beginBooking()) return;
    loadOrder(orders[shop.id].heavy);
    enter("visit");
  } else if (book.phase === "visit") enter("free");
};

const travel = el("travel");
let deskOpen = false,
  deskMessage = "";
function beginBooking() {
  const t = startReserved(book);
  if (!t) return false;
  shop.id = t.id;
  shop.back = shop.frontHeavy = false;
  loadOrder(t.heavy);
  enter("unroll");
  return true;
}
function nextLabel(normal: string) {
  const t = book.waiting[0];
  return t ? "Start " + orders[t.id].name + " · " + t.price + " cr" : normal;
}
function greet() {
  release();
  deskOpen = true;
  const { terms: o, id } = prospect(book),
    [name, job, line] = o.customer;
  const full = book.waiting.length === 3,
    counter = book.bargaining;
  talk.hidden = false;
  pick.hidden = hint.hidden = stick.hidden = true;
  talk.innerHTML =
    '<img alt="" src="' +
    previews[id] +
    '"><small>' +
    name +
    " · " +
    job +
    " &nbsp; / &nbsp; " +
    book.waiting.length +
    " of 3 booked</small>" +
    orders[id].name +
    " · " +
    (orders[id].heavy ? "Deep clean" : "Standard") +
    " · " +
    o.supplies +
    " cr supplies<p>" +
    (full
      ? "“I can wait until the next space opens.”"
      : counter
        ? "“Could we agree on " + o.counter + " credits?”"
        : "“" + line + "”") +
    "</p><article></article>";
  const add = (
    label: string,
    sub: string,
    choice?: Parameters<typeof reserve>[1],
  ) => {
    const button = document.createElement("button");
    button.innerHTML = label + "<span>" + sub + "</span>";
    button.classList.toggle("best", choice === "fair" || choice === "counter");
    button.onclick = () => {
      if (choice) {
        const result = reserve(book, choice);
        if (result?.phase === "counter") {
          save();
          greet();
          return;
        }
        deskMessage =
          result?.phase === "signed"
            ? name + " booked · " + result.price + " cr"
            : name + " declined the quote";
        save();
      }
      deskOpen = false;
      talk.hidden = true;
      hint.hidden = false;
      stick.hidden = !navigator.maxTouchPoints;
      locationUI();
    };
    talk.querySelector("article")!.append(button);
  };
  if (!full) {
    const profit = (n: number) => "+" + (n - o.supplies) + " cr profit";
    add(
      (counter ? "Hold" : "Premium") + " · " + o.premium,
      profit(o.premium) +
        (counter ? " · Risky" : " · " + o.chance + "% accept"),
      counter ? "insist" : "premium",
    );
    add(
      counter ? "Accept · " + o.counter : "Fair · " + o.fair,
      profit(counter ? o.counter : o.fair) + " · Guaranteed",
      counter ? "counter" : "fair",
    );
    add(
      "Community · " + o.community,
      profit(o.community) + " · +4 goodwill",
      "community",
    );
  }
  add("Wait here", "Keep my place");
}

let away = false;
let caller: (typeof book.shelf)[number] | undefined;
let origin: {
  pos: T.Vector3;
  yaw: number;
  pitch: number;
  focus: boolean;
  held: boolean;
};
const workplace = () => inBay() || rolling();
function locationUI() {
  const destination = workplace() !== away ? "Storefront" : "Wash bay";
  travel.innerHTML =
    '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">' +
    (destination === "Storefront"
      ? '<path d="M3 10l2-7h14l2 7q-2 4-6 1-3 3-6 0-4 3-6-1ZM5 12v9h14v-9M10 21v-6h4v6"/>'
      : '<path d="M4 3h16v18H4zM4 8h16M7 5.5h2"/><circle cx="12" cy="14" r="4"/>') +
    "</svg>" +
    destination +
    "<kbd>T</kbd>";
  travel.dataset.queue =
    workplace() && !away ? book.waiting.length + " / 3" : "";
  travel.setAttribute("aria-label", "Go to " + destination);
}
function commute() {
  deskOpen = false;
  deskMessage = "";
  caller = undefined;
  if (dialog.open) dialog.close();
  release();
  if (completedUntil) {
    completedUntil = 0;
    held = focus = false;
    glow.visible = true;
    change();
  }
  if (!away) {
    origin = { pos: player.clone(), yaw, pitch, held, focus };
    away = true;
    focus = held = false;
    player.copy(start);
    yaw = 0;
    pitch = 0.36;
    if (workplace()) {
      player.set(0, 1.58, 1.55);
      pitch = 0.17;
    }
    resize();
    for (const item of [mode, marker, header, talk, el("soil")])
      item.hidden = true;
    pick.hidden = hint.hidden = front.hidden = false;
    stick.hidden = !navigator.maxTouchPoints;
    front.innerHTML =
      "<small>" +
      (workplace() ? "STOREFRONT" : "WASH BAY") +
      "</small>" +
      (workplace()
        ? book.shelf.length + " / 3 ready for pickup"
        : "Equipment · " + shop.owned.filter(Boolean).length + " / 12");
    if (!workplace()) {
      rug.visible =
        fringe.visible =
        target.visible =
        glow.visible =
        bubbles.visible =
        ridge.visible =
          false;
      for (const m of runoff) m.visible = false;
    }
  } else {
    away = false;
    player.copy(origin.pos);
    yaw = origin.yaw;
    pitch = origin.pitch;
    held = origin.held;
    focus = origin.focus;
    bubbles.visible = ridge.visible = true;
    glow.visible = !held;
    change();
    layout();
    if (done) popup();
  }
  locationUI();
  save();
  if (!shop.still)
    canvas.animate(
      [
        { opacity: 0.12, transform: "scale(1.045)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 320, easing: "ease-out" },
    );
}
travel.onclick = commute;
function excursion(dt: number) {
  pick.hidden = false;
  pick.style.left = "50%";
  pick.style.top = "74%";
  if (workplace()) {
    player.x = clamp(player.x, -3.5, 3.55);
    player.z = clamp(player.z, 0.52, 3.55);
    view();
    if (caller) {
      const ticket = caller;
      store.tick(
        {
          ...book,
          visit: ticket.visit,
          phase: "pickup",
          shelf: book.shelf.filter((t) => t !== ticket),
        },
        ticket.id,
        dt,
        shop.still,
      );
      renderer.render(store.room, camera);
      pick.textContent =
        "E · Return rug to " +
        clients[ticket.visit % clients.length][0] +
        " · " +
        ticket.price +
        " cr";
      hint.textContent = orders[ticket.id].name + " · T to postpone";
      host.active(!dialog.open && !document.hidden);
      return;
    }
    const { customer, id, terms } = prospect(book);
    if (deskOpen) {
      pick.hidden = true;
      camera.position.set(0, 1.5, 0.78);
      camera.rotation.set(-0.18, 0, 0);
    }
    store.tick(customer, id, dt, shop.still);
    renderer.render(store.room, camera);
    pick.textContent =
      "E · " +
      (book.waiting.length >= 3 ? "Check in with " : "Greet ") +
      terms.customer[0];
    const info =
      "<small>BOOKINGS &nbsp; " +
      book.waiting.length +
      " / 3 &nbsp; · &nbsp; PICKUPS &nbsp; " +
      book.shelf.length +
      "</small>" +
      (deskMessage || orders[id].name);
    if (
      front.dataset.info !== info ||
      !front.querySelector("small")?.textContent?.includes("BOOKINGS")
    ) {
      front.innerHTML = info;
      front.dataset.info = info;
    }
    hint.textContent =
      "T · Resume " + orders[shop.id].name + "     P · Manage pickups";
  } else {
    renderer.render(scene, camera);
    pick.textContent = "E · Equipment shop";
    hint.textContent = "T to return to the storefront";
  }
  host.active(!dialog.open && !document.hidden);
}
function overview() {
  const ledger = el("ledger");
  ledger.hidden = tab !== 3;
  if (ledger.hidden) return;
  const working = workplace(),
    pct = measure(grid).percent;
  const cards = [
    [
      "Net profit",
      book.cash - book.expenses + " cr",
      "M3 18l6-7 4 3 8-10M14 4h7v7",
    ],
    ["Paid orders", book.paid, "M4 5h16v15H4zM8 12l3 3 5-6"],
    ["Goodwill", book.reputation, "M12 21 3 12C-2 4 8 1 12 7c4-6 14-3 9 5Z"],
    ["Walkaways", book.lost, "M11 3H4v18h7M9 12h12m-5-5 5 5-5 5"],
  ];
  ledger.innerHTML =
    '<div class="figures">' +
    cards
      .map(
        ([label, n, path]) =>
          '<section><svg viewBox="0 0 24 24"><path d="' +
          path +
          '"/></svg><div>' +
          label +
          "<output>" +
          n +
          "</output></div></section>",
      )
      .join("") +
    '</div><div class="panels"><section class="current"><img src="' +
    previews[shop.id] +
    '" alt=""><div><small>' +
    (working ? "WASH BAY" : "COUNTER") +
    "</small><h2>" +
    orders[shop.id].name +
    "</h2>" +
    (working
      ? rolling()
        ? "Packing & handling"
        : stages[grid.stage][0] + " · " + pct + "%"
      : clients[book.visit % clients.length][0] +
        (book.price ? " · " + book.price + " cr" : "")) +
    '<button id="jump"></button></div></section><section class="slots"><small>PICKUP SHELF &nbsp; ' +
    book.shelf.length +
    "/3</small><div>" +
    [0, 1, 2]
      .map((i) => {
        const t = book.shelf[i];
        return t
          ? '<section title="' +
              orders[t.id].name +
              '"><img src="' +
              previews[t.id] +
              '" alt="' +
              orders[t.id].name +
              '">' +
              clients[t.visit % clients.length][0] +
              "<span>" +
              t.price +
              " cr</span></section>"
          : '<section class="empty">0' + (i + 1) + "</section>";
      })
      .join("") +
    "</div></section></div><details><summary>Sales &amp; expenses</summary></details>";
  el("jump").textContent = travel.textContent!.slice(0, -1) + " →";
  el("jump").onclick = commute;
  if (book.waiting.length) {
    const jobs = document.createElement("section");
    jobs.className = "booked";
    jobs.innerHTML =
      "<small>BOOKED · " +
      book.waiting.length +
      " / 3</small>" +
      book.waiting
        .map(
          (t, i) =>
            '<div><img alt="" src="' +
            previews[t.id] +
            '"><div>' +
            (i === 0 ? "Next · " : "") +
            clients[t.visit % clients.length][0] +
            "<span>" +
            orders[t.id].name +
            " · " +
            t.price +
            " cr</span></div></div>",
        )
        .join("");
    ledger.querySelector("details")!.before(jobs);
  }
  if (working)
    ledger
      .querySelectorAll<HTMLElement>(".slots section:not(.empty)")
      .forEach((slot, i) => {
        const ticket = book.shelf[i];
        const button = document.createElement("button");
        button.innerText = "Call";
        button.setAttribute(
          "aria-label",
          "Call " + clients[ticket.visit % clients.length][0],
        );
        button.onclick = () => {
          if (!away) commute();
          else dialog.close();
          deskOpen = false;
          talk.hidden = true;
          hint.hidden = false;
          stick.hidden = !navigator.maxTouchPoints;
          caller = ticket;
          player.set(0, 1.58, 1.55);
          yaw = 0;
          pitch = 0.17;
          front.innerHTML = "<small>PICKUP</small>" + orders[ticket.id].name;
        };
        slot.append(button);
      });
  for (const text of [
    "Sales  " + book.cash + " cr     /     Supplies  " + book.expenses + " cr",
    ...book.history,
  ]) {
    const row = document.createElement("div");
    row.textContent = text;
    ledger.querySelector("details")!.append(row);
  }
}

let refreshShadows = true;
const clock = new T.Clock();
if (!inBay()) enter(book.phase);
else {
  change();
  layout();
  if (done) popup();
}
renderer.setAnimationLoop(() => {
  const elapsed = clock.getDelta(),
    dt = Math.min(0.05, elapsed);
  if (document.hidden || (dialog.open && !dirty)) return;
  if (completedUntil && performance.now() >= completedUntil && !dialog.open) {
    completedUntil = 0;
    focus = held = false;
    glow.visible = true;
    change();
  }
  for (const m of runoff)
    if (m.visible) {
      m.position.z -= dt * m.userData.speed;
      m.visible = m.position.z > -1.75;
    }
  if (!deskOpen && (away || inBay() || walking()) && !focus && !dialog.open) {
    yaw +=
      (Number(keys.has("ArrowLeft")) - Number(keys.has("ArrowRight"))) *
      dt *
      2.5;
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
  if (away) {
    excursion(dt);
    return;
  }
  if (!inBay()) {
    retail(Math.min(0.24, elapsed));
    return;
  }
  if (!held) {
    const p = dock.clone();
    p.y = grid.stage === 7 ? 0.51 : 1.05;
    p.project(camera);
    const can = player.distanceTo(dock) < 3.25;
    marker.hidden = p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1;
    marker.style.left = ((p.x + 1) * innerWidth) / 2 + "px";
    marker.style.top = ((1 - p.y) * innerHeight) / 2 + "px";
    // Keep the pickup button reachable while mouse movement turns the view.
    pick.hidden = !can && marker.hidden;
    pick.style.left = "50%";
    pick.style.top = "73%";
    pick.textContent = can
      ? "E  ·  Take " + stages[grid.stage][1]
      : "Move closer";
    if (!can) {
      const delta = dock.clone().sub(player);
      const right = delta.x * Math.cos(yaw) - delta.z * Math.sin(yaw);
      hint.textContent =
        "Find " +
        stages[grid.stage][1] +
        " · " +
        (marker.hidden
          ? right > 0
            ? "Turn right →"
            : "← Turn left"
          : "Walk toward the amber marker");
    } else
      hint.textContent =
        grid.stage === 0
          ? navigator.maxTouchPoints
            ? "Drag to look · Pad to walk"
            : "WASD to walk · Move mouse to look"
          : grid.stage === 7
            ? "Heavy soil · Fictional foam treatment"
            : "Next · " + stages[grid.stage][0];
    glow.intensity = shop.still ? 2 : 2 + Math.sin(clock.elapsedTime * 3);
  } else if (focus && !done && tip(px, py)) {
    active.root.position.copy(hit);
    active.root.position.y += drag === -1 ? 0.09 : 0;
    active.root.rotation.x = grid.stage === 3 ? 1.12 : 0;
    active.spray.visible = drag !== -1;
    if (!shop.still && drag !== -1) active.rotor.rotation.y += dt * 17;
  }
  if (
    !focus &&
    !dialog.open &&
    (look.locked() || finePointer.matches) &&
    (held || player.distanceTo(dock) < 3.25)
  ) {
    hint.textContent = look.prompt() + (held ? " · F to clean" : "");
  }
  if (target.visible)
    target.scale.setScalar(
      shop.still ? 1 : 1 + 0.1 * Math.sin(clock.elapsedTime * 4),
    );
  tickBubbles(clock.elapsedTime, shop.still);
  if (dirty) {
    refreshShadows = true;
    rebuildBubbles(grid);
    refresh(grid, overlay);
    dirty = false;
  }
  if (!lite && (focus || renderer.shadowMap.needsUpdate || refreshShadows))
    renderer.shadowMap.needsUpdate = true;
  refreshShadows = false;
  renderer.render(scene, camera);
  host.active(!document.hidden && !dialog.open && !done);
});
