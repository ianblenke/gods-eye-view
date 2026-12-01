import test from 'node:test';
import assert from 'node:assert/strict';
import { createDirectionsSource } from './source.js';

test('[directions-source-001] sends the request of a source with no options through the global fetch function', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ ok: true, route: 'one' }),
  );
  const answer = await createDirectionsSource().getRoute({
    mode: 'foot',
    a: { lon: 1, lat: 2 },
    b: { lon: 3, lat: 4 },
  });
  assert.equal(fetchMock.mock.callCount(), 1);
  assert.equal(
    fetchMock.mock.calls[0].arguments[0],
    '/api/route?profile=foot&coords=1.000000%2C2.000000%3B3.000000%2C4.000000&steps=1',
  );
  assert.deepEqual(answer, { ok: true, route: 'one' });
});
