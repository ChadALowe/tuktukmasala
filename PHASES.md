# Six-phase implementation and verification

## 1. Driving

Three-wheel auto, chase camera, local wheel terrain samples, body roll, acceleration, braking, engine pitch, horn, speedometer, bumps, potholes, cargo inertia, overturning and recovery. Physics use arcade equations and threshold-based spills. There is no full rigid-body simulation of every container.

## 2. First delivery

Walk or run, enter and exit, pick up food, load the tray, secure cargo, recover a dropped bag, unload and hand over at the destination. The timer starts on collection. Temperature, condition, time and bonuses affect receipts. Arms animate during handling. Entering, knocking and receiving cash are simplified interactions.

## 3. Town

The dense centre is about 180 m across. A repeating streamed grid extends the playable area to roughly 2 km across. Nine area labels, painted storefronts, residential and market scenery, farms, raised office entrances, a rail crossing, water, market stalls and route guidance are included. Traffic includes motorcycles, cycles, buses, trucks, tractors, vans, autos and carts. Walkers have varied clothing, crossing behaviour and horn reactions. Cows, small animals and birds move through the town. Lane following and scripted events stand in for full city simulation. The streamed outskirts reuse scenery.

## 4. Career

Five pickup shops, 15 order types plus village runs, rotating destinations, weather and cargo rules, two-stop jobs, additional pickup jobs, an AI rival, service costs, repair, cleaning, fuel, 13 upgrade categories, nine auto configurations, wardrobe, rotating previews, ranks, daily goals, badges, company purchases and browser saves. Hired drivers earn income per completed job. They are represented in the company ledger.

## 5. Polish and expansion

Time advances in play. Seven weather presets, changing lighting, celebrations, market and road events, a wedding procession, cricket, six views, animated pedestrians, dashboard, particles, three synthesized radio stations, localised effects, controller input, touch buttons, four resolution presets, merged meshes and streamed tiles. Audio is synthesized. Physical controller, phone ergonomics and sustained frame-rate targets still require device testing.

## 6. Multiplayer

A Node server shares player movement and paint, supports paired catering with two addresses, team rewards, timed races, company totals, driver rankings, style voting and convoy bonuses. Players with purchased garages can use the same company name to pool standings. Background traffic, weather and pedestrians run locally. Server scores and competitions last for the session. Intended for trusted multiplayer sessions.

## Verification boundary

The compiled-page smoke test uses real UI controls. The deterministic test drives the starter route, injects an impact, retrieves the bag, hands off food, buys an upgrade and checks timeout. It places players at the interaction points for the 15 contract flow checks. Those checks do not drive every route. It also exercises fleet selection, previews, the far village, camera rendering, recovery, weather, scheduled events and company purchases.

The local multiplayer suite uses two browser sessions for joining a race. It also sends explicit game events to check voting, catering, rewards, company totals and winner registration. It does not simulate two human players driving entire online contracts or a full 16-player load.
