Verdict: PASS

Commit read: `3bc15657c`, tree `/home/ianblenke/docker/gev-work/upstream-sync-15`, round 2, scope diff since `bdca6580b`. I ran no code. I read `round2.diff`, the two round-1 reports and the two source functions the new test assertions depend on. I read only the ERROR lines of `gates-docs.round2.log`.

Gate output: the one error is `REVIEW-MISSING` at `openspec/changes/archive/2026-12-02-upstream-sync-15/review.md`, which is expected.

Round-1 findings against the files:
- **F1 (wind-019 longitude):** closed.
  - `src/layers/wind/model.test.mjs` now asserts `Math.abs(particle.lon - -171.7336) < 1e-3`.
  - By hand, `metersPerDegreeLon(88)` is about 3885 m, so the longitude moves 36000/3885 ≈ 9.266° and `179 + 9.266` wraps to -171.734. The value is right.
  - Design D7 names a mutation that fails it: using the equator length for a degree of longitude gives about 179.3, which fails `lon < 0`.
  - The `windSpeed` test is now in the proposal as the known limit `wind-speed`.
- **F2 (recent-imagery-009 box):** closed.
  - The test now uses `assert.deepEqual(box, { west: -90, south: 0, east: -45, north: 30 })`.
  - `boxFromDegrees` calls `mapBox` with the identity function, so a south or east fault now fails the test.
  - Design D7 names the north-for-south mutation.
- **F3 (vue-timer):** closed. The proposal now has the known limit `vue-timer`.
- **S1 (requirement text, major):** closed.
  - The requirement now says "report each kind as settled" in both the delta spec and `openspec/specs/fake-globe-port/spec.md`.
  - The two texts agree with each other, with the scenario and with the purpose line.
- **S2 (entry point):** closed.
  - `proposal.md:16` and `design.md:17` both say "entry point".
  - A grep for "entry" and "real" in the proposal, design and tasks finds no other use.
- **S3 (tasks 1.11 wording):** closed. The new text is "faults in the behavior of the fork".
- **S4 (design "code change below"):** closed. The text now reads "This code change makes the test fail".
- **S5 (search agent):** closed. The text now reads "a search agent that reads only".
- **S6 (proposal "real layers"):** closed. The text now reads "the layers of upstream".

Faults that a correction adds: none found.
- Design D7 follows the pattern of D6. Each mutation names one function and one test that fails.
- The two new known limits are one sentence each and use the same pattern as the existing ones.
- No scenario text changed, so no test tag needs a rename.
- The only code edits are two test assertions that got stronger, so no ledger entry or coverage figure moves.

Findings: none.

Not checked: I did not repeat the whole-change checks of round 1, because the diff does not touch those files. I did not compare ledger entries with tests again.
