const { spawn } = require("node:child_process"),
  { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const port = 18117,
  base = "http://127.0.0.1:" + port;
const server = spawn(process.execPath, ["server.cjs"], {
  env: { ...process.env, PORT: port, HOST: "127.0.0.1" },
});
(async () => {
  let browser;
  try {
    await new Promise((resolve, reject) => {
      server.stdout.once("data", resolve);
      server.once("exit", () => reject(Error("Server exited")));
    });
    let post = async (id, event = "", vote = "") =>
      await (
        await fetch(base + "/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id,
            event,
            vote,
            company: "Test Co",
            x: 0,
            z: 0,
            r: 0,
            points: 100,
          }),
        })
      ).json();
    await post("driverone");
    await post("drivertwo");
    let w = await post("driverone", "vote", "drivertwo");
    assert.equal(w.players[1].votes, 1);
    for (let i = 0; i < 4; i++)
      w = await post(i % 2 ? "driverone" : "drivertwo", "finish");
    assert.equal(w.cycle, 1);
    assert.equal(w.companies[0].total, 400);
    assert.equal(w.players[0].score, 200);
    await post("driverone", "cater");
    let shared = await post("drivertwo", "cater");
    assert.equal(shared.catering.drivers.length, 2);
    await post("driverone", "finish");
    shared = await post("drivertwo", "finish");
    assert.ok(shared.catering.complete);
    console.log("Voting, split catering, co-op and score checks passed");
    browser = await chromium.launch({
      channel: "msedge",
      args: ["--enable-unsafe-swiftshader"],
    });
    let errors = [];
    let pages = await Promise.all(
      [1, 2].map(async (n) => {
        let p = await browser.newPage({
          viewport: { width: 780, height: 490 },
        });
        p.on("pageerror", (e) => errors.push(e.message));
        await p.goto(base);
        await p.waitForSelector("#phone");
        return p;
      }),
    );
    await pages[0].waitForTimeout(1400);
    await Promise.all(
      pages.map((p) =>
        p.evaluate(() => {
          document.getElementById("phone").click();
          [...document.querySelectorAll("button")]
            .find((b) => b.textContent === "Multiplayer")
            .click();
        }),
      ),
    );
    for (let p of pages)
      assert.ok(
        (await p.locator("#menu").innerText()).match(/Driver　₹/g)?.length >= 2,
      );
    await Promise.all(
      pages.map((p) =>
        p.evaluate(() =>
          [...document.querySelectorAll("button")]
            .find((b) => b.textContent.includes("join race"))
            .click(),
        ),
      ),
    );
    for (let p of pages)
      await p.waitForSelector("#task:not([hidden])", { timeout: 16000 });
    let game = await post("racecheck");
    let racer = game.players.find((p) => p.joined > 0);
    assert.ok(racer);
    await new Promise((resolve) =>
      setTimeout(resolve, Math.max(0, game.until + 150)),
    );
    let result = await post(racer.id, "finish");
    assert.ok(result.champ);
    console.log("Race winner and company standings OK");
    assert.deepEqual(errors, []);
    console.log("Two Edge sessions connected and started race");
  } finally {
    await browser?.close();
    server.kill();
  }
})();
