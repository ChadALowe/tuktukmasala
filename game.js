import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const $ = (id) => document.getElementById(id),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(60, 1, 0.06, 210),
  renderer = new T.WebGLRenderer({ canvas: $("view"), antialias: true }),
  PI = Math.PI,
  { sin, cos, abs, min, max, round, hypot } = Math;
let seed = 121,
  rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  pick = (a) => a[Math.floor(rand() * a.length)],
  clamp = (v, a, b) => min(b, max(a, v));
onresize = () => {
  renderer.setPixelRatio(
    min(
      devicePixelRatio,
      [0.66, 1, 1.45, 2][Number(localStorage.malalaQuality ?? 2)],
    ),
  );
  renderer.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
};
onresize();
scene.background = new T.Color(0x86d6fa);
scene.fog = new T.FogExp2(0xffebcb, 0.012);
let sun = new T.DirectionalLight(0xffebc0, 2.05),
  sky = new T.HemisphereLight(0xfffaff, 0xe9c3aa, 1.85);
sun.position.set(-35, 65, 28);
scene.add(sun, sky);
const green = 0x00785b,
  yellow = 0xffb410,
  black = 0x142231,
  white = 0xfff1cb,
  red = 0xdb3525,
  metal = 0xb6c4c5,
  glass = 0x204053,
  wood = 0x91452a,
  colors = [
    0xec7146, 0x239f99, 0xf9bb42, 0xe4547c, 0x3569aa, 0x833e93, 0xfff0d2,
  ],
  walls = [0xe89366, 0x52c5b4, 0xe6b84f, 0xf69690, 0x93bcd4, 0xffdfab],
  cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(0.5, 10, 7),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  mats = new Map();
function add(p, o, x = 0, y = 0, z = 0) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function group(p = scene, ...a) {
  return add(p, new T.Group(), ...a);
}
function mat(c) {
  if (c.isMaterial) return c;
  if (!mats.has(c))
    mats.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        roughness: 0.83,
        flatShading: true,
      }),
    );
  return mats.get(c);
}
function box(p, c, x, y, z, w, h, d, g = cube) {
  let o = add(p, new T.Mesh(g, mat(c)), x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function orb(...a) {
  return box(...a, ball);
}
function cyl(p, c, x, y, z, w, h, d = w) {
  return box(p, c, x, y, z, w, h, d, tube);
}
let mergedMat = new T.MeshLambertMaterial({
  vertexColors: true,
  flatShading: true,
});
function bake(p) {
  let a = [];
  for (let o of [...p.children])
    if (o.isMesh && !o.material.map && !o.material.transparent) {
      o.updateMatrix();
      let g = o.geometry.clone().applyMatrix4(o.matrix),
        c = o.material.color,
        arr = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < arr.length; i += 3) c.toArray(arr, i);
      if (!g.attributes.color)
        g.setAttribute("color", new T.BufferAttribute(arr, 3));
      a.push(g);
      p.remove(o);
    }
  if (a.length) add(p, new T.Mesh(mergeGeometries(a), mergedMat));
}
const signs = {};
function sign(p, s, x, y, z, w, h, bg = "#12413d", fg = "#fff2ba") {
  let key = s + bg + fg + w + h;
  if (!signs[key]) {
    let a = document.createElement("canvas");
    a.width = 512;
    a.height = round((512 * h) / w);
    let c = a.getContext("2d");
    c.fillStyle = bg;
    c.fillRect(0, 0, 512, a.height);
    c.strokeStyle = c.fillStyle = fg;
    c.lineWidth = 5;
    c.strokeRect(6, 6, 500, a.height - 12);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "900 " + a.height * 0.64 + "px Arial";
    c.fillText(s, 256, a.height * 0.54, 470);
    let t = new T.CanvasTexture(a);
    t.colorSpace = T.SRGBColorSpace;
    signs[key] = new T.MeshBasicMaterial({ map: t });
  }
  return box(p, signs[key], x, y, z, w, h, 1, new T.PlaneGeometry());
}
let shadowMat = new T.MeshBasicMaterial({
  color: 0x211929,
  transparent: true,
  opacity: 0.31,
  depthWrite: false,
});
function shade(p, w, d) {
  orb(p, shadowMat, 0, 0.028, 0, w, 0.016, d);
}
function wheel(p, x, z, r = 0.55) {
  let g = group(p, x, r / 2, z);
  for (let [c, w, h] of [
    [0x111420, r, 0.21],
    [metal, r * 0.61, 0.225],
    [black, r * 0.32, 0.24],
  ])
    cyl(g, c, 0, 0, 0, w, h).rotation.z = PI / 2;
  bake(g);
  return g;
}
function person(p, i = 0) {
  let g = group(p),
    body = group(g),
    skin = pick([0x914725, 0xaf6036, 0x753b27, 0xc47d51]),
    shirt = i ? pick(colors) : 0x19acbb;
  let top = box(body, shirt, 0, 1, 0, 0.49, 0.61, 0.31);
  orb(body, skin, 0, 1.53, 0, 0.405, 0.475, 0.39);
  orb(body, 0x251d22, 0, 1.69, 0.023, 0.435, 0.24, 0.41);
  for (let s of [-1, 1]) {
    orb(body, black, s * 0.08, 1.54, -0.18, 0.043, 0.045, 0.04);
    orb(body, skin, s * 0.195, 1.49, 0, 0.073, 0.12, 0.1);
  }
  let legs = [],
    arms = [];
  for (let s of [-1, 1]) {
    let leg = group(body, s * 0.12, 0.75, 0);
    box(leg, pickLeg(i), 0, -0.18, 0, 0.19, 0.36, 0.24);
    box(leg, black, 0, -0.69, -0.035, 0.2, 0.11, 0.32);
    leg.knee = group(leg, 0, -0.35, 0);
    leg.shin = box(leg.knee, pickLeg(i), 0, -0.157, 0, 0.177, 0.342, 0.206);
    leg.knee.add(leg.children[1]);
    leg.knee.children[1].position.y += 0.35;
    if (i) {
      bake(leg);
      bake(leg.knee);
    }
    legs.push(leg);
    let a = group(body, s * 0.304, 1.24, 0);
    box(a, shirt, 0, -0.126, 0, 0.15, 0.28, 0.24);
    a.elbow = group(a, 0, -0.258, 0);
    a.lower = box(a.elbow, skin, 0, -0.15, 0, 0.133, 0.31, 0.153);
    a.hand = orb(a.elbow, skin, 0, -0.321, 0, 0.135, 0.161, 0.156);
    if (i) bake(a.elbow);
    if (i) bake(a);
    arms.push(a);
  }
  if (i % 3 === 1) {
    cyl(body, shirt, 0, 0.61, 0, 0.6, 0.88, 0.47);
    box(body, yellow, 0, 1, -0.182, 0.13, 0.81, 0.05).rotation.z = 0.55;
    orb(body, black, 0, 1.53, 0.18, 0.36, 0.44, 0.25);
  }
  if (i % 5 === 2) {
    orb(body, i ? pick(colors) : yellow, 0, 1.745, 0, 0.49, 0.25, 0.46);
    if (!i) box(body, yellow, 0, 1.72, -0.21, 0.4, 0.05, 0.23);
  }
  if (i) bake(body);
  shade(g, 0.82, 0.62);
  g.walk = (v, t, carry) => {
    legs.forEach((l, j) => {
      l.rotation.x = sin(t * 10 + j * PI) * v * 0.57;
      l.knee.rotation.x = -v * 0.77 * max(0, sin(t * 10 + j * PI - 0.83));
      arms[j].elbow.rotation.x = carry ? 0.57 : 0.18 + v * 0.26;
      arms[j].rotation.x = carry ? 1.19 : -l.rotation.x;
    });
    body.position.y = abs(sin(t * 10)) * v * 0.045;
  };
  g.legs = legs;
  g.arms = arms;
  g.top = top;
  return g;
}
function pickLeg(i) {
  return [black, 0x3b485c, 0xb28e5c][i % 3];
}
function auto(p, main = false) {
  let g = group(p),
    b = group(g),
    paint = main ? green : pick(colors);
  shade(g, 2.5, 3.6);
  wheel(g, 0, -1.12, 0.68);
  for (let s of [-1, 1]) wheel(g, 0.84 * s, 0.94, 0.68);
  box(b, black, 0, 0.46, 0, 1.73, 0.25, 2.82);
  box(b, paint, 0, 0.81, 0.84, 1.91, 0.73, 1.29);
  box(b, paint, 0, 0.83, -1.08, 1.69, 0.79, 0.78);
  box(b, yellow, 0, 1.21, -1.1, 1.72, 0.23, 0.78);
  box(b, glass, 0, 1.65, -1.31, 1.56, 0.76, 0.05).rotation.x = 0.16;
  box(b, black, 0, 1, 0.22, 1.4, 0.6, 0.24);
  box(b, black, 0, 1.64, 1.27, 1.82, 1, 0.22);
  box(b, 0x172830, 0, 2.1, 0.1, 1.99, 0.24, 2.91);
  box(b, yellow, 0, 2.04, 0.09, 2.03, 0.08, 2.97);
  orb(b, black, 0, 2.19, 0.1, 2, 0.23, 2.94);
  box(b, 0x070e17, 0, 1.66, 1.39, 1.29, 0.55, 0.04);
  box(b, 0x39616b, 0, 1.66, 1.42, 1.18, 0.45, 0.03);
  for (let s of [-1, 1]) {
    box(b, yellow, 0.82 * s, 1.62, -1.27, 0.09, 0.87, 0.09).rotation.x = 0.16;
    box(b, metal, 0.93 * s, 1.59, 0.46, 0.05, 0.93, 0.05);
    box(b, metal, s, 1.65, -1.1, 0.46, 0.035, 0.035);
    orb(b, black, 1.21 * s, 1.72, -1.1, 0.23, 0.32, 0.15);
    orb(b, white, 0.59 * s, 0.91, -1.47, 0.31, 0.31, 0.095);
    box(b, black, 0.77 * s, 0.81, 1.5, 0.255, 0.44, 0.08);
    for (let i = 0; i < 3; i++)
      box(
        b,
        [white, 0xff1710, yellow][i],
        0.77 * s,
        0.68 + i * 0.13,
        1.556,
        0.19,
        0.108,
        0.05,
      );
    box(b, yellow, 0.93 * s, 1.5, 1.32, 0.045, 1, 0.06);
    for (let i = 0; i < 6; i++)
      orb(
        b,
        i % 2 ? red : yellow,
        s * (0.78 - i * 0.058),
        1.96 - i * 0.11,
        1.46,
        0.098,
        0.116,
        0.09,
      );
    box(b, metal, s * 0.94, 0.46, 0, 0.06, 0.065, 2.92);
  }
  box(b, metal, 0, 0.43, 1.55, 1.99, 0.09, 0.11);
  box(b, yellow, 0, 1.115, 1.493, 1.92, 0.066, 0.04);
  sign(
    b,
    "HORN  OK  PLEASE",
    0,
    0.898,
    1.515,
    1.18,
    0.26,
    "#006749",
    "#fff4be",
  );
  sign(b, "MP  04  786", 0, 0.596, 1.52, 0.76, 0.202, "#ffb712", "#171a21");
  if (main) sign(b, "★  MALALA  ★", 0, 2.105, 1.57, 1.29, 0.235, "#bd2923");
  bake(b);
  g.body = b;
  return g;
}

let shops = [],
  homes = [],
  hazards = [],
  actors = [],
  roads = [-84, -42, 0, 42, 84],
  ground = group(),
  labels = [
    "MANGO BAR",
    "चाय • CHAI",
    "BOMBAY TEXTILES",
    "SPICE MART",
    "RAJ MOTORS",
    "SWEET HOUSE",
    "फल • FRUIT",
    "BOLLYWOOD",
    "NIMBU SODA",
    "KIRANA STORE",
  ],
  restaurants = [
    "CURRY PALACE",
    "TANDOOR CLUB",
    "MASALA HOUSE",
    "CHAI & CHAAT",
    "BIRYANI BROS",
  ];
const asphalt = new T.MeshStandardMaterial({
  color: 0x56555c,
  roughness: 0.96,
});
box(ground, asphalt, 0, -0.16, 0, 2300, 0.32, 2300);
for (let a of roads)
  for (let k = -1; k <= 1; k += 2) {
    let g = group(ground);
    g.rotation.y = k === 1 ? 0 : PI / 2;
    for (let i = -88; i <= 88; i += 4)
      if (abs(i - round(i / 42) * 42) > 6)
        box(g, white, a, 0.008, i, 0.104, 0.012, 1.91);
    for (let s of [-1, 1])
      box(g, 0xffce63, a + s * 5.61, 0.009, 0, 0.096, 0.01, 184);
    bake(g);
  }
function tree(g, x, z) {
  cyl(g, wood, x, 2, z, 0.32, 4);
  for (let j = 0; j < 5; j++)
    orb(
      g,
      pick([0x4c9635, 0x78ac32, 0x24794b]),
      x + sin(j * 4) * 1.12,
      4 + rand() * 2,
      z + cos(j * 4),
      3.1,
      3.42,
      3,
    );
}
const blocks = [];
function block(x, z) {
  let root = group(scene, x, 0, z);
  box(root, 0xc4ada1, 0, 0.072, 0, 30, 0.145, 30);
  for (let i = 0; i < 4; i++) {
    let g = group(root);
    g.rotation.y = (i * PI) / 2;
    for (let j = -1; j <= 1; j++) {
      let f = group(g, 8.55 * j, 0, 12.86),
        h = 7 + 3.1 * Math.floor(rand() * 4),
        wall = pick(walls),
        trim = pick([0x864134, 0x145557, 0x39415e, 0x976538]),
        id =
          x === -21 && z === -21 && i === 1 && j === -1
            ? 0
            : i === 0 && j === 0 && abs(x) === 63 && abs(z) === 63
              ? 1 + Number(x > 0) + 2 * Number(z > 0)
              : -1;
      let pos = {
        x: x + round(cos((i * PI) / 2) * 8.55 * j + sin((i * PI) / 2) * 13.55),
        z: z + round(cos((i * PI) / 2) * 13.55 - sin((i * PI) / 2) * 8.55 * j),
        name: id >= 0 ? restaurants[id] : pick(labels),
        rot: (i * PI) / 2,
      };
      if (id >= 0) shops[id] = pos;
      else homes.push(pos);
      box(f, wall, 0, h / 2, -3.5, 8.5, h, 7);
      box(f, white, 0, h, -3.5, 8.65, 0.29, 7.3);
      box(f, wall, 0, h + 0.35, -0.1, 8.46, 0.67, 0.19);
      if (rand() < 0.46) cyl(f, black, 0, h + 1, -2, 2.13, 2);
      for (let k = 5.36; k < h; k += 3.1) {
        for (let s of [-1, 1]) {
          box(f, trim, s * 2, k, 0, 1.95, 1.98, 0.12);
          box(f, glass, s * 2, k, 0.08, 1.72, 1.72, 0.08);
          box(f, white, s * 2, k, 0.13, 0.075, 1.73, 0.06);
          box(f, white, s * 2, k + 1.06, 0.16, 2.34, 0.13, 0.63);
        }
        box(f, white, 0, k - 1.1, 0.25, 8.54, 0.19, 1);
        if (rand() < 0.7) {
          for (let l = -4; l <= 4; l += 0.5)
            box(f, trim, l, k - 0.6, 0.7, 0.046, 0.96, 0.05);
          box(f, trim, 0, k - 0.16, 0.71, 8.35, 0.065, 0.09);
          for (let l = -3; l < 4; l += 2)
            if (rand() < 0.5)
              box(f, pick(colors), l, k - 0.64, 0.78, 1.2, 1.04, 0.04);
        }
      }
      box(f, trim, 0, 1.62, 0.03, 7.58, 3.24, 0.09);
      for (let s of [-1, 1]) {
        box(f, glass, s * 2.36, 1.52, 0.09, 2.48, 2.39, 0.09);
        box(f, white, s * 2.36, 1.52, 0.15, 0.06, 2.39, 0.03);
      }
      box(f, wood, 0, 1.32, 0.1, 1.8, 2.64, 0.15);
      box(f, black, 0, 1.49, 0.2, 1.55, 2.22, 0.06);
      let accent = id >= 0 ? red : pick(colors);
      for (let l = 0; l < 14; l++) {
        box(
          f,
          l % 2 ? accent : white,
          (l - 6.5) * 0.57,
          2.89,
          0.79,
          0.57,
          0.09,
          1.65,
        ).rotation.x = 0.29;
        box(
          f,
          l % 2 ? accent : white,
          (l - 6.5) * 0.57,
          2.55,
          1.56,
          0.57,
          0.29,
          0.065,
        );
      }
      sign(
        f,
        pos.name,
        0,
        3.71,
        0.22,
        7.88,
        1.16,
        id >= 0
          ? "#d43120"
          : pick(["#13645d", "#ac3633", "#243057", "#b34515"]),
      );
      if (id >= 0 || rand() < 0.42) {
        for (let s of [-1, 1]) {
          box(f, wood, s * 2.5, 0.58, 0.75, 2, 0.88, 1);
          for (let l = 0; l < 8; l++)
            orb(
              f,
              s === 1 ? yellow : red,
              s * 2.5 + rand() * 1.6 - 0.8,
              1.1,
              0.5 + rand() * 0.53,
              0.37,
              0.32,
              0.35,
            );
        }
      }
    }
    for (let l = -14; l <= 14; l++)
      box(g, l % 2 ? black : yellow, l, 0.09, 14.96, 1, 0.195, 0.21);
    tree(g, 12.62, 13.89);
    cyl(g, black, -11, 3.85, 14.24, 0.13, 7.7);
    for (let l = 0; l < 3; l++) {
      let points = [];
      for (let m = 0; m <= 12; m++)
        points.push(
          new T.Vector3(
            -11 + m * 3.5,
            7.52 - sin((m / 12) * PI) * (1 + l * 0.55),
            14.26 - l * 0.24,
          ),
        );
      g.add(
        new T.Line(
          new T.BufferGeometry().setFromPoints(points),
          new T.LineBasicMaterial({ color: black }),
        ),
      );
    }
    for (let f of g.children) if (f.isGroup) bake(f);
    for (let f of [...g.children])
      if (f.isGroup) {
        for (let o of [...f.children])
          if (o.material === mergedMat) {
            o.geometry.translate(f.position.x, 0, f.position.z);
            g.add(o);
          }
      }
    bake(g);
  }
  bake(root);
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    o.matrixAutoUpdate = false;
    o.matrixWorldAutoUpdate = false;
  });
  blocks.push(root);
}
// Consolidate static architecture without losing vertex colours
for (let x of [-63, -21, 21, 63]) for (let z of [-63, -21, 21, 63]) block(x, z);
for (let i = 0; i < 4; i++) {
  let g = group();
  g.rotation.y = (i * PI) / 2;

  bake(g);
  for (let j = 0; j < 13; j++)
    orb(g, white, rand() * 180 - 90, 20 + rand() * 18, -105, 18, 4, 9);
}
for (let x of roads)
  for (let z of roads.slice(1))
    for (let s of [0, 1]) {
      let bump = rand() < 0.52,
        g = group(scene, ...(s ? [z - 21, 0.012, x] : [x, 0.012, z - 21]));
      g.rotation.y = (s * PI) / 2;
      if (bump) {
        for (let j = -5; j <= 5; j++)
          box(g, j % 2 ? yellow : black, j, 0.055, 0, 1, 0.115, 0.94);
      } else {
        g.position[s ? "z" : "x"] += pick([-2, 2]);
        cyl(g, 0x302933, 0, 0, 0, 2.3, 0.027, 1.6);
        cyl(g, 0x403a39, 0, 0.02, 0, 1.82, 0.025, 1.3);
      }
      bake(g);
      hazards.push({ ...g.position, bump, s });
    }
function cow() {
  let g = group();
  box(g, white, 0, 0.98, 0, 0.74, 0.81, 1.7);
  orb(g, wood, 0, 1.19, -0.93, 0.7, 0.85, 0.71);
  box(g, white, 0, 1, -1.27, 0.49, 0.32, 0.31);
  for (let s of [-1, 1]) {
    for (let j of [-1, 1])
      box(g, white, s * 0.24, 0.42, 0.62 * j, 0.17, 0.84, 0.19);
    cyl(g, black, s * 0.26, 1.65, -0.93, 0.092, 0.43).rotation.z = -s * 0.42;
    orb(g, black, 0.21 * s, 1.31, -1.21, 0.09, 0.09, 0.09);
    orb(g, wood, 0.41 * s, 1.37, -0.94, 0.4, 0.16, 0.23);
  }
  shade(g, 1.4, 2.58);
  bake(g);
  return g;
}
function car(i) {
  let special = specialistVehicle(i);
  if (special) return special;
  if (i % 4 === 1) return auto(scene);
  let g = group(),
    c = pick(colors);
  if (i % 4 === 2) {
    wheel(g, 0, -0.65);
    wheel(g, 0, 0.65);
    box(g, c, 0, 0.57, 0, 0.47, 0.54, 1.48);
    let rider = person(g, i);
    rider.scale.setScalar(0.84);
    rider.position.y = 0.34;
    rider.walk(0, 0, true);
  } else {
    for (let s of [-1, 1])
      for (let j of [-1, 1]) wheel(g, s * 0.88, j * 1.24, 0.71);
    box(g, c, 0, 0.76, 0, 1.88, 0.83, 3.91);
    box(g, glass, 0, 1.39, 0.18, 1.68, 0.64, 2.35);
    box(g, c, 0, 1.75, 0.18, 1.72, 0.14, 2.4);
    for (let s of [-1, 1])
      for (let j of [-1, 1])
        box(g, j > 0 ? red : white, s * 0.61, 0.87, j * 1.97, 0.46, 0.21, 0.05);
  }
  shade(g, 2, 4);
  bake(g);
  return g;
}
for (let i = 0; i < 100; i++) {
  let type = i < 25 ? "car" : i < 94 ? "walk" : "cow",
    g = i < 25 ? car(i) : i < 94 ? person(scene, i) : cow(),
    s = i % 2,
    dir = pick([-1, 1]),
    lane = pick(roads),
    offset = type === "car" ? 2.75 * dir : pick([-6.44, 6.44]),
    u = rand() * 170 - 85;
  actors.push({
    type,
    g,
    s,
    dir,
    lane,
    offset,
    u,
    v: i < 25 ? 5 + rand() * 5 : 0.68 + rand() * 1.09,
    phase: rand() * 40,
  });
}

const tuk = auto(scene, true),
  driver = person(scene),
  carpos = tuk.position,
  foot = driver.position;
carpos.set(-2.7, 0, -6);
driver.visible = false;

let save = {
  ride: 0,
  badges: [],
  perfect: 0,
  cash: 450,
  n: 0,
  stars: 0,
  engine: 0,
  springs: 0,
  heat: 0,
  straps: 0,
  coat: 0,
  shirt: 0,
  best: 0,
  horn: 0,
  ...JSON.parse(localStorage.getItem("malala1") || "{}"),
};
const paints = [green, 0xdf3535, 0x005bbb, 0xf27212, 0xaa3399, 0x1a2534],
  original = tuk.body.children.find((o) => o.material === mergedMat).geometry
    .attributes.color,
  base = original.array.slice();
let rack = group(tuk.body),
  sport = group(tuk.body);
box(rack, wood, 0, 2.33, 0.26, 1.92, 0.09, 2.23);
for (let s of [-1, 1]) {
  box(rack, metal, s * 0.93, 2.47, 0.26, 0.07, 0.29, 2.2);
  box(rack, metal, 0, 2.47, 0.26 + s * 1.07, 1.9, 0.29, 0.07);
}
for (let i = -1; i <= 1; i++)
  box(rack, i ? red : yellow, i * 0.55, 2.6, 0.55, 0.51, 0.52, 1.23);
for (let s of [-1, 1]) {
  box(sport, red, s * 0.78, 2.32, 1.12, 0.09, 0.46, 0.21);
  box(sport, yellow, s, 1.3, 0.96, 0.08, 0.085, 1.13);
}
box(sport, red, 0, 2.57, 1.15, 2.34, 0.11, 0.44);
bake(sport);
bake(rack);
function persist() {
  rack.visible = save.ride === 1;
  sport.visible = save.ride === 2;
  $("cash").innerHTML =
    "<b>₹ " +
    save.cash +
    "</b>　★ " +
    (save.n ? (save.stars / save.n).toFixed(1) : "–");
  localStorage.setItem("malala1", JSON.stringify(save));
  let c = new T.Color(green),
    p = new T.Color(paints[save.coat]);
  for (let i = 0; i < original.count; i++)
    if (abs(base[i * 3 + 1] - c.g) < 0.00001 && base[i * 3] === 0)
      original.setXYZ(i, p.r, p.g, p.b);
  original.needsUpdate = true;
  driver.top.material = mat([0x19acbb, ...colors][save.shirt]);
}
persist();
let bag = group();
box(bag, 0xff9320, 0, 0.28, 0, 0.61, 0.54, 0.44);
box(bag, red, 0, 0.53, 0, 0.64, 0.11, 0.47);
box(bag, white, 0, 0.27, 0, 0.13, 0.54, 0.46);
for (let s of [-1, 1]) box(bag, wood, s * 0.14, 0.64, 0, 0.04, 0.22, 0.04);
box(bag, wood, 0, 0.74, 0, 0.32, 0.04, 0.04);
bake(bag);
bag.visible = false;
let marker = group(),
  glow = new T.MeshBasicMaterial({ color: 0xffbf15, side: T.DoubleSide }),
  ring = add(
    marker,
    new T.Mesh(new T.RingGeometry(1, 1.16, 40), glow),
    0,
    0.2,
    0,
  );
ring.rotation.x = -PI / 2;
let pin = add(marker, new T.Mesh(new T.ConeGeometry(0.41, 0.68, 6), glow));
pin.rotation.x = PI;
let client = person(scene, 4);
client.visible = false;
let state = "offer",
  driving = true,
  v = 0,
  yaw = 0,
  walkYaw = 0,
  t = 0,
  left = 0,
  hp = 100,
  temp = 100,
  jump = 0,
  vy = 0,
  lean = 0,
  lastHit = -5,
  view = 0,
  orbit = 0,
  keys = {},
  shop,
  home,
  meal,
  limit,
  reward,
  mode,
  drop,
  orderNo = save.n,
  muted = false,
  rain = false,
  dark = false,
  toastTime = 0,
  paused = () => !$("menu").hidden;
import { soundtrack } from "./ambience.js";
let audio, engine, gain, mixer;
function sound() {
  if (!audio) {
    audio = new AudioContext();
    mixer = soundtrack(audio);
    engine = audio.createOscillator();
    engine.type = "triangle";
    gain = audio.createGain();
    gain.gain.value = 0;
    engine.connect(gain).connect(audio.destination);
    engine.start();
  }
  audio.resume();
}
function beep(f = 520, d = 0.13) {
  if (!audio || muted) return;
  let a = audio.createOscillator(),
    g = audio.createGain();
  a.frequency.value = f;
  a.type = "triangle";
  g.gain.setValueAtTime(0.24, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d);
  a.connect(g).connect(audio.destination);
  a.start();
  a.stop(audio.currentTime + d);
}
function note(s) {
  $("toast").hidden = false;
  $("toast").innerHTML = s;
  toastTime = t + 2.2;
}
let dist = (a, b) => hypot(a.x - b.x, a.z - b.z),
  active = () => (driving ? carpos : foot),
  rear = () => ({
    x: carpos.x + 1.82 * sin(yaw),
    z: carpos.z + 1.82 * cos(yaw),
  }),
  target = () =>
    state === "pickup"
      ? shop
      : state === "lost"
        ? drop
        : state === "load"
          ? rear()
          : home;
const ranks = [
  "Chai Rookie",
  "Samosa Runner",
  "Curry Courier",
  "Masala Messenger",
  "Tikka Transporter",
  "Biryani Boss",
  "Rickshaw Royalty",
  "Maharaja of Masala",
  "Curry Legend",
];
const fleet = [
  "Rust Bucket",
  "Cargo King",
  "Chilli Rocket",
  "Masala Express",
  "Butter Smooth",
  "Monsoon Master",
  "Electric Elaichi",
  "Maharaja",
  "Golden Tikka",
];
const levels = [0, 3, 6, 2, 4, 5, 7, 9, 12];
const modes = [
  "Classic",
  "Fragile",
  "Express",
  "Keep hot",
  "Monsoon",
  "Multi-drop",
  "VIP",
  "Office lunch",
  "Wedding feast",
  "Midnight",
  "Mystery",
  "Rival race",
  "Emergency catering",
  "Address change",
  "Extra item",
];
const meals = [
  "Butter chicken + naan",
  "Mango lassi × 3",
  "Paneer tikka",
  "Family biryani",
  "Samosa box",
  "Dal makhani",
  "Gulab jamun",
  "Masala dosa",
  "Wedding thali",
  "Tikka masala",
  "Garlic naan",
  "Chai × 4",
  "Party pakoras",
  "Chole bhature",
  "Veg korma",
];
const today = () => new Date().toLocaleDateString("en-CA");
const defaults = {
  finish: 0,
  pattern: 0,
  mirror: 0,
  tassel: 0,
  tyre: 0,
  ornament: 0,
  watch: 0,
  costume: 0,
  ownedStyles: [],
  gear: 0,
  brakes: 0,
  tyres: 0,
  roll: 0,
  frame: 0,
  drinks: 0,
  capacity: 0,
  roof: 0,
  nav: 0,
  drivers: 0,
  fleetSize: 0,
  office: 0,
  fuel: 100,
  damage: 0,
  dirt: 0,
  company: "Masala Express",
  nick: "Driver",
  day: "",
  daily: 0,
  radio: 0,
  quality: 2,
  skin: 1,
  hair: 0,
  beard: 0,
  hat: 1,
  glasses: 0,
  trousers: 0,
  shoes: 0,
  pack: 0,
  body: 1,
  eyes: 0,
  face: 0,
  style: 0,
  trim: 0,
  lights: 0,
  wheels: 0,
  roofStyle: 0,
  flowers: 1,
  decal: 0,
  plate: "MP 04 786",
  seat: 0,
  flag: 0,
  photos: [],
  monsoon: 0,
  streak: 0,
};
for (let [k, d] of Object.entries(defaults)) save[k] ??= d;
function safe(s) {
  return String(s)
    .replace(/[^a-zA-Z0-9 _-]/g, "")
    .slice(0, 16);
}
let extraStop = null,
  secondShop = null,
  forced = null,
  stage = 0,
  elapsed = 0,
  miles = 0,
  secured = false,
  dayTime = 9,
  weather = "Sunny",
  headlights = false,
  phoneMessage = "",
  tipped = false,
  tilt = 0,
  air = 0,
  airV = 0,
  hornAt = -10,
  radioAt = 0,
  stepIndex = 0,
  racing = false,
  signal = 0,
  follow = 0,
  netEvent = "",
  netPoints = 0,
  netVote = "",
  world = { players: [], team: 0 },
  teamCycle = null,
  netBusy = false;
import { connectLive } from "./transport.js";
const worker =
  document.querySelector("meta[name=masalalive]")?.content === "worker";
let live = null;
const events = [];
let uid = Math.random().toString(36).slice(2, 14),
  online = !!document.querySelector("meta[name=masalalive]"),
  peers = new Map();
let optionsPane = document.createElement("button");
optionsPane.textContent = "Phone";
optionsPane.id = "phone";
$("top").insertBefore(optionsPane, $("garage"));
function button(label, fn, disabled = false, primary = false) {
  let b = document.createElement("button");
  b.textContent = label;
  b.onclick = fn;
  b.disabled = disabled;
  if (primary) b.className = "gold";
  $("menu").append(b);
  return b;
}
function row(html) {
  let p = document.createElement("p");
  p.innerHTML = html;
  $("menu").append(p);
  return p;
}
function panel(title, subtitle = "CURRYDASH") {
  menu(
    "<small>" +
      subtitle +
      "　 /　 ₹" +
      save.cash +
      "</small><h2>" +
      title +
      "</h2>",
  );
  $("menu").scrollTop = 0;
}
function back(fn = phone) {
  button("‹ Back", fn);
  button("Resume", close, false, true);
}
function textField(k, label, callback) {
  let input = document.createElement("input");
  input.maxLength = 16;
  input.value = safe(save[k]);
  input.onchange = () => {
    save[k] = safe(input.value) || defaults[k];
    persist();
    callback?.();
  };
  row(label + "　").append(input);
}
function buy(label, cost, fn, page, locked = false) {
  button(
    label + "　₹" + cost,
    () => {
      save.cash -= cost;
      fn();
      persist();
      page();
    },
    locked || save.cash < cost,
  );
}
function phone() {
  if (state === "result") return;
  panel(
    safe(save.company),
    "CURRYDASH　 •　 " + ranks[min(8, Math.floor(save.n / 2))],
  );
  row(
    (state === "offer" ? "Next order" : meal) +
      "　•　" +
      mode +
      "<br>" +
      (phoneMessage || "Choose a contract or check your fleet."),
  );
  button("Orders", orders);
  button("Workshop", garage);
  button("Wardrobe", () => custom(true));
  button("Company", company);
  button("Challenges", achievements);
  button("Multiplayer", lobby);
  button("Radio & world", settings);
  button("Guide", help);
  button("Photo", () => {
    close();
    photo();
  });
  button("Camera", () => {
    view = (view + 1) % 6;
    close();
  });
  button("Horn", () => {
    close();
    press("h");
  });
  if (state === "drive" || state === "load")
    button(secured ? "Release straps" : "Secure food • 2s", strap);
  if (state !== "offer") button("Abandon order", () => finish(false), racing);
  button("Resume", close, false, true);
}
optionsPane.onclick = phone;
function orders() {
  panel("Order board");
  row(
    state === "offer"
      ? "Choose a job. The countdown starts when you collect the food."
      : "Finish or abandon your current job before selecting another.",
  );
  button(
    "Village run • long distance",
    () => {
      longTrip = true;
      orderNo = 15;
      forced = 0;
      menu();
      offer();
    },
    state !== "offer" || racing,
  );
  for (let [i, m] of modes.entries())
    button(
      m + " • " + meals[i],
      () => {
        orderNo = i + 15 * Math.floor(save.n / 15);
        forced = i;
        menu();
        offer();
      },
      state !== "offer" || racing,
      m === mode,
    );
  back();
}
function company() {
  panel("Delivery company");
  textField("company", "Company name");
  row(
    "To pool live scores, own a garage and use the same company name as your partners.",
  );
  row(
    "Garage " +
      (save.office ? "owned" : "available") +
      "　•　" +
      save.fleetSize +
      " company autos<br>" +
      save.drivers +
      " drivers earn ₹" +
      save.drivers * 75 +
      " per completed job.",
  );
  buy("Purchase garage", 700, () => (save.office = 1), company, !!save.office);
  buy(
    "Buy company auto",
    500,
    () => save.fleetSize++,
    company,
    !save.office || save.fleetSize >= 6,
  );
  buy(
    "Hire driver",
    250,
    () => save.drivers++,
    company,
    save.drivers >= save.fleetSize,
  );
  row(
    "Fuel " +
      round(save.fuel) +
      "%　•　Damage " +
      round(save.damage) +
      "%　•　Dirt " +
      round(save.dirt) +
      "%",
  );
  buy(
    "Refuel",
    min(50, save.cash),
    () => (save.fuel = 100),
    company,
    save.fuel >= 100,
  );
  buy(
    "Repairs",
    round(save.damage * 1.4),
    () => (save.damage = 0),
    company,
    !save.damage,
  );
  buy("Wash", 20, () => (save.dirt = 0), company, !save.dirt);
  back();
}
function achievements() {
  panel("Driver record");
  row(
    "Daily challenge　•　" +
      (save.day === today() ? min(save.daily, 3) : 0) +
      "/3 deliveries<br>Earn ₹300 for the third delivery today.",
  );
  row(
    "Personal best　" +
      save.best +
      " seconds to spare<br>Perfect jobs　" +
      save.perfect +
      "　•　Moti photos　" +
      save.photos.length +
      "/3",
  );
  row(
    save.badges.join("<br>") ||
      "No badges yet. Finish a delivery with over half the time remaining to earn Curry in a Hurry.",
  );
  row(
    "Meet Moti, the cow with a red collar. Press P nearby in three different districts to earn ₹500.",
  );
  back();
}
function cycle(label, k, values, fn) {
  button(label + " • " + values[save[k]], () => {
    save[k] = (save[k] + 1) % values.length;
    persist();
    fn();
  });
}
function settings() {
  panel("Radio & world");
  cycle(
    "Radio",
    "radio",
    ["Off", "Chai FM", "Disco Road", "Temple Bells"],
    settings,
  );
  cycle("Graphics", "quality", ["Low", "Medium", "High", "Ultra"], () => {
    localStorage.malalaQuality = save.quality;
    onresize();
    settings();
  });
  row(
    "Frame rate " +
      currentFPS +
      " FPS • " +
      renderer.domElement.width +
      " × " +
      renderer.domElement.height +
      " internal resolution",
  );
  row("Weather");
  for (let w of [
    "Sunny",
    "Cloudy",
    "Dust",
    "Mist",
    "Rain",
    "Monsoon",
    "Thunder",
  ])
    button(
      w,
      () => {
        setWeather(w);
        settings();
      },
      false,
      w === weather,
    );
  row("Time of day");
  for (let n of [6, 9, 12, 16, 19, 23])
    button(n + "h", () => {
      dayTime = n;
      dark = n >= 19 || n < 6;
      settings();
    });
  button("Lights " + (headlights ? "on" : "off"), () => {
    headlights = !headlights;
    settings();
  });
  button(muted ? "Unmute" : "Mute", () => {
    muted = !muted;
    settings();
  });
  back();
}
function setWeather(w) {
  weather = w;
  rain = ["Rain", "Monsoon", "Thunder"].includes(w);
}
function strap() {
  if (!["drive", "load"].includes(state)) return;
  secured = !secured;
  if (secured) left -= 2;
  note(secured ? "Food secured" : "Straps released");
  close();
}
function garage() {
  panel("Workshop", "MOTOR MARKET");
  button("Custom paint & trim", () => custom(false));
  button("Wardrobe", () => custom(true));
  button("Service", company);
  row("Fleet　•　" + save.n + " deliveries completed");
  for (let [i, label] of fleet.entries())
    button(
      label +
        " " +
        [
          "",
          "• cargo",
          "• speed",
          "• acceleration",
          "• suspension",
          "• grip",
          "• efficiency",
          "• tips",
          "• all-round",
        ][i] +
        (save.n < levels[i] ? " 🔒 " + levels[i] : ""),
      () => {
        save.ride = i;
        dress();
        persist();
        garage();
      },
      save.n < levels[i],
      save.ride === i,
    );
  row("Performance");
  for (let [k, label] of Object.entries({
    engine: "Engine",
    gear: "Gearbox",
    brakes: "Brakes",
    springs: "Suspension",
    tyres: "Tyres",
    roll: "Anti-roll",
    frame: "Chassis",
    straps: "Straps",
    heat: "Insulation",
    drinks: "Drinks rack",
    capacity: "Cargo space",
    roof: "Rain canopy",
    nav: "GPS",
  })) {
    let n = save[k];
    if (n === 3) button(label + " MAX", null, true);
    else buy(label + " " + n + "/3", 200 * (n + 1), () => save[k]++, garage);
  }
  back();
}
let sharedRound = 0,
  sharedPaid = 0,
  coJob = false;
function sharedMission(job) {
  if (!job) {
    if (coJob) {
      coJob = false;
      note("Catering partner left • continue solo");
    }
    return;
  }
  let role = job.drivers.indexOf(uid);
  if (role < 0) return;
  if (job.complete && sharedPaid !== job.round) {
    sharedPaid = job.round;
    coJob = false;
    save.cash += 250;
    persist();
    note("Catering team +₹250");
    return;
  }
  if (
    job.drivers.length === 2 &&
    sharedRound !== job.round &&
    !job.complete &&
    state === "offer"
  ) {
    sharedRound = job.round;
    coJob = true;
    menu();
    orderNo = 0;
    forced = 0;
    offer();
    $("start").click();
    shop = shops[0];
    meal = role === 0 ? "Catering A • rice" : "Catering B • curry";
    mode = "Team catering";
    switchHome(homes[role === 0 ? 20 : 72]);
    limit = left = 180;
    reward = 350;
    phoneMessage =
      "Collect at Curry Palace and deliver your half. Both drops earn an extra ₹250 each.";
    note("Team catering • " + meal);
  }
}
function lobby() {
  panel("Masalapur Live");
  if (!online) {
    row(
      "For multiplayer, launch the included Node server and open its address in each browser. Your offline career stays separate.",
    );
    back();
    return;
  }
  textField("nick", "Driver name");
  if (worker) {
    if (!live) {
      row(
        "Join a public room of up to 16 players. Your driver name, movement, company and paint are shared. Scores and names stay on the leaderboard. A private browser key identifies your career.",
      );
      button(
        "Find public match",
        () => {
          live = connectLive(
            ({ hello, room }) => {
              uid = hello;
              world.room = room;
              note("Joined room " + room);
              if ($("matchStatus")) lobby();
            },
            () => {
              live = null;
              for (let p of peers.values()) scene.remove(p.car, p.walk);
              peers.clear();
              world = { players: [], team: 0 };
              teamCycle = null;
              events.length = 0;
              racing = coJob = false;
              note("Disconnected");
              if ($("matchStatus")) lobby();
            },
          );
          lobby();
        },
        false,
        true,
      );
      back();
      return;
    }
    row(
      live.ready
        ? "Public room " + world.room + " • " + world.players.length + "/16"
        : "Finding drivers…",
    ).id = "matchStatus";
    button("Leave public room", () => {
      live.close();
      close();
    });
    if (!live.ready) {
      back();
      return;
    }
    if (world.leaders?.length)
      row(
        "All-time leaders • online points<br>" +
          world.leaders
            .map(
              (p, i) => i + 1 + ". " + safe(p.name) + " • " + p.earned + " pts",
            )
            .join("<br>"),
      );
  }
  row(
    (worker ? "Online points" : "Live earnings") +
      "　•　Tap another driver to vote for their auto. The crown goes to the most votes.",
  );
  let best = max(0, ...world.players.map((p) => p.votes));
  for (let p of [...world.players].sort((a, b) => b.score - a.score))
    button(
      (p.votes && p.votes === best ? "♛ " : "") +
        safe(p.name) +
        (worker ? "　Pts " : "　₹") +
        p.score +
        "　♥ " +
        p.votes,
      () => {
        netVote = p.id;
        netEvent = "vote";
        close();
      },
      p.id === uid,
    );
  if (world.companies?.length)
    row(
      "Company standings<br>" +
        world.companies
          .map((c) => safe(c.name) + " • ₹" + c.total)
          .join("<br>"),
    );
  row(
    "Co-op catering　•　" +
      world.team +
      "/4 drops<br>Four combined deliveries with two or more connected players earn everyone ₹200. Drive within 12 m of a partner for 20 seconds to earn a convoy bonus.",
  );
  row(
    world.champ
      ? "Last winner　" + safe(world.champ)
      : world.until > 0
        ? "Starting in " + Math.ceil(world.until / 1000) + "s"
        : "Race from Curry Palace. Join during the seven-second countdown.",
  );
  button(
    "Start / join race",
    () => {
      netEvent = "race";
      close();
    },
    state !== "offer" ||
      racing ||
      (world.until <= 0 && world.until > -190000 && !world.champ),
  );
  let job = world.catering;
  let waiting = job?.drivers.includes(uid) && !job.complete;
  row(
    "Split catering • Two drivers, one restaurant, separate doors. Deliver both halves to earn ₹250 each.<br>" +
      (job && !job.complete
        ? job.drivers.length + "/2 joined • " + job.done.length + "/2 delivered"
        : "Ready for a team"),
  );
  button(
    waiting ? "Leave catering team" : "Join split catering",
    () => {
      netEvent = waiting ? "cancel" : "cater";
      close();
      note(waiting ? "Team left" : "Waiting for partner");
    },
    !waiting &&
      (state !== "offer" ||
        racing ||
        (job?.drivers.length === 2 && !job.complete)),
  );
  button("Refresh", lobby);
  back();
}
async function sync() {
  if (netBusy || !online || (worker && !live?.ready)) return;
  netBusy = true;
  let event = netEvent;
  netEvent = "";
  try {
    let packet = {
      id: uid,
      x: active().x,
      z: active().z,
      r: driving ? yaw : walkYaw,
      walk: !driving,
      company: save.office ? save.company : "",
      name: save.nick,
      coat: save.coat,
      event,
      points: netPoints,
      vote: netVote,
    };
    if (worker) {
      if (event) events.push({ event, walk: packet.walk });
      Object.assign(packet, events.shift() || {});
      world = await live.send(packet);
      sharedSeconds = world.clock * 0.001;
      if ($("matchStatus"))
        $("matchStatus").textContent =
          "Public room " + world.room + " • " + world.players.length + "/16";
      if (world.error) note(world.error);
    } else {
      let res = await fetch("/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(packet),
      });
      if (!res.ok) throw Error();
      world = await res.json();
    }
    sharedMission(world.catering);
    if (teamCycle !== null && world.cycle > teamCycle) {
      save.cash += 200;
      persist();
      note("Co-op completed +₹200");
    }
    teamCycle = world.cycle;
    for (let [id, p] of peers)
      if (!world.players.some((u) => u.id === id)) {
        scene.remove(p.car, p.walk);
        peers.delete(id);
      }
    for (let u of world.players) {
      if (u.id === uid) {
        if (
          world.race &&
          u.joined === world.race &&
          signal !== world.race &&
          world.until > 0
        ) {
          signal = world.race;
          racing = true;
          menu();
          orderNo = 0;
          forced = 0;
          driving = true;
          carpos.set(-2.7, 0, -6);
          v = yaw = 0;
          offer();
          $("start").click();
        }
        continue;
      }
      if (!peers.has(u.id)) {
        let car = auto(scene, true),
          walk = person(scene, 2);
        sign(car, safe(u.name), 0, 3, 0, 2.9, 0.54);
        peers.set(u.id, { car, walk });
      }
      let p = peers.get(u.id);
      p.car.visible = !u.walk;
      p.walk.visible = u.walk;
      p.obj = u.walk ? p.walk : p.car;
      if (p.u?.coat !== u.coat) {
        let attr = p.car.body.children.find((c) => c.material === mergedMat)
            .geometry.attributes.color,
          col = new T.Color(paints[u.coat]);
        for (let j = 0; j < attr.count; j++)
          if (
            base[j * 3] === 0 &&
            abs(base[j * 3 + 1] - new T.Color(green).g) < 0.00001
          )
            attr.setXYZ(j, col.r, col.g, col.b);
        attr.needsUpdate = true;
      }
      p.u = u;
    }
    if (racing && world.until < -190000) {
      racing = false;
      note("Race expired • continue solo");
    }
    if (racing && world.champ) {
      note(safe(world.champ) + " won the race!");
      racing = false;
    }
  } catch {
    if (event) note("Connection interrupted");
  } finally {
    netBusy = false;
  }
}
if (online) setInterval(sync, worker ? 180 : 135);

const outfit = group(driver),
  livery = group(tuk.body),
  tones = [0x793f26, 0x995232, 0xb76c44, 0xc7865b, 0x623721],
  dyes = [black, white, red, yellow, green, 0x3878cc, 0xec4d92],
  slogans = ["HORN OK PLEASE", "CURRY ON BOARD", "HOT & FAST", "KEEP DISTANCE"];
const labelsFor = ["Ink", "Cream", "Chilli", "Gold", "Emerald", "Sky", "Rose"];
let previewing = false,
  previewAngle = 0;
function clearStyle(g) {
  for (let child of g.children)
    if (child.material === mergedMat) child.geometry.dispose();
  g.clear();
}
const finishes = [
  mergedMat,
  new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.39,
    roughness: 0.23,
  }),
  new T.MeshPhysicalMaterial({
    vertexColors: true,
    clearcoat: 1,
    iridescence: 1,
    roughness: 0.21,
  }),
];
const watch = cyl(driver.arms[0].elbow, yellow, 0, -0.248, 0, 0.191, 0.066);
function dress() {
  clearStyle(outfit);
  clearStyle(livery);
  let a = outfit,
    b = livery,
    c = dyes[save.trim],
    h = [black, 0x462518, 0x86766e][save.hair],
    skin = tones[save.skin];
  driver.scale.set(0.88 + 0.13 * save.body, 0.96 + 0.04 * save.body, 1);
  orb(a, skin, 0, 1.52, -0.012, 0.435 + save.face * 0.034, 0.48, 0.415);
  orb(a, h, 0, 1.696, 0.01, 0.48, 0.27, 0.446);
  if (save.hair === 1) orb(a, h, 0, 1.5, 0.14, 0.5, 0.6, 0.27);
  if (save.hat) orb(a, dyes[save.hat + 1], 0, 1.787, 0, 0.56, 0.31, 0.52);
  if (save.hat === 1) box(a, red, 0, 1.753, -0.21, 0.47, 0.065, 0.28);
  if (save.hat === 2) orb(a, red, 0, 1.842, -0.19, 0.24, 0.22, 0.15);
  if (save.beard)
    orb(
      a,
      h,
      0,
      save.beard === 1 ? 1.356 : 1.433,
      -0.153,
      0.316,
      save.beard === 1 ? 0.19 : 0.064,
      0.116,
    );
  if (save.glasses) box(a, black, 0, 1.54, -0.225, 0.32, 0.018, 0.023);
  for (let s of [-1, 1]) {
    orb(
      a,
      save.glasses ? glass : [black, 0x602817, 0x406440][save.eyes],
      s * 0.087,
      1.54,
      -0.213,
      save.glasses ? 0.158 : 0.049,
      save.glasses ? 0.125 : 0.055,
      0.045,
    );
    orb(a, skin, s * 0.209, 1.49, 0, 0.079, 0.12, 0.102);
    driver.legs[s < 0 ? 0 : 1].children[0].material = mat(dyes[save.trousers]);
    driver.legs[s < 0 ? 0 : 1].shin.material = mat(dyes[save.trousers]);
    driver.legs[s < 0 ? 0 : 1].knee.children[1].material = mat(
      dyes[save.shoes],
    );
    driver.arms[s < 0 ? 0 : 1].children[0].material = driver.top.material;
    driver.arms[s < 0 ? 0 : 1].lower.material = driver.arms[
      s < 0 ? 0 : 1
    ].hand.material = mat(skin);
  }
  if (save.pack) box(a, dyes[save.pack], 0, 1.04, 0.225, 0.47, 0.6, 0.24);
  if (save.style === 1)
    cyl(a, driver.top.material, 0, 0.78, 0, 0.55, 0.63, 0.39);
  if (save.style === 2) {
    cyl(a, driver.top.material, 0, 0.59, 0, 0.564, 0.91, 0.412);
    box(a, yellow, 0, 0.99, -0.216, 0.134, 0.74, 0.04).rotation.z = 0.51;
  }
  if (save.style === 3) box(a, yellow, 0, 1.04, -0.16, 0.51, 0.114, 0.03);
  box(b, c, 0, 0.432, 1.562, 2.02, 0.105, 0.116);
  box(b, dyes[save.seat], 0, 1, 0.22, 1.42, 0.62, 0.25);
  if (save.roofStyle)
    box(b, dyes[save.roofStyle], 0, 2.171, 0.1, 2.019, 0.103, 2.956);
  for (let s of [-1, 1]) {
    box(b, c, s * 0.923, 1.18, 0.83, 0.105, 0.078, 1.33);
    box(b, c, s * 1.21, 1.72, -1.08, 0.236, 0.286, 0.092);
    cyl(b, dyes[save.wheels], s * 0.971, 0.34, 0.94, 0.365, 0.047).rotation.z =
      PI / 2;
    if (save.lights)
      box(b, dyes[save.lights], s * 0.88, 0.314, 0, 0.096, 0.064, 2.5);
    if (save.flowers)
      for (let j = 0; j < 10; j++)
        orb(
          b,
          j % 2 ? yellow : red,
          s * (0.08 + j * 0.077),
          1.89 + 0.12 * (j / 10) ** 2,
          1.489,
          0.092,
          0.101,
          0.084,
        );
    if (save.flag)
      for (let j = 0; j < 4; j++)
        box(
          b,
          dyes[save.flag],
          s * 0.97,
          0.67 + j * 0.1,
          1.02,
          0.026,
          0.052,
          0.76,
        );
  }
  // Body accents and the prestige sets are rebuilt with each wardrobe change.
  let shell = tuk.body.children.find(
    (o) => o.geometry?.attributes.color === original,
  );
  shell.material = finishes[save.finish];
  watch.visible = !!save.watch;
  watch.material = mat(dyes[save.watch]);
  if (save.costume === 1) {
    cyl(a, white, 0, 1.96, 0, 0.49, 0.31);
    orb(a, white, 0, 2.12, 0, 0.68, 0.27, 0.55);
  }
  if (save.costume === 2) {
    cyl(a, yellow, 0, 1.9, 0, 0.56, 0.17);
    for (let j = 0; j < 7; j++)
      orb(
        a,
        red,
        sin(j * 0.897) * 0.25,
        2,
        cos(j * 0.897) * 0.25,
        0.12,
        0.17,
        0.12,
      );
  }
  for (let side of [-1, 1]) {
    if (save.tyre)
      cyl(
        b,
        dyes[save.tyre],
        side * 0.969,
        0.34,
        0.94,
        0.558,
        0.023,
      ).rotation.z = PI / 2;
    if (save.mirror)
      orb(
        b,
        dyes[save.mirror],
        side * 1.214,
        1.71,
        -1.057,
        0.285,
        0.349,
        0.107,
      );
    if (save.tassel)
      for (let j = 0; j < 5; j++)
        cyl(
          b,
          dyes[save.tassel],
          side * (0.55 + j * 0.085),
          1.9,
          1.56,
          0.037,
          0.26 + 0.07 * cos(j),
        );
    if (save.pattern)
      for (let j = 0; j < 9; j++)
        box(
          b,
          dyes[save.pattern],
          side * 0.985,
          0.823,
          0.26 + j * 0.137,
          0.024,
          0.102,
          0.102,
        ).rotation.x = 0.78;
    if (save.ride === 5)
      box(b, 0x194570, side * 0.91, 1.61, -0.34, 0.022, 0.91, 1.62);
    if (save.ride === 6)
      box(b, 0x60edce, side * 0.944, 1.26, 0.6, 0.13, 0.09, 1.46);
    if (save.ride === 7)
      for (let j = 0; j < 6; j++)
        orb(b, yellow, side * 0.96, 0.77, 0.25 + j * 0.167, 0.12, 0.13, 0.12);
  }
  if (save.ride === 3) box(b, red, 0, 2.346, 0.4, 0.54, 0.17, 1.2);
  if (save.ride === 4) orb(b, 0x59b7bb, 0, 2.17, 0, 2.14, 0.36, 2.62);
  if (save.ride === 8)
    for (let s of [-1, 1])
      box(b, yellow, s * 0.963, 0.82, 0.836, 0.062, 0.7, 1.31);
  sign(b, safe(save.plate), 0, 0.596, 1.54, 0.77, 0.21, "#ffbe11", "#172639");
  sign(b, slogans[save.decal], 0, 0.9, 1.539, 1.21, 0.265, "#005041");
  bake(a);
  bake(b);
}
function custom(human) {
  panel(human ? "Wardrobe" : "Custom shop");
  let canvas = document.createElement("canvas");
  canvas.id = "showroom";
  canvas.width = 700;
  canvas.height = 320;
  $("menu").append(canvas);
  previewing = human ? "human" : "auto";
  const fields = human
    ? {
        watch: ["Watch", labelsFor],
        body: ["Build", ["Slim", "Regular", "Broad"]],
        face: ["Face", ["Oval", "Round", "Wide"]],
        skin: ["Skin", ["Umber", "Sienna", "Copper", "Honey", "Walnut"]],
        eyes: ["Eyes", ["Black", "Brown", "Hazel"]],
        hair: ["Hair", ["Short", "Long", "Silver"]],
        beard: ["Facial hair", ["None", "Beard", "Moustache"]],
        hat: ["Headwear", ["None", "Cap", "Turban", "Beanie"]],
        glasses: ["Shades", ["Off", "On"]],
        style: ["Style", ["Tee", "Kurta", "Sari", "Uniform"]],
        shirt: [
          "Top",
          ["Teal", "Coral", "Jade", "Sun", "Rose", "Blue", "Plum", "Ivory"],
        ],
        trousers: ["Legs", labelsFor],
        shoes: ["Shoes", labelsFor],
        pack: ["Bag", labelsFor],
      }
    : {
        coat: [
          "Paint",
          ["Emerald", "Chilli", "Ocean", "Mango", "Berry", "Midnight"],
        ],
        finish: ["Finish", ["Satin", "Metallic", "Pearl"]],
        pattern: ["Pattern", labelsFor],
        mirror: ["Mirrors", labelsFor],
        tyre: ["Tyres", labelsFor],
        tassel: ["Tassels", labelsFor],
        ornament: ["Dashboard", labelsFor],
        trim: ["Chrome", labelsFor],
        roofStyle: ["Roof", labelsFor],
        wheels: ["Rims", labelsFor],
        lights: ["LED", labelsFor],
        seat: ["Seat", labelsFor],
        flag: ["Stripes", labelsFor],
        flowers: ["Garland", ["Off", "On"]],
        decal: ["Slogan", slogans],
        horn: ["Horn", ["Bass", "Classic", "High"]],
      };
  for (let [k, [title, vals]] of Object.entries(fields))
    cycle(title, k, vals, () => {
      let y = $("menu").scrollTop;
      dress();
      if (k === "horn") {
        sound();
        beep(260 + save.horn * 110, 0.44);
      }
      custom(human);
      $("menu").scrollTop = y;
    });
  if (!human) textField("plate", "Registration", dress);
  else {
    row("Special outfits");
    for (let [id, label] of [
      "Everyday",
      "Head chef",
      "Royal courier",
    ].entries()) {
      const apply = () => {
        save.costume = id;
        dress();
        persist();
        custom(true);
      };
      if (id === 0 || save.ownedStyles.includes(id))
        button(label, apply, false, id === save.costume);
      else
        buy(
          label + " • " + id * 2 + " jobs",
          id * 125,
          () => {
            save.ownedStyles.push(id);
            save.costume = id;
            dress();
          },
          () => custom(true),
          save.n < id * 2,
        );
    }
  }
  back(garage);
}
let studio = new T.Scene(),
  studioCamera = new T.PerspectiveCamera(36, 1, 0.1, 30);
studio.background = new T.Color(0x284556);
studio.add(sky.clone(), sun.clone());
function preview(dt) {
  let cvs = $("showroom");
  if (!cvs) return;
  let human = previewing === "human",
    obj = human ? driver : tuk,
    old = obj.position.clone(),
    rot = obj.rotation.clone(),
    visible = obj.visible,
    ratio = renderer.domElement.width / renderer.domElement.height;
  previewAngle += dt * 0.64;
  studio.add(obj);
  obj.visible = true;
  obj.position.set(0, 0, 0);
  obj.rotation.set(0, previewAngle + (human ? PI : 0), 0);
  let h = human ? 0.95 : 1.22,
    z = (human ? 3.9 : 6.5) * max(1, 2.1875 / ratio);
  studioCamera.aspect = ratio;
  studioCamera.updateProjectionMatrix();
  studioCamera.position.set(0, h + z * 0.22, z);
  studioCamera.lookAt(0, h, 0);
  renderer.render(studio, studioCamera);
  let w = cvs.height * ratio;
  cvs.getContext("2d").drawImage(renderer.domElement, (700 - w) / 2, 0, w, 320);
  scene.add(obj);
  obj.position.copy(old);
  obj.rotation.copy(rot);
  obj.visible = visible;
  renderer.render(scene, cam);
}
dress();

const districts = [
  "Railway Quarter",
  "Shanti Nagar",
  "New Town",
  "Old Bazaar",
  "Curry Corner",
  "Temple Road",
  "Motor Market",
  "Riverside",
  "Village Outskirts",
];
const district = (p) =>
  clamp(round(p.x / 55) + 1, 0, 2) + 3 * clamp(round(p.z / 55) + 1, 0, 2);
const moti = actors.find((a) => a.type === "cow");
box(moti.g, red, 0, 1.26, -0.804, 0.78, 0.13, 0.144);
orb(moti.g, yellow, 0, 1, -1.456, 0.11, 0.15, 0.11);
function photo() {
  if (dist(active(), moti.g.position) > 12)
    return note("Find Moti with the red collar");
  let n = district(moti.g.position);
  if (!save.photos.includes(n)) {
    save.photos.push(n);
    if (save.photos.length === 3) {
      save.cash += 500;
      award("Moti’s tour");
    }
    persist();
  }
  renderer.render(scene, cam);
  let link = document.createElement("a");
  link.href = renderer.domElement.toDataURL();
  link.download = "Moti-" + districts[n] + ".png";
  link.click();
  note("Photo saved • " + districts[n]);
}
const landmarks = group(),
  train = group(),
  barrier = group(scene, -55, 0, -42),
  festival = group(),
  procession = group(),
  stalls = group(),
  dogs = [],
  birds = [],
  wires = group();
for (let i = -90; i <= 90; i += 3) {
  box(landmarks, 0x7a543e, -60, 0.024, i, 3, 0.039, 0.25);
  for (let x of [-61, -59]) box(landmarks, metal, x, 0.06, i, 0.095, 0.08, 3);
}
for (let i = 0; i < 3; i++) {
  box(train, 0x325690, 0, 1.51, i * 8, 2.94, 3, 7.84);
  box(train, white, 0, 1.97, i * 8, 3, 0.24, 7.86);
  for (let j = -3; j <= 3; j++)
    box(train, glass, 0, 2.36, i * 8 + j, 3.1, 0.69, 0.81);
}
for (let i = 0; i < 11; i++)
  box(barrier, i % 2 ? white : red, 0, 0, i - 5, 0.22, 0.21, 1);
barrier.position.y = 1;
for (let z of [-84, -42, 0, 42, 84]) {
  let pole = group(landmarks, -55, 0, z + 5);
  cyl(pole, black, 0, 2.31, 0, 0.13, 4.62);
  sign(pole, "रेल • RAIL", 0, 4.06, 0, 3, 1, "#bc1f14");
}
for (let i = -5; i <= 5; i++) {
  box(stalls, wood, -37, 0.63, i * 3, 1.37, 1.2, 2.67);
  box(stalls, pick(colors), -37, 2.52, i * 3, 2.38, 0.23, 2.8);
  for (let j = 0; j < 9; j++)
    orb(
      stalls,
      pick([red, green, yellow]),
      -37 + rand() - 0.5,
      1.34,
      i * 3 + rand() * 2 - 1,
      0.31,
      0.33,
      0.36,
    );
}
for (let x of [-84, 0, 42, 84]) {
  for (let k = -4; k <= 4; k++) {
    for (let j = -7; j <= 7; j++) {
      let y = 5.65 + 0.029 * j * j;
      orb(
        festival,
        j % 2 ? yellow : red,
        x + j,
        y,
        18 * k + 8,
        0.22,
        0.28,
        0.22,
      );
      if (j % 2 === 0)
        box(
          festival,
          pick(colors),
          x + j,
          y - 0.46,
          18 * k + 8,
          0.69,
          0.73,
          0.038,
        );
    }
  }
}
for (let i = 0; i < 8; i++) {
  let guest = person(procession, i + 1);
  guest.position.set((i % 2) * 1.2, 0, Math.floor(i / 2) * 1.45);
}
for (let i = 0; i < 18; i++) {
  let animal = group(),
    c = i < 9 ? wood : i < 14 ? white : 0xad8663;
  box(animal, c, 0, 0.39, 0, 0.3, 0.34, 0.66);
  orb(animal, c, 0, 0.62, -0.34, 0.35, 0.4, 0.36);
  for (let s of [-1, 1]) {
    for (let j of [-1, 1])
      box(animal, c, s * 0.096, 0.17, 0.21 * j, 0.082, 0.32, 0.091);
    box(
      animal,
      i < 9 ? black : c,
      s * 0.16,
      0.69,
      -0.31,
      0.09,
      0.24,
      0.13,
    ).rotation.z = s * 0.27;
  }
  box(animal, c, 0, 0.62, 0.32, 0.055, 0.42, 0.067).rotation.x = 0.46;
  if (i >= 9 && i < 14)
    for (let s of [-1, 1])
      cyl(animal, black, s * 0.09, 0.89, -0.36, 0.049, 0.32);
  bake(animal);
  dogs.push(animal);
}
for (let i = 0; i < 26; i++) {
  let g = group();
  orb(g, i < 20 ? 0x727580 : white, 0, 0.14, 0, 0.2, 0.24, 0.35);
  orb(g, i < 20 ? black : red, 0, 0.26, -0.16, 0.136, 0.152, 0.15);
  for (let s of [-1, 1])
    box(g, 0x8c9299, s * 0.139, 0.171, 0, 0.17, 0.047, 0.23);
  bake(g);
  birds.push(g);
}
for (let i = 0; i < 9; i++) {
  let g = group(scene, ((i % 3) - 1) * 84, 0, (Math.floor(i / 3) - 1) * 84),
    w = 10;
  for (let s of [-1, 1]) cyl(g, wood, (s * w) / 2, 3.52, 0, 0.17, 7);
  sign(g, districts[i].toUpperCase(), 0, 6.55, 0, w, 1.37, "#106353");
  bake(g);
}
for (let i = 0; i < 6; i++)
  box(
    landmarks,
    i % 2 ? white : 0xfe922a,
    95,
    9 + i * 1.33,
    0,
    10 - i * 1.54,
    1.5,
    10 - i * 1.54,
  );
for (let i = -42; i <= 42; i += 4) {
  box(landmarks, 0x2197c0, i, 0.019, 87, 4, 0.018, 5);
  box(landmarks, white, i, 1, 89.6, 4, 0.15, 0.18);
  cyl(landmarks, metal, i, 0.5, 89.6, 0.13, 1);
}
for (let g of [landmarks, train, barrier, festival, stalls]) bake(g);
let chatAt = 0,
  trafficEvent = "",
  rainLevel = 0;
function city(dt, q) {
  const t = worldTime();
  dayTime = live?.ready ? (9 + t * 0.026) % 24 : (dayTime + dt * 0.026) % 24;
  if (live?.ready && !racing) {
    let preset = ["Sunny", "Cloudy", "Dust", "Rain", "Mist", "Thunder"][
      Math.floor(t / 130) % 6
    ];
    if (weather !== preset && mode !== "Monsoon") setWeather(preset);
  }
  dark = dayTime >= 19 || dayTime < 6;
  let f = t % 54;
  train.position.set(-60, 0, 110 - f * 13);
  train.visible = f < 18;
  barrier.rotation.x = f < 14 ? 0 : 1.48;
  barrier.visible = f < 14;
  let celebration = [
    "Diwali",
    "Holi",
    "Wedding parade",
    "Market day",
    "Street cricket",
    "Roadworks",
  ][Math.floor(t / 85 + (live?.ready ? 0 : orderNo)) % 6];
  festival.visible = celebration === "Diwali" || celebration === "Holi" || dark;
  procession.visible = celebration === "Wedding parade";
  procession.position.set(42, 0, ((t * 1.22) % 150) - 75);
  for (let a of procession.children) a.walk(0.72, t, false);
  for (let [i, a] of dogs.entries()) {
    let x = i < 9 ? roads[i % 5] : 84,
      z = ((i * 17 + t * (i < 9 ? 2.25 : 0.72)) % 174) - 87;
    a.position.set(x + sin(i + t * 0.7) * 4.1, 0, z);
    a.rotation.y = PI + cos(i + t * 0.7) * 0.74;
    if (i >= 14) a.position.y = abs(sin(t * 2.67 + i)) * 0.91;
    a.visible = dist(a.position, q) < 37;
  }
  for (let [i, b] of birds.entries()) {
    let x = i < 20 ? -5 + (i % 4) : 81,
      z = i < 20 ? 12 + i * 0.28 : 60 + i * 0.59,
      d = hypot(x - q.x, z - q.z);
    b.position.set(x, max(0, 7 - d) * 0.7, z + sin(t + i) * 0.19);
    b.visible = d < 27;
  }
  trafficEvent = celebration;
  if (driving && state !== "offer") {
    if (
      abs(q.x + 60) < 3.9 &&
      abs(q.z - train.position.z - 8) < 14 &&
      train.visible
    ) {
      v = 0;
      q.x = -60 + (q.x < -60 ? -4 : 4);
      note("Rail crossing • wait");
    }
    if (procession.visible && dist(q, procession.position) < 4) {
      v *= 0.72;
      note("Wedding procession");
    }
    if (abs(q.x + 37) < 1.55 && abs(q.z) < 17) {
      v *= 0.62;
      note("Market stalls • slow");
    }
    if (celebration === "Roadworks" && abs(q.z - 42) < 5 && abs(q.x - 21) < 6)
      v *= 0.91;
    if (celebration === "Street cricket" && abs(q.z + 42) < 5 && abs(q.x) < 6)
      v *= 0.92;
    if (rain && q.z > 75) v *= 0.987;
  }
  for (let peer of peers.values()) {
    let { obj, u } = peer;
    obj.position.lerp(new T.Vector3(u.x, 0, u.z), min(1, dt * 14));
    obj.rotation.y = u.r;
    if (u.walk) obj.walk(0.63, t, false);
    if (!u.walk && driving && abs(v) > 3 && dist(obj.position, q) < 12) {
      follow += dt;
      if (follow >= 20) {
        follow = 0;
        save.cash += 80;
        persist();
        note("Convoy +₹80");
      }
    }
  }
  if (mixer && t > radioAt) {
    radioAt = t + 0.085;
    const nearby = actors.filter(
      (a) => a.type === "walk" && dist(q, a.g.position) < 10,
    ).length;
    mixer({
      silent: muted,
      velocity: abs(v),
      people: nearby,
      wet: rain,
      kitchen: max(0, 1 - min(...shops.map((s) => dist(s, q))) / 13),
      station: save.radio,
    });
    if (
      !muted &&
      stepIndex++ % 37 === 0 &&
      actors.some((a) => a.type === "car" && dist(a.g.position, q) < 13)
    )
      beep(325, 0.18);
  }
  if (weather === "Thunder" && t % 17 < 0.05) beep(52, 0.91);
}

function award(label) {
  if (!save.badges.includes(label)) {
    save.badges.push(label);
    note("Badge unlocked • " + label);
    persist();
  }
}
function specialistVehicle(i) {
  let g = group(),
    variant = [0, 3, 4, 7, 8, 11, 12, 15, 16, 19, 20, 23, 24].indexOf(i),
    kind = [
      "bus",
      "truck",
      "cycle",
      "van",
      "tractor",
      "SUV",
      "cart",
      "cycle",
      "bus",
      "van",
      "truck",
      "tractor",
      "cycle",
    ][variant];
  if (!kind) {
    scene.remove(g);
    return null;
  }
  g.kind = kind;
  let color = pick(colors);
  if (kind === "cycle" || kind === "cart") {
    for (let s of [-1, 1])
      wheel(
        g,
        kind === "cycle" ? 0 : s * 0.57,
        kind === "cycle" ? s * 0.71 : 0,
        0.72,
      );
    box(g, black, 0, 0.51, 0, 0.147, 0.156, 1.53);
    if (kind === "cart") {
      box(g, wood, 0, 0.8, 0, 1.14, 0.37, 1.68);
      for (let j = 0; j < 20; j++)
        orb(
          g,
          j % 2 ? green : yellow,
          rand() - 0.5,
          1.03,
          rand() * 1.32 - 0.66,
          0.198,
          0.19,
          0.184,
        );
    } else {
      cyl(g, metal, 0, 0.8, -0.64, 0.065, 0.97);
      box(g, black, 0, 1.21, -0.64, 0.68, 0.055, 0.075);
    }
    let rider = person(g, i + 1);
    rider.position.set(
      0,
      kind === "cart" ? 0 : 0.35,
      kind === "cart" ? 1.19 : 0,
    );
    rider.walk(0.25, i, true);
  } else if (kind === "tractor") {
    for (let s of [-1, 1]) {
      wheel(g, s * 0.73, 0.81, 1.35);
      wheel(g, s * 0.68, -1.12, 0.72);
      box(g, metal, s * 0.61, 1.66, 0.76, 0.068, 1.83, 0.068);
    }
    box(g, green, 0, 0.91, -0.27, 1.24, 0.79, 2.53);
    box(g, black, 0, 0.93, -1.57, 0.94, 0.64, 0.09);
    cyl(g, black, 0.5, 1.69, -0.74, 0.13, 1.26);
    box(g, green, 0, 2.58, 0.61, 1.76, 0.13, 1.58);
    let rider = person(g, i + 1);
    rider.position.set(0, 0.67, 0.52);
    rider.walk(0, 0, true);
  } else {
    let len = kind === "bus" ? 7.7 : kind === "truck" ? 6.3 : 4.5,
      H = kind === "SUV" ? 2 : 2.9;
    for (let s of [-1, 1])
      for (let j of [-1, 1]) wheel(g, s * 1.06, j * len * 0.32, 0.85);
    box(g, color, 0, H / 2 + 0.19, 0, 2.21, H - 0.33, len);
    box(g, white, 0, H - 0.03, 0, 2.27, 0.142, len);
    for (let s of [-1, 1]) {
      box(g, glass, 0, H - 0.71, s * len * 0.5, 1.94, 1, 0.056);
      for (let j of [-1, 1])
        box(
          g,
          s === 1 ? red : white,
          0.78 * j,
          0.81,
          s * (len * 0.5 + 0.05),
          0.39,
          0.27,
          0.086,
        );
      for (let j = 0; j < Math.floor(len) - 1; j++)
        box(
          g,
          glass,
          1.108 * s,
          H - 0.68,
          -len / 2 + 0.63 + j * 1.1,
          0.05,
          0.88,
          1,
        );
      box(g, white, s * 1.112, 0.967, 0, 0.057, 0.154, len);
    }
    if (kind === "truck") {
      box(g, 0xc3642a, 0, 1.94, 0.98, 2.3, 2.67, 4.65);
      for (let j = 0; j < 9; j++)
        box(g, yellow, 0, 1.99, -1.16 + j * 0.53, 2.36, 2.48, 0.069);
      sign(g, "HORN PLEASE", 0, 1.83, 3.34, 2, 0.67, "#186353");
    }
    if (kind === "bus")
      sign(g, "42 • MASALAPUR", 0, 2.61, len / 2 + 0.068, 1.78, 0.32);
  }
  shade(g, 2.45, 4.32);
  bake(g);
  return g;
}
function streetscape() {
  for (let a of actors) {
    if (a.g.kind)
      a.v =
        { bus: 5, truck: 4, cycle: 3, cart: 1.1, tractor: 3.2 }[a.g.kind] ||
        6.5;
    a.dwell = 0;
    a.lastStop = -10;
  }
  for (let i = 0; i < 28; i++) {
    let g = group(),
      n = pick(roads),
      z = pick([-64, -25, 16, 64]);
    g.position.set(n + 5.97, 0, z);
    cyl(g, black, 0, 2.5, 0, 0.11, 5);
    box(g, metal, -0.86, 4.94, 0, 1.84, 0.079, 0.079);
    box(g, white, -1.68, 4.88, 0, 0.76, 0.13, 0.26);
    if (i % 2 === 0) {
      box(g, wood, 0, 0.48, 1.4, 0.61, 0.17, 2.31);
      for (let j of [0.57, 2.2]) box(g, black, 0, 0.26, j, 0.39, 0.46, 0.14);
    }
    bake(g);
  }
}
streetscape();
import { assignRoute, locate } from "./routes.js";
actors.forEach(assignRoute);
const employees = Array.from({ length: 6 }, (_, i) => {
  let g = auto(scene, true);
  sign(g, "COURIER " + (i + 1), 0, 2.6, 0, 1.89, 0.42);
  let a = { type: "car", v: 6.4 + i * 0.31, phase: i + 1, g };
  assignRoute(a, i + 31);
  return a;
});
let sharedSeconds = 0;
function worldTime() {
  return live?.ready && world.clock !== undefined ? sharedSeconds : t;
}
let roadworks = group(scene, 21, 0, 42),
  cricket = group(scene, 0, 0, -42);
for (let j = 0; j < 6; j++) {
  let x = j - 3;
  box(roadworks, j % 2 ? yellow : black, x, 0.56, 1, 1, 0.8, 0.32);
  cyl(roadworks, red, x, 0.41, 2, 0.27, 0.88);
}
bake(roadworks);
for (let j = 0; j < 4; j++) {
  let player = person(cricket, j + 2);
  player.scale.setScalar(0.78);
  player.position.set(j < 2 ? -3 : 3, 0, j % 2 ? 2 : -2);
  player.rotation.y = j < 2 ? -PI / 2 : PI / 2;
}
let cricketBall = orb(cricket, red, 0, 1, 0, 0.22, 0.22, 0.22);
let sfxNext = 0;
function positional(frequency, length, pos, wave = "triangle") {
  if (!audio || muted) return;
  let d = dist(pos, active());
  if (d > 29) return;
  let osc = audio.createOscillator(),
    amp = audio.createGain(),
    pan = audio.createStereoPanner();
  osc.type = wave;
  osc.frequency.value = frequency;
  pan.pan.value = clamp(
    ((pos.x - active().x) * cos(yaw) - (pos.z - active().z) * sin(yaw)) /
      max(1, d),
    -1,
    1,
  );
  amp.gain.setValueAtTime(0.12 / (1 + d * 0.27), audio.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + length);
  osc.connect(amp).connect(pan).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + length);
}
let lastGear = 0;
function environment(dt, q) {
  roadworks.visible = trafficEvent === "Roadworks";
  cricket.visible = trafficEvent === "Street cricket";
  cricketBall.position.set(
    3 * sin(t * 2),
    0.2 + abs(cos(t * 2)) * 1.3,
    1.9 * cos(t * 2),
  );
  if (t > sfxNext) {
    sfxNext = t + 0.68;
    if (train.visible) positional(161, 0.61, train.position, "sawtooth");
    for (let p of birds.slice(0, 1))
      positional(1540 + sin(t * 2) * 200, 0.14, p.position, "sine");
    if (dist(moti.g.position, q) < 12 && sin(t) > 0.73)
      positional(121, 0.65, moti.g.position);
    if (rain) positional(180 + abs(sin(t)) * 220, 0.19, q);
    if (abs(lean) > 0.14) positional(780, 0.16, q, "sawtooth");
  }
  if (gain && driving && save.ride === 6) gain.gain.value *= 0.28;
  let sunPhase = ((dayTime - 6) / 12) * PI,
    bright = clamp(sin(sunPhase) * 2, 0, 1);
  sun.position.set(-cos(sunPhase) * 65, max(6, sin(sunPhase) * 75), 30);
  sun.intensity =
    weather === "Thunder" && t % 17 < 0.12
      ? 6
      : 0.16 + bright * (rain ? 0.84 : 1.96);
  sky.intensity = 0.5 + bright * (rain ? 0.84 : 1.33);
  if (!rain && bright < 1 && !dark)
    scene.background.lerp(new T.Color(0xff9966), 1 - bright);
  for (let wheelGroup of tuk.children.filter(
    (o) => o !== tuk.body && o.isGroup,
  )) {
    let localX = wheelGroup.position.x,
      localZ = wheelGroup.position.z;
    let x = carpos.x + localX * cos(yaw) + localZ * sin(yaw),
      z = carpos.z + localZ * cos(yaw) - localX * sin(yaw),
      rise = 0;
    for (let h of hazards) {
      let dx = abs(h.x - x),
        dz = abs(h.z - z);
      if (h.bump && (h.s ? dz : dx) < 5.45)
        rise = max(rise, 0.17 * clamp(1 - (h.s ? dx : dz), 0, 1));
      if (!h.bump && dx < 1 && dz < 0.75) rise = -0.104;
    }
    wheelGroup.position.y +=
      (0.34 + rise + max(0, jump - 0.22) - wheelGroup.position.y) * dt * 16;
    wheelGroup.rotation.x -= (v * dt) / 0.34;
    if (localZ < 0) wheelGroup.rotation.y = turn() * 0.33;
  }
  if (!driving && state === "carry" && dist(foot, home) < 3) {
    client.walk(0.13, t, true);
  }
  if (state === "drive" && meal.includes("lassi"))
    bag.rotation.z *= 1.23 / (1 + save.drinks * 0.27);
}

const allRoads = Array.from({ length: 49 }, (_, i) => (i - 24) * 42);
const outerStops = [],
  chunks = new Map();
function createTile(i, tx, tz) {
  let savedSeed = seed;
  seed =
    (((Math.imul(tx + 1600, 73856093) ^ Math.imul(tz + 1600, 19349663)) >>> 0) %
      2147483646) +
    1;
  let g = new T.Group(),
    farm = i < 4,
    office = i === 6 || i === 7;
  box(g, farm ? 0x8fac49 : 0xada295, 0, 0.069, 0, 29, 0.14, 29);
  for (let x = -15; x <= 15; x += 5) {
    box(g, white, x, 0.009, 21, 0.098, 0.013, 1.72).rotation.y = PI / 2;
    box(g, white, 21, 0.009, x, 0.098, 0.013, 1.72);
  }
  if (farm) {
    for (let x = -12; x < 12; x += 1.4 + rand() * 1.4)
      box(
        g,
        pick([0x709237, 0xaeb635, 0x987744, 0xefbe5b]),
        x,
        0.33,
        -5,
        1.42,
        0.44,
        15,
      );
    for (let j = 0; j < 3 + rand() * 3; j++) {
      cyl(g, wood, j * 5 - 10, 1.83, -11, 0.28, 3.65);
      orb(g, 0x378045, j * 5 - 10, 4, -11, 4.3, 4.43, 4.33);
    }
    box(g, white, -7, 1.67, 7, 6, 3.3, 5);
    for (let s of [-1, 1])
      box(g, red, -7 + s * 1.7, 3.94, 7, 3.93, 0.29, 5.8).rotation.z =
        -s * 0.35;
  } else {
    for (let x of [-8, 7]) {
      let h = office
        ? 19 + 3 * Math.floor(rand() * 6)
        : 7 + 3 * Math.floor(rand() * 5);
      box(g, pick(walls), x, h / 2, -5, 12, h, 14);
      for (let k = 2; k < h; k += 3) {
        box(g, glass, x, k, 2.1, 10, 1.52, 0.1);
        box(g, glass, x, k, -12.1, 10, 1.52, 0.1);
        box(g, white, x, k + 1.1, -5, 12.34, 0.19, 14.62);
      }
    }
  }
  let y = office ? 2.1 : 0.14;
  box(g, pick(walls), 0, 3.4, 8.8, 9, 6.8, 7.6);
  box(g, white, 0, 6.85, 8.8, 9.4, 0.19, 8.18);
  box(g, wood, 0, y + 1.32, 12.64, 1.62, 2.64, 0.102);
  orb(g, yellow, 0.59, y + 1.24, 12.72, 0.16, 0.16, 0.15);
  for (let s of [-1, 1]) {
    box(g, glass, 2.86 * s, y + 1.75, 12.63, 1.73, 1.72, 0.12);
    box(g, white, 2.86 * s, y + 2.69, 12.93, 2.12, 0.18, 0.81);
  }
  if (office)
    for (let j = 0; j < 10; j++)
      box(
        g,
        0xd1bba0,
        0,
        (10 - j) * 0.105,
        12.91 + j * 0.449,
        3.1,
        (10 - j) * 0.21,
        0.46,
      );

  const shade = pick(colors);
  if (farm) {
    // Irrigation channels, threshing sheds, silos and water towers.
    for (let s of [-1, 1]) box(g, 0x508ca3, s * 13, 0.16, -4, 0.44, 0.13, 18);
    let kind = Math.floor(rand() * 4);
    if (kind === 0) {
      cyl(g, metal, 9, 3.5, 8, 4.2, 7);
      cyl(g, red, 9, 7.2, 8, 4.54, 0.53);
    } else if (kind === 1) {
      for (let x of [8, 11])
        for (let z of [6, 9]) cyl(g, white, x, 4, z, 0.32, 8);
      cyl(g, shade, 9.5, 9, 7.5, 5.3, 3.3);
    } else if (kind === 2) {
      for (let j = 0; j < 4; j++)
        box(g, 0xdeaf54, 9, 1 + j * 1.28, 8, 6 - j, 1.32, 5 - j * 0.55);
    } else {
      for (let j = 0; j < 3; j++)
        box(g, 0x34547a, 9, 1.1, 6 + j * 2.1, 6, 0.22, 1.9).rotation.x = 0.26;
    }
    for (let j = 0; j < 7; j++)
      cyl(g, wood, -13 + j * 4.3, 0.75, -13, 0.18, 1.5);
    box(g, wood, 0, 1, -13, 26, 0.11, 0.13);
  } else {
    for (let s of [-1, 1]) {
      let height = 3 + 3 * Math.floor(rand() * 4);
      if (rand() < 0.64) {
        box(g, pick(walls), 9 * s, height / 2, 8.46, 6.75, height, 9.51);
        for (let k = 2; k < height; k += 3) {
          box(g, glass, 9 * s, k, 13.25, 4.83, 1.4, 0.14);
          box(g, white, 9 * s, k + 0.81, 13.45, 5.77, 0.14, 0.54);
          box(g, shade, 9 * s, k - 0.63, 13.55, 5.38, 0.43, 0.81);
        }
        cyl(g, black, 9 * s, height + 0.9, 8, 2, 1.8);
      } else tree(g, s * 10, 9);
    }
    if (rand() < 0.55)
      for (let j = -2; j <= 2; j++)
        box(g, pick(colors), j, 5.59, 12.84, 0.89, 0.87, 0.12);
  }
  for (let s of [-1, 1]) cyl(g, shade, 1.37 * s, y + 1.51, 13, 0.14, 3);
  box(g, shade, 0, y + 3, 13, 3.43, 0.19, 1.16);
  if (rand() < 0.73) cyl(g, black, 2, 7.84, 9, 1.64, 2);
  bake(g);
  seed = savedSeed;
  return g;
}
function tileId(x, z) {
  let h = Math.imul(x + 1035, 2166136261) ^ Math.imul(z + 1043, 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  return max(abs(x), abs(z)) > 250 ? h % 4 : 4 + (h % 6);
}
function loadTiles(q) {
  let x0 = Math.floor(q.x / 42),
    z0 = Math.floor(q.z / 42);
  if (loadTiles.key === x0 + ":" + z0) return;
  loadTiles.key = x0 + ":" + z0;
  for (let [key, g] of chunks)
    if (abs(g.position.x - q.x) > 171 || abs(g.position.z - q.z) > 171) {
      scene.remove(g);
      g.children[0].geometry.dispose();
      chunks.delete(key);
    }
  for (let j = -3; j <= 3; j++)
    for (let k = -3; k <= 3; k++) {
      let x = 42 * (x0 + j) + 21,
        z = 42 * (z0 + k) + 21,
        key = x + ":" + z;
      if (max(abs(x), abs(z)) < 84 || chunks.has(key)) continue;
      let obj = createTile(tileId(x, z), x, z);
      obj.position.set(x, 0, z);
      scene.add(obj);
      chunks.set(key, obj);
    }
}
for (let x of [-231, -189, -147, -105, -63, -21, 21, 63, 105, 147, 189, 231])
  for (let z of [-231, -189, -147, -105, 105, 147, 189, 231]) {
    let i = tileId(x, z),
      office = i === 6 || i === 7;
    outerStops.push({
      x,
      z: z + 13.41,
      name: office ? "Skyline Offices" : "Shanti Apartments",
      rot: 0,
      height: office ? 2.1 : 0.15,
    });
  }
for (let i = 1; i <= 10; i++)
  outerStops.push({
    x: 21 + 42 * i,
    z: 286.41 + 42 * i,
    name: "Village Farm " + i,
    rot: 0,
    height: 0.15,
  });
let innerCount = homes.length;
homes.push(...outerStops);
let longTrip = false;
function elevation(p) {
  if (max(abs(p.x), abs(p.z)) < 89)
    return min(grid(p.x), grid(p.z)) > 6 ? 0.15 : 0;
  let x = Math.floor(p.x / 42) * 42 + 21,
    z = Math.floor(p.z / 42) * 42 + 21,
    id = tileId(x, z);
  if (
    (id === 6 || id === 7) &&
    abs(p.x - x) < 1.58 &&
    p.z - z >= 12.5 &&
    p.z - z < 17.3
  )
    return clamp((17.3 - p.z + z) * 0.47, 0, 2.1);
  return min(grid(p.x), grid(p.z)) > 6 ? 0.15 : 0;
}

const dashboard = group(cam),
  speedDial = group(dashboard),
  windshield = group(dashboard);
scene.add(cam);
box(dashboard, black, 0, -0.38, -0.61, 1.27, 0.26, 0.33);
box(dashboard, yellow, 0, -0.26, -0.76, 1.33, 0.045, 0.08);
for (let s of [-1, 1]) {
  box(dashboard, black, s * 0.61, 0, -0.65, 0.038, 1, 0.05).rotation.z =
    0.055 * s;
  orb(dashboard, metal, s * 0.53, 0.047, -0.62, 0.124, 0.146, 0.04);
  box(dashboard, black, s * 0.22, -0.237, -0.52, 0.27, 0.052, 0.066);
  for (let k = 0; k < 5; k++)
    orb(
      dashboard,
      k % 2 ? red : yellow,
      s * (0.41 + k * 0.031),
      0.31 - k * 0.043,
      -0.65,
      0.032,
      0.042,
      0.039,
    );
}
box(dashboard, black, 0, 0.37, -0.63, 1.33, 0.12, 0.18);
cyl(dashboard, white, 0, -0.224, -0.45, 0.156, 0.016).rotation.x = PI / 2;
speedDial.position.set(0, -0.224, -0.437);
box(speedDial, red, 0, 0.031, 0, 0.006, 0.062, 0.007);
bake(dashboard);
const ornament = orb(
  dashboard,
  yellow,
  0.29,
  -0.193,
  -0.691,
  0.115,
  0.12,
  0.112,
);
const strip = add(tuk, new T.PointLight(0xffffff, 0, 3), 0, 0.32, 0.3);
const bumperScars = group(tuk.body);
for (let j = 0; j < 5; j++)
  box(
    bumperScars,
    0x563625,
    0.49 - j * 0.098,
    0.67,
    0.0 + 1.545,
    0.094,
    0.021,
    0.019,
  ).rotation.z = 0.57;
bake(bumperScars);
let orderSteam = [],
  clouds = [],
  particles = [];
const hazeMat = new T.MeshBasicMaterial({
  transparent: true,
  opacity: 0.24,
  color: 0xffffff,
  depthWrite: false,
});
for (let shopPoint of shops) {
  for (let j = 0; j < 4; j++) {
    let o = orb(
      scene,
      hazeMat,
      shopPoint.x + 2.37 * cos(shopPoint.rot),
      1,
      shopPoint.z - 2.37 * sin(shopPoint.rot),
      0.21,
      0.34,
      0.21,
    );
    orderSteam.push({ o, j });
  }
}
for (let j = 0; j < 18; j++)
  particles.push(orb(scene, j % 2 ? yellow : red, 0, 0, 0, 0.063, 0.08, 0.072));
let scatter = -10,
  origin = new T.Vector3(),
  handAt = -20,
  driverAction = "",
  replyAt = -30,
  clatter = 0;
function animateWorld(dt, q) {
  dashboard.visible = driving && view === 3 && state !== "offer";
  ornament.visible = !!save.ornament;
  ornament.material = mat(dyes[save.ornament]);
  ornament.position.x = 0.29 + lean * 0.056;
  speedDial.rotation.z = 1.58 - abs(v) * 0.118;
  strip.intensity = save.lights ? 3 : 0;
  strip.color.set(dyes[save.lights]);
  bumperScars.visible = save.damage >= 8;
  for (let { o, j } of orderSteam) {
    let f = (t * 0.68 + j * 0.25) % 1;
    o.position.y = 1.21 + f * 1.33;
    o.scale.setScalar(0.14 + f * 0.24);
    o.visible = dist(o.position, q) < 29;
  }
  let z = t - scatter;
  for (let [j, p] of particles.entries()) {
    p.visible = z < 0.85;
    if (p.visible)
      p.position.set(
        origin.x + z * sin(j * 3.37) * 1.51,
        max(0.08, origin.y + z * (1.2 + (j % 5) * 0.49) - 5 * z * z),
        origin.z + z * cos(j * 3.37) * 1.51,
      );
  }
  if (!driving) {
    let f = t - handAt;
    if (f < 0.46) {
      for (let a of driver.arms) a.rotation.x = 1.23 + sin(f * 6.8) * 0.54;
      driver.rotation.x = -sin(f * 6.8) * 0.21;
    } else driver.rotation.x = 0;
  }
  if (dist(q, client.position) < 5 && client.visible) {
    client.rotation.y = Math.atan2(
      client.position.x - q.x,
      client.position.z - q.z,
    );
    client.walk(0.11, t, true);
  }
  if (t - replyAt > 5) {
    for (let a of actors)
      if (a.type === "walk" && dist(a.g.position, q) < 2.15 && abs(v) > 4) {
        replyAt = t;
        a.g.walk(0.3, t, true);
        note("Careful! Pedestrians crossing");
        break;
      }
  }
}
function spilled() {
  origin.copy(bag.position);
  scatter = t;
  positional(194, 0.16, origin, "sawtooth");
}
const outTraffic = [];
for (let j = 0; j < 16; j++) {
  let g = j % 3 ? car(2) : person(scene, j + 1);
  outTraffic.push({ g, axis: j % 2, offset: j * 21, walking: j % 3 === 0 });
}
function commuters(q) {
  for (let [j, a] of outTraffic.entries()) {
    let { g, axis, offset, walking } = a;
    if (max(abs(q.x), abs(q.z)) < 94) {
      g.visible = false;
      continue;
    }
    let d = j % 4 < 2 ? 1 : -1;
    let lane = 42 * (round((axis ? q.x : q.z) / 42) + Math.floor(j / 6) - 1);
    let start = axis ? q.z : q.x,
      along =
        84 +
        start -
        ((((84 + start - (t * (walking ? 1.2 : 7) * d + offset)) % 168) + 168) %
          168);
    let across = lane + (walking ? 6.51 : 2.62) * d;
    g.position.set(
      axis ? across : along,
      walking ? 0.15 : 0,
      axis ? along : across,
    );
    g.rotation.y = axis ? (d === 1 ? PI : 0) : (-d * PI) / 2;
    g.visible = dist(q, g.position) < 66;
    if (g.visible && walking) g.walk(0.9, t, false);
    if (g.visible && driving && dist(q, g.position) < 1.61 && abs(v) > 3) {
      impact(abs(v));
      v *= 0.23;
    }
  }
}

function setupOrder() {
  let index = forced ?? orderNo % 15;
  if (index === 7)
    home = outerStops.filter((h) => h.height > 1)[
      save.n % outerStops.filter((h) => h.height > 1).length
    ];
  if (index === 8) home = outerStops[save.n % 96];
  if (longTrip) {
    home = outerStops.at(-1 - (save.n % 10));
    longTrip = false;
  }
  forced = null;
  mode = modes[index];
  meal = meals[index];
  stage = elapsed = miles = 0;
  secured = false;
  phoneMessage = "";
  extraStop = ["Multi-drop", "Office lunch", "Wedding feast"].includes(mode)
    ? homes[(homes.indexOf(home) + 37) % homes.length]
    : null;
  secondShop = ["Emergency catering", "Extra item"].includes(mode)
    ? shops[(orderNo + 1) % 5]
    : null;
  limit = round(
    (mode === "Express"
      ? 40
      : mode === "Rival race"
        ? 30
        : mode === "Keep hot"
          ? 60
          : 78) +
      dist(home, shop) * 0.7 +
      (extraStop || secondShop ? 120 : 0),
  );
  reward = round(
    140 +
      dist(home, shop) * 1.25 +
      index * 11 +
      (extraStop || secondShop ? 180 : 0),
  );
  if (home.height > 1)
    phoneMessage = "Climb the front steps to the raised doorway.";
  if (mode === "Mystery")
    phoneMessage =
      "Find the customer in " +
      districts[district(home)] +
      " near " +
      home.name +
      ".";
  if (secondShop)
    phoneMessage =
      "Load the first bag, then collect another order from " +
      secondShop.name +
      ".";
  if (extraStop)
    phoneMessage =
      "Two customers share this order. Return to your auto after the first handoff.";
  if (extraStop) limit += round(dist(home, extraStop) * 0.35);
  if (mode === "VIP") phoneMessage = "Keep food above 80% condition.";
}
function switchHome(next) {
  home = next;
  client.position.set(home.x, home.height || 0.15, home.z);
  client.rotation.y = home.rot;
}
function handoff() {
  if (home.height > 1 && foot.y < 1.12 && dist(home, foot) > 1.4)
    return note("Climb the front steps");
  if (extraStop) {
    switchHome(extraStop);
    extraStop = null;
    state = "drive";
    stage++;
    phoneMessage = "One more stop! Return to your tuk tuk.";
    note(phoneMessage);
    walkYaw = Math.atan2(foot.x - carpos.x, foot.z - carpos.z);
    return;
  }
  finish(mode !== "VIP" || hp >= 80);
}
function loadCargo() {
  cargo.clear();
  state = "drive";
  if (secondShop) {
    shop = secondShop;
    secondShop = null;
    state = "pickup";
    bag.visible = false;
    stage++;
    note("Second pickup • " + shop.name);
  }
}
let replacement = 0;
function payout(ok, pay) {
  replacement = 0;
  if (!ok) {
    if (hp <= 0) {
      replacement = min(save.cash, 35);
      save.cash -= replacement;
    }
    save.streak = 0;
    persist();
    return 0;
  }
  if (save.day !== today()) {
    save.day = today();
    save.daily = 0;
  }
  save.daily++;
  if (mode === "Monsoon" && ++save.monsoon >= 10) award("Monsoon Messiah");
  save.streak = mode === "Express" ? save.streak + 1 : 0;
  if (save.streak >= 5) award("Extra Spicy");
  if (miles > 2 * dist(shop, home)) award("The Long Way Home");
  if (mode === "Fragile" && hp >= 99) award("Lassi Survivor");
  if (mode === "Rival race") award("First past the post");
  pay +=
    save.drivers * 75 +
    (save.daily === 3 ? 300 : 0) +
    (save.ride === 7 ? 65 : 0) +
    (extraStop || stage ? save.capacity * 45 : 0);
  if (online) {
    if (worker && live?.ready) events.push({ event: "finish", walk: true });
    else if (!worker) netEvent = "finish";
    netPoints = pay;
  }
  return pay;
}
import { CargoTray } from "./cargo.js";
const cargo = new CargoTray(tuk.body);
let packaging = 100;
let slide = 0,
  slideV = 0,
  prevSpeed = 0,
  bounce = 0,
  bounceV = 0,
  rollTime = 0,
  spillTime = 0,
  footJump = 0,
  footV = 0;
const tray = group(tuk.body, 0, 0.49, 1.78),
  stain = group(tuk.body),
  door = group(tuk.body, 0, 0.48, 1.98);
box(tray, metal, 0, -0.05, 0, 1.48, 0.097, 0.68);
for (let s of [-1, 1]) box(tray, black, s * 0.709, 0.09, 0, 0.046, 0.24, 0.68);
box(door, wood, 0, 0.085, 0, 1.42, 0.19, 0.07);
for (let j = 0; j < 12; j++)
  orb(
    stain,
    0xc44913,
    rand() * 1.2 - 0.6,
    0.49,
    1.54 + rand() * 0.5,
    0.22,
    0.034,
    0.16,
  );
bake(tray);
bake(stain);
bake(door);
let secondBag = bag.clone(),
  strapMesh = box(bag, black, 0, 0.35, 0, 0.091, 0.75, 0.52);
scene.add(secondBag);
let rival = auto(scene),
  racePath = [],
  raceTime = 0;
// Service counters, street signs and active customers face the sidewalk.
const vendors = [],
  steamFans = [];
for (const [i, p] of shops.entries()) {
  let shopfront = group(scene, p.x, 0.15, p.z);
  shopfront.rotation.y = p.rot;
  let attendant = person(shopfront, 10 + i);
  attendant.position.set(0.52, 0, -0.31);
  vendors.push(attendant);
  let counter = group(shopfront);
  box(counter, wood, 0, 0.47, 0.17, 2.6, 0.94, 0.54);
  box(counter, white, 0, 0.99, 0.17, 2.68, 0.118, 0.61);
  for (let s of [-1, 1]) {
    cyl(counter, metal, s * 0.88, 1.174, 0.18, 0.476, 0.26);
    cyl(counter, s === 1 ? red : yellow, s * 0.88, 1.31, 0.18, 0.42, 0.033);
  }
  sign(counter, "PICK UP  •  यहाँ", 0, 0.61, 0.46, 2.23, 0.45, "#c3421b");
  bake(counter);
  let fan = group(shopfront, 0, 2.22, 0.12);
  for (let j = 0; j < 3; j++) {
    let blade = group(fan);
    blade.rotation.y = (j * 2 * PI) / 3;
    box(blade, metal, 0.36, 0, 0, 0.64, 0.044, 0.154);
  }
  steamFans.push(fan);
}
const addressPlate = group(),
  houseLight = add(addressPlate, new T.PointLight(0xffc065, 0, 5), 0, 2, 0);
let previousAddress = null;
const lamps = group(),
  dust = new T.BufferGeometry(),
  dustCoords = new Float32Array(84);
dust.setAttribute("position", new T.BufferAttribute(dustCoords, 3));
const spray = new T.Points(
  dust,
  new T.PointsMaterial({
    size: 0.112,
    transparent: true,
    opacity: 0.45,
    color: 0xe2bf83,
  }),
);
spray.frustumCulled = false;
scene.add(spray);
const puddles = group(),
  patches = [],
  bridge = group(scene, 0, 0, 107);
for (let i = 0; i < 15; i++) {
  let x = roads[i % 5],
    z = -68 + i * 9.4;
  let p = group(lamps, x + 5.24, 0, z);
  box(p, black, 0, 2.5, 0, 0.13, 5, 0.13);
  box(p, metal, -0.79, 5, 0, 1.72, 0.138, 0.25);
  box(p, white, -1.44, 4.89, 0, 0.52, 0.126, 0.35);
  bake(p);
  let puddle = orb(
    puddles,
    0x59859a,
    x + sin(i) * 3.5,
    0.029,
    z,
    2 + sin(i),
    0.039,
    3 + cos(i),
  );
  patches.push(puddle.position);
}
bake(puddles);
let river = box(bridge, 0x318596, 0, 0.013, 0, 78, 0.02, 19);
box(bridge, 0x69606a, 0, 0.046, 0, 12, 0.05, 19.3);
for (let s of [-1, 1]) {
  box(bridge, white, s * 5.91, 0.87, 0, 0.24, 0.22, 19.3);
  for (let j = -9; j <= 9; j += 2)
    cyl(bridge, metal, s * 5.91, 0.51, j, 0.13, 1.02);
}
bake(bridge);
let roadFeatures = [
  { x: 126, z: 21, type: "Ramp" },
  { x: -126, z: -63, type: "Gravel" },
  { x: 84, z: 105, type: "Mud" },
  { x: 42, z: 63, type: "Road repair" },
  { x: -42, z: 21, type: "Broken pavement" },
  { x: 0, z: 147, type: "Ramp" },
  { x: 0, z: 210, type: "Gravel" },
];
let broken = group();
for (let [i, p] of roadFeatures.entries()) {
  if (p.type === "Ramp")
    box(broken, 0x9b6851, p.x, 0.26, p.z, 5, 0.14, 4).rotation.x = -0.142;
  else
    for (let j = 0; j < 32; j++)
      box(
        broken,
        i === 2 ? 0x77523b : j % 2 ? 0x777372 : 0x645c53,
        p.x + sin(1.65 * j) * 3.3,
        0.04,
        p.z + cos(j) * 2,
        0.47 + (j % 4) * 0.21,
        0.057,
        0.73,
      );
}
bake(broken);
const parked = group(scene, 5.03, 0, -35);

box(parked, 0xaa2b34, 0, 0.71, 0, 1.83, 1.02, 3.71);
box(parked, glass, 0, 1.41, 0.08, 1.68, 0.62, 2.61);
box(parked, red, 0, 1.76, 0.08, 1.75, 0.12, 2.71);
for (let i of [-1, 1])
  for (let j of [-1, 1]) wheel(parked, i * 0.87, j * 1.21, 0.71);
const carDoor = group(parked, -0.97, 0.97, -1);
box(carDoor, red, 0, 0, 0.74, 0.09, 0.55, 1.47);
box(carDoor, glass, 0, 0.46, 0.74, 0.08, 0.45, 1.47);
bake(parked);
const currentRoad = () =>
  roadFeatures.find(
    (p) => abs(p.x - carpos.x) < 3.4 && abs(p.z - carpos.z) < 2.12,
  );
let sliding = 0;
function streets(dt, q) {
  const time = worldTime();
  carDoor.rotation.y = -1.03 * clamp(sin(time * 0.57) * 3, 0, 1);
  vendors.forEach((a, i) => {
    a.walk(0, time, false);
    a.arms[i % 2].rotation.x = 1.34 + sin(time * 3) * 0.4;
  });
  for (let f of steamFans) f.rotation.y = time * 6;
  if (previousAddress !== home) {
    while (addressPlate.children.length > 1)
      addressPlate.remove(addressPlate.children.at(-1));
    sign(
      addressPlate,
      "№ " + (homes.indexOf(home) + 1),
      0,
      0,
      0,
      1.05,
      0.46,
      "#113952",
    );
    previousAddress = home;
  }
  addressPlate.visible =
    client.visible && !(mode === "Mystery" && dist(q, home) > 18);
  addressPlate.position.set(home.x, (home.height || 0.15) + 2.08, home.z);
  addressPlate.rotation.y = home.rot;
  houseLight.intensity = dark ? 4 : 0;
  puddles.visible = rain;
  spray.visible = driving && abs(v) > 3 && !rain;
  if (spray.visible) {
    for (let j = 0; j < 28; j++) {
      let u = (j / 28 + time * 1.8) % 1;
      dustCoords.set(
        [
          q.x + sin(yaw) * (u * 2 + 1.35) + cos(yaw) * (j % 2 ? 1 : -1),
          0.09 + u * 0.51,
          q.z + cos(yaw) * (u * 2 + 1.35) - sin(yaw) * (j % 2 ? 1 : -1),
        ],
        j * 3,
      );
    }
    dust.attributes.position.needsUpdate = true;
  }
  if (!driving || state === "offer") return;
  const p = currentRoad();
  if (p?.type === "Mud") v *= Math.exp(-dt * 1.64);
  if (p?.type === "Ramp" && v > 5 && jump === 0 && carpos.z < p.z)
    impact(v * 1.24);
  if (
    (p?.type === "Broken pavement" || p?.type === "Road repair") &&
    abs(v) > 7
  )
    impact(abs(v) * 0.73);
  if (rain && patches.some((a) => dist(a, q) < 1.22)) v *= Math.exp(-dt * 0.47);
  if (
    abs(q.z + 35) < 1.96 &&
    q.x > (carDoor.rotation.y < -0.48 ? 2.27 : 3.35) &&
    q.x < 6 &&
    abs(v) > 1.5
  ) {
    impact(abs(v) * 1.3);
    v *= 0.18;
  }
  if (
    !save.badges.includes("Holy Cow!") &&
    actors.some(
      (a) =>
        a.type === "cow" &&
        dist(a.g.position, q) < 3.55 &&
        dist(a.g.position, q) > 1.72,
    ) &&
    abs(v) > 9
  )
    award("Holy Cow!");
}

function mechanics(dt, q) {
  streets(dt, q);
  city(dt, q);
  if (mode === "Rival race" && state !== "offer" && state !== "pickup") {
    rival.visible = true;
    let u = clamp(elapsed / limit, 0, 1) * (racePath.length - 1),
      i = min(Math.floor(u), racePath.length - 2),
      a = racePath[i],
      b = racePath[i + 1];
    rival.position.set(
      a.x + (b.x - a.x) * (u - i),
      0,
      a.z + (b.z - a.z) * (u - i),
    );
    rival.rotation.y = Math.atan2(a.x - b.x, a.z - b.z);
  } else rival.visible = false;
  if (state !== "pickup" || stage) elapsed += dt;
  if (state === "drive" && elapsed > 8 && mode === "Address change" && !stage) {
    stage = 1;
    switchHome(homes[(homes.indexOf(home) + 13) % homes.length]);
    left += 55;
    phoneMessage = "New address • № " + (homes.indexOf(home) + 1);
    note(phoneMessage);
    beep(750);
  }
  if (state === "drive" && elapsed > 15 && !phoneMessage) {
    phoneMessage = "Customer • Are you close? Please bring it to the door.";
    note(phoneMessage);
  }
  if (!driving) {
    footV -= dt * 13;
    footJump = max(0, footJump + footV * dt);
    if (!footJump) footV = 0;
    q.y += footJump;
  }
  if (driving && state !== "offer") {
    miles += abs(v) * dt;
    save.fuel = max(
      0,
      save.fuel - abs(v) * dt * (save.ride === 6 ? 0.007 : 0.016),
    );
    if (save.fuel === 0) v = clamp(v, -4, 5);
    if (save.damage > 65) v = clamp(v, -6, 11);
    let pressure = abs(turn() * v) / (1 + save.roll * 0.22);
    tilt +=
      pressure > 17
        ? dt * 1.4
        : pressure > 12
          ? (0.77 - tilt) * dt * 3
          : -dt * 3;
    tilt = clamp(tilt, 0, 1.42);
    if (tilt > 0.42) {
      rollTime += dt;
      if (rollTime >= 5) award("Two Wheels Good");
    } else rollTime = 0;
    if (tilt > 1.35 && !tipped) {
      tipped = true;
      impact(52);
    }
    if (tipped) {
      v = 0;
      note("Overturned • R to recover");
    }
    tuk.rotation.z = tipped ? 1.53 : -Math.sign(turn()) * tilt * 0.48;
    tuk.position.y = tipped ? 0.93 : tilt * 0.32;
  }
  const acceleration = (v - prevSpeed) / max(0.001, dt);
  prevSpeed = v;
  const transporting =
    state === "drive" ||
    ((state === "pickup" || state === "load") &&
      stage > 0 &&
      ["Emergency catering", "Extra item"].includes(mode));
  if (!transporting && cargo.active) cargo.clear();
  if (transporting && !cargo.active)
    cargo.load(
      meal,
      !!extraStop ||
        (stage > 0 && ["Emergency catering", "Extra item"].includes(mode)),
    );
  cargo.root.visible = !actions.busy;
  if (state === "drive") bag.visible = false;
  if (transporting) {
    let status = cargo.simulate(
      dt,
      acceleration,
      turn() * abs(v),
      secured,
      save.straps,
      tuk.rotation.z + lean,
      save.drinks,
    );
    packaging = min(packaging, status.packaging);
    hp = max(0, hp - status.leak);
    if (status.lost && state === "drive") {
      if (dist(carpos, home) < 9) award("Butter Fingers");
      if (meal.includes("naan")) award("Absolute Naan-sense");
      state = "lost";
      drop = rear();
      if (!open(drop.x, drop.z, 0.25)) drop = { x: carpos.x, z: carpos.z };
      cargo.clear();
      bag.visible = true;
      secured = false;
      note("Bag fell out! Stop and retrieve it");
    }
  }
  stain.visible = save.dirt > 0;
  door.rotation.x += ((driving ? 0 : 1.43) - door.rotation.x) * dt * 5;
  secondBag.visible = false;
  if (view >= 3 && driving && state !== "offer") {
    let d = view === 3 ? 0.76 : view === 4 ? 1.61 : 2.94,
      y = view === 3 ? 1.7 : view === 4 ? 1.28 : 1.61;
    if (view === 5) d = -2.94;
    cam.position.set(
      carpos.x - sin(yaw) * d,
      y + jump,
      carpos.z - cos(yaw) * d,
    );
    cam.lookAt(
      carpos.x - sin(yaw) * (view === 5 ? -1.68 : 6),
      view === 5 ? 0.7 : 1.12,
      carpos.z - cos(yaw) * (view === 5 ? -1.68 : 6),
    );
    if (view === 3) tuk.visible = false;
  }
}

function offer() {
  if (state === "result") {
    driver.rotation.x = 0;
    driving = true;
    driver.visible = false;
    view = 0;
    tilt = 0;
    tipped = false;
  }
  state = "offer";
  if (!driving) {
    driving = true;
    driver.visible = false;
  }
  shop = shops[orderNo % 5];
  if (!orderNo)
    home = homes.find((a) => a.x === -7 && a.z < -44 && a.z > -69) || homes[0];
  else {
    let options = homes.slice(0, innerCount).filter((a) => dist(a, shop) > 55);
    home = options[(orderNo * 37) % options.length];
  }
  setupOrder();
  $("order").hidden = false;
  $("order").innerHTML =
    "<small>CURRYDASH　 /　 ORDER " +
    String(orderNo + 1).padStart(3, "0") +
    "</small><h2>" +
    meal +
    "</h2><div class=mint>" +
    shop.name +
    " → № " +
    (homes.indexOf(home) + 1) +
    "</div><p>" +
    mode +
    "　•　" +
    clock(limit) +
    "　•　 ₹" +
    reward +
    " + tip</p><button class=gold id=start>Accept delivery　 →</button>";
  $("start").onclick = () => {
    sound();
    beep();
    state = "pickup";
    if (live?.ready) events.push({ event: "start", walk: false });
    hp = temp = 100;
    left = limit;
    packaging = 100;
    cargo.clear();
    $("order").hidden = $("brand").hidden = true;
    racePath = [shop, ...pathTo(shop, home)];
    setWeather(mode === "Monsoon" ? "Monsoon" : "Sunny");
    dayTime = mode === "Midnight" ? 23 : 9 + (orderNo % 5) * 2;
    dark = dayTime >= 19;
    client.position.set(home.x, home.height || 0.15, home.z);
    client.rotation.y = home.rot;
    client.visible = true;
    view = 0;
    orbit = 0;
    if (!driving) walkYaw = Math.atan2(foot.x - carpos.x, foot.z - carpos.z);
  };
}
function clock(s) {
  return (
    Math.floor(Math.ceil(max(0, s)) / 60) +
    ":" +
    String(Math.ceil(max(0, s)) % 60).padStart(2, "0")
  );
}
function menu(s) {
  keys = {};
  $("menu").hidden = !s;
  $("menu").innerHTML = s || "";
  if (gain) gain.gain.value = 0;
  if (mixer) mixer({ silent: true });
}
function finish(ok) {
  actions.reset();
  if (racing && !ok) racing = false;
  if (coJob && !ok) {
    netEvent = "cancel";
    coJob = false;
  }
  v = 0;
  cargo.clear();
  bag.visible = client.visible = false;
  state = "result";
  let stars = ok
      ? clamp(
          Math.ceil((hp * 0.6 + temp * 0.25 + (15 * left) / limit) / 20),
          1,
          5,
        )
      : 0,
    pay = ok ? round(reward * (hp / 130 + 0.23) + stars * 12 + left * 0.41) : 0;
  const subtotal = pay;
  pay = payout(ok, round(pay * (0.8 + 0.002 * packaging)));
  if (ok) {
    save.cash += pay;
    save.n++;
    save.stars += stars;
    save.best = max(save.best, round(left));
    if (hp >= 99.99) save.perfect++;
    for (let [test, label] of [
      [left > limit / 2, "Curry in a Hurry"],
      [save.perfect >= 10, "No Spill, No Problem"],
      [mode === "Monsoon", "Rain Rider"],
      [mode === "Fragile" && hp === 100, "Lassi Survivor"],
      [save.n >= 12, "Curry Legend"],
    ])
      if (test && !save.badges.includes(label)) save.badges.push(label);
    orderNo++;
    persist();
  }
  menu(
    "<small>CURRYDASH　 /　 RECEIPT</small><h2>" +
      (ok
        ? "Delivered!　₹" + pay
        : hp <= 0
          ? "Curry spilled!"
          : temp <= 0
            ? "Order went cold"
            : mode === "VIP" && hp < 80
              ? "VIP declined"
              : "Out of time") +
      "</h2><b>" +
      "★".repeat(stars) +
      "☆".repeat(5 - stars) +
      "</b><p>" +
      meal +
      "<br>" +
      (ok
        ? stars === 5
          ? "“Still piping hot. Thank you!”"
          : stars >= 3
            ? "“Thanks for bringing dinner!”"
            : "“Please be gentler next time.”"
        : "“Maybe next time.”") +
      (replacement ? "<br>Replacement −₹" + replacement : "") +
      "<br>Delivery, time and tip ₹" +
      subtotal +
      "<br>Package adjustment −₹" +
      (subtotal - round(subtotal * (0.8 + 0.002 * packaging))) +
      "<br>Bonuses ₹" +
      (pay -
        round(subtotal * (0.8 + 0.002 * packaging)) -
        (ok ? save.drivers * 75 : 0)) +
      "<br>Company income ₹" +
      (ok ? save.drivers * 75 : 0) +
      "<br>Packaging " +
      round(packaging) +
      "%" +
      "<br>Condition " +
      round(hp) +
      "%　•　Heat " +
      round(temp) +
      "%<br>" +
      clock(left) +
      " to spare</p><button class=gold id=next>" +
      (ok ? "Next order" : "Try again") +
      "</button>",
  );
  $("next").onclick = () => {
    menu();
    offer();
  };
  beep(ok ? 850 : 140, 0.55);
}
import { characterActions } from "./animation.js";
const actions = characterActions({
  driver,
  client,
  tuk,
  bag,
  scene,
  knock: () => beep(163, 0.09),
});
function exit() {
  if (abs(v) > 1.5) return note("Brake before getting out");
  for (let angle of [yaw + PI / 2, yaw - PI / 2, yaw, yaw + PI].sort(
    (a, b) =>
      dist({ x: carpos.x + sin(a) * 2, z: carpos.z + cos(a) * 2 }, target()) -
      dist({ x: carpos.x + sin(b) * 2, z: carpos.z + cos(b) * 2 }, target()),
  )) {
    let x = carpos.x + sin(angle) * 1.91,
      z = carpos.z + cos(angle) * 1.91;
    if (open(x, z, 0.32)) {
      foot.set(x, 0.15, z);
      break;
    }
  }
  v = 0;
  driving = false;
  driver.visible = true;
  actions.begin("exit");
  walkYaw = Math.atan2(foot.x - target().x, foot.z - target().z);
  orbit = 0;
  view = 0;
}
function interact(key) {
  if (actions.busy) return;
  handAt = t;
  if (paused() || state === "offer") return;
  let d = dist(active(), target()),
    near = dist(foot, carpos) < 3.45;
  if (driving) {
    exit();
    return;
  }
  if (key === "e" && near && !["load", "carry"].includes(state)) {
    actions.begin("enter");
    driving = true;
    driver.visible = false;
    orbit = 0;
    return;
  }
  if ((state === "pickup" && d < 2.55) || (state === "lost" && d < 2.55)) {
    actions.begin(
      "pickup",
      new T.Vector3(target().x, state === "lost" ? 0.13 : 1.1, target().z),
    );
    if (live?.ready && state === "pickup")
      events.push({ event: "collect", walk: true });
    state = "load";
    bag.visible = true;
    walkYaw = Math.atan2(foot.x - rear().x, foot.z - rear().z);
  } else if (state === "load" && dist(foot, rear()) < 3.12) {
    actions.begin("load");
    loadCargo();
  } else if (state === "drive" && near) {
    actions.begin("unload");
    state = "carry";
    bag.visible = true;
    cargo.clear();
    walkYaw = Math.atan2(foot.x - home.x, foot.z - home.z);
  } else if (state === "carry" && d < 2.7)
    return actions.begin("deliver", null, handoff);
  else if (state === "carry" && near) {
    state = "drive";
  } else return note("Move closer to the marker");
  beep(680);
}
function close() {
  if (state !== "result") {
    menu();
    $("map").classList.remove("big");
  }
}
$("garage").onclick = () => {
  if (state !== "result") garage();
};
function help() {
  if (state === "result") return;
  menu(
    "<small>MASALAPUR　 /　 PAUSED</small><h2>Driver’s guide</h2><p>W S　Accelerate / reverse or walk<br>A D　Steer or turn on foot<br>Shift　Run　•　Space　Brake<br>E　Get in or out　•　F　Handle food<br>C　Camera　•　Drag to look around<br>M　Map　•　H　Horn　•　R　Recover<br>Esc　Pause or resume<br>Tab　Phone • X　Straps • L　Lights<br>P　Photo • Space on foot　Jump<br>Pad　Left stick / triggers • A handle • X exit • B brake</p><p>Follow the yellow marker. Carry the order to the rear of your auto. Slow down for bumps and potholes. If the bag falls out, stop and collect it. The timer starts at pickup.</p><button id=weather>Rain " +
      (rain ? "on" : "off") +
      "</button><button id=night>" +
      (dark ? "Day" : "Night") +
      "</button><button id=mute>Sound " +
      (muted ? "off" : "on") +
      "</button><button id=back class=gold>Resume</button>",
  );
  $("weather").onclick = () => {
    setWeather(rain ? "Sunny" : "Rain");
    help();
  };
  $("night").onclick = () => {
    dayTime = dark ? 10 : 22;
    dark = !dark;
    help();
  };
  $("mute").onclick = () => {
    muted = !muted;
    help();
  };
  $("back").onclick = close;
}
$("help").onclick = help;
function press(k) {
  if (k === "escape") return paused() ? close() : help();
  if (paused()) return;
  sound();
  keys[k] = true;
  if (k === "tab") {
    phone();
    return;
  }
  if (k === "p") photo();
  if (k === "l") headlights = !headlights;
  if (k === "x") strap();
  if (k === "h") hornAt = t;
  if (k === " " && !driving && !footJump) footV = 4.4;
  if (state === "offer") {
    if (k === "enter") $("start").click();
    return;
  }
  if ((k === "e" || k === "f") && !(racing && world.until > 0)) interact(k);
  if (k === "h") beep(260 + save.horn * 110, 0.48);
  if (k === "m") $("map").classList.toggle("big");
  if (k === "c") view = (view + 1) % 6;
  if (k === "r" && driving) {
    tipped = false;
    tilt = 0;
    v = 0;
    yaw = 0;
    if (abs(carpos.x - 42 * round(carpos.x / 42)) < 7)
      carpos.x = round(carpos.x / 42) * 42;
    else {
      carpos.z = round(carpos.z / 42) * 42;
      yaw = PI / 2;
    }
  }
}
onkeydown = (e) => {
  if (e.key === "Tab" || e.key === " ") e.preventDefault();
  if (e.target.tagName === "INPUT" && e.key !== "Escape") return;
  if (!e.repeat) press(e.key.toLowerCase());
};
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
onblur = () => {
  keys = {};
  if (state !== "offer" && !paused()) help();
};
$("view").onpointermove = (e) => {
  if (e.buttons) {
    if (driving) orbit -= e.movementX * 0.007;
    else walkYaw -= e.movementX * 0.007;
  }
};
$("map").style.pointerEvents = "auto";
$("map").onclick = () => $("map").classList.toggle("big");
for (let [k, l] of Object.entries({
  a: "◀",
  d: "▶",
  e: "E",
  shift: "Run",
  f: "F",
  " ": "Brake",
  r: "R",
  s: "▼",
  w: "▲",
})) {
  let b = document.createElement("button");
  b.dataset.control = k;
  b.innerText = l;
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    press(k);
  };
  b.onpointercancel =
    b.onlostpointercapture =
    b.onpointerup =
      () => (keys[k] = false);
  $("touch").append(b);
}
offer();

const grid = (n) => abs(n - round(n / 42) * 42),
  open = (x, z, r) =>
    max(abs(x), abs(z)) < 1014 - r && min(grid(x), grid(z)) < 8 - r;
let gamepadKeys = {},
  padButtons = [];
function poll() {
  const pad = Array.from(navigator.getGamepads?.() || []).find(Boolean);
  if (!pad) {
    gamepadKeys = {};
    padButtons = [];
    return;
  }
  const down = (i) => !!pad.buttons[i]?.pressed;
  const tapped = (i) => down(i) && !padButtons[i];
  if (paused()) {
    const list = Array.from(
      $("menu").querySelectorAll("button:not(:disabled)"),
    );
    let index = list.indexOf(document.activeElement);
    if (
      list.length &&
      (index < 0 || tapped(12) || tapped(13) || tapped(14) || tapped(15))
    ) {
      index =
        index < 0
          ? 0
          : (index + list.length + (tapped(12) || tapped(14) ? -1 : 1)) %
            list.length;
      list[index].focus();
    }
    if (tapped(0)) list[index]?.click();
    if (tapped(1) || tapped(9)) close();
    gamepadKeys = {};
  } else {
    for (let [i, k] of [
      [0, "f"],
      [2, "e"],
      [3, "c"],
      [9, "escape"],
      [8, "tab"],
      [4, "m"],
      [5, "h"],
      [12, "l"],
      [13, "r"],
      [14, "x"],
      [15, "p"],
    ]) {
      if (tapped(i)) {
        press(state === "offer" && i === 0 ? "enter" : k);
        keys[k] = false;
      }
    }
    if (!driving && tapped(1) && !footJump) footV = 4.4;
    const dead = (n) => (Math.abs(n) > 0.17 ? n : 0);
    let stick = dead(pad.axes[0] || 0),
      throttle = dead(pad.axes[1] || 0);
    gamepadKeys = {
      a: max(0, -stick),
      d: max(0, stick),
      w: max(-throttle, pad.buttons[7]?.value || 0),
      s: max(throttle, pad.buttons[6]?.value || 0),
      " ": down(1),
      shift: down(10),
    };
    if (driving) orbit -= dead(pad.axes[2] || 0) * 0.045;
  }
  padButtons = pad.buttons.map((b) => b.pressed);
}
let rainGeo = new T.BufferGeometry(),
  drops = new Float32Array(1800);
for (let i = 0; i < 1800; i++) drops[i] = rand() * 26 - 13;
rainGeo.setAttribute("position", new T.BufferAttribute(drops, 3));
let rainObj = new T.Points(
  rainGeo,
  new T.PointsMaterial({ color: 0xc6ecff, size: 0.073 }),
);
scene.add(rainObj);
let light = add(tuk, new T.PointLight(0xffeaab, 38, 12), 0, 1.55, -3);
function impact(amount) {
  if (t - lastHit < 0.66) return;
  lastHit = t;
  bounceV = min(5, amount * 0.12);
  save.damage = min(100, save.damage + (amount * 0.16) / (1 + save.frame));
  vy = 2 + min(3, amount * 0.09);
  beep(100, 0.21);
  if (state !== "drive") return;
  let hurt =
    (amount *
      (secured ? 0.53 : 1) *
      (save.ride === 1 ? 0.64 : save.ride === 4 || save.ride === 8 ? 0.73 : 1) *
      (mode === "Fragile" ? 1 / (1 + save.drinks * 0.25) : 1) *
      (mode === "Fragile" ? 1.35 : 1)) /
    (1 + save.springs * 0.27 + save.straps * 0.17);
  hp = max(0, hp - hurt);
  if (hurt > 10) {
    save.dirt = min(100, save.dirt + 4);
    spilled();
  }
  if (!cargo.active) cargo.load(meal, !!extraStop);
  cargo.hit(hurt);
  note("Food damage −" + round(hurt) + "%");
}
let held = (k) => (actions.busy ? 0 : Number(!!keys[k] || gamepadKeys[k] || 0)),
  turn = () => held("a") + held("arrowleft") - held("d") - held("arrowright"),
  gas = () => held("w") + held("arrowup") - held("s") - held("arrowdown");
function update(dt, uiFrame = true) {
  t += dt;
  sharedSeconds += dt;
  let play = state !== "offer",
    q = active();
  if (racing && world.until > 0) {
    keys = {};
    v = 0;
    note("Race starts in " + Math.ceil(world.until / 1000));
  }
  if (play && !actions.delivering && (state !== "pickup" || stage)) {
    left -= dt;
    temp = max(
      0,
      temp -
        (dt *
          (mode === "Keep hot"
            ? 1.34
            : rain
              ? 0.83 / (1 + save.roof * 0.16)
              : 0.51)) /
          (1 + save.heat * 0.48),
    );
    if (left <= 0 || hp <= 0 || (mode === "Keep hot" && temp <= 0))
      return finish(false);
  }
  if (play && driving) {
    let acc = gas(),
      steer = turn();
    if (tipped) acc = 0;
    else acc /= 1 + ((cargo.mass || 0) * 0.039) / (1 + save.capacity * 0.22);
    v +=
      acc *
      dt *
      (v * acc < 0
        ? 19 + save.brakes * 3
        : 9 + save.engine + save.gear + (save.ride === 3 ? 3 : 0));
    v *= Math.exp(-dt * (held(" ") ? 6 + save.brakes : acc ? 0.15 : 1.12));
    v = clamp(
      v,
      -7,
      19 + save.engine * 3 + [0, -2, 6, 1, 0, 0, 2, 2, 4][save.ride],
    );
    yaw +=
      steer *
      dt *
      clamp(v / 4, -1, 1) *
      (rain && save.ride !== 5
        ? 1.43 + save.tyres * 0.13
        : 1.85 + save.tyres * 0.045);
    lean += (-steer * v * 0.009 - lean) * dt * 6;
    const slip =
      currentRoad()?.type === "Gravel"
        ? 0.36
        : held(" ")
          ? 0.32
          : rain
            ? 0.115
            : 0.018;
    sliding +=
      ((steer * slip * clamp(abs(v) / 10, 0, 1)) / (1 + save.tyres * 0.19) -
        sliding) *
      min(1, dt * 6);
    let x = q.x - sin(yaw - sliding) * v * dt,
      z = q.z - cos(yaw - sliding) * v * dt;
    if (open(x, z, 1.7)) q.set(x, 0, z);
    else {
      if (abs(v) > 5) impact(abs(v) * 2);
      v *= -0.24;
    }
    for (let h of hazards) {
      let dx = abs(h.x - x),
        dz = abs(h.z - z);
      if (
        (h.bump
          ? (h.s ? dz : dx) < 5.7 && (h.s ? dx : dz) < 0.66
          : dx < 1.42 && dz < 1.1) &&
        abs(v) > 5.8
      )
        impact((abs(v) - 5.8) * (h.bump ? 2.5 : 3.1));
    }
  } else if (play) {
    walkYaw += turn() * dt * 2.55;
    let step = gas() * (held("shift") ? 6 : 4) * dt,
      x = q.x - step * sin(walkYaw),
      z = q.z - step * cos(walkYaw);
    if (open(x, q.z, 0.23)) q.x = x;
    if (open(q.x, z, 0.23)) q.z = z;
    driver.rotation.y = walkYaw;
    driver.walk(step ? 1 : 0, t, state === "load" || state === "carry");
    q.y = elevation(q);
  }
  const clockNow = worldTime();
  for (let [index, a] of employees.entries()) {
    a.g.visible = index < save.drivers;
    if (a.g.visible) {
      let p = locate(a, clockNow);
      a.g.position.set(p.x, 0, p.z);
      a.g.rotation.y = p.angle;
    }
  }
  for (let a of actors) {
    let { g, type } = a,
      vehicle = type === "car";
    let { x, z, angle, idle } = locate(a, clockNow);
    if (!live?.ready && vehicle) {
      const ahead = (p) => {
        let dx = p.x - x,
          dz = p.z - z,
          d = -dx * sin(angle) - dz * cos(angle);
        return (
          d > 0.05 &&
          d < (g.kind === "bus" ? 6 : 4.35) &&
          abs(dx * cos(angle) - dz * sin(angle)) < 1.52
        );
      };
      if (ahead(carpos) || actors.some((b) => b !== a && ahead(b.g.position))) {
        a.delay += dt;
        let stopped = locate(a, clockNow);
        x = stopped.x;
        z = stopped.z;
        idle = true;
      }
    }
    if (type === "walk" && t - hornAt < 1.1 && hypot(q.x - x, q.z - z) < 8) {
      let shift = sin(((t - hornAt) * PI) / 1.1);
      if (grid(x) < grid(z)) x += Math.sign(x - round(x / 42) * 42) * shift;
      else z += Math.sign(z - round(z / 42) * 42) * shift;
    }
    if (!play && x > -7 && x < 5 && z > -11 && z < 4) {
      g.visible = false;
      continue;
    }
    g.position.set(x, min(grid(x), grid(z)) > 6 ? 0.15 : 0, z);
    g.rotation.y = angle;
    g.visible = dist(g.position, q) < [39, 52, 62, 80][save.quality];
    if (g.walk && g.visible) {
      g.walk(idle ? 0 : 0.73, clockNow + a.phase, false);
      if (idle) g.arms[0].rotation.x = 1.6 + 0.25 * sin(t * 2);
    }
    if (
      driving &&
      play &&
      dist(g.position, q) < (vehicle ? 2.24 : 1.36) &&
      abs(v) > 2.8
    ) {
      if (!vehicle && type === "cow" && abs(v) > 4)
        note("Slow down around cows");
      if (abs(v) > 6) impact(abs(v) * 1.65);
      v *= 0.19;
      if (!vehicle) {
        note("Give way! −5 seconds");
        if (state !== "pickup") left -= 5;
      }
    }
  }
  vy -= dt * 14;
  jump = max(0, jump + vy * dt);
  if (jump === 0) vy = 0;
  tuk.rotation.y = yaw;
  tuk.body.position.y = jump + sin(t * 19) * 0.006;
  tuk.body.rotation.z = lean;
  tuk.body.rotation.x = -vy * 0.026;
  if (state === "lost") {
    bag.position.set(drop.x, 0.16, drop.z);
    bag.rotation.set(0, 0, 0);
  }
  if (state === "carry" || state === "load") {
    bag.position.set(
      foot.x - 0.55 * sin(walkYaw),
      foot.y + 0.85,
      foot.z - 0.55 * cos(walkYaw),
    );
    bag.rotation.set(0, walkYaw, 0);
  }
  if (gain) {
    gain.gain.value = driving && play && !muted ? 0.062 : 0;
    engine.frequency.value = 48 + abs(v) * 5 + sin(t * 23) * 2;
  }
  let goal = target();
  if (
    !driving &&
    state === "pickup" &&
    dist(foot, shop) > 22 &&
    dist(carpos, foot) > 3.45
  )
    goal = carpos;
  marker.visible =
    play && !(mode === "Mystery" && state === "drive" && dist(q, goal) > 18);
  marker.position.set(goal.x, (goal.height || 0.15) - 0.15, goal.z);
  pin.position.y = 2.46 + sin(t * 4) * 0.18;
  let ang = driving ? yaw + orbit : walkYaw;
  if (!play) ang = yaw + 0.54;
  let radius = play ? (driving ? [6.35, 4.85, 7.4][view % 3] : 3.43) : 6.98;
  let height = play ? (driving ? [3.42, 2.38, 6][view % 3] : 2.34) : 2.4;
  if (cam.aspect < 0.81) {
    radius *= play ? 1.34 : 1.49;
    height *= 1.15;
  }
  let cx = sin(ang),
    cz = cos(ang);
  for (let d = 0.25; d < radius; d += 0.24)
    if (!open(q.x + cx * d, q.z + cz * d, 0.1)) {
      radius = d - 0.23;
      break;
    }
  tuk.visible = true;
  if (!driving) {
    for (let i = 0; i < radius; i += 0.2)
      if (hypot(q.x + cx * i - carpos.x, q.z + cz * i - carpos.z) < 1.36) {
        tuk.visible = false;
        break;
      }
  }
  if (radius < 1.7) height = 1.66;
  driver.visible = !driving && radius > 1.15;
  cam.position.set(q.x + cx * radius, height + q.y, q.z + cz * radius);
  cam.lookAt(
    q.x - cx * (play ? 2.4 : 1.5),
    q.y + (play ? (radius < 1.7 ? 1.41 : 1.05) : 1.19),
    q.z - cz * (play ? 2.4 : 1.5),
  );
  sky.intensity = dark ? 0.54 : rain ? 1.29 : 1.85;
  sun.intensity = dark ? 0.18 : rain ? 0.73 : 2.05;
  light.visible = dark || headlights;
  asphalt.roughness = rain ? 0.24 : 0.96;
  asphalt.metalness = rain ? 0.27 : 0;
  scene.fog.density =
    weather === "Mist"
      ? 0.047
      : weather === "Dust"
        ? 0.032
        : rain
          ? 0.024
          : 0.012;
  scene.background.set(
    dark
      ? 0x151d42
      : weather === "Dust"
        ? 0xe3b074
        : rain || weather === "Cloudy"
          ? 0x899eaa
          : 0x86d6fa,
  );
  scene.fog.color.set(dark ? 0x222d50 : rain ? 0xaab8c4 : 0xffebcb);
  rainObj.visible = rain;
  if (rain) {
    rainObj.position.copy(q);
    for (let i = 1; i < drops.length; i += 3) {
      drops[i] -= dt * 16;
      if (drops[i] < -2) drops[i] += 15;
    }
    rainGeo.attributes.position.needsUpdate = true;
  }
  loadTiles(q);
  mechanics(dt, q);
  environment(dt, q);
  animateWorld(dt, q);
  commuters(q);
  actions.advance(dt);
  if (state === "result") return;
  if (t > toastTime) $("toast").hidden = true;
  if (!uiFrame) return;
  for (let id of ["task", "map", "prompt", "speed", "touch"])
    $(id).hidden = !play;
  if (!play) return;
  let d = dist(q, goal),
    near = dist(foot, carpos) < 3.45;
  let title = {
    pickup: goal === carpos ? "Return to tuk tuk" : shop.name,
    load: "Load at the rear",
    drive: "Door № " + (homes.indexOf(home) + 1) + " • " + home.name,
    carry: "Hand over food",
    lost: "Recover your bag",
  }[state];
  let action = driving
    ? d < 10
      ? "E　Exit tuk tuk"
      : "WASD　Drive　 •　 Space　Brake"
    : state === "load" && d < 3.12
      ? "F　Load food"
      : state === "drive" && near
        ? d < 10
          ? "F　Unload food"
          : "E　Enter tuk tuk"
        : state === "pickup" && dist(foot, shop) < 2.55
          ? "F　Collect order"
          : state === "carry" && d < 2.7
            ? "F　Deliver order"
            : state === "lost" && d < 2.55
              ? "F　Retrieve bag"
              : near && state === "pickup"
                ? "E　Enter tuk tuk"
                : "WASD　Walk　 •　 Shift　Run";
  if (mode === "Mystery" && state === "drive" && d > 18) {
    title = phoneMessage;
    goal = { x: round(goal.x / 42) * 42, z: round(goal.z / 42) * 42 };
  }
  if (state === "drive" && d > 15 && !save.nav && mode === "Mystery")
    action = "Find the correct storefront";
  if (state === "drive" && save.nav)
    action = action + "　•　GPS " + round(d / max(3, abs(v))) + "s";
  let bearing =
    Math.atan2(goal.x - q.x, q.z - goal.z) + (driving ? yaw : walkYaw);
  const taskHtml =
    "<small>" +
    mode.toUpperCase() +
    "　 /　 " +
    (state === "pickup" ? "PICKUP" : clock(left)) +
    "</small><br>" +
    title +
    '<br><b style="display:inline-block;transform:rotate(' +
    bearing +
    'rad)">↑</b> ' +
    round(d) +
    " m　<span class=mint>" +
    meal +
    "</span>";
  if (taskHtml !== lastTask) {
    $("task").innerHTML = taskHtml;
    lastTask = taskHtml;
  }
  if (actions.busy)
    action = actions.delivering ? "Handing over order…" : "Please wait…";
  if ($("prompt").textContent !== action) $("prompt").textContent = action;
  if (matchMedia("(pointer:coarse)").matches) {
    for (let b of $("touch").children) {
      const k = b.dataset.control;
      b.hidden = (k === "shift" && driving) || (k === "r" && !driving);
      const label =
        k === "e"
          ? driving
            ? "Exit"
            : "Enter"
          : k === "f"
            ? "Use"
            : k === " "
              ? driving
                ? "Brake"
                : "Jump"
              : null;
      if (label && b.textContent !== label) b.textContent = label;
    }
  }

  const speedHtml =
    "<b>" +
    (driving ? round(abs(v) * 3.6) + " km/h" : "ON FOOT") +
    "</b><br>Food " +
    round(hp) +
    "%　•　Box " +
    round(packaging) +
    "%　•　Heat " +
    round(temp) +
    "%<br><small>" +
    districts[district(q)].toUpperCase() +
    "　" +
    clock(dayTime * 60) +
    "</small><br>" +
    trafficEvent +
    "　•　Fuel " +
    round(save.fuel) +
    "%";
  if (speedHtml !== lastSpeed) {
    $("speed").innerHTML = speedHtml;
    lastSpeed = speedHtml;
  }
  if (t >= mapAt) {
    drawMap(q, goal);
    mapAt = t + 0.066;
  }
}
function pathTo(q, g) {
  let street = (p) =>
    grid(p.x) < grid(p.z)
      ? { x: 42 * round(p.x / 42), z: p.z, h: false }
      : { x: p.x, z: 42 * round(p.z / 42), h: true };
  let a = street(q),
    b = street(g);
  if (dist(q, g) < 10) return [g];
  if (a.h !== b.h)
    return [a, a.h ? { x: b.x, z: a.z } : { x: a.x, z: b.z }, b, g];
  let axis = a.h ? "z" : "x",
    along = a.h ? "x" : "z";
  if (a[axis] === b[axis]) return [a, b, g];
  let n = allRoads
    .slice()
    .sort(
      (x, y) =>
        abs(x - a[along]) +
          abs(x - b[along]) -
          abs(y - a[along]) -
          abs(y - b[along]) || abs(x - a[along]) - abs(y - a[along]),
    )[0];
  return [a, { ...a, [along]: n }, { ...b, [along]: n }, b, g];
}
function drawMap(q, goal) {
  let c = $("map").getContext("2d"),
    big = $("map").classList.contains("big"),
    s = big
      ? min(3, 280 / max(1, abs(goal.x), abs(goal.z), abs(q.x), abs(q.z)))
      : 4;
  c.setTransform(
    s,
    0,
    0,
    s,
    300 - (big ? 0 : q.x * s),
    300 - (big ? 0 : q.z * s),
  );
  c.fillStyle = "#142438";
  c.fillRect(-1200, -1200, 2400, 2400);
  for (let n of allRoads) {
    c.fillStyle = "#526779";
    c.fillRect(-1014, n - 6, 2028, 12);
    c.fillRect(n - 6, -1014, 12, 2028);
  }
  function dot(p, r, col) {
    c.beginPath();
    c.arc(p.x, p.z, r, 0, PI * 2);
    c.fillStyle = col;
    c.fill();
  }
  if (mode === "Mystery" && state === "drive" && dist(q, goal) > 18)
    goal = { x: round(goal.x / 42) * 42, z: round(goal.z / 42) * 42 };
  let route = pathTo(q, goal);
  c.beginPath();
  c.moveTo(q.x, q.z);
  for (let a of route) c.lineTo(a.x, a.z);
  c.strokeStyle = "#ffce48";
  c.lineWidth = 1.5;
  c.stroke();
  for (let p of peers.values()) dot(p.obj.position, 3, "#e683ff");
  for (let e of employees) if (e.g.visible) dot(e.g.position, 2, "#61f4b6");
  if (big) {
    c.font = "bold 4px Arial";
    c.fillStyle = "#ffeba9";
    c.textAlign = "center";
    districts.forEach((n, i) =>
      c.fillText(n, ((i % 3) - 1) * 62, (Math.floor(i / 3) - 1) * 62),
    );
  }
  for (let h of hazards) if (h.bump) dot(h, 1.25, "#ff8753");
  for (let a of actors) if (a.type === "car") dot(a.g.position, 1.1, "#dcd9cb");
  if (!driving) dot(carpos, 3, "#13dca5");
  let k = big ? 1 : min(1, 65 / dist(q, goal));
  dot(
    { x: q.x + (goal.x - q.x) * k, z: q.z + (goal.z - q.z) * k },
    5,
    "#ffc322",
  );
  c.save();
  c.translate(q.x, q.z);
  c.rotate(driving ? -yaw : -walkYaw);
  c.beginPath();
  c.moveTo(0, -6);
  c.lineTo(4, 5);
  c.lineTo(0, 3);
  c.lineTo(-4, 5);
  c.closePath();
  c.fillStyle = "#fcffff";
  c.fill();
  c.restore();
}
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {
  left: -27,
  right: 27,
  top: 27,
  bottom: -27,
  far: 172,
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias = 0.047;
sun.shadow.bias = -0.00021;
scene.add(sun.target);
renderer.shadowMap.type = T.PCFShadowMap;
scene.traverse((o) => {
  if (o.isMesh && !o.material.transparent && !o.material.map) {
    o.receiveShadow = true;
    o.castShadow = o.material !== asphalt;
  }
});
let last = performance.now(),
  lastShadow = 0,
  lastTask = "",
  lastSpeed = "",
  mapAt = 0,
  lastMeter = 0,
  frames = 0,
  currentFPS = 0;
const frustum = new T.Frustum(),
  projection = new T.Matrix4(),
  bounds = new T.Sphere();
const mobile = matchMedia("(pointer:coarse)");
function inView(pos, radius) {
  bounds.center.copy(pos);
  bounds.radius = radius;
  return frustum.intersectsSphere(bounds);
}
function renderWorld(now) {
  let q = active();
  cam.updateMatrixWorld();
  frustum.setFromProjectionMatrix(
    projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
  );
  for (let b of blocks)
    b.visible =
      dist(b.position, q) < 116 &&
      (dist(b.position, q) < 41 || inView(b.position, 30));
  for (let b of chunks.values())
    b.visible = dist(q, b.position) < 120 && inView(b.position, 37);
  for (let a of actors)
    if (a.g.visible && !inView(a.g.position, 4.6) && dist(q, a.g.position) > 11)
      a.g.visible = false;
  frames++;
  if (now - lastMeter >= 1600) {
    currentFPS = round((frames * 1000) / (now - lastMeter));
    if (
      lastMeter > 0 &&
      save.quality === 2 &&
      currentFPS < 55 &&
      renderer.getPixelRatio() > 0.77
    )
      renderer.setPixelRatio(max(0.75, renderer.getPixelRatio() * 0.88));
    lastMeter = now;
    frames = 0;
  }
  renderer.shadowMap.enabled =
    save.quality >= 2 &&
    !dark &&
    !rain &&
    !matchMedia("(pointer:coarse)").matches;
  renderer.shadowMap.autoUpdate = false;
  if (renderer.shadowMap.enabled) {
    sun.target.position.set(q.x, 0, q.z);
    sun.position.x += q.x;
    sun.position.z += q.z;
    if (now - lastShadow > 100 || save.quality === 3) {
      renderer.shadowMap.needsUpdate = true;
      lastShadow = now;
    }
  }
  renderer.render(scene, cam);
}
function tick(now) {
  poll();
  let dt = min(0.25, (now - last) / 1000);
  if (!paused() && state !== "offer" && state !== "pickup")
    left -= max(0, (now - last) / 1000 - dt);
  last = now;
  if (!paused()) {
    while (dt > 0.035 && !paused()) {
      update(0.035, false);
      dt -= 0.035;
    }
    if (!paused()) update(dt);
    renderWorld(now);
  } else if ($("showroom")) preview(dt);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
