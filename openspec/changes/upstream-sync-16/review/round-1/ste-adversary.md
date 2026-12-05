Verdict: FAIL

Tree: `/home/ianblenke/docker/gev-work/upstream-sync-16`, commit `cb58c589a` (branch `upstream-sync-16`, as the brief names it). Round 1, scope full. I read files only and ran no code or git command, so each code change named below comes from reading.

Paths below are relative to that tree. `CHANGE` means `openspec/changes/archive/2026-12-05-upstream-sync-16`.

Findings:

- [ ] FINDING major S1 `CHANGE/specs/motion-model-guards/spec.md:8,16` and `openspec/specs/motion-model-guards/spec.md:11,19`. One word, one meaning.
  - Scenario 001 says "the newest fix has no position, no time or no usable epoch" gives no forward fix.
  - Scenario 002 says "a newest fix with a time and no epoch gives its time as the report epoch", so it does give a fix.
  - The code (`src/data/motionModel.js:585-591`) uses the time when `epochMs` is not finite.
  - For scenario 001, write: "**WHEN** the newest fix has no position or no time, or its epoch and its time give no finite epoch, or the contact holds at its report".

- [ ] FINDING major S2 `CHANGE/specs/motion-model-guards/spec.md:16` and `openspec/specs/motion-model-guards/spec.md:19` "a newest fix with a time and no epoch gives its time as the report epoch". The text does not agree with the code.
  - When that fix has a `reportEpochMs`, the code gives that value and not the time (`motionModel.js:621-623`).
  - Write: "**AND** a newest fix with no epoch and no report epoch gives the epoch of its time as the report epoch".

- [ ] FINDING major S3 `src/data/motionModel.forkBackfill.test.mjs:49` "no forward fix without a position, a time, a later new time or a contact that moves". The title does not agree with the code or the spec.
  - A contact with speed zero does not move, but it gets a forward fix. Test 002 shows this with `[0, 90]` and `[0, 0]`.
  - The check is for a contact that holds at its report (`staleHolds`).
  - The title also omits the usable epoch, which the test checks.
  - Write: "[motion-model-guards-001] gives no forward fix without a position, a time, a usable epoch or a later new time, or for a contact that holds at its report".

- [ ] FINDING major S4 `CHANGE/design.md:31` "The test now holds `performance.now` at one value, so the component does not stop." The text does not agree with the test.
  - `src/ui/radioStations.test.mjs:190-222` replaces that clock with one that moves 5 ms at each read.
  - That part makes the component stop on purpose: "the station stays in its settled city while the index yields".
  - Write: "The test now holds `performance.now` at one value until the part that moves the clock on purpose. So the component does not stop before that part."

- [ ] FINDING major S5 `CHANGE/design.md:58` "The tests give a margin over the change of the total." The text does not agree with the trace files or the ledger code.
  - `openspec/trace/history.jsonl:14011-14012` shows that the open branches went from 20 to 10, and the total went to 159.
  - The same section gives totals from 145 to 158. That range is larger than the 10 closed branches.
  - `openspec/trace/gaps.json:5104-5113` now records the new counts (10 open, 159 total).
  - `lossOf` (`scripts/spec/lib/ledger.mjs:62-68`) compares a later run with those new counts. So I find no margin that stays after the ratchet command.
  - I did not run the gate, so check this with a command before you keep any margin claim.
  - Write: "In the ratchet run, the open branches of the file went from 20 to 10. A later run with a different total can still report lost coverage (Known limit `branch-total`)."

- [ ] FINDING minor S6 `CHANGE/specs/motion-model-guards/spec.md:10` and `openspec/specs/motion-model-guards/spec.md:13` "**AND** a new time that is absent or not after the newest fix gives no forward fix". Scenario structure.
  - This line is a second condition under THEN, and the WHEN does not name it.
  - Move it into the WHEN: "..., or the new time is absent or not after the newest fix, or the contact holds at its report".
  - Then keep only "**THEN** the model gives no forward fix".

- [ ] FINDING minor S7 `src/data/motionModel.forkBackfill.test.mjs:49-62`, test gap for 001.
  - Change `newest.staleHolds === true` to `newest.staleHolds !== undefined`. The tests still pass, because no fixture has `staleHolds: false`. A contact that does not hold would then get no fix.
  - Add one assertion that `fix({ staleHolds: false })` gives a forward fix.

- [ ] FINDING minor S8 `src/data/motionModel.forkBackfill.test.mjs:64-86`, test gap for 002.
  - Change `Number.isFinite(next.velocity) ? ... : previousVelocity` to `next.velocity ? ... : previousVelocity`, or make the same change for `next.track`. The tests still pass, because no new speed or course is zero.
  - A new value of zero would then be lost, against "A forward fix MUST take the new speed and course".
  - Add the case `next({ velocity: 0, track: 0 })` with the result `[0, 0]`.

- [ ] FINDING minor S9 `src/ui/kit/UiSlider.forkBackfill.test.mjs:14-17`, test gap for `slider-markup-001`.
  - Change `const HOLD = { ...vFieldValue, getSSRProps: ssrValue }` to `const HOLD = vFieldValue`. This test renders no slider with `hold`, so it still passes. I found no other server render of `UiSlider`.
  - Change `value == null` to `!value`. A model of 0 then loses its value, and the test still passes.
  - The requirement covers each of these cases. Add a render with `hold: true` and a render with `modelValue: 0`.

- [ ] FINDING minor S10 `CHANGE/design.md:39` "no test covered each branch of the server value in `UiSlider.js`. So the ledger lost it." Articles and nouns.
  - "no test covered each branch" can mean that no branch had a test, or that one branch had none.
  - "it" has no clear noun.
  - Write: "one branch of the server value in `UiSlider.js` had no test. So the ledger reported lost coverage."

- [ ] FINDING minor S11 `CHANGE/design.md:31` "at each read". Verb used as a noun (`STE-NOUN`).
  - Write: "each time that the component reads it".
  - The `STE-ING` warning at `design.md:50` needs no change, because "reading" is the technical name of a measured value.

- [ ] FINDING minor S12 `CHANGE/design.md:58` "145, 147, 156 and 158. The ledger records a high total." Facts.
  - The ledger now records 159, which the list does not have.
  - Write: "Before this change, the ledger recorded a high total. After the ratchet command, it records 159."

- [ ] FINDING minor S13 `CHANGE/design.md:9,35` "The owner has the plan for this stop." and "A live timer depends on the time of a run." Approved words.
  - Neither sentence says clearly what it means.
  - For line 9, write: "The owner planned this stop." Check this fact first.
  - For line 35, write: "The result for a live timer can change from run to run."

Other facts that I checked and that agree with the tree:

- The brief names two new fork backfill test files and two edited upstream tests. The tree diff has the same four.
- `openspec/ownership.json` lists the two new files.
- The boundary groups `reticulum` and `osh-layer` have the new module.
- The 8 resolved files agree with D2, D4 and D5, as far as the combined diff shows them. `proxyRetry.test.mjs` does not appear in that diff, which fits D3.
- The air quality edit agrees with D9.
- The GDACS and Reticulum tests assert that those layers have no analyst records, which fits `fork-items`.
- The two Purpose sentences in the design agree with the specs.
- I found no banned word in the new prose or the test names.

I did not check the git ancestry, the run counts (D9, D10, `load-timing`), the CSS figure in `osh-overlap`, the full list merge in `same-as-english.json`, or the finding record counts, and I ran no mutation.

A change to the spec text or to a test title changes the scenario hashes or links, so run the ratchet command again after the corrections. Check each replacement text above against the code before you use it.
