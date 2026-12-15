const { chromium } = require("playwright-core");
async function check(file, run) {
  const browser = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 720 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack));
    page.on("console", (m) => console.log(m.text().slice(0, 200)));
    await page.goto(
      require("url").pathToFileURL(require("path").resolve(file)).href,
    );
    await run(page);
    if (errors.length) throw Error(errors.join("\n"));
  } finally {
    await browser.close();
  }
}
module.exports = check;
if (require.main === module)
  check("index.html", async (page) => {
    await page.click("#start");
    await page.waitForSelector("#task:not([hidden])");
    await page.screenshot({ path: "test.jpg" });
    await page.keyboard.press("e");
    await page.waitForFunction(() =>
      document.querySelector("#speed").textContent.includes("ON FOOT"),
    );
  });
