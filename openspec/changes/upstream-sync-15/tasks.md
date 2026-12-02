## 1. Merge and fork edits

- [x] 1.1 Merge the upstream commit `6d4230ff0`.
- [x] 1.2 Resolve the 24 conflicts of the merge.
- [x] 1.3 Move the Vue timer fix into `installVueDom`.
- [x] 1.4 Change the fork code that used a module that upstream moved.
- [x] 1.5 Change the fork tests that used code that upstream moved or removed.
- [x] 1.6 Move the fork test of the fire perimeter proxy to `firePerimeters.forkBackfill.test.mjs`.
- [x] 1.7 Write the test of wind-019.
- [x] 1.8 Keep the tests of these scenarios of `wind`: wind-018.
- [x] 1.9 Write the test of recent-imagery-009.
- [x] 1.10 Write the test of fake-globe-port-001.
- [x] 1.11 Make the test `localAdsb/proxyRetry.test.mjs` wait for the result of each step.
- [x] 1.12 Search the merged tree for faults in the behavior of the fork that no test finds.

## 2. Host evidence

- [x] 2.1 Run each test file alone in the image.
- [x] 2.2 Run `make precheck`.
- [x] 2.3 Run `make lint`.
- [x] 2.4 Run `openspec validate --specs`.

## 3. Lead work in the image

- [x] 3.1 Check the second parent of the merge commit against the upstream remote.
- [x] 3.2 Run the adopt command for each upstream file with a coverage gap.
- [ ] 3.3 Run `make ratchet CHANGE=upstream-sync-15`.
- [ ] 3.4 Run the two review agents in each round.
- [ ] 3.5 Write review.md.
- [ ] 3.6 Run `make gates CHANGE=upstream-sync-15` on the final tree.
- [ ] 3.7 Open the pull request.
- [ ] 3.8 Merge the pull request only when the owner says so.
