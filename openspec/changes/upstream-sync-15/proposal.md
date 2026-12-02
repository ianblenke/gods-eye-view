## Why

The owner asked on 2026-12-01 to run the fifteenth upstream sync.
The fourteenth sync merged upstream up to `2f735607f`. This change merges the next upstream pull request, number 1974, with the commit `6d4230ff0`.
That pull request is a cleanup of 1433 files.

It moves modules, removes unused exports and replaces some application wrappers with the layers themselves.
Upstream has more commits after that point. A large feature starts there, so a later sync merges it.

## What Changes

- Merge the upstream commit `6d4230ff0` into the fork in one merge commit.
- Resolve the 24 conflicts of the merge by hand.
- Use the layers of upstream for cyclones, GNSS integrity, news and OSM places in the application catalog. Keep the application wrappers of the fork layers.
- Move the Vue timer fix into `installVueDom`, so the one registration function keeps it.
- Keep the Dockerfile of the fork, with its own entry point.
- Change the fork code and tests that used a module that upstream moved or removed. For example `tapAddress.js` moved to `server/providers`, and `data/manager.js` is now `testSupport/dataLayerManager.mjs`.
- Move the fork test of the fire perimeter proxy to `firePerimeters.forkBackfill.test.mjs`, because upstream now owns the name `firePerimeters.test.mjs`.
- Add the backfill scenario `fake-globe-port-001`. Upstream changed a weather test, and no other test then ran the default answer of the fake globe port.
- Make the upstream test `localAdsb/proxyRetry.test.mjs` wait for the result of each step, because the test failed in CI.
- Run the adopt command for each upstream file that the merge brings and that has a coverage gap.

## Capabilities

### New Capabilities

- `fake-globe-port`: the settled answer of the fake globe port of the tests. It is a backfill.

### Modified Capabilities

- `wind`: the model no longer gives a color for a particle. Upstream removed that function.
- `recent-imagery`: the model converts a rectangle of degrees. Upstream removed the conversion from radians.

## Impact

Rule 23: the change moves the fork test `server/providers/firePerimeters.test.mjs` to `server/providers/firePerimeters.forkBackfill.test.mjs`. It changes the path in `openspec/ownership.json`.

Rule 23: the change adds the test file `src/testSupport/fakeGlobePort.forkBackfill.test.mjs` that the fork writes. It adds the file to `openspec/ownership.json`.

Rule 25: upstream removed the functions `windColor` and `boxFromRectangle`. The change writes the scenarios `wind-019` and `recent-imagery-009` again. It retires no scenario.

Rule 25: upstream made the functions `parseKmlCoordinates` and `containmentAccent` private, and removed `resolveInciwebNodeLink` and `viewTooLargeMessage`. The tests of `ghostmaps-025`, `perimeters-006`, `perimeters-007` and `recent-imagery-006` now call the public functions. The scenario texts stay the same.

The change adds no route and no QA script of the fork.

## Known limits and later changes

- Known limit `leak-record`: the fork tests of upstream code that upstream removed are gone. The record `openspec/trace/upstream-test-findings.json` keeps their entries.
- Known limit `vue-timer`: the fix of the Vue timer in `installVueDom` has no scenario and no direct test. Its proof is that no test leaves the timer.
- Known limit `wind-speed`: the second test with the tag `wind-019` checks `windSpeed`, which no line of the scenario names.
- Known limit `ci-timing`: the upstream test `localAdsb/proxyRetry.test.mjs` failed in CI for two of its three cases, and no run on the development machine showed the failure. The test now waits for the answer and the result of each request, not for a fixed count of turns. The cause of the CI failure has no proof.
- Known limit `later-upstream`: upstream has more commits after `6d4230ff0`. Later syncs merge them.
