# Kirana King

An original browser grocery shop game inspired by Indian neighbourhood kiranas.

## Run

Serve `dist/` with any static web server. The game uses standard HTML, CSS and JavaScript with no build step, external libraries, paid APIs, remote fonts or downloaded art. All visuals are drawn in code.

## Hosting

Deploy the contents of `dist/` on a static host. The Sites manifest is in `.openai/hosting.json`.

## Progress

Progress is stored locally in the current browser. It does not sync across devices. Clearing site data removes the save.

## Play

- Tap a shelf to collect free supplies from the stockroom and refill it.
- Tap the counter and stay nearby to collect payments.
- Unlock wheat, rice, sugar, dal, oil and ghee; hire a cashier and stockroom helper.
- Move with WASD, arrow keys, the touch joystick or a tap on the floor. Space performs the suggested action. P pauses.
- Use the shelves/upgrades panel to grow your shop. On mobile, open it with Grow shop.

## Verification

Run `node tests/economy.mjs` for progression, stock, affordability and save recovery checks. JavaScript syntax was checked with `node --check dist/game.js`. The actual game simulation was also exercised through 30 simulated minutes of customers and restocking, and its Canvas artwork rendered at desktop and mobile dimensions. Full browser layout, mobile device performance, touch behaviour and audio still need real-device QA.

## Scope

This is a playable browser game, not an Android or iOS store package. App store packaging and device testing are separate work.

## Growth update

Notifications occupy a dedicated status strip below the canvas. The mobile header is compact, and the + button switches between overview and a closer camera that follows the shopkeeper.

Each of the six products supports 25 permanent quality upgrades. Recurring Journey goals award in-game cash, and every fourth 3-minute in-game day gives a 25% sales bonus. After hiring both helpers, players may enable Auto-reinvest in Journey; it claims completed goals and buys new products, remaining tools, then affordable quality levels. This is off by default and runs only while the game is active. Existing version-1 saves migrate without clearing balances, stock or unlocks.

`node tests/progression.mjs` verifies migration, goals, the manager toggle, quality limits and festivals. A simulated staffed shop completed 142 additional sales and 11 missions while automatic investment improved all six shelves. Canvas close-up rendering and the structural position of notifications were checked; a real phone/browser interaction pass remains outstanding.
