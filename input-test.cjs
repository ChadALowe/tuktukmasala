const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const url = require("url").pathToFileURL(
  require("path").resolve("index.html"),
).href;
(async () => {
  const browser = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (let [width, height] of [
      [390, 844],
      [844, 390],
      [360, 740],
      [740, 360],
    ]) {
      let p = await browser.newPage({
        viewport: { width, height },
        hasTouch: true,
        isMobile: true,
      });
      p.setDefaultTimeout(16000);
      await p.goto(url);
      await p.tap("#start");
      await p.waitForSelector("#touch button");
      await p.screenshot({ path: "phone" + width + ".jpg" });
      await p.tap("[data-control=e]");
      await p.waitForFunction(() =>
        document.querySelector("#speed").textContent.includes("ON FOOT"),
      );
      let rect = await p.evaluate(() =>
        [
          ...document.querySelectorAll(
            "#touch button:not([hidden]),#top button,#prompt,#map,#task,#speed",
          ),
        ].map((b) => [b.id || b.innerText, b.getBoundingClientRect().toJSON()]),
      );
      for (let [name, b] of rect)
        assert.ok(
          b.x >= -1 &&
            b.right <= innerWidthPlus() &&
            b.y >= -1 &&
            b.bottom <= height + 1 &&
            b.width > 0,
          name + JSON.stringify(b),
        );
      for (let i = 0; i < rect.length; i++)
        for (let j = i + 1; j < rect.length; j++) {
          let [n, a] = rect[i],
            [m, b] = rect[j];
          assert.ok(
            a.right <= b.left ||
              a.left >= b.right ||
              a.top >= b.bottom ||
              a.bottom <= b.top,
            "Overlap " + n + " and " + m + " at " + width,
          );
        }
      function innerWidthPlus() {
        return width + 1;
      }
      await p.tap("#phone");
      await p.waitForSelector("#menu:not([hidden])");
      console.log(width, height, "touch exit, HUD bounds, phone menu passed");
      await p.close();
    }
    let p = await browser.newPage();
    await p.addInitScript(() => {
      window.pad = {
        axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, () => ({
          pressed: false,
          value: 0,
        })),
      };
      Object.defineProperty(navigator, "getGamepads", {
        value: () => (window.pad ? [null, window.pad] : []),
      });
    });
    await p.goto(url);
    const push = async (i) =>
      p.evaluate(async (i) => {
        const frame = () => new Promise(requestAnimationFrame);
        pad.buttons[i].pressed = true;
        await frame();
        await frame();
        pad.buttons[i].pressed = false;
        await frame();
      }, i);
    await push(0);
    await p.waitForSelector("#task:not([hidden])");
    await push(9);
    await p.waitForSelector("#menu:not([hidden])");
    await push(13);
    assert.ok(
      await p.evaluate(() => document.activeElement.tagName === "BUTTON"),
    );
    await push(1);
    await push(2);
    await p.waitForFunction(() =>
      document.querySelector("#speed").textContent.includes("ON FOOT"),
    );
    await p.evaluate(() => (window.pad = null));
    console.log(
      "Simulated controller accept, pause, D-pad, resume, exit and disconnect OK",
    );
  } finally {
    await browser.close();
  }
})();
