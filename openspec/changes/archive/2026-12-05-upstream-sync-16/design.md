## Context

The shared ancestor with the fork is `6d4230ff0`, the last commit of the fifteenth sync. The merged commit is the first-parent commit `a5a748bd9` of upstream main.

## Decisions

### D1: Stop after the large upstream feature

The merge stops at `a5a748bd9`, the merge of pull request 1967. The lead told the owner of this stop before the work. The later upstream commits are many, and they include a release. A later sync merges them.

### D2: Keep the two sides of each list conflict

Four locale files had new keys on each side. The change keeps all of them. The file `same-as-english.json` has lists on each side. The change joins each list with a three-way rule: it keeps each addition of one side and each removal of one side.

### D3: Take the upstream wait of the proxy retry test

The fifteenth sync made the test `localAdsb/proxyRetry.test.mjs` wait for each result. Upstream then made its own correction of the same test. The change takes the upstream file, so the fork has no edit of it.

### D4: Remove the old military panel from the overlay list

Upstream removed the military awareness panel. So the change removes `#military-awareness-panel` from the list of `worldOverlayChrome.js`. The entry `#osh-panel` of the fork stays.

### D5: Keep the fork header of one QA script

The script `qa-camera-controls.mjs` keeps the QA header of the fork and takes the new first sentence of upstream.

### D6: Hold the clock still in one upstream test

The upstream test `radioStations.test.mjs` failed in the first findings run. The component `RadioStations.vue` stops after 4 milliseconds of work and continues with a timer. The test does not wait for that timer. So a slow machine gives a list that is not complete.

The test now holds `performance.now` at one value, until the part that moves the clock on purpose. So the component does not stop before that part. This code change makes the test fail: the clock moves 5 milliseconds each time that the component reads it.

### D7: The record of upstream test findings

The command `make findings` wrote the record for this merge. It removed the entries of two test files that still exist, `trafficTiming.test.mjs` and `previewServing.test.mjs`. The result for a live timer can change from run to run. So the change puts the two entries back.

### D8: One backfill test keeps the coverage of the slider

Upstream changed `radioMarkup.test.mjs`. After that, one branch of the server value in `UiSlider.js` had no test. So the ledger reported lost coverage. The change adds one fork test for the server markup.

Each code change below makes the test of `slider-markup-001` fail:

- The server value function always gives no value.
- The server value function gives the model also when the model is null.
- The server value function gives no value for a model of 0.
- The directive of a held slider gives no server value.

Purpose at archive time of `slider-markup`: Give the server markup of the range slider the value of its model or of its caller.

### D9: Give one time to two networks in one upstream test

One upstream test of `airQuality/card.test.mjs` is about two networks at one site. It failed in a ratchet run and in 1 of 4 runs of the file alone. The test made the readings of the two networks at two times. The newer reading wins a pollutant. So a clock step of one millisecond changed the answer.

The test now gives the two networks one time. This code change makes the test fail: the second network gets a time one millisecond later. After the correction, 60 runs of the file had no failure.

### D10: One backfill test keeps the ledger of the motion model

The ratchet command reported lost coverage in `motionModel.js` two times. The merge does not change that file. The branches with no coverage are on the same lines as in the run of the fifteenth sync. But the runtime reports a different total count of branches from run to run. The ledger recorded a high total, so a low total read as lost coverage.

The change does not edit the ledger by hand and does not change the gate. It adds fork tests for the function `synthesizeForwardKinematicsFix`, which had branches with no test. In the ratchet run, the open branches of the file went from 20 to 10. A later run with a different total can still report lost coverage (known limit `branch-total`).

The code changes of this list each make one of the two tests fail:

- Remove one of the checks of the position, the time, the epoch, the order of the times or the hold flag.
- Accept a new time before the newest fix.
- Give no fix for each defined value of the hold flag.
- Read a new speed or course of zero as absent.
- Do not read the time of a fix with no epoch.
- Do not limit a speed to zero or more.
- Change one of the zero values for an old speed or course.
- Do not keep the old speed or course.

Purpose at archive time of `motion-model-guards`: Say when the motion model makes a forward fix, and which speed and course the fix takes.

## Risks

An upstream change to a shape that a fork layer reads can break the layer while the tests pass. After the merge, a search agent that can only read searched the tree for such faults. It found no confirmed fault at run time. It did not run a browser.
