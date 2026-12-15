const fs = require("fs"),
  http = require("http"),
  path = require("path");
const file = path.join(__dirname, "index.html");
const room = require("./room.cjs")();
const server = http.createServer((req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.url === "/" && req.method === "GET") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(
      fs
        .readFileSync(file, "utf8")
        .replace(
          "<meta charset",
          "<meta name=masalalive content=1><meta charset",
        ),
    );
  }
  if (
    req.method !== "POST" ||
    req.url !== "/sync" ||
    req.headers["content-type"] !== "application/json" ||
    (req.headers.origin && req.headers.origin !== "http://" + req.headers.host)
  ) {
    res.writeHead(404);
    return res.end();
  }
  let raw = "";
  req.on("data", (b) => {
    raw += b;
    if (raw.length > 2048) req.destroy();
  });
  req.on("end", () => {
    try {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(room.update(JSON.parse(raw))));
    } catch {
      res.writeHead(400);
      res.end();
    }
  });
});
server.listen(
  Number(process.env.PORT) || 8787,
  process.env.HOST || "127.0.0.1",
  () => console.log("Tuk Tuk Malala running at", server.address()),
);
