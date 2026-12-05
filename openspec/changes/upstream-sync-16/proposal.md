## Why

The owner asked on 2026-12-04 to run the sixteenth upstream sync.
The fifteenth sync merged upstream up to `6d4230ff0`. This change merges the next three upstream pull requests, up to the commit `a5a748bd9`.

- Pull request 2044 has follow-up corrections of the cleanup of the fifteenth sync.
- Pull request 1898 adds a receive-only HackRF One radio through WebUSB.
- Pull request 1967 adds lists, item cards and a Nearby view to the Context panel.

Upstream has many more commits after that point. Later syncs merge them.

## What Changes

- Merge the upstream commit `a5a748bd9` into the fork in one merge commit.
- Resolve the 8 conflicts of the merge by hand.
- Add the new upstream module `src/i18n/shippedLocales.js` to the fork boundary groups `reticulum` and `osh-layer`.
- Hold the clock still in the upstream test `radioStations.test.mjs`, because it failed on a slow machine.
- Add the backfill scenario `slider-markup-001`, because upstream changed the only test of one branch.
- Give one time to the two networks of one upstream test in `airQuality/card.test.mjs`, because a clock step made it fail.
- Add the backfill scenarios `motion-model-guards-001` and `motion-model-guards-002`, because the ratchet command reported lost coverage in `motionModel.js`.
- Run the adopt command for each upstream file that the merge brings and that has a coverage gap.

## Capabilities

### New Capabilities

- `slider-markup`: the value of the range slider in server markup. It is a backfill.
- `motion-model-guards`: the forward fix of the motion model. It is a backfill.

### Modified Capabilities

None.

## Impact

Rule 23: the change adds the test file `src/ui/kit/UiSlider.forkBackfill.test.mjs` that the fork writes. It adds the file to `openspec/ownership.json`.

Rule 23: the change also adds the test file `src/data/motionModel.forkBackfill.test.mjs` to the fork and to `openspec/ownership.json`.

Rule 25: the change retires no scenario and writes no scenario again.

The change adds no route and no QA script of the fork.

## Known limits and later changes

- Known limit `fork-items`: the fork layers of Bee Maps, GDACS, OSH, Reticulum and the scene layers give no analyst records. So Context shows them as map overlays, with no list and no Nearby rows.
- Known limit `fork-labels`: the label layers of the fork are not in the list of `src/ui/labelLayers.js`.
- Known limit `osh-overlap`: by the CSS numbers, the open Context column can cover up to 18 pixels of the OSH panel.
- Known limit `no-browser`: no person and no browser run examined the merged user interface.
- Known limit `load-timing`: one adopt run failed in the upstream test `nominatimGuardLifecycle.test.mjs`. The test passed three times alone and in the next adopt run. This change does not edit it.
- Known limit `branch-total`: the total count of branches of a file can change from run to run. So the ledger can report lost coverage for an unchanged file. This change does not repair the gate.
- Known limit `later-upstream`: upstream has more commits after `a5a748bd9`. Later syncs merge them.
