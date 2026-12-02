## Context

Upstream main is later than `2f735607f`. The shared ancestor with the fork is `7646568a9`, the last commit of the thirteenth sync.

## Decisions

### D1: Stop before the large upstream changes

The merge stops at `2f735607f`. The next upstream commit starts a cleanup of more than 1400 files.

### D2: Use the panel handle

Each of the six fork layers keeps the handle that `init` gets, and calls its `invalidate` function. This is the upstream pattern.

### D3: Keep the HUD rule

The fork gives `_defaultClassification` an empty value. The HUD view of the fork has no classification element. The test of `hud-markings-001` also reads `hud-styles.css`.

### D4: Edits of tests for the merged code

- `layerPanelContract.test.mjs` gives the fork layers Reticulum, GDACS and OSH Systems an answer, so each one can start.
- `intelHudView.test.mjs` expects no classification element.
- `layerState.test.mjs` uses the token `8` for the air quality layer, which the fork gave that layer before.
- `qaRegister.test.mjs` counts 116 scripts.
- `manager.test.mjs` sends the activity event through the panel handle of a layer.

### D5: One backfill test keeps the coverage

Upstream removed the test that made a route source with no `fetchImpl` option. The file `source.js` did not change. The change adds one fork test for the default transport.

Purpose at archive time of `directions-source`: Get a route from the route proxy. Use the transport that the caller gives. With none, use the global fetch function.

### D6: Evidence of the tests

For the panel handle, the upstream catalog tests failed before the fix. This change wrote its fork tests after the code. Each change below makes a test fail:

- A layer does not keep the panel handle: the test of the panel notice of that layer fails.
- A layer calls the handle in `destroy`: the test of the panel notice of that layer fails.
- The gate imports a loader file that the project does not have: the test of `coverage-gate-102` fails.
- The HUD view shows the classification text of a host: the test of `hud-markings-005` fails.
- The file `hud-styles.css` has a classification marking: the test of `hud-markings-001` fails.
- The gate does not import the catalog loader: the test of `coverage-gate-108` fails.
- The route source does not call the global `fetch` function: the test of `directions-source-001` fails.

### D7: Two corrections after the first CI run

CI of the pull request failed with two errors that the runs on the development machine did not show.

- The file `cctv/cards.js` had 74 lines with no coverage, and at that time the ledger allowed 64. A test of another file ran the frame request only when its real timer fired in time. Three fork tests now run that code with a controlled clock.
- The upstream test `airQuality/card.test.mjs` left two live timers. The test file now destroys each layer that it makes, and then waits 500 milliseconds.

Each code change below makes a test fail:

- The canvas gets a different width: the test of `cctv-card-frames-001` fails.
- The slot gets a copy of the canvas: the test of `cctv-card-frames-001` fails.
- The code keeps the last time between two requests: the test of `cctv-card-frames-002` fails.
- The code records the time of a request that a user gesture starts: the test of `cctv-card-frames-002` fails.
- The loop starts a second timer: the test of `cctv-card-frames-003` fails.
- The code does not remove the `src` attribute when it stops the loop: the test of `cctv-card-frames-003` fails.

Purpose at archive time of `cctv-card-frames`: Ask for the frame of each camera card and put it into the slot of the camera. Stop each open request with the loop.

## Risks

An upstream change to a shape that a fork layer reads can break the layer while the tests pass. After the merge, a read-only search agent searched the tree at commit `91562e943` for such faults. It found the fault of the row controls listener and the fault of the default HUD marking.
