# Tuk Tuk Malala

Drive an auto-rickshaw through Masalapur, collect food on foot and deliver it before the timer runs out. The game runs in WebGL2. Each browser profile and origin has a separate career.

## Cloudflare Workers

The repository root is the project root. The Worker serves a browser build from `public/` and connects drivers to a Durable Object over WebSockets. The SQLite migration in `wrangler.jsonc` creates the leaderboard store on first deployment.

- With Workers Builds, select the **main** branch and root directory. Use Node 22.19+ or 24 and install dependencies from the lockfile. Use `npm run build` for the build command and `npm run deploy` for the deploy command. Wrangler also runs the build automatically when invoked directly.
- From an authenticated workstation, `npm ci` followed by `npm run deploy` builds and deploys the same project. Change the Worker name in `wrangler.jsonc` first if using a different service name.
- For a local Worker preview use `npm ci` and `npm run dev`. For a local packaging check use `npx wrangler deploy --dry-run`. The static asset directory contains only the game. Uploading the single offline HTML does not install the Worker.
- To check a deployment, open its HTTPS URL in two separate browser profiles. In each, select **Phone → Multiplayer → Find public match**. Check that the same room number appears. Refresh the lobby roster, then join split catering from both order screens or start and join a race inside the seven-second countdown.

Public matchmaking is opt-in. Each room has 16 slots. A browser-generated secret identifies the score record. The server stores its hash, a display name, total points and delivery count. The top 20 names and scores are public. Clearing browser storage loses access to that record. Use a nickname. Scores survive disconnection. Live rounds, votes and room membership are transient.

The public service has one coordinating Durable Object with separate rooms. A score requires a pickup event, vehicle travel and a handoff. The Worker calculates online points separately from career rupees. Client motion remains browser-simulated. The service is intended for casual play. Check usage and rate limits before promoting a large public event.

## Offline and LAN

Open **index.html** for the standalone game. Engine, physics, artwork and sound generation are bundled.

Run `node server.cjs` with Node 22 or later for local multiplayer with the prebuilt game. Open [localhost](http://127.0.0.1:8787/) in two browser profiles. Set HOST to a LAN address and PORT to change the listener. This server trusts participants and keeps session scores in memory. Use the Worker for public matchmaking. Stop the local server with Ctrl+C.

## First order

1. Accept the job. Stop at the striped counter on the left. Press E to get out. W and S move, A and D turn. F collects food.
2. Carry the order to the rear tray. Press F to load, X to spend two seconds securing it, then E to drive.
3. Follow the gold route. Slow to about 20 km/h before bumps. Collect dropped food on foot with F and reload it.
4. At the destination, stop with Space, exit with E and unload with F. Walk to the customer and press F to hand over the order.

| Action | Keyboard | Standard gamepad |
|---|---|---|
| Move and steer | WASD or arrows | Left stick and triggers |
| Accept / handle food | Enter / F | A |
| Enter and exit | E | X |
| Brake / jump | Space | B |
| Run | Shift | Left stick click |
| Camera / look | C / drag | Y / right stick while driving |
| Phone / pause | Tab / Esc | View / Menu |
| Map / horn | M / H | Left / right bumper |
| Lights / recover | L / R | D-pad up / down |
| Straps / photo | X / P | D-pad left / right |

Use D-pad and A in menus. Touch controls adapt to driving or walking. The phone also contains the camera, horn, straps and photo actions.

## Development

Run `npm ci`, then `npm run build`. Run `npm start` to rebuild and start the LAN server. The Worker uses `worker.mjs`, the Node server uses `server.cjs`, and both share `room.cjs`. The WebSocket client is in `transport.js`.

The full `npm test` needs Edge and free loopback ports 18117 and 18549. The simulation suite uses an instrumented browser build. Run `npm run test:worker`, `npm run test:road` or `npm run test:performance` for individual checks. The performance benchmark is separate from pass/fail tests.

[Phase-by-phase features and verification](PHASES.md)

