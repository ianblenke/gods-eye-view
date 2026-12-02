Verdict: FAIL

Commit read: `50f738549`, tree `/home/ianblenke/docker/gev-work/upstream-sync-15`, round 3, scope diff since `3bc15657c`. I ran no code. I read `round3.diff`, `proxyRetry.test.mjs`, `enrichment.js` and `enrichmentQueue.js`. I did not read the gate log. The brief names `REVIEW-MISSING` as the expected error.

- [ ] FINDING major F1 `src/layers/localAdsb/proxyRetry.test.mjs:87` The first wait is weaker than the old wait, so the CI failure can stay. This reading has no run behind it.
  - `settle(() => upstreamCalls === 1)` is true as soon as the mock `fetch` is called. On a fast machine the loop then runs no turn at all. The old code waited six turns.
  - At that moment the queue has not recorded the failure. `enrichmentQueue.js:92-95` runs only after the rejection or the 503/429 answer passes through the proxy's cache read and write. Only then does it run `seen.delete(key)` and `retryAfter.set(key, now() + COOLDOWN)`.
  - The test then sets `healthy = true` and `clock.now += COOLDOWN + 1`, and calls `request` again. Two outcomes are possible:
    - The key is still in `seen`. `held()` returns true at `enrichmentQueue.js:48`, the second request is dropped, and `upstreamCalls` stays 1.
    - The failure lands after the clock step. Then `retryAfter` is the advanced time plus the cool-down, and the second request is held.
  - Either way the wait runs to its limit of two seconds and the assertion `upstreamCalls === 2` fails, with no fault in the code.
  - The condition does not show that the first step finished, so the correction can make the test less stable. Wait for the first failure to reach the queue before the clock step. For example, count the responses that `proxyFetch` resolves and wait for that count to be 1. Then wait a few turns for the queue's `.then` handlers. Or wait until `enrichment` has no job in flight. Write the wait so that it shows the finished first step.

- [ ] FINDING minor F2 `openspec/changes/archive/2026-12-02-upstream-sync-15/design.md:52` D8 says "No code change makes this test fail". This is false, because the test can fail on a real fault.
  - Mutation: in `enrichmentQueue.js` `held()`, replace `if (now() < until) return true;` with `return true;`. The queue then never asks again after the cool-down. `upstreamCalls` stays 2 at most 1, the wait times out, and both assertions fail.
  - A second mutation is to remove `seen.delete(job.key)` at line 94.
  - Replace the sentence with this mutation, following the pattern of D6 and D7. Keep the statement that the cause of the CI failure has no proof.
  - The wait does not hide this fault. Each wait has a limit, and the assertions come after it. A timeout does not pass the test.

- [ ] FINDING minor F3 `openspec/changes/archive/2026-12-02-upstream-sync-15/tasks.md:13` The change renumbers the old task 1.11 as 1.12 and inserts a new 1.11. Check that no trace file, review file or other document refers to "1.11" with the old meaning. I did not search for such references.

Round 2 findings S7 and S8 are closed by the diff: the D7 title and "can only read" are corrected. The `ci-timing` known limit and the proposal list line add no new STE fault that I found. The `ci-timing` text is accurate about the CI failure and the missing proof of its cause.

Not checked: whether the second wait, on `typeCode === 'B407'`, is sufficient. It looks correct, because the result is the last visible effect.
