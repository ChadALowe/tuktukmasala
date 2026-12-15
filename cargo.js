import { World, Body, Vec3, Box } from "cannon-es";
import * as T from "three";

// Simulate parcels in the moving tray's reference frame at a fixed 120 Hz.
export class CargoTray {
  constructor(parent) {
    this.world = new World({ gravity: new Vec3(0, -9.81, 0) });
    this.world.defaultContactMaterial.friction = 0.47;
    this.world.defaultContactMaterial.restitution = 0.18;
    this.world.solver.iterations = 14;
    const block = (x, y, z, w, h, d) => {
      const wall = new Body({
        mass: 0,
        position: new Vec3(x, y, z),
        shape: new Box(new Vec3(w / 2, h / 2, d / 2)),
      });
      this.world.addBody(wall);
    };
    block(0, -0.055, 0, 1.48, 0.11, 0.68);
    block(0, 0.41, -0.355, 1.48, 0.82, 0.04);
    for (let s of [-1, 1]) block(s * 0.707, 0.11, 0, 0.043, 0.22, 0.68);
    block(0, 0.095, 0.327, 1.48, 0.19, 0.044);
    this.root = new T.Group();
    this.root.position.set(0, 0.49, 1.78);
    parent.add(this.root);
    this.bodies = [];
    this.pieces = [];
    this.active = false;
    this.boxStrength = 100;
  }
  load(meal, double = false) {
    this.clear();
    this.active = true;
    this.boxStrength = 100;
    const drinks = /lassi|chai/i.test(meal),
      liquid = /butter|masala|dal|korma|jamun/i.test(meal);
    const qty = drinks
      ? /4/.test(meal)
        ? 4
        : 3
      : double
        ? 2
        : /feast|thali|biryani/i.test(meal)
          ? 3
          : 1;
    const w = Math.min(0.57, 1.23 / qty),
      h = drinks ? 0.46 : qty > 2 ? 0.29 : 0.49,
      d = drinks ? 0.26 : 0.426;
    this.mass = 0;
    this.fragile = drinks;
    this.spillFactor = drinks
      ? 1.6
      : liquid
        ? 1.2
        : /naan|samosa/i.test(meal)
          ? 0.58
          : 0.9;
    const geometry = new T.BoxGeometry(),
      can = new T.CylinderGeometry(0.5, 0.5, 1, 16);
    for (let j = 0; j < qty; j++) {
      const piece = new T.Group(),
        mesh = (c, y, sx, sy, sz, geo = geometry) => {
          const part = new T.Mesh(geo, new T.MeshLambertMaterial({ color: c }));
          part.scale.set(sx, sy, sz);
          part.position.y = y;
          piece.add(part);
          return part;
        };
      let lid;
      if (drinks) {
        mesh(0xffdc78, 0, d, h, d, can);
        mesh(0xe56830, 0, d + 0.01, 0.13, d + 0.01, can);
        lid = mesh(0xfaf0df, h / 2, d + 0.025, 0.044, d + 0.025, can);
        mesh(0xe34321, h / 2 + 0.081, 0.026, 0.144, 0.026, can);
      } else {
        mesh(j % 2 ? 0xe16c31 : 0xffa420, 0, w, h, d);
        mesh(0xfbf2d9, 0, w * 0.16, h + 0.01, d + 0.012);
        lid = mesh(0xbf3622, h / 2, w + 0.014, 0.064, d + 0.013);
        mesh(0x613726, h * 0.5 + 0.07, w * 0.56, 0.094, 0.035);
      }
      const tie = mesh(0x163e40, 0, 0.048, h + 0.12, d + 0.03);
      this.root.add(piece);
      const mass = drinks
        ? 0.44
        : /feast|biryani|thali/i.test(meal)
          ? 1.46
          : 0.84;
      const x = (j - (qty - 1) / 2) * (w + 0.032);
      const b = new Body({
        mass,
        position: new Vec3(x, h / 2 + 0.016, 0),
        shape: new Box(new Vec3(drinks ? d / 2 : w / 2, h / 2, d / 2)),
        angularDamping: 0.31,
        linearDamping: 0.09,
      });
      b.addEventListener("collide", (e) => {
        const speed = Math.abs(e.contact.getImpactVelocityAlongNormal());
        if (speed > 2.3)
          this.boxStrength = Math.max(
            0,
            this.boxStrength - (speed - 2.3) * 1.8 * this.spillFactor,
          );
      });
      this.mass += mass;
      this.bodies.push(b);
      this.world.addBody(b);
      this.pieces.push({ piece, lid, tie, x, h });
    }
  }
  clear() {
    for (let body of this.bodies) this.world.removeBody(body);
    const used = new Set();
    this.root.traverse((o) => {
      if (o.isMesh) {
        used.add(o.geometry);
        used.add(o.material);
      }
    });
    used.forEach((r) => r.dispose());
    this.root.clear();
    this.bodies = [];
    this.pieces = [];
    this.active = false;
    this.mass = 0;
  }
  hit(amount) {
    this.bodies.forEach((b, i) => {
      const f = amount * (1 + 0.032 * i);
      b.applyImpulse(
        new Vec3(
          (i % 2 ? -0.017 : 0.017) * f * b.mass,
          0.112 * f * b.mass,
          0.062 * f * b.mass,
        ),
        new Vec3(0.054, 0.067, 0),
      );
    });
  }
  simulate(dt, acceleration, lateral, secured, straps, tilt, holder) {
    let lost = false,
      leak = 0;
    const spring = secured ? 240 + straps * 65 : 0;
    this.world.gravity.set(
      lateral * 0.67 + 9.81 * Math.sin(tilt),
      -9.81 * Math.cos(tilt),
      Math.max(-13, Math.min(13, acceleration * 0.63)),
    );
    this.world.step(1 / 120, dt, 8);
    this.bodies.forEach((b, i) => {
      const { piece, h, x, lid, tie } = this.pieces[i],
        p = b.position;
      tie.visible = secured;
      const k = spring + (this.fragile ? holder * 42 : 0);
      if (k) {
        const drag = 2 * Math.sqrt(k),
          blend = Math.min(0.92, k * dt * 0.1);
        for (let [axis, target] of [
          ["x", x],
          ["y", h / 2],
          ["z", 0],
        ]) {
          b.velocity[axis] +=
            ((target - p[axis]) * k - b.velocity[axis] * drag) * dt;
        }
        b.angularVelocity.scale(1 - blend, b.angularVelocity);
        b.quaternion.slerp(identity, blend, b.quaternion);
      }
      piece.position.copy(p);
      piece.quaternion.copy(b.quaternion);
      const tip = 2 * (b.quaternion.x ** 2 + b.quaternion.z ** 2);
      if (tip > 0.26) leak += dt * (tip - 0.26) * 10 * this.spillFactor;
      lid.rotation.z = Math.min(
        0.68,
        tip * 0.31 + (100 - this.boxStrength) * 0.003,
      );
      if (Math.abs(p.x) > 0.83 || p.z > 0.49 || p.y < -0.13 || p.z < -0.55)
        lost = true;
    });
    return { lost, leak, packaging: this.boxStrength };
  }
}
import { Quaternion } from "cannon-es";
const identity = new Quaternion();
