import test from 'node:test';
import assert from 'node:assert/strict';
import { fromDegrees } from '../geo/ellipsoid.js';
import { julianFromEpochMs } from '../geo/julian.js';
import { synthesizeForwardKinematicsFix } from './motionModel.js';

const START = Date.UTC(2026, 0, 1);
const NEXT = START + 10_000;
const fix = (extra = {}) => ({
  time: julianFromEpochMs(START),
  epochMs: START,
  position: fromDegrees(-97.7, 30.2, 9000),
  velocity: 100,
  track: 90,
  ...extra,
});
const next = (extra = {}) => ({ epochMs: NEXT, ...extra });

test('[motion-model-guards-001] gives no forward fix without a position, a time, a usable epoch or a later new time, or for a contact that holds at its report', () => {
  assert.ok(synthesizeForwardKinematicsFix(fix(), next()));
  assert.ok(synthesizeForwardKinematicsFix(fix({ staleHolds: false }), next()));
  for (const [newest, ahead] of [
    [null, next()],
    [fix({ position: null }), next()],
    [fix({ time: null }), next()],
    [fix(), {}],
    [fix(), undefined],
    [fix({ epochMs: Infinity, time: {} }), next()],
    [fix(), next({ epochMs: START })],
    [fix(), next({ epochMs: START - 1000 })],
    [fix({ staleHolds: true }), next()],
  ])
    assert.equal(synthesizeForwardKinematicsFix(newest, ahead), null);
});

test('[motion-model-guards-002] a forward fix takes the new kinematics, else the old ones, else zero', () => {
  const kinematics = (newest, ahead) => {
    const { velocity, track } = synthesizeForwardKinematicsFix(newest, ahead);
    return [velocity, track];
  };
  assert.deepEqual(
    kinematics(fix(), next({ velocity: 220, track: 15 })),
    [220, 15],
  );
  assert.deepEqual(kinematics(fix(), next({ velocity: 0, track: 0 })), [0, 0]);
  assert.deepEqual(kinematics(fix(), next({ velocity: -5 })), [0, 90]);
  assert.deepEqual(kinematics(fix(), next()), [100, 90]);
  assert.deepEqual(kinematics(fix({ velocity: -3 }), next()), [0, 90]);
  assert.deepEqual(
    kinematics(fix({ velocity: undefined, track: undefined }), next()),
    [0, 0],
  );
  // A fix with a time but no epoch counts from that time.
  const timed = synthesizeForwardKinematicsFix(
    fix({ epochMs: undefined }),
    next(),
  );
  assert.equal(timed.reportEpochMs, START);
});
