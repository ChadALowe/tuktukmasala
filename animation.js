import * as T from "three";
const V = T.Vector3,
  ease = (n) => T.MathUtils.smoothstep(n, 0, 1),
  arc = (n) => Math.sin(Math.PI * n);
export function characterActions({ driver, client, tuk, bag, scene, knock }) {
  const pivot = new T.Group();
  pivot.add(...driver.children.slice());
  driver.add(pivot);
  const cash = new T.Mesh(
    new T.BoxGeometry(0.27, 0.13, 0.01),
    new T.MeshBasicMaterial({ color: 0x82e186 }),
  );
  scene.add(cash);
  cash.visible = false;
  const socket = (node, x, y, z) => node.localToWorld(new V(x, y, z));
  let clip;
  function reset() {
    pivot.position.setScalar(0);
    pivot.rotation.set(0, 0, 0);
    driver.arms.forEach((a) => {
      a.rotation.z = 0;
      a.elbow.rotation.x = 0;
    });
    cash.visible = false;
    clip = null;
  }
  function begin(name, from, done) {
    reset();
    clip = {
      name,
      from,
      done,
      age: 0,
      duration: name === "deliver" ? 1.92 : name === "load" ? 0.56 : 0.48,
      beats: 0,
    };
  }
  function advance(dt) {
    if (!clip) return;
    const { name, from, duration, done } = clip;
    const u = Math.min(1, (clip.age += dt) / duration);
    const hands = socket(driver, 0, 0.86, -0.52);
    const tray = socket(tuk, 0, 0.54, 1.78);
    const inside = socket(tuk, 0, 0.32, -0.36);
    const legBend = arc(u) * 0.94;
    if (name === "enter" || name === "exit") {
      driver.visible = tuk.visible = true;
      let f = ease(name === "enter" ? u : 1 - u);
      const offset = driver.worldToLocal(inside);
      pivot.position.copy(offset).multiplyScalar(f);
      pivot.position.y += 0.13 * arc(f);
      pivot.rotation.x = -0.28 * arc(f);
      pivot.rotation.y =
        Math.atan2(
          Math.sin(tuk.rotation.y - driver.rotation.y),
          Math.cos(tuk.rotation.y - driver.rotation.y),
        ) * f;
      driver.legs[0].rotation.x = f * 1.32 + legBend * 0.32;
      driver.legs[1].rotation.x = f * 1.21;
      driver.legs.forEach((l) => (l.knee.rotation.x = -f * 1.34));
      driver.arms.forEach((a) => (a.rotation.x = 0.92 * f));
    } else if (name === "deliver") {
      const door = socket(client, 0, 1, -0.4);
      const right = driver.arms[1];
      right.rotation.x = 1.24;
      right.elbow.rotation.x = 0.58;
      if (u < 0.29) {
        let beat = (u / 0.29) * 3;
        right.rotation.x = 1.41 + 0.34 * Math.cos(beat * 2 * Math.PI);
        if (beat >= clip.beats) {
          knock();
          clip.beats++;
        }
      }
      const pass = ease((u - 0.29) / 0.27);
      bag.position.lerpVectors(hands, door, pass);
      bag.position.y += 0.13 * arc(pass);
      cash.visible = u > 0.54 && u < 0.82;
      cash.position.lerpVectors(door, hands, ease((u - 0.54) / 0.28));
      cash.position.y += 0.48;
      cash.rotation.y = driver.rotation.y;
      client.arms.forEach((a) => (a.rotation.x = 1.19));
      if (u > 0.8) {
        const hop = arc((u - 0.8) * 5);
        pivot.position.y = 0.24 * hop;
        driver.arms.forEach((a, j) => {
          a.rotation.x = 1.2 + hop;
          a.rotation.z = (j ? 1 : -1) * hop;
        });
      }
    } else {
      const loading = name === "load";
      bag.visible = true;
      bag.position.lerpVectors(
        loading ? hands : name === "pickup" ? from : tray,
        loading ? tray : hands,
        ease(u),
      );
      bag.position.y += arc(u) * 0.25;
      pivot.rotation.x = -0.25 * arc(u);
      driver.arms.forEach((a) => {
        a.rotation.x = 0.95 + 0.22 * arc(u);
        a.elbow.rotation.x = 0.55 * arc(u);
      });
      driver.legs.forEach((l) => {
        l.rotation.x = 0.35 * arc(u);
        l.knee.rotation.x = -0.63 * arc(u);
      });
    }
    if (u >= 1) {
      reset();
      done?.();
    }
  }
  return {
    begin,
    advance,
    reset,
    get busy() {
      return !!clip;
    },
    get delivering() {
      return clip?.name === "deliver";
    },
  };
}
