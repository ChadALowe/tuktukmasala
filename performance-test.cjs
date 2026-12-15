const run = require("./test.cjs");
run("index.html", async (page) => {
  await page.click("#start");
  await page.waitForSelector("#task:not([hidden])");
  console.log(
    await page.evaluate(async () => {
      let gl = document.querySelector("canvas").getContext("webgl2"),
        ext = gl.getExtension("WEBGL_debug_renderer_info");
      let device = ext
        ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        : "WebGL2";
      let ts = [],
        start = performance.now();
      while (performance.now() - start < 6000)
        ts.push(await new Promise(requestAnimationFrame));
      return [
        device,
        ts.length + " frames",
        (((ts.length - 1) * 1000) / (ts.at(-1) - ts[0])).toFixed(1) + " FPS",
      ].join(" • ");
    }),
  );
});
