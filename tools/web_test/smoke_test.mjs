// smoke test for any wasm app: it boots, prints the expected lines, keeps
// drawing new frames, and reports no errors.
// usage: node smoke_test.mjs <browser.mjs> <chrome> <host.html> <bridge/index.js> <main.wasm> [text...]
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { pathToFileURL } from 'node:url';

const { open, until, sleep } = await import(pathToFileURL(process.argv[2]));
const t = await open(process.argv.slice(3));
const shot = async () => (await t.cdp('Page.captureScreenshot', { format: 'png' })).data;

describe('Given the app is loaded in the browser', () => {
  let loadMs;
  before(async () => { loadMs = await t.load(1); });
  // kill, do not ask. waiting on the browser can hang
  after(() => t.close());

  // navigation to the app's first resize. 1 s is the budget
  test('When it loads, Then it is ready within 1 s', async (ctx) => {
    ctx.diagnostic(`load took ${loadMs} ms on ${await t.gpu()}`);
    if (await t.softwareGpu()) return ctx.skip('software rendering, the time means nothing');
    assert.ok(loadMs < 1000, `load took ${loadMs} ms`);
  });

  // each extra argument is text some console line must contain
  for (const text of t.extra) {
    test(`When it starts, Then it prints "${text}"`, async () => {
      assert.ok(await until(() => t.lines.some((l) => l.includes(text)), 15000),
        'last lines:\n' + t.lines.slice(-8).join('\n'));
    });
  }

  test('When it is served with the site headers, Then the page is cross origin isolated', async () => {
    const { result } = await t.cdp('Runtime.evaluate', { expression: 'crossOriginIsolated' });
    assert.equal(result.value, true);
  });

  let last;
  test('When time passes, Then the canvas keeps changing', async () => {
    const first = last = await shot();
    for (let i = 0; i < 20 && last === first; i++) { await sleep(250); last = await shot(); }
    assert.notEqual(last, first);
  });

  // a blank 800x600 png is about 3 kb. anything drawn is far bigger.
  // judge the later shot: the first can land before the first frame
  test('When a frame is drawn, Then the canvas is not blank', () => {
    assert.ok(last.length > 8000, `png is ${last.length} base64 chars`);
  });

  test('When the run ends, Then the app and the page reported no errors', () => {
    assert.deepEqual(t.errors(), []);
  });
});
