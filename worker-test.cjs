const { unstable_dev } = require("wrangler"),
  assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
(async () => {
  const app = await unstable_dev("worker.mjs", {
    local: true,
    port: 18549,
    experimental: { disableExperimentalWarning: true },
    logLevel: "error",
  });
  const origin = "http://127.0.0.1:" + app.port,
    clients = [];
  let browser;
  try {
    assert.ok(
      (await (await fetch(origin)).text()).includes('content="worker"'),
    );
    browser = await chromium.launch({
      channel: "msedge",
      args: ["--enable-unsafe-swiftshader"],
    });
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(origin);
    await page.click("#phone");
    await page.getByText("Multiplayer", { exact: true }).click();
    await page.getByText("Find public match", { exact: true }).click();
    await page.waitForFunction(() =>
      document
        .querySelector("#matchStatus")
        ?.textContent.includes("Public room"),
    );
    console.log("Edge public matchmaking connected");
    async function connect(i) {
      let ws = await page.evaluateHandle(
        async (key) => {
          let socket = new WebSocket("ws://" + location.host + "/live");
          return new Promise((ok, fail) => {
            socket.onerror = () => fail(Error("connect"));
            socket.onopen = () => socket.send(JSON.stringify({ key }));
            socket.onmessage = (e) => {
              socket.hello = JSON.parse(e.data);
              ok(socket);
            };
          });
        },
        String(i).padStart(64, "0"),
      );
      clients.push(ws);
      return ws;
    }
    let sockets = await Promise.all(
      Array.from({ length: 16 }, (_, i) => connect(i + 1)),
    );
    let rooms = await Promise.all(
      sockets.map((s) => s.evaluate((ws) => ws.hello.room)),
    );
    assert.equal(rooms.filter((i) => i === 1).length, 15);
    assert.ok(rooms.includes(2));
    async function post(socket, event = "", extra = {}) {
      await wait(90);
      return socket.evaluate(
        (ws, packet) =>
          new Promise((ok, fail) => {
            let timer = setTimeout(() => fail(Error("missing reply")), 5000);
            ws.onmessage = (e) => {
              clearTimeout(timer);
              ok(JSON.parse(e.data));
            };
            ws.send(JSON.stringify(packet));
          }),
        { x: 0, z: 0, r: 0, name: "Courier", event, ...extra },
      );
    }
    let a = sockets[rooms.indexOf(1)];
    assert.ok((await post(a, "finish")).error);
    await post(a, "start");
    await post(a, "collect", { walk: true });
    await wait(3100);
    await post(a, "", { x: 12 });
    let result = await post(a, "finish", { x: 12, walk: true });
    assert.ok(result.leaders[0].earned >= 155);
    let b = sockets[rooms.indexOf(2)];
    assert.deepEqual((await post(b)).leaders, result.leaders);
    assert.deepEqual(errors, []);
    console.log(
      "17 connections, room overflow, score rejection and cross-room SQL leaderboard OK",
    );
  } finally {
    await browser?.close();
    await app.stop();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
