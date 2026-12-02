import test from 'node:test';
import assert from 'node:assert/strict';
import { createCards } from './cards.js';

// The card loop of the layer runs on a real timer, so other tests reach these
// functions only when the machine is slow enough. These tests drive them.
function harness(t) {
  const images = [];
  const draws = [];
  const kept = { Image: globalThis.Image, document: globalThis.document };
  globalThis.Image = class {
    constructor() {
      this.removed = [];
      images.push(this);
    }
    removeAttribute(name) {
      this.removed.push(name);
    }
  };
  globalThis.document = {
    hidden: false,
    createElement: () => {
      const canvas = {
        getContext: () => ({
          drawImage: (...args) => draws.push([canvas, ...args]),
        }),
      };
      return canvas;
    },
  };
  t.after(() => Object.assign(globalThis, kept));
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: 1000 });
  const state = {
    _cardFetchInFlightCount: 0,
    _cardFetchPendingIds: new Set(),
    _cardFetchImages: new Set(),
    _cardLastFetchAt: 0,
    _cardMinFetchSpacingMs: null,
    _cardFetchCount: 0,
    _cardFetchTimer: 0,
    _viewer: null,
    _cctvOverlayHost: { clearSource() {}, setVisible() {} },
  };
  let ticks = 0;
  const cards = createCards({
    state,
    services: {},
    source: {},
    parts: {
      frames: { frameUrlFor: (camera, ms) => `/frame/${camera.id}/${ms}` },
      model: { cardFrameTick: () => (ticks += 1) },
      hover: { clearHoverCard() {} },
    },
  });
  const slot = () => ({ frame: null, stamp: 0, failCount: 0, lastAttemptAt: 0 });
  const fetch = (id, into, options) =>
    cards.fetchCardFrame({ camera: { id } }, into, 5000, options);
  return { state, cards, images, draws, slot, fetch, ticks: () => ticks };
}

test('[cctv-card-frames-001] draws a frame that arrives and puts it into the slot of the camera', (t) => {
  const h = harness(t);
  const into = h.slot();
  h.fetch('a', into);
  const [image] = h.images;
  assert.equal(image.src, '/frame/a/5000');
  assert.equal(h.state._cardFetchInFlightCount, 1);
  assert.deepEqual([...h.state._cardFetchPendingIds], ['a']);
  t.mock.timers.tick(40);
  image.onload();
  assert.equal(h.state._cardFetchInFlightCount, 0);
  assert.equal(h.state._cardFetchPendingIds.size, 0);
  assert.equal(into.frame.width, 192);
  assert.equal(into.frame.height, 108);
  assert.equal(into.stamp, 1040);
  assert.equal(h.draws.length, 1);
  assert.equal(h.draws[0][0], into.frame);
  assert.deepEqual(h.draws[0].slice(1), [image, 0, 0, 192, 108]);
  assert.equal(image.onload, null);
  assert.equal(image.onerror, null);
});

test('[cctv-card-frames-002] keeps the smallest time before a request without a user gesture, and counts a frame that fails', (t) => {
  const h = harness(t);
  const into = h.slot();
  h.fetch('a', h.slot());
  t.mock.timers.tick(300);
  h.fetch('b', h.slot());
  t.mock.timers.tick(100);
  h.fetch('c', into);
  t.mock.timers.tick(50);
  h.fetch('gesture', h.slot(), { userGesture: true });
  t.mock.timers.tick(200);
  h.fetch('d', h.slot());
  assert.equal(h.state._cardMinFetchSpacingMs, 100);
  assert.equal(h.state._cardFetchCount, 5);
  h.images[2].onerror();
  assert.equal(into.frame, null);
  assert.equal(into.failCount, 1);
  assert.equal(h.state._cardFetchInFlightCount, 4);
});

test('[cctv-card-frames-003] starts one loop, and detaches each open request when it stops the loop', (t) => {
  const h = harness(t);
  h.cards.startCardFrameLoop();
  h.cards.startCardFrameLoop();
  t.mock.timers.tick(250);
  assert.equal(h.ticks(), 1);
  h.fetch('a', h.slot());
  const [image] = h.images;
  h.cards.teardownAmbientCards();
  t.mock.timers.tick(1000);
  assert.equal(h.ticks(), 1);
  assert.equal(image.onload, null);
  assert.equal(image.onerror, null);
  assert.deepEqual(image.removed, ['src']);
  assert.equal(h.state._cardFetchInFlightCount, 0);
  assert.equal(h.state._cardFetchPendingIds.size, 0);
  assert.equal(h.state._cardFetchImages.size, 0);
});
