// acceptance test: builds the site as vercel does, serves it with the same
// headers, and opens the pages that mount an app. needs `npm ci` in small/vue.
// usage: node site_test.mjs <browser.mjs> <chrome> <small/vue/package.json>
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { pathToFileURL } from 'node:url';

const { serve, launch, until, sleep } = await import(pathToFileURL(process.argv[2]));
// the real folder, in its real letter case: vitepress compares paths as text
const site = path.dirname(fs.realpathSync.native(process.argv[4]));
const dist = path.join(site, 'docs/.vitepress/dist');

// page -> the wasm its app loads
const pages = {
  '/lab/polyfill/': '/polyfill/main.wasm',
  '/apis/api-usage': '/cloth/main.wasm',
};

const vitepress = path.join(site, 'node_modules/vitepress/bin/vitepress.js');
assert.ok(fs.existsSync(vitepress), `no vitepress in ${site}. run npm ci there first`);
const build = spawnSync(process.execPath, [vitepress, 'build', 'docs'], { cwd: site, encoding: 'utf8' });
assert.equal(build.status, 0, 'site build failed:\n' + (build.stdout + build.stderr).slice(-2000));

// like vercel with cleanUrls: /a/ is a/index.html, /a is a.html
const server = await serve((url) => {
  const file = path.join(dist, url);
  if (url.endsWith('/')) return path.join(file, 'index.html');
  return fs.existsSync(file) ? file : file + '.html';
});
const t = await launch(process.argv[3]);

// the text in "Status: `...`" that each page shows for its app
const status = () => t.evaluate("[...document.querySelectorAll('.vp-doc p')].find((p) => p.textContent.startsWith('Status:'))?.querySelector('code')?.textContent");
const becomesReady = async () => {
  const ok = await until(async () => (await status()) === 'ready', 15000);
  assert.ok(ok, `status is "${await status()}"\n` + t.lines.slice(-8).join('\n'));
};
// the canvas alone, as a png
const shot = async () => {
  const clip = JSON.parse(await t.evaluate("JSON.stringify(document.querySelector('canvas').getBoundingClientRect())"));
  return (await t.cdp('Page.captureScreenshot', { format: 'png', clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height, scale: 1 } })).data;
};

describe('Given the built site, served with the vercel headers', () => {
  // kill, do not ask. waiting on the browser can hang
  after(() => { t.close(); server.close(); });

  for (const [page, wasm] of Object.entries(pages)) {
    describe(`Given a reader on ${page}`, () => {
      before(async () => {
        t.lines.length = 0;
        server.hits[wasm] = 0;
        await t.cdp('Page.navigate', { url: server.origin + page });
      });

      test('When the page opens, Then its app becomes ready', becomesReady);

      test('When the app is ready, Then the page is cross origin isolated', async () => {
        assert.equal(await t.evaluate('crossOriginIsolated'), true);
      });

      test('When the app runs, Then its canvas keeps changing', async () => {
        const first = await shot();
        assert.ok(await until(async () => (await shot()) !== first, 5000));
      });

      // the page compiles the wasm and hands it to the worker (wasm-url)
      test('When the app is ready, Then its wasm was fetched once, by the page', () => {
        assert.equal(server.hits[wasm], 1);
      });

      test('When the reader leaves and comes back, Then the app is ready again without a new fetch', async () => {
        await t.evaluate("document.querySelector('.VPNavBarTitle a, a.title').click()");
        assert.ok(await until(async () => !(await t.evaluate("!!document.querySelector('canvas')")), 5000), 'the app page is still up');
        await t.evaluate('history.back()');
        await sleep(200);
        await becomesReady();
        assert.equal(server.hits[wasm], 1);
      });

      test('When the visit ends, Then nothing threw and nothing was missing', () => {
        assert.deepEqual(t.lines.filter((l) => l.startsWith('[exception]')), []);
        assert.deepEqual(server.missing.filter((url) => url !== '/favicon.ico'), []);
      });
    });
  }
});
