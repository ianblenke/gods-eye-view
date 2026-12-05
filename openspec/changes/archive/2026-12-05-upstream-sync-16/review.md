# Review: upstream-sync-16

Verdict: PASS
Reviewers: spec-adversary, ste-adversary
Date: 2026-12-05
Gates: make gates CHANGE=upstream-sync-16 passed
Rounds: 3
Scope: diff 193340a97
Reviewed-Tree: b7bda9198b9434b4ca05966c4fd260d4d11b7cc4139cec45080efb44e6f70dfa

## Rule 21 check

The merge commit `43c0edc70` has the parents `37d9a1c1b` and `a5a748bd9`. The commit `a5a748bd9` is in `upstream/main`: `git merge-base --is-ancestor` accepts it. The adopt command used `--from a5a748bd9`.

Resolved files: `scripts/qa-camera-controls.mjs`, `src/i18n/locales/es.json`, `src/i18n/locales/ru.json`, `src/i18n/locales/zh-CN.json`, `src/i18n/locales/zh-Hant.json`, `src/i18n/same-as-english.json`, `src/layers/localAdsb/proxyRetry.test.mjs`, `src/overlays/worldOverlayChrome.js`.

## Findings

Round 1 gave FAIL from both reviewers. Round 2 gave PASS from both reviewers, with one minor finding. Round 3 was a narrow confirmation of that correction, and it gave PASS from both reviewers.

- [x] FINDING major (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as finding 1. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING major (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as finding 2. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING minor (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as finding 3. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S1. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S2. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S3. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S4. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S5. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S6. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S7. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S8. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S9. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S10. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S11. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S12. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S13. The lead corrected it, and round 2 confirmed the correction.
- [x] FINDING minor (STE adversary, round 2) The report `review/round-2/ste-adversary.md` gives the text as item S14. The lead corrected it, and round 3 confirmed the correction.
