import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeGlobePort } from './fakeGlobePort.mjs';

test('[fake-globe-port-001] a port with no settle function reports each kind as settled', () => {
  const port = fakeGlobePort();
  assert.equal(port.isSettled('imagery'), true);
  assert.equal(port.isSettled('terrain'), true);
  const picky = fakeGlobePort({ settled: (kind) => kind === 'terrain' });
  assert.equal(picky.isSettled('terrain'), true);
  assert.equal(picky.isSettled('imagery'), false);
});
