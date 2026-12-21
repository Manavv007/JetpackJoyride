import * as T from "three";
import type { Grid } from "./sim/contracts";
export const scene = new T.Scene();
scene.background = new T.Color(0xb3cccc);
export const camera = new T.PerspectiveCamera(58, 1, 0.02, 40);
const hemi = new T.HemisphereLight(0xf3ffff, 0xabb4b5, 1.98);
const sun = new T.DirectionalLight(0xffefd3, 2.15);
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
  teal = 0x106960,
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
function label(text: string, bg: string, fg: string) {
  const c = paint(1024, 256);
  c.fillStyle = bg;
  c.fillRect(0, 0, 1024, 256);
  c.font = "900 142px Arial";
  c.fillStyle = fg;
  c.textAlign = "center";
  c.fillText(text, 512, 177, 964);
  return texture(c);
}
const tile = paint(256);
tile.fillStyle = "#818f8d";
tile.fillRect(0, 0, 256, 256);
tile.fillStyle = "#ced5cd";
tile.fillRect(1, 1, 253, 253);
for (let i = 0; i < 14000; i++) {
  tile.fillStyle = "rgba(60,75,70,.08)";
  tile.fillRect((i * 47) % 256, (i * 13.73) % 256, 2, 2);
}
const floor = texture(tile);
floor.wrapS = floor.wrapT = T.RepeatWrapping;
floor.repeat.set(16, 20);
box(0, -0.06, 0, 8, 0.12, 10, floor);
for (let k = 0; k < 4; k++) {
  const wall = new T.Group();
  scene.add(wall);
  wall.rotation.y = (k * Math.PI) / 2;
  const z = k % 2 ? -4 : -5,
    w = k % 2 ? 10 : 8;
  box(0, 2, z, w, 4, 0.12, 0xe1e4d9, wall);
  box(0, 0.65, z + 0.08, w, 1.3, 0.08, teal, wall);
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
box(0.78, 1, -4.74, 0.06, 2, 0.06, steel);
box(0.78, 1.72, -4.66, 0.34, 0.05, 0.11, amber);
box(0, 0.004, -1.73, 3, 0.01, 0.22, dark);
for (let i = -29; i <= 29; i++)
  box(i * 0.05, 0.011, -1.73, 0.022, 0.01, 0.21, steel);
for (let i of [-1, 1]) {
  box(i * 1.44, 0.003, 0, 0.036, 0.005, 3.7, 0xe8a341);
  for (let k = 0; k < 45; k++)
    box(k * 0.044 - 0.97, 0.013, i * 1.54, 0.035, 0.022, 0.1, 0xcaba93);
}
export function tool() {
  const group = new T.Group();
  scene.add(group);
  box(0, 0.045, 0, 0.68, 0.09, 0.042, 0x17242a, group);
  box(0, 0.105, 0, 0.69, 0.065, 0.065, amber, group);
  for (const i of [-1, 1])
    box(i * 0.25, 0.105, 0.036, 0.028, 0.028, 0.02, dark, group);
  box(0, 0.18, 0, 0.1, 0.16, 0.09, teal, group);
  box(0, 0.9, 0, 0.045, 1.45, 0.045, steel, group, true);
  box(0, 1.53, 0, 0.062, 0.36, 0.062, dark, group, true);
  return group;
}
export const blade = tool();
blade.position.set(1.18, 0.02, 1.28);
export const stand = box(1.18, 0.03, 1.28, 0.75, 0.05, 0.23, dark);
export const glow = new T.PointLight(0xffbc49, 2, 2);
glow.position.set(1.18, 1.2, 1.52);
scene.add(glow);
const c = paint(512, 768);
c.fillStyle = "#0d4163";
c.fillRect(0, 0, 512, 768);
for (const pad of [5, 12, 43, 50, 57]) {
  c.lineWidth = pad === 12 ? 7 : 3;
  c.strokeStyle = "#efbd72";
  c.strokeRect(pad, pad, 512 - pad * 2, 768 - pad * 2);
}
function flower(x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 12; i++) {
    c.rotate(Math.PI / 6);
    c.fillStyle = i % 2 ? "#d96540" : "#f8db9b";
    c.beginPath();
    c.ellipse(0, r * 0.58, r * 0.12, r * 0.42, 0, 0, 7);
    c.fill();
  }
  c.fillStyle = "#20a39a";
  c.beginPath();
  c.arc(0, 0, r * 0.29, 0, 7);
  c.fill();
  c.restore();
}
for (let i = 0; i < 16; i++)
  for (let j = 0; j < 24; j++) {
    if (i === 0 || j === 0 || i === 15 || j === 23)
      flower(27 + i * 30.5, 27 + j * 31, 13);
    else if (i % 2 && j % 2) flower(32 + i * 28, 32 + j * 30, 22);
  }
for (let y of [148, 384, 620]) {
  flower(256, y, y === 384 ? 182 : 90);
  flower(256, y, 52);
}
const clean = c.getImageData(0, 0, 512, 768),
  img = c.createImageData(512, 768),
  map = texture(c);
map.generateMipmaps = false;
map.minFilter = T.LinearFilter;
const rug = box(0, 0.018, 0, 2, 0.036, 3, map);
export function refresh(g: Grid, overlay: boolean) {
  for (let y = 0; y < 768; y++)
    for (let x = 0; x < 512; x++) {
      const p = (y * 512 + x) * 4,
        m = g.slurry[(191 - (y >> 2)) * 128 + (x >> 2)];
      const grain = (((x * 12347) ^ (y * 30931) ^ (x * y * 13)) & 31) - 16;
      const a = Math.min(1, m * 1.36),
        shade =
          grain +
          10 * Math.sin(x * 0.045 + Math.sin(y * 0.07)) +
          6 * Math.cos(y * 0.08 + x * 0.04) +
          (m > 1 ? 39 : 0);
      for (let k = 0; k < 3; k++)
        img.data[p + k] =
          overlay && (!(x % 64) || !(y % 64))
            ? 255
            : (clean.data[p + k] + grain) * (1 - a) +
              ([98, 69, 45][k] + shade) * a;
      img.data[p + 3] = 255;
    }
  c.putImageData(img, 0, 0);
  map.needsUpdate = true;
}
