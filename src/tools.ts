import * as T from "three";
import { box, scene, blade, hand } from "./world";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const black = 0x1b3037,
  metal = 0xb4c8cc;
const kit = [0x3094ba, 0xf6f3e6, 0xdd8822, 0, 0, 0x197870, 0xd96939, 0x27c6ac];
export const rack = kit.map((color, k) => {
  const root = k === 3 ? blade : new T.Group();
  const grip = k === 3 ? hand : hand.clone();
  const base = new T.Vector3(
    [1.24, -1.24, 1.74, 1.18, 1.24, -1.42, 1.76, -1.07][k],
    0.055,
    [1.82, 1.67, 1.16, 1.28, 1.82, 1.09, 2.12, 2.19][k],
  );
  const pad = box(base.x, 0.03, base.z, 0.56, 0.055, 0.39, black);
  if (k === 4) pad.visible = false;
  const rotor = new T.Group(),
    spray = new T.Group();
  if (k !== 3 && k !== 4) {
    scene.add(root);
    root.add(grip, rotor, spray);
    function part(
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: number,
      round = false,
      p = root,
    ) {
      const o = box(0, y, z, w, h, d, c, p, round);
      if (!round) {
        o.geometry = new RoundedBoxGeometry(w, h, d, 2, 0.024);
        o.scale.setScalar(1);
      }
      if (c === metal) o.material.metalness = 0.72;
      return o;
    }
    const shaft = new T.Group();
    root.add(shaft);
    shaft.add(grip);
    shaft.name = "handle";
    shaft.rotation.x = 0.05;
    shaft.position.y = 0.09;
    if (k === 7) {
      part(0.43, 0, 0.31, 0.39, 0.26, color, false, shaft);
      part(0.43, 0, 0.32, 0.14, 0.27, black, false, shaft);
      part(0.21, 0, 0.11, 0.12, 0.11, metal, true, shaft);
      part(0.17, 0, 0.13, 0.06, 0.13, 0xf7c048, true, shaft);
      part(0.73, 0, 0.05, 0.28, 0.05, black, true, shaft);
      grip.children[1].visible = false;
      const stream = part(
        0.088,
        0.069,
        0.034,
        0.214,
        0.034,
        0x55ffe5,
        true,
        spray,
      );
      stream.rotation.x = 0.73;
      stream.material.emissive.setHex(0x168e74);
    } else {
      part(0.83, 0, 0.052, 1.55, 0.052, metal, true, shaft);
      part(1.39, 0, 0.08, 0.44, 0.08, black, true, shaft);
      part(0.84, 0, 0.068, 0.24, 0.068, black, true, shaft);
      if (k < 2) {
        part(0.54, 0, 0.11, 0.3, 0.12, color, false, shaft);
        part(0.27, 0, 0.081, 0.14, 0.081, black, true, shaft);
        if (k === 1) {
          part(0.44, 0.104, 0.14, 0.23, 0.14, 0xf7e6bc, true, shaft);
          part(0.45, 0.104, 0.142, 0.09, 0.142, 0x228591, true, shaft);
        }
        const material = new T.MeshBasicMaterial({
          color: k ? 0xfffcde : 0xbceeff,
          opacity: 0.53,
          transparent: true,
          depthWrite: false,
        });
        for (let n = -12; n <= 12; n++) {
          const ray = new T.Mesh(
            new T.CylinderGeometry(0.003, 0.009, 1, 5),
            material,
          );
          const a = new T.Vector3(0, 0.193, 0.192),
            b = new T.Vector3(n * 0.028, 0.005, 0);
          ray.position.lerpVectors(a, b, 0.5);
          ray.scale.y = a.distanceTo(b);
          ray.quaternion.setFromUnitVectors(
            new T.Vector3(0, 1, 0),
            a.sub(b).normalize(),
          );
          spray.add(ray);
        }
      } else if (k === 2) {
        part(0.055, 0, 0.71, 0.079, 0.71, black, true, rotor);
        part(0.124, 0, 0.68, 0.092, 0.68, color, true);
        part(0.236, 0, 0.33, 0.22, 0.33, metal, true);
        part(0.36, 0, 0.3, 0.052, 0.3, black, true);
        for (let n = 0; n < 22; n++) {
          const bristle = part(
            0.035,
            0,
            0.047,
            0.064,
            0.047,
            0xd9c297,
            true,
            rotor,
          );
          bristle.position.x = 0.345 * Math.cos(n * 0.286);
          bristle.position.z = 0.345 * Math.sin(n * 0.286);
        }
      } else if (k === 5) {
        part(0.05, 0, 0.68, 0.088, 0.154, black);
        part(0.103, 0, 0.62, 0.071, 0.108, metal);
        part(0.19, 0.02, 0.2, 0.16, 0.16, color);
      } else {
        part(0.16, 0, 0.43, 0.31, 0.37, color);
        for (let j = 0; j < 6; j++)
          part(0.064 + j * 0.036, -0.19, 0.34, 0.016, 0.022, black);
        part(0.33, 0, 0.21, 0.035, 0.26, black);
      }
    }
  }
  return { root, grip, base, pad, rotor, spray };
});
export function place(stage: number, held: boolean, focus: boolean) {
  if (stage === 8) stage = 0;
  rack.forEach(({ root, base, pad, grip, spray }, i) => {
    if (i === 4) return;
    if (i === 7 && stage !== 7) {
      root.visible = pad.visible = false;
      return;
    }
    const selected = i === (stage === 4 ? 0 : stage);
    root.visible = focus ? selected : !selected || !held;
    pad.visible = !focus;
    const shaft = root.getObjectByName("handle");
    if (shaft) shaft.rotation.x = focus ? 1.1 : 0.05;
    pad.material.color.set(selected && !held ? 0xffaa37 : black);
    root.position.copy(base);
    root.rotation.set(0, 0, 0);
    grip.visible = selected && focus;
    spray.visible = false;
  });
  return rack[stage === 4 ? 0 : stage];
}

// Add the purchased heads to existing rack models once. Switching gear never
// creates new meshes or alters the dimensions of the player's hands.
const extras: { part: T.Object3D; slot: number }[] = [];
function mount(
  slot: number,
  root: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tint: number,
  round = false,
) {
  const part = box(x, y, z, w, h, d, tint, root, round);
  extras.push({ slot, part });
  return part;
}
const brass = 0xffbe52;
for (const side of [-1, 1]) {
  mount(
    4,
    rack[7].spray,
    side * 0.12,
    0.084,
    0.06,
    0.028,
    0.2,
    0.028,
    0x65ffe7,
    true,
  ).rotation.x = 0.73;
  mount(
    4,
    rack[7].root,
    side * 0.12,
    0.17,
    0.07,
    0.07,
    0.09,
    0.07,
    brass,
    true,
  );
  mount(6, rack[6].root, side * 0.28, 0.14, 0, 0.19, 0.25, 0.31, 0xc85c24);
  mount(6, rack[6].root, side * 0.28, 0.14, -0.16, 0.15, 0.046, 0.036, black);
  mount(8, rack[2].root, side * 0.3, 0.062, 0, 0.43, 0.08, 0.43, black, true);
  mount(
    8,
    rack[2].root,
    side * 0.3,
    0.119,
    0,
    0.39,
    0.065,
    0.39,
    0xf2a338,
    true,
  );
  mount(
    9,
    rack[2].root,
    side * 0.092,
    0.27,
    0.14,
    0.12,
    0.24,
    0.12,
    0x2ca899,
    true,
  );
  mount(10, blade, side * 0.18, 0.061, 0, 0.105, 0.06, 0.079, brass);
  mount(11, rack[0].root, side * 0.21, 0.14, 0.11, 0.12, 0.06, 0.1, brass);
}
mount(11, rack[0].root, 0, 0.16, 0.12, 0.58, 0.04, 0.05, metal);
mount(5, rack[5].root, 0, 0.05, 0, 1.03, 0.065, 0.135, 0x169d95);
mount(3, rack[1].root, 0, 0.15, 0.12, 0.38, 0.062, 0.08, brass);
mount(2, rack[5].root, 0, 0.2, 0.02, 0.24, 0.1, 0.2, black);
export function fitGear(gear: boolean[], stage: number) {
  const rinse = stage === 4 || stage === 8;
  for (const { part, slot } of extras)
    part.visible = gear[slot] && (slot !== 11 || rinse);
  rack[0].spray.scale.x = gear[11] && rinse ? 1.8 : gear[1] ? 1.32 : 1;
  rack[1].spray.scale.x = gear[3] ? 1.4 : 1;
}
