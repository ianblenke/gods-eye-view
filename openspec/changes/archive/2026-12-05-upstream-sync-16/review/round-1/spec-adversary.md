Verdict: FAIL

Review of `upstream-sync-16`, round 1, scope full, tree `/home/ianblenke/docker/gev-work/upstream-sync-16` at commit `cb58c589a` (branch `upstream-sync-16`). I ran no code, so each mutation below comes from reading the code and tests.

- [ ] FINDING major src/ui/kit/UiSlider.forkBackfill.test.mjs:12 `[slider-markup-001]` renders only a slider without `hold`. A held slider uses a different directive, `HOLD = { ...vFieldValue, getSSRProps: ssrValue }` (`src/ui/kit/UiSlider.js:12`), and `vFieldValue` has no `getSSRProps` of its own. The code change `const HOLD = { ...vFieldValue };` leaves this test green, and each held slider then loses its server value. Several panels use `hold`, for example `RadioVolume.vue`. The requirement speaks of the server markup of the range slider, with no limit to one variant. `radioMarkup.test.mjs` matches source text for a held slider and renders nothing. Correct it: also render with `hold: true`, for a model of 40 and for a null model with a caller value of 7. Add this code change to the list in D8.

- [ ] FINDING major src/data/motionModel.forkBackfill.test.mjs:28 `motion-model-guards-001` says that a new time "not after the newest fix" gives no forward fix. The test gives only a new time equal to the newest time (`epochMs: START`), never an earlier one. The code change from `next.epochMs <= startEpochMs` to `next.epochMs === startEpochMs` (`src/data/motionModel.js:590`) passes this test, and the model then makes a fix from an older report. Correct it: add the case `[fix(), next({ epochMs: START - 1000 })]`.

- [ ] FINDING minor src/data/motionModel.forkBackfill.test.mjs:39 `motion-model-guards-002` says that the fix takes the new values when they exist. No case gives a new speed of 0 or a new course of 0, and both are real values (stopped, and north). The code changes `next.velocity ? Math.max(0, next.velocity) : previousVelocity` and `next.track || previousTrack` pass the test. Correct it: assert that `kinematics(fix(), next({ velocity: 0, track: 0 }))` gives `[0, 0]`.

What I checked and found in agreement:

- The tree has two edited upstream tests and two new fork test files, as the brief says.
- The findings record has 167 entries, which agrees with 165 plus the 2 put back by hand (D7).
- The delta specs agree with the two new main specs.
- The three new scenario IDs have links in `links.json`.
- The other code changes that D8 and D10 name should each make a test fail.
- D6 and D9 agree with `RadioStations.vue` and the card test.
- D3, D4 and D5 agree with the resolved files and the combined diff. The test `osh-093` still covers the `#osh-panel` entry.

I did not check these:

- the run counts and branch totals in D9, D10 and the known limit `load-timing`
- the three-way join of `same-as-english.json`, entry by entry
- whether each adopted file came from the merge (rule 21; the person who merges still records the merge parent check in `review.md`)
- the boundary group edit against `make precheck`
