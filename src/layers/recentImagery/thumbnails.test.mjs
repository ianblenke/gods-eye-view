import test from 'node:test';
import assert from 'node:assert/strict';
import { createThumbnailLoader } from './thumbnails.js';
import { createRecentImagerySource } from './source.js';
import { nonCrossingBoxes } from './model.js';
import { BOX, FIJI_BOX, candidate, response, settle } from './testDoubles.mjs';

/** A fetch whose responses the test releases, in any order. */
// A loader over a fetch double: the loader asks the source for each thumbnail.
const makeLoader = ({ fetchImpl, ...options } = {}) =>
  createThumbnailLoader({
    requestThumbnail: createRecentImagerySource({ fetchImpl }).getThumbnail,
    ...options,
  });

function fakeFetch() {
  const calls = [];
  const impl = (url, { signal } = {}) =>
    new Promise((resolve, reject) => {
      signal?.addEventListener('abort', () =>
        reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
      );
      calls.push({ url, signal, resolve });
    });
  const respond = (index, { ok = true, present = 'true' } = {}) =>
    calls[index].resolve(
      response({
        ok,
        headers: {
          'Data-Present': present,
          'Acquisition-Time': '2026-09-18T17:12:00Z',
        },
      }),
    );
  return { impl, calls, respond };
}

function fixture({ fetchImpl, ...options } = {}) {
  const fetch = fakeFetch();
  const created = [];
  const revoked = [];
  const loader = createThumbnailLoader({
    requestThumbnail: createRecentImagerySource({
      fetchImpl: fetchImpl ?? fetch.impl,
    }).getThumbnail,
    createObjectUrl: () => {
      created.push(`blob:${created.length + 1}`);
      return created.at(-1);
    },
    revokeObjectUrl: (url) => revoked.push(url),
    ...options,
  });
  return { loader, fetch, created, revoked };
}

test('[recent-imagery-023] Data-Present decides the day: present with an object URL and sensing time, empty, or error', async () => {
  const { loader, fetch, created } = fixture();
  const changes = [];
  loader.subscribe((key) => changes.push(key));
  loader.request(candidate('S30', '2026-09-18'), BOX, 0);
  loader.request(candidate('L30', '2026-09-16'), BOX, 1);
  loader.request(candidate('VIIRS', '2026-09-15'), BOX, 2);
  assert.equal(loader.get('S30:2026-09-18').loading, true);
  assert.match(
    fetch.calls[0].url,
    /wvs\.earthdata\.nasa\.gov.*HLS_S30.*TIME=2026-09-18.*WIDTH=256&HEIGHT=256/,
  );
  fetch.respond(0);
  fetch.respond(1, { present: 'false' });
  fetch.respond(2, { ok: false });
  await settle();
  assert.deepEqual(loader.get('S30:2026-09-18'), {
    status: 'present',
    objectUrl: 'blob:1',
    acquisitionTime: '2026-09-18T17:12:00Z',
    availableBoxes: [BOX],
    emptyBoxes: [],
    loading: false,
  });
  assert.equal(loader.get('L30:2026-09-16').status, 'empty');
  assert.equal(loader.get('VIIRS:2026-09-15').status, 'error');
  assert.deepEqual(created, ['blob:1']);
  assert.deepEqual(changes.sort(), [
    'L30:2026-09-16',
    'S30:2026-09-18',
    'VIIRS:2026-09-15',
  ]);
  assert.equal(loader.get('nope').status, 'unknown');
});

test('[recent-imagery-024] at most maxInFlight fetches run and the queue drains by priority', async () => {
  const { loader, fetch } = fixture({ maxInFlight: 2 });
  loader.request(candidate('S30', '2026-09-10'), BOX, 5);
  loader.request(candidate('S30', '2026-09-11'), BOX, 1);
  loader.request(candidate('S30', '2026-09-12'), BOX, 0);
  loader.request(candidate('S30', '2026-09-13'), BOX, 3);
  // The pump is eager: the first two arrivals start at once, the rest queue.
  assert.equal(fetch.calls.length, 2);
  assert.match(fetch.calls[0].url, /TIME=2026-09-10/);
  assert.match(fetch.calls[1].url, /TIME=2026-09-11/);
  assert.deepEqual(loader.stats(), {
    inFlight: 2,
    queued: 2,
    decoded: 0,
    tracked: 4,
  });
  fetch.respond(0);
  await settle();
  assert.equal(fetch.calls.length, 3);
  assert.match(fetch.calls[2].url, /TIME=2026-09-12/, 'priority 0 before 3');
  // A repeat request for a queued key just re-prioritises it.
  loader.request(candidate('S30', '2026-09-13'), BOX, 0);
  assert.equal(loader.stats().tracked, 4);
  fetch.respond(1);
  await settle();
  assert.equal(fetch.calls.length, 4);
  assert.match(fetch.calls[3].url, /TIME=2026-09-13/);
});

test('[recent-imagery-024] requestOrdered loads the focused card first, then outward, then the margins', () => {
  const { loader, fetch } = fixture({ maxInFlight: 10 });
  const candidates = Array.from({ length: 8 }, (_, i) =>
    candidate('S30', `2026-09-${String(10 + i).padStart(2, '0')}`),
  );
  loader.requestOrdered(candidates, BOX, {
    focusIndex: 3,
    firstVisible: 2,
    lastVisible: 5,
    extra: 1,
  });
  const days = fetch.calls.map(
    (call) => /TIME=2026-09-(\d\d)/.exec(call.url)[1],
  );
  assert.deepEqual(days, ['13', '14', '12', '15', '16', '11']);
});

test('[recent-imagery-025] decoded thumbnails are evicted least-recently-used and revoked; a read is not a use and an evicted day keeps what it learned', async () => {
  const { loader, fetch, revoked } = fixture({
    maxInFlight: 10,
    maxDecoded: 2,
  });
  loader.request(candidate('S30', '2026-09-10'), BOX, 0);
  loader.request(candidate('S30', '2026-09-11'), BOX, 1);
  loader.request(candidate('S30', '2026-09-12'), BOX, 2);
  fetch.respond(0);
  fetch.respond(1);
  await settle();
  assert.equal(loader.stats().decoded, 2);
  loader.get('S30:2026-09-10'); // reading the oldest does not make it recent
  fetch.respond(2);
  await settle();
  assert.equal(loader.stats().decoded, 2);
  assert.deepEqual(revoked, ['blob:1']);
  const evicted = loader.get('S30:2026-09-10');
  assert.equal(evicted.status, 'present', 'availability survives eviction');
  assert.equal(evicted.objectUrl, null);
  assert.equal(evicted.acquisitionTime, '2026-09-18T17:12:00Z');
  assert.equal(loader.stats().tracked, 3, 'the entry is kept');
  assert.equal(loader.get('S30:2026-09-11').objectUrl, 'blob:2');
  assert.equal(loader.get('S30:2026-09-12').objectUrl, 'blob:3');
  // A repeat request IS a use, and re-fetches an evicted day without ever
  // reporting it unknown; 11 is now the LRU and goes when 10 comes back.
  loader.request(candidate('S30', '2026-09-12'), BOX, 0);
  loader.request(candidate('S30', '2026-09-10'), BOX, 0);
  assert.equal(fetch.calls.length, 4, 'an evicted day is fetched again');
  assert.equal(loader.get('S30:2026-09-10').status, 'present');
  assert.equal(loader.get('S30:2026-09-10').loading, true);
  fetch.respond(3);
  await settle();
  assert.equal(loader.get('S30:2026-09-10').objectUrl, 'blob:4');
  assert.deepEqual(revoked, ['blob:1', 'blob:2']);
  assert.equal(loader.get('S30:2026-09-11').status, 'present');
  assert.equal(loader.get('S30:2026-09-12').objectUrl, 'blob:3');
  // A day that already holds an image is not fetched twice.
  loader.request(candidate('S30', '2026-09-10'), BOX, 0);
  assert.equal(fetch.calls.length, 4);
});

test('[recent-imagery-025] reading every card in strip order (a snapshot) never decides who is evicted; evicted days stay known and come back on request', async () => {
  const { loader, fetch, revoked } = fixture({
    maxInFlight: 20,
    maxDecoded: 9,
  });
  const candidates = Array.from({ length: 20 }, (_, i) =>
    candidate('S30', `2026-09-${String(i + 1).padStart(2, '0')}`),
  );
  candidates.forEach((c, i) => loader.request(c, BOX, i));
  assert.equal(fetch.calls.length, 20);
  // Decode the strip back to front, leaving the newest card in flight.
  for (let i = 19; i >= 1; i -= 1) fetch.respond(i);
  await settle();
  const holders = () =>
    candidates.filter((c) => loader.get(c.key).objectUrl).map((c) => c.key);
  assert.equal(loader.stats().decoded, 9);
  assert.equal(loader.stats().tracked, 20);
  assert.deepEqual(
    holders(),
    candidates.slice(1, 10).map((c) => c.key),
    'the nine most recently decoded',
  );
  // Sweep every card in strip order, several times, as getSnapshot does.
  for (let pass = 0; pass < 3; pass += 1)
    for (const c of candidates) loader.get(c.key);
  assert.deepEqual(
    holders(),
    candidates.slice(1, 10).map((c) => c.key),
  );
  // The last decode evicts the least recently DECODED card, not the first
  // card the sweep happened to read.
  fetch.respond(0);
  await settle();
  assert.deepEqual(
    holders(),
    candidates.slice(0, 9).map((c) => c.key),
  );
  assert.equal(revoked.length, 11);
  for (const c of candidates) {
    const entry = loader.get(c.key);
    assert.equal(entry.status, 'present', `${c.key} stays present`);
    assert.equal(entry.acquisitionTime, '2026-09-18T17:12:00Z');
    assert.equal(entry.loading, false);
  }
  // Re-requesting an evicted day fetches it again and it holds an image.
  const evictedKey = candidates[15].key;
  assert.equal(loader.get(evictedKey).objectUrl, null);
  loader.request(candidates[15], BOX, 0);
  assert.equal(fetch.calls.length, 21);
  assert.equal(loader.get(evictedKey).status, 'present');
  fetch.respond(20);
  await settle();
  assert.ok(loader.get(evictedKey).objectUrl);
  assert.equal(loader.stats().decoded, 9);
  assert.equal(loader.stats().tracked, 20);
});

test('[recent-imagery-026] cancelAll aborts in-flight fetches and a late settle never leaks an object URL', async () => {
  const { loader, fetch, created, revoked } = fixture({ maxInFlight: 1 });
  loader.request(candidate('S30', '2026-09-10'), BOX, 0);
  loader.request(candidate('S30', '2026-09-11'), BOX, 1);
  const signal = fetch.calls[0].signal;
  loader.cancelAll();
  assert.equal(signal.aborted, true);
  assert.deepEqual(loader.stats(), {
    inFlight: 1,
    queued: 0,
    decoded: 0,
    tracked: 0,
  });
  await settle();
  assert.equal(loader.stats().inFlight, 0);
  assert.deepEqual(created, []);
  assert.deepEqual(revoked, []);
  assert.equal(loader.get('S30:2026-09-10').status, 'unknown');
});

test('[recent-imagery-027] clear and destroy revoke every resident thumbnail', async () => {
  const { loader, fetch, revoked } = fixture({ maxInFlight: 10 });
  loader.request(candidate('S30', '2026-09-10'), BOX, 0);
  loader.request(candidate('S30', '2026-09-11'), BOX, 1);
  fetch.respond(0);
  fetch.respond(1);
  await settle();
  loader.clear();
  assert.deepEqual(revoked.sort(), ['blob:1', 'blob:2']);
  assert.equal(loader.stats().tracked, 0);
  loader.request(candidate('S30', '2026-09-12'), BOX, 0);
  fetch.respond(2);
  await settle();
  loader.destroy();
  assert.equal(revoked.length, 3);
  loader.request(candidate('S30', '2026-09-13'), BOX, 0);
  assert.equal(fetch.calls.length, 3, 'a destroyed loader fetches nothing');
});

test('[recent-imagery-026] a request queued behind an aborted fetch still starts once the abort settles', async () => {
  // A response that arrives after the abort (the fetch ignored the signal).
  const calls = [];
  const fetchImpl = (url, { signal } = {}) =>
    new Promise((resolve) => calls.push({ url, signal, resolve }));
  const loader = createThumbnailLoader({
    requestThumbnail: createRecentImagerySource({ fetchImpl }).getThumbnail,
    maxInFlight: 1,
    createObjectUrl: () => 'blob:x',
    revokeObjectUrl: () => {},
  });
  loader.request(candidate('S30', '2026-09-10'), BOX, 0);
  loader.clear();
  loader.request(candidate('S30', '2026-09-11'), BOX, 0);
  assert.equal(calls[0].signal.aborted, true);
  assert.deepEqual(loader.stats(), {
    inFlight: 1,
    queued: 1,
    decoded: 0,
    tracked: 1,
  });
  calls[0].resolve({
    ok: true,
    headers: { get: () => null },
    blob: async () => ({}),
  });
  await settle();
  assert.equal(calls.length, 2, 'the replacement request was pumped');
  assert.match(calls[1].url, /TIME=2026-09-11/);
  assert.deepEqual(loader.stats(), {
    inFlight: 1,
    queued: 0,
    decoded: 0,
    tracked: 1,
  });

  // The same sequence when the fetch rejects with AbortError instead.
  const rejecting = fixture({ maxInFlight: 1 });
  rejecting.loader.request(candidate('S30', '2026-09-10'), BOX, 0);
  rejecting.loader.clear();
  rejecting.loader.request(candidate('S30', '2026-09-11'), BOX, 0);
  await settle();
  assert.equal(rejecting.fetch.calls.length, 2);
  assert.deepEqual(rejecting.loader.stats(), {
    inFlight: 1,
    queued: 0,
    decoded: 0,
    tracked: 1,
  });
});

test('[recent-imagery-023 recent-imagery-027] the default loader owns its URLs and releases them', async () => {
  const originalFetch = globalThis.fetch;
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  const revoked = [];
  globalThis.fetch = async () => ({
    ok: true,
    headers: { get: (name) => (name === 'Data-Present' ? 'true' : null) },
    blob: async () => ({ size: 2 }),
  });
  URL.createObjectURL = () => 'blob:default';
  URL.revokeObjectURL = (url) => revoked.push(url);
  try {
    const loader = makeLoader({ maxInFlight: 0, maxDecoded: 0 });
    const off = loader.subscribe(null);
    assert.equal(off(), undefined);
    loader.request(null, BOX);
    loader.request(candidate('S30', '2026-09-18'), null);
    assert.equal(loader.stats().tracked, 0);
    loader.request(candidate('S30', '2026-09-18'), BOX);
    await settle();
    assert.deepEqual(loader.get('S30:2026-09-18'), {
      status: 'present',
      objectUrl: 'blob:default',
      acquisitionTime: null,
      availableBoxes: [BOX],
      emptyBoxes: [],
      loading: false,
    });
    loader.destroy();
    loader.destroy();
    loader.request(candidate('S30', '2026-09-19'), BOX);
    assert.equal(loader.stats().tracked, 0);
    assert.deepEqual(revoked, ['blob:default']);
  } finally {
    globalThis.fetch = originalFetch;
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  }
});

test('[recent-imagery-023 recent-imagery-027] a listener error or a URL error does not stop the release of images', async () => {
  const f = fixture({
    revokeObjectUrl: () => {
      throw new Error('gone');
    },
  });
  const warnings = [];
  const warn = console.warn;
  console.warn = (...args) => warnings.push(args[0]);
  try {
    const off = f.loader.subscribe(() => {
      throw new Error('listener');
    });
    f.loader.request(candidate('S30', '2026-09-18'), BOX);
    f.fetch.respond(0);
    await settle();
    assert.deepEqual(warnings, [
      '[Data:RecentImagery] thumbnail listener failed:',
    ]);
    off();
    f.loader.clear();
    assert.equal(f.loader.stats().decoded, 0);
  } finally {
    console.warn = warn;
  }
});

test('[recent-imagery-026] a stop after blob data does not make an image', async () => {
  let finish;
  const created = [];
  const loader = makeLoader({
    fetchImpl: async () => ({
      ok: true,
      headers: { get: (name) => (name === 'Data-Present' ? 'true' : null) },
      blob: () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    }),
    createObjectUrl: () => {
      created.push('image');
      return 'blob:late';
    },
  });
  loader.request(candidate('S30', '2026-09-18'), BOX);
  await settle();
  loader.cancelAll();
  finish({});
  await settle();
  assert.deepEqual(created, []);
  assert.equal(loader.stats().inFlight, 0);
  assert.equal(loader.get('S30:2026-09-18').status, 'unknown');
});

test('[recent-imagery-023 recent-imagery-026 recent-imagery-053] an Error and an AbortError from the fetch give different states', async () => {
  for (const name of ['Error', 'AbortError']) {
    const loader = makeLoader({
      fetchImpl: async () => {
        throw Object.assign(new Error('fetch'), { name });
      },
    });
    loader.request(candidate('S30', '2026-09-18'), BOX);
    await settle();
    assert.equal(loader.stats().tracked, name === 'Error' ? 1 : 0);
    assert.equal(
      loader.get('S30:2026-09-18').status,
      name === 'Error' ? 'error' : 'unknown',
    );
    assert.equal(loader.stats().inFlight, 0);
    loader.destroy();
  }
});

test('[recent-imagery-026] a callback that clears the loader revokes its late URL', async () => {
  const revoked = [];
  let loader;
  loader = makeLoader({
    fetchImpl: async () => response({ headers: { 'Data-Present': 'true' } }),
    createObjectUrl: () => {
      loader.clear();
      return 'blob:late';
    },
    revokeObjectUrl: (url) => revoked.push(url),
  });
  loader.request(candidate('S30', '2026-09-18'), BOX);
  await settle();
  assert.deepEqual(revoked, ['blob:late']);
  assert.equal(loader.stats().tracked, 0);
});

test('[recent-imagery-026] a late empty response after a stop leaves the day unknown', async () => {
  let finish;
  const loader = makeLoader({
    fetchImpl: () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  });
  loader.request(candidate('S30', '2026-09-18'), BOX);
  loader.cancelAll();
  finish({ ok: true, headers: { get: () => 'false' } });
  await settle();
  assert.equal(loader.get('S30:2026-09-18').status, 'unknown');
  assert.equal(loader.stats().tracked, 0);
});

test('[recent-imagery-024] a duplicate active request uses one fetch', async () => {
  const f = fixture();
  f.loader.request(candidate('S30', '2026-09-18'), BOX);
  f.loader.request(candidate('S30', '2026-09-18'), BOX);
  assert.equal(f.fetch.calls.length, 1);
  f.fetch.respond(0);
  await settle();
  assert.equal(f.loader.stats().decoded, 1);
  f.loader.destroy();
});

test('[recent-imagery-026] a late settlement after destroy leaves the queue empty', async () => {
  let finish;
  const loader = makeLoader({
    fetchImpl: () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  });
  loader.request(candidate('S30', '2026-09-18'), BOX);
  loader.destroy();
  finish(response());
  await settle();
  assert.equal(loader.stats().queued, 0);
  assert.equal(loader.stats().tracked, 0);
});

test('[recent-imagery-023] each thumbnail subscriber gets the same day result', async () => {
  const f = fixture();
  const first = [],
    second = [];
  f.loader.subscribe((key) => first.push(key));
  f.loader.subscribe((key) => second.push(key));
  f.loader.request(candidate('S30', '2026-09-18'), BOX);
  f.fetch.respond(0);
  await settle();
  assert.deepEqual(first, ['S30:2026-09-18']);
  assert.deepEqual(second, ['S30:2026-09-18']);
  f.loader.destroy();
});

test('[recent-imagery-025] an image eviction does not send a day update for an empty day', async () => {
  const f = fixture({ maxDecoded: 1 }),
    changes = [];
  f.loader.subscribe((key) => changes.push(key));
  f.loader.request(candidate('S30', '2026-09-10'), BOX);
  f.fetch.respond(0, { present: 'false' });
  await settle();
  f.loader.request(candidate('S30', '2026-09-11'), BOX);
  f.fetch.respond(1);
  await settle();
  changes.length = 0;
  f.loader.request(candidate('S30', '2026-09-12'), BOX);
  f.fetch.respond(2);
  await settle();
  assert.deepEqual(changes, ['S30:2026-09-11', 'S30:2026-09-12']);
  f.loader.destroy();
});

test('[recent-imagery-023] a new successful fetch updates the acquisition time', async () => {
  const f = fixture({ maxDecoded: 1 });
  f.loader.request(candidate('S30', '2026-09-10'), BOX);
  f.fetch.respond(0);
  await settle();
  f.loader.request(candidate('S30', '2026-09-11'), BOX);
  f.fetch.respond(1);
  await settle();
  f.loader.request(candidate('S30', '2026-09-10'), BOX);
  f.fetch.calls[2].resolve(
    response({
      headers: {
        'Data-Present': 'true',
        'Acquisition-Time': '2026-09-10T18:00:00Z',
      },
    }),
  );
  await settle();
  assert.equal(
    f.loader.get('S30:2026-09-10').acquisitionTime,
    '2026-09-10T18:00:00Z',
  );
  f.loader.destroy();
});

test('[recent-imagery-023] a known empty day does not start another fetch', async () => {
  const f = fixture();
  f.loader.request(candidate('S30', '2026-09-10'), BOX);
  f.fetch.respond(0, { present: 'false' });
  await settle();
  f.loader.request(candidate('S30', '2026-09-10'), BOX);
  assert.equal(f.fetch.calls.length, 1);
  f.loader.destroy();
});

test('[recent-imagery-026] a signal that stops the fetch does not send another day update', async () => {
  const calls = [],
    changes = [];
  const f = fixture({
    maxDecoded: 1,
    fetchImpl: (url, { signal }) =>
      new Promise((resolve, reject) => calls.push({ resolve, reject, signal })),
  });
  f.loader.subscribe((key) => changes.push(key));
  f.loader.request(candidate('S30', '2026-09-10'), BOX);
  calls[0].resolve(response({ headers: { 'Data-Present': 'true' } }));
  await settle();
  f.loader.request(candidate('S30', '2026-09-11'), BOX);
  calls[1].resolve(response({ headers: { 'Data-Present': 'true' } }));
  await settle();
  f.loader.request(candidate('S30', '2026-09-10'), BOX);
  changes.length = 0;
  f.loader.cancelAll();
  calls[2].reject(new Error('stopped'));
  await settle();
  assert.deepEqual(changes, []);
  f.loader.destroy();
});

test('[recent-imagery-026] a URL callback while the loader clears images does not start a day that the loader removed', async () => {
  let loader, finish;
  let fetches = 0,
    queued = false;
  loader = makeLoader({
    maxInFlight: 1,
    fetchImpl: async () => {
      fetches += 1;
      if (fetches === 2)
        return new Promise((resolve) => {
          finish = resolve;
        });
      return response({ headers: { 'Data-Present': 'true' } });
    },
    createObjectUrl: () => 'blob:callback',
    revokeObjectUrl: () => {
      if (!queued) {
        queued = true;
        loader.request(candidate('VIIRS', '2026-09-15'), BOX);
      }
    },
  });
  loader.request(candidate('S30', '2026-09-18'), BOX);
  await settle();
  loader.request(candidate('L30', '2026-09-16'), BOX);
  loader.clear();
  finish(response());
  await settle();
  assert.equal(fetches, 2);
  loader.destroy();
});

test('[recent-imagery-053] the loader starts a new fetch after an external AbortError', async () => {
  let calls = 0;
  const signalsAborted = [];
  const loader = makeLoader({
    fetchImpl: async (_url, { signal }) => {
      calls += 1;
      signalsAborted.push(signal.aborted);
      if (calls === 1)
        throw Object.assign(new Error('fetch'), { name: 'AbortError' });
      return response({ headers: { 'Data-Present': 'true' } });
    },
    createObjectUrl: () => 'blob:second',
    revokeObjectUrl: () => {},
  });
  loader.request(candidate('S30', '2026-09-18'), BOX);
  await settle();
  assert.equal(loader.stats().tracked, 0);
  loader.request(candidate('S30', '2026-09-18'), BOX);
  await settle();
  assert.equal(calls, 2);
  assert.deepEqual(signalsAborted, [false, false]);
  assert.equal(loader.get('S30:2026-09-18').objectUrl, 'blob:second');
  loader.destroy();
});

test('[recent-imagery-053] an old fetch cannot remove a new entry', async () => {
  const pending = [];
  const loader = makeLoader({
    fetchImpl: () =>
      new Promise((resolve, reject) => pending.push({ resolve, reject })),
    createObjectUrl: () => 'blob:new',
    revokeObjectUrl: () => {},
  });
  loader.request(candidate('S30', '2026-09-18'), BOX);
  loader.cancelAll();
  loader.request(candidate('S30', '2026-09-18'), BOX);
  pending[0].reject(Object.assign(new Error('old'), { name: 'AbortError' }));
  await settle();
  assert.equal(loader.stats().tracked, 1);
  assert.equal(loader.get('S30:2026-09-18').loading, true);
  pending[1].resolve(response({ headers: { 'Data-Present': 'true' } }));
  await settle();
  assert.equal(loader.get('S30:2026-09-18').objectUrl, 'blob:new');
  loader.destroy();
});

test('[recent-imagery-053] a day with present proof keeps its proof after a loader cancellation', async () => {
  const f = fixture({ maxDecoded: 1 });
  f.loader.request(candidate('S30', '2026-09-18'), BOX);
  f.fetch.respond(0);
  await settle();
  f.loader.request(candidate('L30', '2026-09-17'), BOX);
  f.fetch.respond(1);
  await settle();
  f.loader.request(candidate('S30', '2026-09-18'), BOX);
  f.loader.cancelAll();
  await settle();
  assert.equal(f.loader.get('S30:2026-09-18').status, 'present');
  assert.equal(
    f.loader.get('S30:2026-09-18').acquisitionTime,
    '2026-09-18T17:12:00Z',
  );
  assert.equal(f.loader.get('S30:2026-09-18').objectUrl, null);
  f.loader.destroy();
});

test('injected thumbnail acquisition owns requests while the loader releases object URLs', async () => {
  const calls = [];
  const { loader, fetch, revoked } = fixture({
    requestThumbnail: async (...args) => {
      calls.push(args);
      return response({ headers: { 'Data-Present': 'true' } });
    },
  });
  const entry = candidate('S30', '2026-09-18');
  loader.request(entry, BOX, 0);
  await settle();
  assert.equal(fetch.calls.length, 0);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], entry);
  assert.deepEqual(calls[0][1], BOX);
  assert.ok(calls[0][2].signal instanceof AbortSignal);
  assert.equal(loader.get(entry.key).status, 'present');
  loader.destroy();
  assert.deepEqual(revoked, ['blob:1']);
});

test('the loader proves a dateline day present from one half and hands that half on', async () => {
  const day = candidate('VIIRS', '2026-11-04');
  const time = day.day + 'T22:10:00Z';
  const { loader } = fixture({
    fetchImpl: async (url) => {
      const east =
        new URL(url).searchParams.get('BBOX').split(',')[1] === '-180';
      return response({
        headers: east
          ? { 'Data-Present': 'true', 'Acquisition-Time': time }
          : { 'Data-Present': 'false' },
      });
    },
  });
  loader.request(day, FIJI_BOX);
  await settle();
  const entry = loader.get(day.key);
  assert.equal(entry.status, 'present');
  assert.equal(entry.acquisitionTime, time);
  assert.ok(entry.objectUrl);
  assert.deepEqual(entry.availableBoxes, [nonCrossingBoxes(FIJI_BOX)[1]]);
  loader.destroy();
});

test('a dateline day whose halves both hang is an error, not "checking" forever', async () => {
  const source = createRecentImagerySource({
    fetchImpl: () => new Promise(() => {}),
    halfDeadlineMs: 20,
  });
  const loader = createThumbnailLoader({
    requestThumbnail: source.getThumbnail,
  });
  const day = candidate('VIIRS', '2026-11-04');
  const settled = new Promise((resolve) => loader.subscribe(resolve));
  loader.request(day, FIJI_BOX);
  await settled;
  assert.equal(loader.get(day.key).status, 'error');
  loader.destroy();
});

test('a re-probe of a present day drops a half only when it is confirmed empty', async () => {
  const box = { west: 179, south: 0, east: -179, north: 1 };
  const [west, east] = nonCrossingBoxes(box);
  const answers = [
    { presentBoxes: [west, east], emptyBoxes: [] },
    { presentBoxes: [west, east], emptyBoxes: [] },
    { presentBoxes: [west], emptyBoxes: [east] },
  ];
  const { loader } = fixture({
    maxDecoded: 1,
    requestThumbnail: async () =>
      Object.assign(
        response({ headers: { 'Data-Present': 'true' } }),
        answers.shift(),
      ),
  });
  const day1 = candidate('VIIRS', '2026-11-04');
  const day2 = candidate('VIIRS', '2026-11-05');
  loader.request(day1, box);
  await settle();
  loader.request(day2, box);
  await settle();
  assert.equal(loader.get(day1.key).objectUrl, null);
  loader.request(day1, box);
  await settle();
  assert.deepEqual(loader.get(day1.key).availableBoxes, [west]);
  loader.destroy();
});

test('retain aborts stale acquisition while allowing the current intent to start', async () => {
  const { loader, fetch } = fixture({ maxInFlight: 1 });
  const stale = candidate('S30', '2026-09-10');
  const current = candidate('S30', '2026-09-11');

  loader.request(stale, BOX, 0);
  loader.request(current, BOX, 1);
  assert.equal(fetch.calls.length, 1);
  assert.match(fetch.calls[0].url, /TIME=2026-09-10/);

  loader.retain([current.key]);
  assert.equal(fetch.calls[0].signal.aborted, true);
  await settle();

  assert.equal(
    fetch.calls.length,
    2,
    'current intent starts after stale abort',
  );
  assert.match(fetch.calls[1].url, /TIME=2026-09-11/);
  assert.equal(loader.get(stale.key).status, 'unknown');
});

test('a cancelled re-fetch of a known-present day keeps its status and is retryable', async () => {
  const { loader, fetch } = fixture({ maxInFlight: 1, maxDecoded: 1 });
  const stale = candidate('S30', '2026-09-10');
  const newer = candidate('S30', '2026-09-11');

  loader.request(stale, BOX, 0);
  fetch.respond(0);
  await settle();
  const acquisitionTime = loader.get(stale.key).acquisitionTime;

  loader.request(newer, BOX, 0);
  fetch.respond(1);
  await settle();
  assert.equal(loader.get(stale.key).status, 'present');
  assert.equal(loader.get(stale.key).objectUrl, null);

  loader.request(stale, BOX, 0);
  assert.equal(fetch.calls.length, 3, 'an evicted known day re-fetches');
  loader.retain([]);
  assert.equal(fetch.calls[2].signal.aborted, true);

  await settle();
  assert.equal(loader.get(stale.key).status, 'present');
  assert.equal(loader.get(stale.key).acquisitionTime, acquisitionTime);

  loader.request(stale, BOX, 0);
  assert.equal(fetch.calls.length, 4, 'a cancelled re-fetch is retryable');
  fetch.respond(3);
  await settle();
  assert.equal(loader.get(stale.key).status, 'present');
});

for (const cancelRenewed of [false, true]) {
  test(`a known-present day requested during abort settlement ${cancelRenewed ? 'can be cancelled again' : 'restarts without another intent change'}`, async (t) => {
    const { loader, fetch } = fixture({ maxInFlight: 1, maxDecoded: 1 });
    t.after(() => loader.destroy());
    const day = candidate('S30', '2026-09-10');
    const other = candidate('S30', '2026-09-11');
    loader.request(day, BOX);
    fetch.respond(0);
    await settle();
    const acquisitionTime = loader.get(day.key).acquisitionTime;
    loader.request(other, BOX);
    fetch.respond(1);
    await settle();
    assert.equal(loader.get(day.key).objectUrl, null);

    loader.request(day, BOX);
    loader.retain([]);
    assert.equal(fetch.calls[2].signal.aborted, true);
    // Deliberately do not await: the old run still owns its in-flight slot.
    loader.request(day, BOX);
    loader.retain(cancelRenewed ? [] : [day.key]);
    assert.equal(fetch.calls.length, 3, 'renewal respects the concurrency cap');
    await settle();
    assert.equal(loader.get(day.key).acquisitionTime, acquisitionTime);
    assert.equal(fetch.calls.length, cancelRenewed ? 3 : 4);
    if (!cancelRenewed) {
      assert.equal(fetch.calls[3].signal.aborted, false);
      fetch.respond(3);
      await settle();
      assert.ok(loader.get(day.key).objectUrl);
      assert.equal(loader.get(day.key).loading, false);
    }
  });
}

test('missing or malformed presence evidence cannot prove thumbnail pixels', async () => {
  for (const header of [null, 'unknown', '', 'true', 'false']) {
    let decodes = 0;
    const loader = createThumbnailLoader({
      requestThumbnail: async () => ({
        ok: true,
        headers: { get: (key) => (key === 'Data-Present' ? header : null) },
        blob: async () => {
          decodes++;
          return new Blob(['fixture']);
        },
      }),
      createObjectUrl: () => 'blob:fixture',
    });
    loader.request(
      { key: 'fixture', product: 'S30', day: '2026-09-18' },
      { west: 0, east: 1, south: 0, north: 1 },
    );
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(
      loader.get('fixture').status,
      header === 'true' ? 'present' : header === 'false' ? 'empty' : 'error',
    );
    assert.equal(decodes, header === 'true' ? 1 : 0);
    loader.destroy();
  }
});
