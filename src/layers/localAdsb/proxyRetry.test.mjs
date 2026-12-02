import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { ENRICH_RETRY_COOLDOWN_MS } from '../flights/policy.js';
import { createLocalAdsbEnrichment } from './enrichment.js';
import { adsbdbProxy } from '../../../server/providers/aircraft/enrichment.js';
import { createFlightSource } from '../../sources/live/standalone.js';

const turns = async () => {
  for (let i = 0; i < 6; i += 1)
    await new Promise((resolve) => setImmediate(resolve));
};

// A slow machine needs more than a fixed count of turns: the proxy reads and
// writes its cache file, so each step waits for real input and output.
const settle = async (done) => {
  for (let i = 0; i < 400 && !done(); i += 1)
    await new Promise((resolve) => setTimeout(resolve, 5));
};

for (const failure of ['503', '429', 'timeout']) {
  test(`after an adsbdb ${failure} behind the standard proxy, the lookup is asked again once adsbdb recovers`, async (t) => {
    const cwd = process.cwd();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gev-adsbdb-'));
    process.chdir(dir);
    const realFetch = globalThis.fetch;
    let upstreamCalls = 0;
    let healthy = false;
    globalThis.fetch = async (url) => {
      assert.match(String(url), /^https:\/\/api\.adsbdb\.com\/v0\/aircraft\//);
      upstreamCalls += 1;
      if (healthy)
        return new Response(
          JSON.stringify({
            response: {
              aircraft: {
                icao_type: 'B407',
                manufacturer: 'Bell',
                type: '407',
                registration: 'N1',
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      if (failure === 'timeout')
        throw new DOMException('timed out', 'TimeoutError');
      return new Response('', { status: Number(failure) });
    };
    t.after(() => {
      globalThis.fetch = realFetch;
      process.chdir(cwd);
      fs.rmSync(dir, { recursive: true, force: true });
    });

    let handler = null;
    adsbdbProxy().configureServer({
      middlewares: { use: (_path, fn) => (handler = fn) },
    });
    let answered = 0;
    const proxyFetch = async (input) => {
      const url = String(input);
      assert.ok(url.startsWith('/api/adsbdb/'));
      const req = { url: url.slice('/api/adsbdb'.length) };
      const response = await new Promise((resolve) => {
        let status = 200;
        const res = {
          writeHead(s) {
            status = s;
          },
          end(body) {
            resolve(
              new Response(body, {
                status,
                headers: { 'Content-Type': 'application/json' },
              }),
            );
          },
        };
        handler(req, res);
      });
      answered += 1;
      return response;
    };
    const clock = { now: 100_000 };
    const enrichment = createLocalAdsbEnrichment({
      now: () => clock.now,
      source: createFlightSource({ fetchImpl: proxyFetch }),
    });
    t.after(() => enrichment.destroy());

    enrichment.request({ icao: 'abc9f1' });
    // The queue records the failure after the answer, so wait for the answer and then for the turns of the queue.
    await settle(() => answered === 1);
    await turns();
    assert.equal(upstreamCalls, 1);

    healthy = true;
    clock.now += ENRICH_RETRY_COOLDOWN_MS + 1;
    enrichment.request({ icao: 'abc9f1' });
    await settle(() => enrichment.get('abc9f1')?.typeCode === 'B407');
    assert.equal(
      upstreamCalls,
      2,
      'the queue should ask again after the cool-down',
    );
    assert.equal(enrichment.get('abc9f1')?.typeCode, 'B407');
  });
}
