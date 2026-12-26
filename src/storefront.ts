import * as T from "three";
import { camera, box, label, rug, fringe, scene } from "./world";
import { orders, shapeOf } from "./orders";
import type { Book } from "./business";
const teal = 0x114844,
  oak = 0xaf6437,
  brass = 0xf7b853,
  white = 0xffefcd,
  dark = 0x202f30;
const ball = new T.SphereGeometry(1, 24, 16);
function oval(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
) {
  const m = new T.Mesh(ball, new T.MeshStandardMaterial({ color }));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
}
function bundle(parent: T.Object3D) {
  const g = new T.Group();
  parent.add(g);
  const body = box(0, 0, 0, 0.33, 1.65, 0.33, teal, g, true);
  body.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) {
    for (const [i, c] of [white, brass, white].entries())
      box(
        s * (0.53 + 0.04 * i),
        0,
        0,
        0.339,
        i === 1 ? 0.045 : 0.015,
        0.339,
        c,
        g,
        true,
      ).rotation.z = Math.PI / 2;
    for (let i = 0; i < 8; i++)
      box(
        s * (0.827 + i * 0.001),
        0,
        0,
        0.326 - 0.04 * i,
        0.005,
        0.326 - 0.04 * i,
        i % 2 ? dark : white,
        g,
        true,
      ).rotation.z = Math.PI / 2;
  }
  return { g, body };
}
export function boutique() {
  const room = new T.Scene();
  room.background = new T.Color(0xead3a4);
  room.add(new T.HemisphereLight(0xfff6eb, 0xe7ae8e, 1.65));
  const sun = new T.DirectionalLight(0xffecd3, 2.1);
  sun.position.set(-3, 5, 3);
  room.add(sun);
  const b = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number | T.Texture,
  ) => box(x, y, z, w, h, d, c, room);
  for (let i = -10; i <= 10; i++)
    b(
      i * 0.4,
      -0.035,
      0,
      0.396,
      0.07,
      9,
      [0x945937, 0xae734e, 0xb57b52][Math.abs(i) % 3],
    );
  for (const s of [-1, 1]) {
    b(4 * s, 2, 0, 0.1, 4, 9, teal);
    b(0, 2, 4 * s, 8, 4, 0.1, teal);
    b(s * 2.48, 2, -3.91, 2.6, 3.5, 0.05, 0xa2c4cc).material.emissive.setHex(
      0x66797a,
    );
    for (let i = 0; i < 7; i++) {
      const h = 1 + Math.sin(i * 37) * 0.52;
      b(s * (1.4 + i * 0.36), h / 2, -3.86, 0.36, h, 0.04, 0x739799);
      b(s * (1.4 + i * 0.36), h - 0.22, -3.83, 0.15, 0.18, 0.03, white);
    }
    for (let i = 0; i <= 3; i++)
      b(s * (1.17 + i * 0.88), 2, -3.75, 0.06, 4, 0.12, dark);
    for (let i = 0; i < 4; i++)
      b(s * 2.48, 0.25 + i, -3.74, 2.7, 0.05, 0.12, dark);
    b(s * 1.32, 3, -1.3, 0.016, 2, 0.016, dark);
    box(s * 1.32, 2.47, -1.3, 0.43, 0.19, 0.43, brass, room, true);
    oval(
      room,
      s * 1.32,
      2.39,
      -1.3,
      0.115,
      0.09,
      0.115,
      white,
    ).material.emissive.setHex(0xffc16a);
    box(s * 1.95, 0.31, -1.94, 0.52, 0.62, 0.52, 0xc66439, room, true);
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4;
      const leaf = oval(
        room,
        s * 1.95 + 0.24 * Math.sin(a),
        0.84 + i * 0.035,
        -1.94 + 0.2 * Math.cos(a),
        0.115,
        0.42,
        0.066,
        i % 2 ? 0x367447 : 0x648744,
      );
      leaf.rotation.z = -Math.sin(a) * 0.86;
    }
  }
  b(0, 4, 0, 8, 0.12, 8, white);
  for (let i = -10; i <= 10; i++) b(0.108 * i, 2, -3.87, 0.083, 4, 0.1, oak);
  b(0, 2.56, -3.75, 2.04, 0.58, 0.11, brass);
  b(0, 2.56, -3.68, 2, 0.53, 0.05, label("L O O M", "#103a39", "#ffda92"));
  b(0, 0.5, -0.65, 3.2, 1, 0.68, teal);
  for (let i = -17; i <= 17; i++)
    b(0.09 * i, 0.48, -0.3, 0.026, 0.95, 0.045, 0x22615a);
  b(0, 0.14, -0.26, 3.2, 0.025, 0.04, brass);
  b(0, 1, -0.65, 3.36, 0.09, 0.86, 0xce925f);
  b(
    0,
    0.62,
    -0.24,
    1.26,
    0.32,
    0.04,
    label("RESTORATION", "#103a39", "#ffda92"),
  );
  b(-1.28, 1.1, -0.55, 0.4, 0.12, 0.33, dark);
  b(
    -1.28,
    1.26,
    -0.57,
    0.38,
    0.24,
    0.06,
    label("BAY  01", "#172126", "#ffd791"),
  ).rotation.x = -0.27;
  box(1.28, 1.08, -0.45, 0.22, 0.07, 0.22, dark, room, true);
  oval(room, 1.28, 1.12, -0.45, 0.09, 0.07, 0.09, brass);
  b(1.28, 1.21, -0.45, 0.052, 0.03, 0.052, brass);
  for (const x of [2.02, 3.88]) b(x, 1.38, -0.55, 0.07, 2.76, 0.72, dark);
  for (let i = 0; i < 5; i++)
    b(2.95, 0.18 + 0.57 * i, -0.55, 1.92, 0.074, 0.75, oak);
  b(
    2.95,
    2.68,
    -0.53,
    1.8,
    0.38,
    0.07,
    label("PICKUP  /  01", "#103a39", "#ffda92"),
  );
  const packageRoll = bundle(room),
    shelves = [bundle(room), bundle(room), bundle(room)];
  packageRoll.g.position.set(0.05, 1.22, -0.56);
  shelves.forEach((r, i) => r.g.position.set(2.95, 1.51 - i * 0.57, -0.54));
  for (let i = 0; i < 3; i++) {
    const r = bundle(room);
    r.g.position.set(-3.48 + i * 0.56, 0.85, -0.83);
    r.g.rotation.z = 1.54;
    r.body.material.color.setHex([0x934530, 0x255579, 0xbb8740][i]);
  }
  const guest = new T.Group();
  room.add(guest);
  const head = new T.Group();
  guest.add(head);
  head.position.y = 1.59;
  const skin = 0xbd784f,
    hair = 0x28191a;
  const coat = oval(guest, 0, 1.06, 0, 0.314, 0.38, 0.19, teal);
  const neck = oval(guest, 0, 1.405, 0, 0.089, 0.125, 0.089, skin);
  const face = oval(head, 0, 0, 0, 0.164, 0.206, 0.16, skin);
  oval(head, 0, 0.116, -0.042, 0.181, 0.138, 0.17, hair);
  const bun = oval(head, 0.02, 0.226, -0.109, 0.1, 0.1, 0.1, hair);
  const specs = new T.Group();
  head.add(specs);
  box(0, 0.016, 0.163, 0.055, 0.009, 0.012, dark, specs);
  const nose = oval(head, 0, -0.028, 0.161, 0.024, 0.033, 0.024, skin);
  const mouth = oval(head, 0, -0.082, 0.147, 0.044, 0.009, 0.009, 0x6e302c);
  const sleeves: ReturnType<typeof oval>[] = [],
    ears: ReturnType<typeof oval>[] = [],
    legs: ReturnType<typeof oval>[] = [],
    eyes: ReturnType<typeof oval>[] = [];
  for (const s of [-1, 1]) {
    legs.push(oval(guest, s * 0.104, 0.46, 0, 0.096, 0.48, 0.12, dark));
    sleeves.push(
      oval(guest, s * 0.293, 1.03, 0.033, 0.091, 0.315, 0.102, teal),
    );
    oval(
      guest,
      s * 0.082,
      1.345,
      0.117,
      0.044,
      0.115,
      0.034,
      white,
    ).rotation.z = -s * 0.75;
    ears.push(oval(head, s * 0.157, -0.013, 0, 0.033, 0.05, 0.03, skin));
    oval(head, s * 0.147, 0.075, -0.02, 0.031, 0.095, 0.083, hair);
    oval(head, s * 0.063, 0.055, 0.148, 0.038, 0.009, 0.009, hair).rotation.z =
      s * -0.13;
    eyes.push(
      oval(head, s * 0.062, 0.009, 0.15, 0.017, 0.021, 0.011, 0x211b1a),
    );
    oval(head, s * 0.062 - 0.004, 0.016, 0.161, 0.004, 0.004, 0.003, white);
    const rim = new T.Mesh(
      new T.TorusGeometry(0.047, 0.005, 6, 24),
      new T.MeshStandardMaterial({ color: dark }),
    );
    rim.position.set(s * 0.064, 0.008, 0.166);
    specs.add(rim);
  }
  for (let i = 0; i < 3; i++)
    oval(guest, 0, 1.29 - 0.088 * i, 0.185, 0.011, 0.011, 0.011, brass);
  // Keep the waiting line behind the counter, clear of the player's walkway.
  const line = [-1, 1].map((side, i) => {
    const person = guest.clone(true);
    room.add(person);
    const cloth: T.MeshStandardMaterial[] = [],
      complexion: T.MeshStandardMaterial[] = [];
    person.traverse((m) => {
      if (!(m instanceof T.Mesh)) return;
      const c = m.material.color.getHex();
      if (c === skin || c === teal) {
        m.material = m.material.clone();
        (c === skin ? complexion : cloth).push(m.material);
      }
    });
    const parcel = bundle(person);
    parcel.g.scale.setScalar(0.52);
    parcel.g.position.set(0, 1.27, 0.23);
    parcel.g.rotation.z = side * 0.23;
    for (const sign of [-1, 1]) {
      const height = 1.23 + sign * side * 0.05;
      const arm = oval(
        person,
        sign * 0.247,
        height - 0.113,
        0.164,
        0.064,
        0.197,
        0.068,
        teal,
      );
      arm.rotation.x = 0.83;
      cloth.push(arm.material);
      complexion.push(
        oval(person, sign * 0.236, height, 0.307, 0.056, 0.071, 0.052, skin)
          .material,
      );
      for (let j = 0; j < 3; j++)
        complexion.push(
          oval(
            person,
            sign * (0.208 + 0.026 * j),
            height + 0.046,
            0.31,
            0.015,
            0.04,
            0.018,
            skin,
          ).material,
        );
    }
    const faceGroup = person.children[0];
    let last = -1,
      joined = 0;
    return (visit: number, id: number, time: number, still: boolean) => {
      const n = visit % 8;
      if (visit !== last) {
        joined = last < 0 ? time - 1 : time;
        last = visit;
        cloth.forEach((m) =>
          m.color.setHex(
            [
              0xc35730, 0x394467, 0x146268, 0xcc8633, 0x81394f, 0x303b44,
              0x447045, 0x546da3,
            ][n],
          ),
        );
        complexion.forEach((m) =>
          m.color.setHex(
            [
              0xbc7046, 0x804633, 0xd39671, 0xdca275, 0xb66949, 0x774130,
              0xa95e39, 0xe6b08a,
            ][n],
          ),
        );
        faceGroup.children[head.children.indexOf(specs)].visible = n % 3 !== 0;
        faceGroup.children[head.children.indexOf(bun)].visible = n % 2 === 0;
        parcel.body.material.color.set(orders[id].ink);
        person.scale.y = 0.99 + 0.038 * (n % 3);
      }
      const sway = still ? 0 : Math.sin(time * 1.65 + i * 3);
      const entering = still ? 0 : Math.max(0, 1 - (time - joined) * 1.4);
      person.position.set(
        side * (0.98 + 0.028 * sway + 0.38 * entering),
        0.045,
        -2.01 - i * 0.46 - entering * 0.91,
      );
      person.rotation.y = -side * 0.38;
      faceGroup.rotation.y = sway * 0.18;
      faceGroup.rotation.x = 0.04 * sway;
    };
  });
  let lobbyTime = 0;
  let previous = "",
    age = 0;
  return {
    room,
    tick(book: Book, id: number, dt: number, still: boolean, vacant = false) {
      const p = book.phase,
        who = book.visit % 8;
      lobbyTime += dt;
      const offset = book.visit > book.sequence ? 2 : 1;
      for (let i = 0; i < 2; i++) {
        const v = book.sequence + offset + i;
        line[v % 2](
          v,
          (book.nextRug + offset + i) % orders.length,
          lobbyTime,
          still,
        );
      }
      if (previous !== p + who) {
        previous = p + who;
        age = 0;
        for (const m of [face, nose, neck, ...ears])
          m.material.color.setHex(
            [
              0xbc7046, 0x804633, 0xd39671, 0xdca275, 0xb66949, 0x774130,
              0xa95e39, 0xe6b08a,
            ][who],
          );
        for (const m of [coat, ...sleeves])
          m.material.color.setHex(
            [
              0xc35730, 0x394467, 0x146268, 0xcc8633, 0x81394f, 0x303b44,
              0x447045, 0x546da3,
            ][who],
          );
        specs.visible = who % 3 !== 0;
        bun.visible = who % 2 === 0;
        packageRoll.body.material.color.set(orders[id].ink);
      }
      age += dt;
      const leaving = p === "lost" || p === "paid",
        arriving =
          p === "visit" ||
          p === "pickup" ||
          (p === "quote" && book.visit > book.sequence);
      const f = still
        ? leaving
          ? 1
          : 0
        : leaving
          ? Math.min(1, age * 0.78)
          : arriving
            ? Math.max(0, 1 - age * 0.78)
            : 0;
      guest.visible = !vacant && p !== "store" && p !== "stored" && f < 1;
      guest.position.set(
        leaving ? -f * 1.8 : f * (who % 2 ? 1 : -1) * 0.98,
        0.08 + (still ? 0 : Math.sin(age * 12) * f * 0.032),
        -1.36 - f * (leaving ? 1.8 : 0.7 + (who % 2) * 0.46),
      );
      guest.rotation.y = leaving ? -2.44 : (who % 2 ? -0.63 : 0.63) * f;
      legs.forEach(
        (m, i) => (m.rotation.x = (i ? 1 : -1) * Math.sin(age * 10) * f),
      );
      head.rotation.y = still ? 0 : Math.sin(age * 1.7) * 0.09;
      head.rotation.x = still ? 0 : Math.sin(age * 3) * 0.04;
      mouth.scale.y =
        !still && age < 1.6 && !arriving
          ? 0.01 + 0.008 * Math.sin(age * 23)
          : 0.008;
      for (const eye of eyes)
        eye.scale.y = !still && age % 3.8 > 3.68 ? 0.002 : 0.021;
      shelves.forEach((r, i) => {
        const ticket = book.shelf[i];
        r.g.visible = !!ticket;
        if (ticket) r.body.material.color.set(orders[ticket.id].ink);
      });
      const carry = packageRoll.g;
      carry.visible = !vacant && p !== "stored" && f < 1;
      if (p === "store") {
        carry.position
          .set(0, -0.52, -0.82)
          .applyQuaternion(camera.quaternion)
          .add(camera.position);
        carry.quaternion.copy(camera.quaternion);
      } else {
        const approach = p === "visit" || leaving ? Math.min(1, f * 4) : 0;
        carry.rotation.set(0, approach * guest.rotation.y, 0);
        carry.position.set(
          0.05 + guest.position.x,
          1.177 + approach * 0.17,
          -0.56 - approach * 0.47 - 1.8 * f,
        );
        if (p === "pickup") carry.position.set(0.05, 1.177, -0.56);
      }
      carry.scale.setScalar(p === "store" ? 1 : 0.78);
    },
  };
}
// Follow the length of the fabric from the near fringe into a tightening spiral.
const sheet = new T.PlaneGeometry(2, 3, 2, 320);
const curl = new T.Mesh(sheet, rug.material);
curl.frustumCulled = false;
curl.visible = false;
curl.receiveShadow = true;
scene.add(curl);
const grip = new T.Group();
scene.add(grip);
grip.visible = false;
for (const s of [-1, 1]) {
  oval(grip, 0.68 * s, 0.055, 0.1, 0.09, 0.048, 0.131, teal);
  oval(grip, 0.592 * s, 0.06, 0.08, 0.037, 0.034, 0.066, teal);
  for (let i = 0; i < 4; i++)
    oval(
      grip,
      s * (0.622 + i * 0.037),
      0.036,
      -0.011,
      0.021,
      0.031,
      0.079 - i * 0.005,
      teal,
    );
  oval(grip, 0.76 * s, 0.12, 0.41, 0.081, 0.082, 0.31, 0x344656).rotation.y =
    s * 0.26;
}
export function rollSheet(amount: number | null, id: number) {
  rug.visible = amount === null;
  fringe.visible = amount === null && shapeOf(id) === "rectangle";
  curl.visible = grip.visible = amount !== null;
  if (amount === null) return;
  const edge = amount * 3,
    R = Math.sqrt(0.046 ** 2 + ((3 - edge) * 0.017) / Math.PI);
  grip.position.set(0, 0.036 + 2 * R, 1.5 - edge);
  const pos = sheet.attributes.position,
    uv = sheet.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const len = uv.getY(i) * 3,
      extra = Math.max(0, len - edge);
    const radius = Math.sqrt(
      Math.max(0.001, R * R - (extra * 0.017) / Math.PI),
    );
    const a = (2 * extra) / (radius + R);
    pos.setXYZ(
      i,
      pos.getX(i),
      0.036 + R - radius * Math.cos(a),
      1.5 - Math.min(edge, len) - radius * Math.sin(a),
    );
  }
  pos.needsUpdate = true;
  sheet.computeVertexNormals();
}
