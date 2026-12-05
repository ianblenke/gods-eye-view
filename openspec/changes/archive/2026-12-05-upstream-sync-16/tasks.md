## 1. Merge and fork edits

- [x] 1.1 Merge the upstream commit `a5a748bd9`.
- [x] 1.2 Resolve the 8 conflicts of the merge.
- [x] 1.3 Add `shippedLocales.js` to the fork boundary groups.
- [x] 1.4 Search the merged tree for faults in the behavior of the fork that no test finds.
- [x] 1.5 Hold the clock still in the upstream test `radioStations.test.mjs`.
- [x] 1.6 Write the test of slider-markup-001.
- [x] 1.7 Give one time to the two networks in the upstream air quality card test.
- [x] 1.8 Write the test of motion-model-guards-001.
- [x] 1.9 Write the test of motion-model-guards-002.

## 2. Host evidence

- [x] 2.1 Run each test file alone in the image.
- [x] 2.2 Run `make precheck`.
- [x] 2.3 Run `make lint`.
- [x] 2.4 Run `openspec validate --specs`.

## 3. Lead work in the image

- [x] 3.1 Check the second parent of the merge commit against the upstream remote.
- [x] 3.2 Run the adopt command for each upstream file with a coverage gap.
- [x] 3.3 Run `make ratchet CHANGE=upstream-sync-16`.
- [x] 3.4 Run the two review agents in each round.
- [x] 3.5 Write review.md.
- [ ] 3.6 Run `make gates CHANGE=upstream-sync-16` on the final tree.
- [ ] 3.7 Open the pull request.
- [ ] 3.8 Merge the pull request only when the owner says so.
