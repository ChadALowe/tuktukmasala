import assert from "node:assert/strict";
import { CargoTray } from "./cargo.js";
import { Group } from "three";
const cargo = new CargoTray(new Group());
function simulate(hit, tied) {
  cargo.load("Mango lassi × 3");
  assert.equal(cargo.bodies.length, 3);
  let result;
  for (let i = 0; i < 60; i++)
    result = cargo.simulate(1 / 60, 0, 0, tied, 1, 0, 0);
  assert.equal(result.lost, false);
  cargo.hit(hit);
  for (let i = 0; i < 70; i++) {
    result = cargo.simulate(1 / 60, 0, 0, tied, 1, 0, 0);
    if (result.lost) return true;
  }
  return false;
}
assert.equal(simulate(6, false), false);
assert.equal(simulate(35, false), true);
assert.equal(simulate(35, true), false);
cargo.load("Chai × 4");
assert.equal(cargo.bodies.length, 4);
assert.equal(cargo.root.children.length, 4);
cargo.clear();
assert.equal(cargo.root.children.length, 0);
console.log(
  "Independent drink bodies, contact, strap restraint, loss and cleanup OK",
);
