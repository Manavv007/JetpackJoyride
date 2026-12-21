import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const rubber = new T.MeshStandardMaterial({ color: 0x15222a, roughness: 0.72 });
const alloy = new T.MeshStandardMaterial({
  color: 0xc5d1d8,
  roughness: 0.24,
  metalness: 0.9,
});
const gold = new T.MeshStandardMaterial({
  color: 0xf49b26,
  roughness: 0.35,
  metalness: 0.24,
});
const nitrile = new T.MeshStandardMaterial({
  color: 0x184953,
  roughness: 0.44,
});
function add(
  p: T.Object3D,
  g: T.BufferGeometry,
  m: T.Material,
  x: number,
  y: number,
  z: number,
) {
  const o = new T.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
function tube(p: T.Group, m: T.Material, r: number, points: number[][]) {
  const curve = new T.CatmullRomCurve3(
    points.map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  add(p, new T.TubeGeometry(curve, 14, r, 8, false), m, 0, 0, 0);
}
function glove(dir: number) {
  const g = new T.Group();
  g.scale.x = dir;
  add(g, new T.SphereGeometry(1, 18, 12), nitrile, 0.036, 0, 0).scale.set(
    0.042,
    0.066,
    0.047,
  );
  for (let i = 0; i < 4; i++) {
    const y = (i - 1.5) * 0.028;
    tube(g, nitrile, 0.015, [
      [0.044, y, 0.012],
      [0.022, y, 0.038],
      [-0.018, y, 0.036],
      [-0.037, y, -0.006],
      [-0.02, y, -0.023],
    ]);
  }
  tube(g, nitrile, 0.019, [
    [0.043, 0.035, -0.009],
    [0.024, 0.046, -0.043],
    [-0.012, 0.036, -0.043],
    [-0.032, 0.016, -0.02],
  ]);
  const cuff = add(
    g,
    new T.CylinderGeometry(0.056, 0.07, 0.135, 20),
    nitrile,
    0.102,
    0.047,
    0,
  );
  cuff.rotation.z = 2.18;
  for (let k = 0; k < 3; k++) {
    add(
      g,
      new T.TorusGeometry(0.064 + k * 0.001, 0.003, 6, 24),
      rubber,
      0.134 + k * 0.008,
      0.069 + k * 0.005,
      0,
    ).rotation.set(Math.PI / 2, 0, 2.18, "ZXY");
  }
  return g;
}
export function equipment() {
  const tool = new T.Group(),
    hands = new T.Group();
  tool.add(hands);
  add(
    tool,
    new RoundedBoxGeometry(0.69, 0.076, 0.028, 2, 0.008),
    rubber,
    0,
    0.031,
    0,
  );
  add(
    tool,
    new RoundedBoxGeometry(0.7, 0.056, 0.058, 3, 0.011),
    alloy,
    0,
    0.086,
    0,
  );
  for (let i = -3; i <= 3; i++) {
    if (i)
      add(
        tool,
        new T.CylinderGeometry(0.011, 0.011, 0.013, 6),
        rubber,
        i * 0.1,
        0.086,
        0.032,
      ).rotation.x = Math.PI / 2;
  }
  for (const sign of [-1, 1])
    tube(tool, alloy, 0.012, [
      [sign * 0.21, 0.11, 0],
      [sign * 0.16, 0.14, 0],
      [0, 0.23, 0],
    ]);
  for (const [y, h, r, m] of [
    [0.19, 0.19, 0.041, gold],
    [0.97, 1.48, 0.024, alloy],
    [1.49, 0.39, 0.032, rubber],
    [1.29, 0.03, 0.034, gold],
    [1.68, 0.025, 0.033, gold],
  ] as const)
    add(tool, new T.CylinderGeometry(r, r, h, 24), m, 0, y, 0);
  for (const dir of [-1, 1]) {
    const g = glove(dir);
    g.position.y = dir < 0 ? 0.86 : 1.4;
    hands.add(g);
  }
  return { tool, hands };
}

// One deformable crest, one instanced draw call for the foam cap.
export function crest() {
  const group = new T.Group();
  const geo = new T.SphereGeometry(1, 42, 12);
  const pos = geo.getAttribute("position"),
    base = pos.array.slice();
  const mud = add(
    group,
    geo,
    new T.MeshStandardMaterial({ color: 0x845035, roughness: 0.14 }),
    0,
    0,
    0,
  );
  mud.scale.set(0.36, 1, 0.081);
  const foam = new T.InstancedMesh(
    new T.SphereGeometry(1, 7, 5),
    new T.MeshStandardMaterial({ color: 0xffefd5, roughness: 0.18 }),
    144,
  );
  foam.frustumCulled = false;
  group.add(foam);
  const t = new T.Object3D();
  function update(time: number, load: number) {
    const height = (x: number) =>
      (0.043 + 0.042 * load) *
      (0.93 +
        0.16 * Math.sin(19 * x + time * 8) +
        0.09 * Math.cos(43 * x - time * 6));
    for (let i = 0; i < pos.count; i++)
      pos.setY(i, base[i * 3 + 1] * height(base[i * 3]));
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    for (let i = 0; i < foam.count; i++) {
      const x = Math.sin(i * 79.61) * 0.96;
      t.position.set(
        0.35 * x,
        Math.sqrt(1 - x * x) * height(x),
        0.028 * Math.sin(i * 17 + time * 4),
      );
      t.scale.setScalar(
        0.004 + 0.011 * (0.5 + 0.5 * Math.sin(i * 39.3 + time * 2)),
      );
      t.updateMatrix();
      foam.setMatrixAt(i, t.matrix);
    }
    foam.instanceMatrix.needsUpdate = true;
  }
  return { group, update };
}
