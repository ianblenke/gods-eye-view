# Review: upstream-sync-15

Verdict: PASS
Reviewers: spec-adversary, ste-adversary
Date: 2026-12-02
Gates: make gates CHANGE=upstream-sync-15 passed
Rounds: 4
Scope: diff 50f738549
Reviewed-Tree: f1df8caa921e91eaa6fe5469c2aee6421c63b7227089bae3284756453a041480

## Rule 21 check

The merge commit `712c62da7` has the parents `3ebe273b4` and `6d4230ff0`. The commit `6d4230ff0` is in `upstream/main`: `git merge-base --is-ancestor` accepts it. The adopt command used `--from 6d4230ff04d8e0c28d47a152dcdbf09d16268f84`.

Resolved files: `.dockerignore`, `Dockerfile`, `docs/CURRENT-STATE.md`, `scripts/format-scope.json`, `scripts/package-boundaries.json`, `server/providers/cctv/hlsStream.test.mjs`, `server/providers/firePerimeters.test.mjs`, `src/app/constructCatalog.js`, `src/data/militaryInstallations.test.mjs`, `src/hud.js`, `src/layers/recentImagery/catalog.test.mjs`, `src/layers/recentImagery/model.test.mjs`, `src/layers/streetLevel/providers/kartaview/decode.test.mjs`, `src/layers/streetLevel/providers/panoramax/decode.test.mjs`, `src/layers/wind/model.test.mjs`, `src/testSupport/registerDom.mjs`, `src/tooling/dockerLauncher.test.mjs`, `src/tooling/dockerTrustedPeers.test.mjs`, `src/tooling/googleServerKey.test.mjs`, `src/tooling/toolProjectRoot.test.mjs`, `src/voice/panel/actionObserver.test.mjs`. Upstream deleted three tests that the fork had edited: `src/sdr/decoderDiagnostics.test.mjs`, `src/sdr/readPipeline.diag.test.mjs` and `src/tooling/blenderCameraPartialWrite.test.mjs`. The merge accepted the deletions. That makes 24 conflicts.

## Findings

Round 1 gave PASS from the spec adversary and FAIL from the STE adversary, because of one major finding. Round 2 gave PASS from both reviewers. CI of the pull request then failed with the upstream test `localAdsb/proxyRetry.test.mjs`. The correction needed round 3, which gave FAIL from both reviewers, with one major finding in each report. Round 4 was a narrow confirmation of the round 3 corrections, and it gave PASS from both reviewers.

- [x] FINDING minor (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as item F1. The test of `wind-019` now checks the longitude with a literal value. The second test with that tag is the known limit `wind-speed` in the proposal.
- [x] FINDING minor (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as item F2. The test of `recent-imagery-009` now checks the whole box.
- [x] FINDING minor (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as item F3. Known limit `vue-timer` in the proposal.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S1. The requirement of `fake-globe-port` now says "each kind", in the change and in the spec.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S2. The lead corrected it in the design.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S3. The lead corrected it in the tasks.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S4. The lead corrected it in the design.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S5. The lead corrected it in the design, and item S7 of round 2 corrected it again.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S6. The lead corrected it in the proposal.
- [x] FINDING minor (STE adversary, round 2) The report `review/round-2/ste-adversary.md` gives the text as item S7. The lead corrected it in the design.
- [x] FINDING minor (STE adversary, round 2) The report `review/round-2/ste-adversary.md` gives the text as item S8. The lead corrected it in the design.
- [x] FINDING major (spec adversary, round 3) The report `review/round-3/spec-adversary.md` gives the text as item F1. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (spec adversary, round 3) The report `review/round-3/spec-adversary.md` gives the text as item F2. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (spec adversary, round 3) The report `review/round-3/spec-adversary.md` gives the text as item F3. No other reference to the task numbers exists, and round 4 confirmed it.
- [x] FINDING major (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S1. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S2. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S3. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S4. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S5. The lead corrected it, and round 4 confirmed the correction.
