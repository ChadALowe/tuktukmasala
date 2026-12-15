const fs = require("fs"),
  src = fs.readFileSync("game.js", "utf8");
const script =
  src.slice(0, src.lastIndexOf("requestAnimationFrame(tick)")) +
  "\nwindow.runRoad=" +
  function () {
    let phase = "",
      frames = 0,
      odometer = 0;
    function check(ok) {
      if (!ok)
        throw Error(
          JSON.stringify({
            mode,
            state,
            phase,
            car: carpos.toArray(),
            speed: v,
            yaw,
            foot: foot.toArray(),
            goal: target(),
            hp,
            left,
            driving,
            frames,
          }),
        );
    }
    function step(input = {}) {
      keys = input;
      let before = carpos.clone();
      update(0.035, false);
      odometer += before.distanceTo(carpos);
      check(++frames < 28000);
    }
    function use(k) {
      keys = {};
      press(k);
      keys = {};
      for (let i = 0; actions.busy && i < 90; i++) step();
      check(!actions.busy);
    }
    function angle(p, q, y) {
      const a = Math.atan2(p.x - q.x, p.z - q.z) - y;
      return Math.atan2(sin(a), cos(a));
    }
    function walk(q, r = 1.08) {
      phase = "walk " + JSON.stringify(q);
      for (let i = 0; i < 230 && dist(foot, q) > r; i++) {
        let a = angle(foot, q, walkYaw);
        step({ a: a > 0.049, d: a < -0.049, w: abs(a) < 0.22, shift: true });
      }
      check(dist(foot, q) < r + 0.08);
    }
    function drive(goal) {
      check(driving);
      let path = pathTo(carpos, goal).slice(0, -1);
      for (let dest of path) {
        phase = "drive " + JSON.stringify(dest);
        let i = 0;
        while (dist(carpos, dest) > 1.5) {
          let a = angle(carpos, dest, yaw),
            back = abs(a) > PI / 2;
          if (back) a -= Math.sign(a) * PI;
          let speed = max(
            1.5,
            min(dist(carpos, dest) * 0.94, abs(a) > 0.32 ? 2.5 : 5.45),
          );
          if (actors.some((p) => dist(p.g.position, carpos) < 4.6))
            speed = min(speed, 2.5);
          let error = abs(v) - speed;
          let forward = error < -0.18;
          step({
            a: a > 0.04,
            d: a < -0.04,
            w: !back && forward,
            s: back && forward,
            " ": error > 0.17 || (v > 0.01 && back) || (v < -0.01 && !back),
          });
          check(++i < 6000 && state !== "lost" && state !== "result");
        }
      }
      while (abs(v) > 0.14) step({ " ": true });
      use("e");
      check(!driving);
    }
    step();
    for (let j = 0; j <= 15; j++) {
      orderNo = j;
      longTrip = j === 15;
      offer();
      $("start").click();
      phase = "go to restaurant";
      frames = 0;
      while (state === "pickup") {
        drive(shop);
        walk(shop);
        use("f");
        check(state === "load");
        walk(rear(), 1.47);
        use("f");
        if (!secured && state === "drive") use("x");
        use("e");
      }
      let steps = 0;
      while (state === "drive") {
        check(++steps <= 3);
        let address = home;
        drive(home);
        if (address !== home) {
          use("e");
          continue;
        }
        use("f");
        check(state === "carry");
        walk(home);
        use("f");
        if (state === "drive") {
          walk(rear());
          use("e");
        }
      }
      check(state === "result" && save.n === j + 1);
      console.log(j, mode, round(left) + "s left", round(odometer) + "m total");
      $("next").click();
    }
  };
let code = require("esbuild").buildSync({
  stdin: { contents: script, resolveDir: process.cwd() },
  bundle: true,
  minify: true,
  write: false,
}).outputFiles[0].text;
fs.writeFileSync(
  "road.html",
  fs.readFileSync("base.html", "utf8").replace("GAMECODE", () => code),
);
require("./test.cjs")("road.html", (page) =>
  page.evaluate(() => window.runRoad()),
);
