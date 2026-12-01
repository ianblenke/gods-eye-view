## Context

Upstream main is later than `2f735607f`. The shared ancestor with the fork is `7646568a9`, the last commit of the thirteenth sync.

## Decisions

### D1: Stop before the large upstream changes

The merge stops at `2f735607f`. The next upstream commit starts a cleanup of more than 1400 files.

### D2: Use the panel handle

Each of the five fork layers keeps the handle that `init` gets, and calls its `invalidate` function. This is the upstream pattern.

### D3: Keep the HUD rule

The fork gives `_defaultClassification` an empty value. The HUD view of the fork has no classification element. The test of `hud-markings-001` also reads `hud-styles.css`.

### D4: Edits of upstream tests

- `layerPanelContract.test.mjs` gives the fork layers Reticulum, GDACS and OSH Systems an answer, so each one can start.
- `intelHudView.test.mjs` expects no classification element.
- `layerState.test.mjs` uses the token `8` for the air quality layer, which the fork gave that layer before.
- `qaRegister.test.mjs` counts 116 scripts.

### D5: One backfill test keeps the coverage

Upstream removed the test that made a route source with no `fetchImpl` option. The file `source.js` did not change. The change adds one test of the fork for it.

Purpose at archive time of `directions-source`: Get a route from the route proxy. Use the transport that the caller gives. With none, use the global fetch function.

## Risks

An upstream change to a shape that a fork layer reads can break the layer while the tests pass. The tasks check this after the merge.
