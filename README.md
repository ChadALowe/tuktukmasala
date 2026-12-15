# Tuk Tuk Malala

Open Tuk Tuk Malala.html in Edge or Chrome with WebGL2. Saves are local to that browser and file location. The game has no network dependency.

Accept an order. Press E to leave the auto, then walk with W toward the marked shop. Turn with A and D. Use F to collect, walk back and use F to load at the rear. Press E, follow the yellow line, slow down below 20 km/h for bumps, and brake with Space. At the destination press E then F, walk to the customer and press F again. If you lose the bag, retrieve and reload it. M expands the map and Escape opens the controls.

## Build

Extract the source anywhere. From its root run npm ci, create an outputs directory next to the extracted source directory, then run node build.cjs. The builder bundles game.js into base.html. The generated standalone file is written into ../outputs.

node test.cjs opens the built page in installed Microsoft Edge and writes test.jpg.
node qa.cjs builds an instrumented game with a deterministic clock in qa.html. It simulates a delivery including an injected cargo impact, recovery, payout, upgrade and timeout. Run from the source directory.

World units are metres. The road centre lines are spaced 42 m apart. The town is procedurally modelled with a fixed seed. Movement and cargo use custom arcade equations. This version is single-player and has no backend.
