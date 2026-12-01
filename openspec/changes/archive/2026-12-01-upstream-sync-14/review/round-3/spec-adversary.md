Verdict: FAIL

I read commit `3c9869c2cef7b098ef57b71d803eff51d488dbb7` in `/home/ianblenke/docker/gev-work/upstream-sync-14` (round 3, diff since `867e9c8e9`). I ran no code.

- [ ] FINDING major F1 openspec/changes/archive/2026-12-01-upstream-sync-14/specs/cctv-card-frames/spec.md:4 (also openspec/specs/cctv-card-frames/spec.md:7) The requirement says that the code "MUST keep the smallest time between two requests". This has two faults.
  - The text disagrees with the code. `src/layers/cctv/cards.js:292` takes no time sample for a request with `userGesture`, and `src/layers/cctv/hover.js:111` makes such requests. Thus the recorded value is not the smallest time between two requests. No scenario or test covers this exception.
  - "Keep the smallest time" has a second meaning: enforce a minimum interval between requests. `fetchCardFrame` enforces no interval. A test for that meaning must assert a different result.
  - Correction: say that the code records the smallest time, and limit it to the requests that no user gesture starts. For example: "For each request that no user gesture starts, MUST record the time since the request before it, when that time is the smallest so far." Add a request with `userGesture: true` to the test of `cctv-card-frames-002`, with a shorter time before it. Assert that the recorded value does not change, and state that result in the scenario. Then run the ratchet command again.
- [ ] FINDING minor F2 src/layers/cctv/cards.forkBackfill.test.mjs:339 The scenario `cctv-card-frames-001` says that the slot gets "that canvas", the one with the drawn image. The test asserts only the width and the height of `into.frame`. It passes when the code draws on one canvas and puts a different object of that size into the slot. Record each canvas that `createElement` returns with its draw calls. Assert that `into.frame` is the canvas that received `drawImage`.
- [ ] FINDING minor F3 openspec/changes/archive/2026-12-01-upstream-sync-14/tasks.md:45 The new decision D7 says that CI of the pull request failed. Task 3.7 "Open the pull request" has no check. Check task 3.7.
- [ ] FINDING minor F4 src/layers/airQuality/card.test.mjs:25 The wait of 500 milliseconds lets each shorter timer end before the leak check. Thus a layer whose `destroy` does not clear such a timer gives no `GATES-TEST-LEAK` for this file. The known limit `ci-timer` names only the cause that has no proof. Add this effect to that limit.

Results with no finding:

- **Tests of `cctv-card-frames-001` to `003`:** apart from F2, each test makes the WHEN condition and asserts each THEN and AND result. By reading, each of the four code changes in D7 makes the named test fail. I rely on the report of the lead for the runs.
- **Specs and trace:** the delta and the main spec agree. The Purpose sentence agrees with D7. `ids.json`, `links.json` and `openspec/ownership.json` agree with the new test file.
- **Ledger:** the entry for `cctv/cards.js` went down from the earlier values, and each new history line names this change.
- **Gate output:** a search found only the expected `REVIEW-MISSING` error. The log says that no test ran and that it trusts the snapshot of commit `b074a01fc`.
- **`airQuality/card.test.mjs`:** the diff changes no test or assertion. I found no new fault from the second call of `destroy` in the tests that already call it.
- **Round 2:** it had no open critical or major finding from the spec adversary.

Not checked: I could not run code, so there is no proof that the `after` hook stops the CI leak, or that the coverage of `cards.js` and of related files such as `cctv/model.js` is now the same on each machine. I read the gate log by search only. F1 is a major finding in the last round, so it stops the build unless the owner decides otherwise.
