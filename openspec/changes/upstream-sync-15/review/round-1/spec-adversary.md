Verdict: PASS

Tree read: `/home/ianblenke/docker/gev-work/upstream-sync-15`, commit `bdca6580b` (branch `upstream-sync-15`). I did not run code. I read the change documents, the three spec deltas, the tests named in the brief, `conflict-resolutions.diff`, `after-merge.diff` and the ownership diff.

Gate output: `gates-docs.log` has one error, `REVIEW-MISSING`, which is expected. I read only the gate log's ERROR lines and spot-checked the trace. The `upstream-sync-15` lines in `gaps.json` are adopt records, as rule 21 expects.

Facts checked:
- **Scenarios written again.** `wind-019` and `recent-imagery-009` are rewritten in the delta specs and in `openspec/specs/`. Each test tag matches its new text.
- **Backfill.** `fake-globe-port-001` is new, and its test file is in `ownership.json`. The test asserts the default answer for two kinds. It also asserts that a settle function from the test gives the answer, so it covers the WHEN and both THEN and AND lines.
- **No retired scenarios.** The proposal says the change retires none. Both rewritten IDs still have tests.
- **Public-function claim.** It holds for each case I checked.
  - `ghostmaps-025`: the test reads placemarks through `readGhostMapsKml` and asserts the positions.
  - `perimeters-006`: the card test keeps the `card.accent === '#8bc34a'` assertion, so dropping the direct `containmentAccent(100)` call lost nothing.
  - `perimeters-007`: the local `resolveInciwebNodeLink` helper wraps `findInciwebLinks(...)[0]`.
  - `recent-imagery-006`: the test now uses `sizeRefusal('View', undefined)` and keeps the exact message.
- **Reticulum change.** `reticulum.js` now builds `${address.origin}/interfaces.json`. `tapAddress.js` gives `origin` as `http://host:port`. `reticulumProxy.test.mjs` asserts the exact URLs, so the change has real tests.

Findings (all minor):

- [ ] FINDING minor F1 src/layers/wind/model.test.mjs:24 The `wind-019` test checks the latitude clamp exactly (`lat === 89`). For longitude it checks only `lon < 0` and `lon >= -180`. The scenario says the model "moves it within bounds". A wrong wrap amount, such as 179 plus 18 degrees giving -163, passes. Assert the exact longitude (about -171.73 for u=10, dt=3600 at latitude 88). Also, the second `wind-019` test (`windSpeed(3, 4) === 5`) has no matching line in the scenario text. The author can accept this as a known limit, or tie the test to a scenario line.
- [ ] FINDING minor F2 src/layers/recentImagery/model.test.mjs:200 The `recent-imagery-009` test checks only `box.west` and `box.north` of the converted box (`box.west === -90 && box.north === 30`). `south` and `east` are not checked. The THEN line says "makes a box of degrees". A mutation that breaks `south` or `east` in `mapBox` passes. Use `assert.deepEqual` on the whole box.
- [ ] FINDING minor F3 src/testSupport/vueDom.mjs:13 The Vue timer fix in `installVueDom` (user agent plus `jsdom`) has no scenario and no direct test. The file is in the upstream class (not in `openspec/ownership.json`). Its only proof is the absence of the leaked timer in other tests. The proposal does not name this as a known limit. Add it to "Known limits and later changes".

I did not read `design.md` and did not do a full ledger-entry-to-test comparison for the many adopt records.
