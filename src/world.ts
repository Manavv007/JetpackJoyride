import * as T from "three";
import { equipment } from "./equipment";
import { wetSurface } from "./surface";
export { refresh } from "./surface";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
export function reflections(renderer: T.WebGLRenderer) {
  const pm = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  scene.environment = pm.fromScene(room, 0.04, 0.1, 100, { size: 64 }).texture;
  scene.environmentIntensity = 0.23;
  room.dispose();
  pm.dispose();
}
export const scene = new T.Scene();
scene.background = new T.Color(0xb3cccc);
export const camera = new T.PerspectiveCamera(58, 1, 0.02, 40);
const hemi = new T.HemisphereLight(0xf3ffff, 0xabb4b5, 1.52);
const sun = new T.DirectionalLight(0xffefd3, 1.85);
sun.position.set(-3, 6, -1);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.bias = -0.0004;
scene.add(hemi, sun);
function paint(w = 512, h = w) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d")!;
}
function texture(c: CanvasRenderingContext2D) {
  const map = new T.CanvasTexture(c.canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
const cube = new T.BoxGeometry(),
  round = new T.CylinderGeometry(0.5, 0.5, 1, 20);
const steel = 0x8ca2a2,
  dark = 0x203339,
  teal = 0x124b4b,
  amber = 0xffab37;
export function box(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number | T.Texture,
  parent: T.Object3D = scene,
  cylinder = false,
) {
  const m = new T.Mesh(
    cylinder ? round : cube,
    new T.MeshStandardMaterial(
      typeof color === "number" ? { color, roughness: 0.58 } : { map: color },
    ),
  );
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.receiveShadow = true;
  m.castShadow = true;
  parent.add(m);
  return m;
}
export function label(text: string, bg: string, fg: string) {
  const c = paint(1024, 256);
  c.fillStyle = bg;
  c.fillRect(0, 0, 1024, 256);
  c.font = "900 142px Arial";
  c.fillStyle = fg;
  c.textAlign = "center";
  c.fillText(text, 512, 177, 964);
  return texture(c);
}
const grout = paint(256);
grout.fillStyle = "#9eafa9";
grout.fillRect(0, 0, 256, 256);
for (let j = 0; j < 4; j++)
  for (let i = 0; i < 4; i++) {
    grout.fillStyle = "hsl(177,43%," + (20 + Math.sin(i * 15 + j) * 2) + "%)";
    grout.fillRect(i * 64 + 1, j * 64 + 1, 63, 63);
    grout.fillStyle = "#ffffff18";
    grout.fillRect(i * 64 + 1, j * 64 + 1, 63, 1);
  }
const wallTiles = texture(grout);
wallTiles.wrapS = wallTiles.wrapT = T.RepeatWrapping;
wallTiles.repeat.set(6, 1);
const tile = paint(256);
tile.fillStyle = "#818f8d";
tile.fillRect(0, 0, 256, 256);
tile.fillStyle = "#96a7a7";
tile.fillRect(1, 1, 253, 253);
for (let i = 0; i < 14000; i++) {
  tile.fillStyle = "rgba(60,75,70,.08)";
  tile.fillRect((i * 47) % 256, (i * 13.73) % 256, 2, 2);
}
const floor = texture(tile);
floor.wrapS = floor.wrapT = T.RepeatWrapping;
floor.repeat.set(16, 20);
wetSurface(box(0, -0.06, 0, 8, 0.12, 10, floor).material, false);
for (let k = 0; k < 4; k++) {
  const wall = new T.Group();
  scene.add(wall);
  wall.rotation.y = (k * Math.PI) / 2;
  const z = k % 2 ? -4 : -5,
    w = k % 2 ? 10 : 8;
  box(0, 2, z, w, 4, 0.12, 0xadb5af, wall);
  box(0, 0.65, z + 0.08, w, 1.3, 0.08, wallTiles, wall);
  box(0, 1.39, z + 0.1, w, 0.055, 0.06, amber, wall);
  box(0, 0.09, z + 0.12, w, 0.18, 0.12, dark, wall);
  if (k !== 0)
    for (let j = -1; j <= 1; j++) {
      box(j * 2.3, 2.65, z + 0.1, 2.22, 1.53, 0.1, dark, wall);
      const glass = box(j * 2.3, 2.65, z + 0.16, 2.12, 1.42, 0.03, steel, wall);
      glass.material.emissive.setHex(0xadcdd5);
      box(j * 2.3, 2.65, z + 0.2, 0.05, 1.48, 0.04, dark, wall);
    }
}
box(0, 4, 0, 8, 0.1, 10, 0xc3cac9).castShadow = false;
for (let z = -4; z <= 4; z += 2) {
  box(0, 3.8, z, 8, 0.25, 0.15, dark);
  box(0, 3.65, z, 3, 0.07, 0.24, 0xffffff).material.emissive.setHex(0xffffff);
}
box(
  0,
  2.35,
  -4.88,
  3,
  0.75,
  0.09,
  label("01   /   WASH BAY", "#125855", "#fff8dc"),
);
for (let side of [-1, 1]) {
  const x = side * 2.65;
  for (let i of [-1, 1]) box(x + i * 0.95, 1.27, -4.1, 0.06, 2.54, 0.08, dark);
  for (let j = 0; j < 4; j++) {
    box(x, 0.2 + j * 0.72, -4.4, 2, 0.07, 0.74, dark);
    if (j < 3)
      for (let n = -2; n <= 2; n++) {
        const col = [0x334f60, 0xb07343, 0xe1c896, 0x89705b, teal][n + 2];
        const xx = x + n * 0.36,
          y = 0.24 + j * 0.72;
        if (side < 0) {
          box(
            xx,
            y + 0.18,
            -4.37,
            0.34,
            0.72,
            0.34,
            col,
            scene,
            true,
          ).rotation.x = Math.PI / 2;
          box(
            xx,
            y + 0.18,
            -4,
            0.13,
            0.04,
            0.13,
            dark,
            scene,
            true,
          ).rotation.x = Math.PI / 2;
        } else {
          box(xx, y + 0.21, -4.3, 0.27, 0.41, 0.22, col);
          box(xx, y + 0.21, -4.18, 0.23, 0.16, 0.02, 0xf5eed8);
          box(xx, y + 0.46, -4.3, 0.11, 0.12, 0.11, dark, scene, true);
        }
      }
  }
}
for (let i = 0; i < 5; i++) {
  const ring = new T.Mesh(
    new T.TorusGeometry(0.45, 0.038, 8, 48),
    new T.MeshStandardMaterial({ color: 0x144452 }),
  );
  ring.position.set(-0.92, 1.18 - i * 0.025, -4.74 + i * 0.068);
  scene.add(ring);
}
// Stainless hose reel, wall plumbing and a small pressure gauge.
for (const side of [-1, 1]) {
  const x = side * 3.81;
  for (let j = 0; j < 2; j++) {
    const pipe = box(
      x,
      1.56 + j * 0.13,
      0,
      0.055,
      9.6,
      0.055,
      steel,
      scene,
      true,
    );
    pipe.rotation.x = Math.PI / 2;
    pipe.material.metalness = 0.85;
    pipe.material.roughness = 0.24;
    for (let z = -4; z <= 4; z += 2)
      box(
        x,
        1.56 + j * 0.13,
        z,
        0.085,
        0.07,
        0.085,
        dark,
        scene,
        true,
      ).rotation.x = Math.PI / 2;
  }
}
box(-0.92, 1.18, -4.37, 0.62, 0.12, 0.62, dark, scene, true).rotation.x =
  Math.PI / 2;
box(-0.92, 1.18, -4.3, 0.51, 0.06, 0.51, steel, scene, true).rotation.x =
  Math.PI / 2;
box(-0.92, 1.18, -4.24, 0.18, 0.12, 0.18, amber, scene, true).rotation.x =
  Math.PI / 2;
box(0.78, 1.35, -4.6, 0.29, 0.12, 0.29, dark, scene, true).rotation.x =
  Math.PI / 2;
box(0.78, 1.35, -4.535, 0.25, 0.02, 0.25, 0xeee8d6, scene, true).rotation.x =
  Math.PI / 2;
box(0.8, 1.37, -4.51, 0.018, 0.13, 0.015, 0xe15525).rotation.z = -0.72;
box(0.78, 0.68, -4.64, 0.52, 0.61, 0.21, dark);
for (let i = 0; i < 6; i++)
  box(0.78, 0.5 + i * 0.06, -4.52, 0.34, 0.021, 0.034, steel);
box(0.78, 1, -4.74, 0.06, 2, 0.06, steel);
box(0.78, 1.72, -4.66, 0.34, 0.05, 0.11, amber);
export const fringe = new T.Group();
scene.add(fringe);
box(0, 0.004, -1.73, 3, 0.01, 0.22, dark);
for (let i = -29; i <= 29; i++)
  box(i * 0.05, 0.011, -1.73, 0.022, 0.01, 0.21, steel);
for (let i of [-1, 1]) {
  box(i * 1.44, 0.003, 0, 0.036, 0.005, 3.7, 0xe8a341);
  for (let k = 0; k < 45; k++)
    box(k * 0.044 - 0.97, 0.013, i * 1.54, 0.035, 0.022, 0.1, 0xcaba93, fringe);
}
export const { tool: blade, hands: hand } = equipment();
scene.add(blade);
blade.position.set(1.18, 0.02, 1.28);
export const stand = box(1.18, 0.03, 1.28, 0.75, 0.05, 0.23, dark);
export const glow = new T.PointLight(0xffbc49, 2, 2);
glow.position.set(1.18, 1.2, 1.52);
scene.add(glow);
// Batch repeated fixed parts without combining any interactable objects.
function batchFixed() {
  const parts = new Map<
    string,
    T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[]
  >();
  for (const obj of scene.children) {
    if (
      !(obj instanceof T.Mesh) ||
      obj === stand ||
      obj.material.map ||
      obj.material.emissive.getHex() !== 0 ||
      !obj.castShadow
    )
      continue;
    const key = [
      obj.geometry.uuid,
      obj.material.color.getHex(),
      obj.material.metalness,
    ].join("/");
    if (!parts.has(key)) parts.set(key, []);
    parts.get(key)!.push(obj);
  }
  for (const list of parts.values()) {
    if (list.length < 3) continue;
    const first = list[0],
      batch = new T.InstancedMesh(first.geometry, first.material, list.length);
    list.forEach((mesh, i) => {
      mesh.updateMatrix();
      batch.setMatrixAt(i, mesh.matrix);
      scene.remove(mesh);
    });
    batch.castShadow = batch.receiveShadow = true;
    scene.add(batch);
  }
}
batchFixed();
const c = paint(512, 768);
c.fillStyle = "#0d4163";
c.fillRect(0, 0, 512, 768);
for (const pad of [5, 12, 43, 50, 57]) {
  c.lineWidth = pad === 12 ? 7 : 3;
  c.strokeStyle = "#efbd72";
  c.strokeRect(pad, pad, 512 - pad * 2, 768 - pad * 2);
}

// Indigo field with repeating palmettes, lozenges and nested gilt borders.
function rosette(x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    c.fillStyle = i % 2 ? "#ad482a" : "#e2ba76";
    c.beginPath();
    c.moveTo(0, 0.96);
    c.bezierCurveTo(0.08, 0.63, 0.34, 0.66, 0, 0.2);
    c.bezierCurveTo(-0.34, 0.66, -0.08, 0.63, 0, 0.96);
    c.fill();
    c.fillStyle = "#133342";
    c.beginPath();
    c.arc(0, 0.56, 0.053, 0, 7);
    c.fill();
  }
  c.fillStyle = "#f8dfb4";
  c.beginPath();
  c.arc(0, 0, 0.21, 0, 7);
  c.fill();
  c.restore();
}
for (let j = 0; j < 23; j++)
  for (let i = 0; i < 15; i++) {
    const x = 27 + i * 32.7,
      y = 27 + j * 32.5;
    if (i === 0 || i === 14 || j === 0 || j === 22) rosette(x, y, 17);
    else if (i > 1 && i < 13 && j > 1 && j < 21)
      rosette(x, y, (i + j) % 2 ? 17 : 9);
  }
for (const [y, r] of [
  [384, 185],
  [130, 71],
  [638, 71],
]) {
  c.save();
  c.translate(256, y);
  c.scale(r, r * 1.18);
  for (let k = 0; k < 5; k++) {
    c.fillStyle = ["#dca966", "#882f22", "#f6d7a0", "#18384c", "#a84932"][k];
    c.beginPath();
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16,
        d = (i % 2 ? 0.81 : 1) * (1 - k * 0.13);
      c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    c.closePath();
    c.fill();
  }
  c.restore();
  for (let i = 0; i < 16; i++)
    rosette(
      256 + r * 0.69 * Math.sin((i * Math.PI) / 8),
      y + r * 0.81 * Math.cos((i * Math.PI) / 8),
      r * 0.102,
    );
  rosette(256, y, r * 0.45);
}
export const rug = box(0, 0.018, 0, 2, 0.036, 3, texture(c));
wetSurface(rug.material, true);

import { weave } from "./weave";
import { orders, inside, shapeOf } from "./orders";
const original = c.getImageData(0, 0, 512, 768);
const previews: string[] = [];
function draw(id: number, back: boolean) {
  c.putImageData(original, 0, 0);
  if (!id) return;
  c.fillStyle = back ? "#154f4d" : orders[id].ink;
  c.fillRect(0, 0, 512, 768);
  const colors = [
    "#c75a36",
    "#eab96f",
    "#f9e4bb",
    "#276d70",
    "#242848",
    "#903551",
  ];
  if (id >= 6) weave(c, id);
  else if (id === 2) {
    for (let r = 249; r > 10; r -= 39) {
      c.lineWidth = 4;
      c.strokeStyle = "#f7d396";
      c.beginPath();
      c.arc(256, 384, r, 0, 7);
      c.stroke();
      const n = Math.floor(r / 7);
      for (let k = 0; k < n; k++) {
        const a = (k * 2 * Math.PI) / n;
        rosette(256 + (r - 19) * Math.cos(a), 384 + (r - 19) * Math.sin(a), 18);
      }
    }
    rosette(256, 384, 55);
  } else if (id === 4) {
    for (let y = -32; y < 820; y += 32)
      for (let x = y % 64 ? 32 : 0; x < 560; x += 64) {
        c.save();
        c.translate(x, y);
        c.rotate(Math.PI / 4);
        c.fillStyle =
          colors[
            Math.floor(3 + 2.9 * Math.sin(x * 0.018 + Math.cos(y * 0.021) * 2))
          ];
        c.fillRect(-21, -21, 42, 42);
        c.strokeStyle = "#ffe3ab";
        c.strokeRect(-15, -15, 30, 30);
        c.restore();
      }
  } else {
    const ivory = id === 3;
    for (let y = 0; y <= 768; y += 64)
      for (let x = y % 128 ? 64 : 0; x <= 512; x += 128) {
        c.save();
        c.translate(x, y);
        c.rotate(Math.PI / 4);
        c.strokeStyle = ivory ? "#986e4e" : "#dea463";
        c.lineWidth = ivory ? 7 : 2;
        c.strokeRect(-44, -44, 88, 88);
        c.strokeRect(-37, -37, 74, 74);
        c.restore();
        if (!ivory || y % 128) rosette(x, y, ivory ? 12 : id === 1 ? 39 : 26);
      }
    for (const b of [8, 18, 44, 51]) {
      c.lineWidth = 4;
      c.strokeStyle = ivory ? "#785340" : "#e9b976";
      c.strokeRect(b, b, 512 - 2 * b, 768 - 2 * b);
    }
    if (id === 5)
      for (let y of [177, 384, 591]) {
        c.save();
        c.translate(256, y);
        c.rotate(Math.PI / 4);
        c.fillStyle = back ? "#6a2544" : "#163753";
        c.strokeStyle = "#edcb89";
        c.lineWidth = 9;
        c.fillRect(-80, -80, 160, 160);
        c.strokeRect(-80, -80, 160, 160);
        c.restore();
        rosette(256, y, 83);
      }
  }
  if (shapeOf(id) !== "rectangle") {
    const pixels = c.getImageData(0, 0, 512, 768);
    for (let y = 0; y < 768; y++)
      for (let x = 0; x < 512; x++)
        if (!inside(id, (x + 0.5) / 4 - 64, 96 - (y + 0.5) / 4))
          pixels.data[(y * 512 + x) * 4 + 3] = 0;
    c.putImageData(pixels, 0, 0);
  }
}
const thumb = paint(100, 150);
for (let i = 0; i < orders.length; i++) {
  draw(i, false);
  thumb.clearRect(0, 0, 100, 150);
  thumb.drawImage(c.canvas, 0, 0, 100, 150);
  previews.push(thumb.canvas.toDataURL());
}
draw(5, true);
thumb.drawImage(c.canvas, 0, 0, 100, 150);
previews.push(thumb.canvas.toDataURL());
export { previews };
export function dress(id: number, back: boolean) {
  draw(id, back);
  fringe.visible = shapeOf(id) === "rectangle";
  rug.material.alphaTest = 0.5;
  rug.material.map!.needsUpdate = true;
}
