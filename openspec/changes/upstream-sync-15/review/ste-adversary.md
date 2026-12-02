Verdict: FAIL

Commit read: `bdca6580b` (branch `upstream-sync-15`), tree `/home/ianblenke/docker/gev-work/upstream-sync-15`. Round 1, scope full. I read the change prose, the three delta specs, the new or changed traced tests, and `after-merge.diff`. I did not read `conflict-resolutions.diff`, `gates-docs.log` or the trace files. I ran no code.

The lint warnings in `ste-warnings.txt` are in archived files of other changes. They are not new prose, so I do not report them again.

The brief asks me to check each claim against the specs and the tests:
- **`wind-019` and `recent-imagery-009`:** both claims hold.
  - The delta specs match the changed lines in `openspec/specs/`.
  - The test titles match the new scenario text.
  - No scenario is retired.
- **`ghostmaps-025`, `perimeters-006`, `perimeters-007`, `recent-imagery-006`:** these claims hold.
  - The scenario texts are unchanged.
  - The tests call `readGhostMapsKml`, `buildIncidentCard`, `findInciwebLinks` and `sizeRefusal`.
- **Test names:** the changed test names have no STE fault beyond S2.
- **`fake-globe-port-001`:** the backfill test exists, but its requirement text is wrong (S1).

- [ ] FINDING major S1 `openspec/changes/archive/2026-12-02-upstream-sync-15/specs/fake-globe-port/spec.md:4` (also `openspec/specs/fake-globe-port/spec.md:8`) "each kind of imagery". Disagreement with the code and the test. `fakeGlobePort.mjs` takes `settled(kind: string)`. The test asks `isSettled('terrain')`. The callers ask for `'terrain'`, `'surface'`, `'tiles'`, `'imagery'` and `'base'`. Only one of these is imagery, so the requirement covers a smaller set than the code and the test do. The scenario line 9 and the purpose say "each kind" and are correct. Write: "The fake globe port MUST report each kind as settled, when the test gives it no settle function." Make the same change in `openspec/specs/fake-globe-port/spec.md`.

- [ ] FINDING minor S2 `openspec/changes/archive/2026-12-02-upstream-sync-15/design.md:17`, `proposal.md:16` "the entry `npm run dev`" and "its own entry point". Two words for one thing: "entry" and "entry point". Write "entry point" in both places.

- [ ] FINDING minor S3 `openspec/changes/archive/2026-12-02-upstream-sync-15/tasks.md:11` "breaks of fork behaviour". Check 2 and check 3. The spellings differ: "behaviour" here and "behavior" in the wind spec. "breaks" is a verb used as a noun. Write: "Search the merged tree for faults in the behavior of the fork that no test finds."

- [ ] FINDING minor S4 `openspec/changes/archive/2026-12-02-upstream-sync-15/design.md:39` "The code change below makes the test fail". Nothing that is a code change follows. The next line is the purpose sentence. Write: "This code change makes the test fail: the default settle function returns false. Then the test of `fake-globe-port-001` fails."

- [ ] FINDING minor S5 `openspec/changes/archive/2026-12-02-upstream-sync-15/design.md:45` "a read-only search agent". Check 2. The rest of the change calls a reviewer a "review agent". Write "a search agent that reads only", or use one name for the agent.

- [ ] FINDING minor S6 `openspec/changes/archive/2026-12-02-upstream-sync-15/proposal.md:14` "Use the real layers". "real" is vague and not an approved STE use. Write: "Use the layers of upstream for cyclones, GNSS integrity, news and OSM places in the application catalog."

Not checked: whether the count "24 conflicts" matches the conflict list. The brief lists fewer than 24 paths, and the three deleted tests may account for the rest. I did not check the claim in `proposal.md:19` that no other test ran the default settle function.

Risk: S1 is the only major finding. It fails the verdict because it is normative text that disagrees with the code and the test.
