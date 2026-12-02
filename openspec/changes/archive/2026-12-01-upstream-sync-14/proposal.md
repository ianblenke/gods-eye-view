## Why

The owner asked on 2026-11-30 to run the fourteenth upstream sync.
The thirteenth sync merged upstream up to `7646568a9`. This change merges 440 commits, up to the commit `2f735607f`.
Upstream has more commits after that point. A large cleanup and a large feature start there, so later syncs merge them.

## What Changes

- Merge the upstream commit `2f735607f` into the fork in one merge commit.
- Resolve the 14 conflicts of the merge by hand.
- Repaint the rows of six fork layers through the panel handle of `init`. Upstream refuses a layer that has `setRowControlsListener`, so the application did not start.
- Load the translation catalogs in each test run of the gate, as the upstream test runner does.
- Show no classification marking of a government in the HUD. Upstream gives the HUD a default marking again.
- Change the fork tests and some upstream tests to agree with the merged code.
- Add the backfill scenario `directions-source-001`, because upstream removed the test that ran the default transport.
- Add the backfill scenarios `cctv-card-frames-001` to `cctv-card-frames-003`. In other tests, only a real timer ran the code of the frame requests, so its coverage was not the same on each machine.
- Destroy each layer at the end of the upstream test `airQuality/card.test.mjs`.
- Run the adopt command for each upstream file that the merge brings and that has a coverage gap.

## Capabilities

### New Capabilities

- `directions-source`: the default transport of the route source. It is a backfill.
- `cctv-card-frames`: the frame requests of the camera cards. It is a backfill.

### Modified Capabilities

- `beemaps-frames`, `beemaps-bursts`, `scene-layers`, `up42-scenes-layer` and `skywatch-scenes-layer`: each layer tells the panel about a change through the panel handle.
- `coverage-gate`: each test run loads the catalog loader.
- `hud-markings`: the HUD shows no classification text of a host.
- `qa-scripts`: the register checks 116 scripts.

## Impact

Rule 23: the change adds two test files that the fork writes: `src/layers/directions/source.forkBackfill.test.mjs` and `src/layers/cctv/cards.forkBackfill.test.mjs`. The change adds them to `openspec/ownership.json`.

Rule 25: upstream removed the row controls listener. The change writes again the scenarios `beemaps-frames-023`, `beemaps-bursts-030`, `scene-layers-026`, `up42-scenes-layer-028` and `skywatch-scenes-layer-028`. It retires no scenario.

Rule 25: upstream removed the function `refreshLayerStats`. The change writes the test of `layer-lifecycle-002` again and keeps the scenario text.

The change adds no route and no QA script of the fork.

## Known limits and later changes

- Known limit `host-identity`: Upstream lets a host program set a HUD classification text. The fork keeps the value and shows it nowhere.
- Known limit `dead-style`: The upstream file `hud-styles.css` has rules for the removed HUD element. They have no effect.
- Known limit `leak-record`: The record `openspec/trace/upstream-test-findings.json` gets 2 more upstream test files with a live timer. The record has no end date.
- Known limit `catalog-coverage`: The catalog loader runs in each test process. So some lines of the i18n modules have coverage with no test of their results.
- Known limit `mutation-record`: Decision D6 names no code change that makes the test of `qa-scripts-023` or of `layer-lifecycle-002` fail.
- Known limit `ci-timer`: The two live timers of `airQuality/card.test.mjs` showed only in CI. No run on the development machine showed them, so the cause of these timers has no proof. The wait of 500 milliseconds also lets each shorter timer end. So this file cannot show a layer that does not clear such a timer.
- Known limit `gesture-time`: The test of `cctv-card-frames-002` does not show that a time can start at a request with a user gesture.
- Known limit `later-upstream`: Upstream has more commits after `2f735607f`. Later syncs merge them.
