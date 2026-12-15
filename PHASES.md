# Six-phase status

1. **Driving** — Three-wheel arcade handling with wheel terrain sampling, suspension, recovery, cargo weight and sliding. Cannon simulates individual packages and drinks at 120 Hz with tray contacts, rotation, straps and spills. The chassis uses arcade equations.
2. **Delivery** — Walk, collect, load, recover, deliver and receive payment. Joint animation covers entry, exit, walking, loading, knocking, handoff and celebration. Temperature, food condition and packaging affect outcomes.
3. **Town** — Seeded streamed districts cover roughly 2 km across. Shops, raised offices, fields, vendors, animals, rail crossings, a bridge and traffic with turning routes and stops. Scenery uses procedural assets and recurring building elements.
4. **Career** — 15 job types plus village runs, 13 upgrade categories, nine vehicles, rotating customization previews, collectible outfits, ranks, challenges, service and hired drivers.
5. **Polish** — Day and night, weather, events, synthesized music and ambience, shadows, six cameras, responsive touch controls and gamepad navigation. A six-second Edge benchmark at 1200 × 720 measured 56.3 FPS on Intel Iris Xe after optimization. The 60 FPS target is not guaranteed.
6. **Multiplayer** — Offline, LAN and Cloudflare builds. The Worker matches WebSocket clients into 16-driver rooms and maintains SQLite standings. Races, paired catering, votes, company scores and convoys use the shared room logic. Motion is client-simulated.

## Verification

Use npm test for browser, controller simulation, touch viewport, physics, Worker and road tests. The road test completed all 16 job routes with simulated controls, covering 7,325 metres in the hazard-enabled build. The local Worker test exercised 17 connections, room overflow, rejected invalid scoring and a cross-room leaderboard. Simulated mobile and gamepad tests do not cover physical devices. Public hosting, production load and hardware validation are outstanding. The owner will deploy the Worker.
