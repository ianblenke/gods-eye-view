# Review: upstream-sync-14

Verdict: PASS
Reviewers: spec-adversary, ste-adversary
Date: 2026-12-01
Gates: make gates CHANGE=upstream-sync-14 passed
Rounds: 4
Scope: diff 3c9869c2c
Reviewed-Tree: 44e6c26b9a1800aa542d621019b25938fd0a740799c998749491a9240842df98

## Rule 21 check

The merge commit `022d1245b` has the parents `f87121421` and `2f735607f`. `git branch -r --contains` shows that the second parent is in `upstream/main`. The adopt command used `--from` with that commit.

Resolved files: `openspec/ownership.json`, `openspec/trace/upstream-test-findings.json`, `scripts/package-boundaries.json`, `scripts/spec/gates.mjs`, `server/standalone/vite.config.js`, `src/app/constructCatalog.js`, `src/data/analystEngine.test.mjs`, `src/data/layerPanelContract.test.mjs`, `src/data/layerState.js`, `src/data/layerState.test.mjs`, `src/data/manager.test.mjs`, `src/hud.js`, `src/hudMarkings.test.mjs`, `src/i18n/locales/he.json`, `src/i18n/locales/sv.json`, `src/i18n/same-as-english.json`, `src/layers/airQuality/card.test.mjs`, `src/layers/airQuality/source.test.mjs`, `src/layers/beemaps/index.js`, `src/layers/beemaps/layer.test.mjs`, `src/layers/beemapsBursts/index.js`, `src/layers/beemapsBursts/layer.test.mjs`, `src/layers/cctv/cards.forkBackfill.test.mjs`, `src/layers/directions/source.forkBackfill.test.mjs`, `src/layers/sceneLayer/index.js`, `src/layers/sceneLayer/layer.test.mjs`, `src/layers/skywatchScenes/index.js`, `src/layers/skywatchScenes/layer.test.mjs`, `src/layers/up42Scenes/images.test.mjs`, `src/layers/up42Scenes/index.js`, `src/layers/up42Scenes/layer.test.mjs`, `src/search/placeSuggestions.test.mjs`, `src/sources/reference.js`, `src/tooling/spec/gates.test.mjs`, `src/tooling/spec/qaRegister.test.mjs`, `src/ui/commandDock.test.mjs`, `src/ui/views/intelHudView.test.mjs`

## Findings

Round 1 gave FAIL from both reviewers and round 2 gave PASS from both. CI of the pull request then failed, and the corrections needed round 3, which gave FAIL from both reviewers. Round 4 was a narrow confirmation of the round 3 corrections, after the limit of three rounds, and gave PASS from both. The reports are in `review/` and `review/round-1/` to `review/round-3/`.

- [x] FINDING major (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as item F1. The change now writes the scenario `coverage-gate-102` again, and its test checks a project with no loader.
- [x] FINDING major (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as item F2. The requirement "Panel notice" and its scenario now name the panel handle.
- [x] FINDING major (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as item F3. The design records the search of the merged tree, and task 1.20 names it.
- [x] FINDING major (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as item F4. The decision D6 states the order of the tests and the code changes that make them fail.
- [x] FINDING minor (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as item F5. The test now presses the four chips after `destroy`.
- [x] FINDING minor (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as item F6. The proposal names the new test of `layer-lifecycle-002`.
- [x] FINDING minor (spec adversary, round 1) The report `review/round-1/spec-adversary.md` gives the text as item F7. The proposal records the known limit `catalog-coverage`.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S1. The lead corrected it.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S2. The lead corrected it.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S3. The lead corrected it.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S4. The lead corrected it.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S5. The lead corrected it.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S6. The lead corrected it.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S7. The lead corrected it.
- [x] FINDING major (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S8. The test now has the scenario ID `hud-markings-005` and a new title.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S9. The lead corrected it.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S10. The lead corrected it.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S11. The lead corrected it.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S12. The lead corrected it in round 2.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S13. The lead corrected it.
- [x] FINDING minor (STE adversary, round 1) The report `review/round-1/ste-adversary.md` gives the text as item S14. The lead corrected it.
- [x] FINDING minor (spec adversary, round 2) The report `review/round-2/spec-adversary.md` gives the text as item F1. Known limit `mutation-record` in the proposal.
- [x] FINDING minor (STE adversary, round 2) The report `review/round-2/ste-adversary.md` gives the text as item S12. The lead corrected it in the design.
- [x] FINDING minor (STE adversary, round 2) The report `review/round-2/ste-adversary.md` gives the text as item S15. The lead corrected it in the design.
- [x] FINDING minor (STE adversary, round 2) The report `review/round-2/ste-adversary.md` gives the text as item S16. The lead corrected it in the design.
- [x] FINDING minor (STE adversary, round 2) The report `review/round-2/ste-adversary.md` gives the text as item S17. The lead corrected it in the design.
- [x] FINDING minor (STE adversary, round 2) The report `review/round-2/ste-adversary.md` gives the text as item S18. The lead corrected the design. The task line stays, with one clear meaning.
- [x] FINDING minor (STE adversary, round 2) The report `review/round-2/ste-adversary.md` gives the text as item S19. Kept: "host" and "host program" have one meaning here.
- [x] FINDING major (spec adversary, round 3) The report `review/round-3/spec-adversary.md` gives the text as item F1. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (spec adversary, round 3) The report `review/round-3/spec-adversary.md` gives the text as item F2. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (spec adversary, round 3) The report `review/round-3/spec-adversary.md` gives the text as item F3. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (spec adversary, round 3) The report `review/round-3/spec-adversary.md` gives the text as item F4. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING major (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S20. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING major (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S21. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING major (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S22. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING major (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S23. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S24. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S25. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S26. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (STE adversary, round 3) The report `review/round-3/ste-adversary.md` gives the text as item S27. The lead corrected it, and round 4 confirmed the correction.
- [x] FINDING minor (spec adversary, round 4) The report `review/spec-adversary.md` gives the text as item F1. Known limit `gesture-time` in the proposal.
- [x] FINDING minor (STE adversary, round 4) The report `review/ste-adversary.md` gives the text as item S28. Kept: "shortest" and "smallest" name the one recorded value, and the THEN line makes the meaning clear.
