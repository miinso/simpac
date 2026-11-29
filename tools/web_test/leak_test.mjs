// stopping an app in a worker must give its memory back. this is the reason
// the worker path exists: a wasm app dropped on the main thread keeps its heap.
// usage: node leak_test.mjs <browser.mjs> <chrome> <host_worker.html> <bridge/index.js> <main.wasm>
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { pathToFileURL } from 'node:url';

const { open, sleep } = await import(pathToFileURL(process.argv[2]));
const t = await open(process.argv.slice(3));

const CYCLES = 6;
// an app that is never stopped piles up about 60 mb per cycle here (cloth).
// a clean run stays within about 10
const MAX_GROWTH_MB = 40;

// memory after things settle
const settled = async () => {
  await t.cdp('HeapProfiler.collectGarbage');
  await sleep(500);
  return Math.round(await t.memory());
};
const restart = async () => {
  await t.evaluate('app.stop()');
  t.lines.length = 0;
  await t.evaluate('app.start()');
  return t.ready();
};

describe('Given the app running in a worker', () => {
  before(() => t.load(1));
  // kill, do not ask. waiting on the browser can hang
  after(() => t.close());

  test(`When it is stopped and started ${CYCLES} times, Then memory does not pile up`, async (ctx) => {
    // one cycle first: the first start pays one-off costs
    await restart();
    const seen = [await settled()];
    for (let i = 0; i < CYCLES; i++) {
      await restart();
      seen.push(await settled());
    }
    ctx.diagnostic(`mb after each restart: ${seen.join(', ')}`);
    // single readings swing by 30 mb. the low points do not, and a leak lifts them
    const [early, late] = [Math.min(...seen.slice(0, 3)), Math.min(...seen.slice(-3))];
    assert.ok(late - early < MAX_GROWTH_MB, `grew from ${early} to ${late} mb`);
  });

  // the page holds the compiled module, so a restart does not compile again
  test('When it has been restarted many times, Then the wasm was fetched once', () => {
    assert.equal(t.hits['/main.wasm'], 1);
  });

  test('When it is restarted, Then it is ready again within 1 s', async (ctx) => {
    const ms = await restart();
    ctx.diagnostic(`restart took ${ms} ms`);
    assert.ok(ms < 1000, `restart took ${ms} ms`);
  });

  test('When the run ends, Then the app and the page reported no errors', () => {
    assert.deepEqual(t.errors(), []);
  });
});
