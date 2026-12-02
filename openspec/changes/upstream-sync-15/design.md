## Context

The shared ancestor with the fork is `2f735607f`, the last commit of the fourteenth sync. The merged commit is the first-parent commit `6d4230ff0` of upstream main.

## Decisions

### D1: Stop before the large upstream feature

The merge stops at `6d4230ff0`. The next upstream commit, `1d54d84a6`, is a follow-up of this cleanup. It is later in the first-parent list, so a later sync merges it with the large feature.

### D2: Take the upstream form of a moved file

When upstream moved a file, the fork takes the new name. The fork edits stay in the moved file. The fork test of the fire perimeter proxy had the same name as the new upstream test. So it moves to `firePerimeters.forkBackfill.test.mjs`.

### D3: Keep the fork Dockerfile

The fork image has its own base, its own environment and the entry point `npm run dev`. The upstream Dockerfile has a different entry point. So the two upstream tests about that entry point stay out of the fork.

### D4: Tests that used removed code

- `ghostMaps/kml.test.mjs` reads each coordinate case through the public reader.
- `perimeters/cards.forkBackfill.test.mjs` checks the card accent only.
- `perimeters/inciweb.test.mjs` takes the first link of `findInciwebLinks`.
- `radio/interaction.test.mjs` starts the interaction through `syncRadioLifecyclePresentation`.
- `cctv/cards.forkBackfill.test.mjs` stops the loop through `teardownAmbientCards`.
- `recentImagery/model.test.mjs` converts a rectangle of degrees and passes the words of `display.js` to the readout.
- `recentImagery/thumbnails.test.mjs` gives each loader a thumbnail request, as upstream now needs.
- `tooling/blenderCameraCli.test.mjs` gives the size-limited exporter child no coverage file, as the removed fork test did.
- `wind/model.test.mjs` has no test of a color, because the code has no color function.

### D5: Specs that name removed code

The scenario `wind-019` no longer says that the model gives a color. The scenario `recent-imagery-009` no longer says radians.

### D6: One backfill test keeps the coverage

Upstream changed `weather/display.test.mjs`. The test no longer makes a fake globe port with no options. So the default settle function of `fakeGlobePort.mjs` has no coverage, and the ledger lost it. The change adds one fork test for that default.

This code change makes the test fail: the default settle function returns false. Then the test of `fake-globe-port-001` fails.

Purpose at archive time of `fake-globe-port`: Give tests a fake globe port. With no settle function, it reports each kind as settled.

### D7: Two tests check exact values after the first review round

The first review round asked for exact values in two tests. Each code change below makes a test fail:

- The function `advectParticle` uses the length of one degree of longitude at the equator: the test of `wind-019` fails.
- The function `boxFromDegrees` reads the north edge for the south edge: the test of `recent-imagery-009` fails.

### D8: One correction after the first CI run

CI of the pull request failed with two cases of the upstream test `localAdsb/proxyRetry.test.mjs`. The runs on the development machine passed, also when the machine had a heavy load. The test waited six turns of the event loop after each request. The proxy reads and writes a cache file, so a slow machine can need more turns.

The test now waits for the answer of the first request and then for six turns. Then the queue has recorded the failure before the clock moves. The test then waits until the result has the expected value. The limit is two seconds.

This code change makes the test fail: the queue does not remove the key from `seen` after a temporary failure. The test then finds one call, not two. This proves that the test finds the fault. It does not prove the cause of the CI failure.

## Risks

An upstream change to a shape that a fork layer reads can break the layer while the tests pass. After the merge, a search agent that can only read searches the tree for such faults.
