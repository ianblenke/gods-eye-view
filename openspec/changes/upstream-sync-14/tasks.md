## 1. Plan, merge and fork edits

- [x] 1.1 Merge the upstream commit `2f735607f`.
- [x] 1.2 Resolve the 14 conflicts of the merge.
- [x] 1.3 Remove the default HUD marking.
- [x] 1.4 Add `hud-styles.css` to the files that the test of the markings reads.
- [x] 1.5 Repaint the rows of the six fork layers through the panel handle.
- [x] 1.6 Load the catalog loader in each test run of the gate.
- [x] 1.7 Change the fork tests and the upstream tests to agree with the merged code.
- [x] 1.8 Write the test of beemaps-frames-023.
- [x] 1.9 Keep the tests of these scenarios of `beemaps-frames`: beemaps-frames-019, beemaps-frames-020, beemaps-frames-021, beemaps-frames-022.
- [x] 1.10 Write the test of beemaps-bursts-030.
- [x] 1.11 Write the test of scene-layers-026.
- [x] 1.12 Keep the tests of these scenarios of `scene-layers`: scene-layers-022, scene-layers-023, scene-layers-024, scene-layers-025.
- [x] 1.13 Write the test of up42-scenes-layer-028.
- [x] 1.14 Keep the tests of these scenarios of `up42-scenes-layer`: up42-scenes-layer-024, up42-scenes-layer-025, up42-scenes-layer-026, up42-scenes-layer-027.
- [x] 1.15 Write the test of skywatch-scenes-layer-028.
- [x] 1.16 Keep the tests of these scenarios of `skywatch-scenes-layer`: skywatch-scenes-layer-024, skywatch-scenes-layer-025, skywatch-scenes-layer-026, skywatch-scenes-layer-027.
- [x] 1.17 Write the test of qa-scripts-023.
- [x] 1.18 Write the test of coverage-gate-108.
- [x] 1.19 Write the test of directions-source-001.
- [x] 1.20 Search the merged tree for breaks of fork behaviour that no test finds.
- [x] 1.21 Write the test of coverage-gate-102.
- [x] 1.22 Write the test of hud-markings-005.
- [x] 1.23 Write the test of cctv-card-frames-001.
- [x] 1.24 Write the test of cctv-card-frames-002.
- [x] 1.25 Write the test of cctv-card-frames-003.
- [x] 1.26 Destroy each layer at the end of `airQuality/card.test.mjs`.

## 2. Host evidence

- [x] 2.1 Run each test file alone in the image.
- [x] 2.2 Run `make precheck`.
- [x] 2.3 Run `make lint`.
- [x] 2.4 Run `openspec validate --specs`.

## 3. Lead work in the image

- [x] 3.1 Check the second parent of the merge commit against the upstream remote.
- [x] 3.2 Run the adopt command for each upstream file with a coverage gap.
- [x] 3.3 Run `make ratchet CHANGE=upstream-sync-14`.
- [ ] 3.4 Run the two review agents in each round.
- [ ] 3.5 Write review.md.
- [ ] 3.6 Run `make gates CHANGE=upstream-sync-14` on the final tree.
- [ ] 3.7 Open the pull request.
- [ ] 3.8 Merge the pull request only when the owner says so.
