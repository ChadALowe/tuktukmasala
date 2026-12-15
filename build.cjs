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
    .replace(
      "</style>",
      () => fs.readFileSync("responsive.css", "utf8") + "</style>",
    )
    .replace("GAMECODE", () => code.replace(/<\/script/gi, "<\\/script")),
);

fs.mkdirSync("public", { recursive: true });
fs.writeFileSync(
  "public/index.html",
  fs
    .readFileSync("index.html", "utf8")
    .replace(
      "<meta charset",
      '<meta name="masalalive" content="worker"><meta charset',
    ),
);
