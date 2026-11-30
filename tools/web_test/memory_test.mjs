// what an app in a worker costs in memory, and that stopping it gives the
// memory back. giving it back is the reason the worker path exists: a wasm
// app dropped on the main thread keeps its heap.
// usage: node memory_test.mjs <browser.mjs> <chrome> <host_worker.html> <bridge/index.js> <main.wasm>
//          <max mb while running> <min mb a stop gives back>
// the first counts from an empty page and is loose: the same build reads
// 20 mb higher while another program keeps the gpu busy. the second is the
// difference between two readings a moment apart, so it holds either way.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { pathToFileURL } from 'node:url';

const { open, sleep } = await import(pathToFileURL(process.argv[2]));
const t = await open(process.argv.slice(3));
const [maxRunningMb, minFreedMb] = t.extra.map(Number);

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
const start = async () => {
  t.lines.length = 0;
  await t.evaluate('app.start()');
  return t.ready();
};
const restart = async () => {
  await t.evaluate('app.stop()');
  return start();
};

describe('Given the app running in a worker', () => {
  let empty; // the page before any app
  let running; // the page with the app up
  before(async () => {
    empty = await settled();
    await t.load(1);
  });
  // kill, do not ask. waiting on the browser can hang
  after(() => t.close());

  test(`When it runs, Then it takes at most ${maxRunningMb} mb more than an empty page`, async (ctx) => {
    running = await settled();
    const mb = running - empty;
    ctx.diagnostic(`empty page ${empty} mb, running app +${mb} mb`);
    assert.ok(mb <= maxRunningMb, `running app takes +${mb} mb`);
  });

  // what stays is the page, the bridge and the compiled wasm (about 8 mb for
  // cloth), kept so the next start is fast
  test(`When it is stopped, Then at least ${minFreedMb} mb come back`, async (ctx) => {
    await t.evaluate('app.stop()');
    const stopped = await settled();
    await start();
    ctx.diagnostic(`stop gave back ${running - stopped} mb, +${stopped - empty} mb stay over an empty page`);
    assert.ok(running - stopped >= minFreedMb, `stop gave back ${running - stopped} mb`);
  });

  test(`When it is stopped and started ${CYCLES} times, Then memory does not pile up`, async (ctx) => {
    // one cycle first: the first start pays one-off costs
    await restart();
    const seen = [await settled()];
    for (let i = 0; i < CYCLES; i++) {
      await restart();
      seen.push(await settled());
    }
    ctx.diagnostic(`mb after each restart: ${seen.join(', ')}`);
    // single readings can swing by 30 mb. the low points do not, and a leak lifts them
    const [early, late] = [Math.min(...seen.slice(0, 3)), Math.min(...seen.slice(-3))];
    assert.ok(late - early < MAX_GROWTH_MB, `grew from ${early} to ${late} mb`);
  });

  // the page holds the compiled module, so a restart does not compile again
  test('When it has been restarted many times, Then the script and the wasm were fetched once', () => {
    assert.deepEqual([t.hits['/main.js'], t.hits['/main.wasm']], [1, 1]);
  });

  test('When it is restarted, Then it is ready again within 1 s', async (ctx) => {
    const ms = await restart();
    ctx.diagnostic(`restart took ${ms} ms`);
    if (await t.softwareGpu()) return ctx.skip('software rendering, the time means nothing');
    assert.ok(ms < 1000, `restart took ${ms} ms`);
  });

  test('When the run ends, Then the app and the page reported no errors', () => {
    assert.deepEqual(t.errors(), []);
  });
});
