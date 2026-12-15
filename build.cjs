const fs = require("fs"),
  code = require("esbuild").buildSync({
    entryPoints: ["game.js"],
    bundle: true,
    minify: true,
    write: false,
  }).outputFiles[0].text;

fs.writeFileSync(
  "index.html",
  fs
    .readFileSync("base.html", "utf8")
    .replace("GAMECODE", () => code.replace(/<\/script/gi, "<\\/script")),
);
