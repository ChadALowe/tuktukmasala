# Tuk Tuk Malala

Open **index.html** in Edge or Chrome with WebGL2 enabled for the offline game. The file bundles the engine, artwork and audio synthesis. Browser storage holds your career. Changing browser, host or file location can create a separate save.

## First delivery

1. Accept the order. The first counter is on the left. Stop with Space, press E to get out and walk towards the marker with W. Use A and D to turn.
2. Use F to collect the food. Return to the rear tray, press F to load, optionally spend two seconds securing it with X, then press E nearby to drive.
3. Follow the gold route. Slow below 20 km/h for potholes and bumps. If the food falls off, retrieve it on foot with F and load it again.
4. Stop by the marked door. E exits, F unloads, and F at the customer hands over the food.

Use Tab for orders, upgrades, fleet, service, clothing, challenges, company management and multiplayer. Escape pauses solo play. Other controls include Shift to run, Space to jump on foot, H for horn, L for lights, P for a photo of Moti, C for cameras, R to recover and M for the larger map. Drag to look around. Touch buttons and standard gamepad input are included. On a controller use the left stick, triggers, A to handle food, X to exit, B to brake and Y for cameras.

## Play together

Install Node.js 22 or newer. In the extracted folder run `node server.cjs`. No dependencies are needed for the prebuilt game. Open [localhost](http://127.0.0.1:8787/) in two separate browser profiles for two independent careers. In Phone → Multiplayer choose a driver name. Start and join a race within seven seconds, or join split catering in both sessions while on the order screen.

For friends on a trusted local network, set HOST to the host machine's LAN IP address before running the server. Open that address on port 8787 on each device. PORT can override the port. The default binds to loopback only. Stop with Ctrl+C.

The local server accepts up to 16 sessions. Race time keeps moving when menus are open. Driver positions, names, vehicle paint, company, scores and votes are shared with the other participants. The server uses session memory and trusts browser results. Use trusted participants. There is no hosted matchmaking, identity verification or persistent online leaderboard.

## Development

Run `npm ci` and `npm run build` to regenerate index.html. Run `npm start` to rebuild and start the server. Run `npm test` with Microsoft Edge installed. The browser tests use loopback port 18117. The tests generate qa.html and test.jpg locally.

- game.js contains the Three.js world, vehicle and character models, controls, career and network client.
- base.html contains the UI shell, styles and Three.js licence.
- server.cjs serves the built page and coordinates multiplayer.
- test.cjs checks the compiled page. qa.cjs runs deterministic simulation checks. live-test.cjs checks server events and two connected browsers.

See [PHASES.md](PHASES.md) for scope and test coverage.
