// smoke test for any wasm app: it boots, prints the expected lines, keeps
// drawing new frames, and reports no errors.
// usage: node smoke_test.mjs <browser.mjs> <chrome> <host.html> <bridge/index.js> <main.wasm> [text...]
import { pathToFileURL } from 'node:url';

const { open, check, sleep } = await import(pathToFileURL(process.argv[2]));
const t = await open(process.argv.slice(3));
let failed = 0;
const want = async (...a) => { if (!(await check(...a))) failed++; };

await t.load(1);

// each extra argument is text some console line must contain
for (const text of t.extra) {
  await want(`app prints "${text}"`, () => t.lines.some((l) => l.includes(text)), () => '\n       last lines:\n       ' + t.lines.slice(-8).join('\n       '), 15000);
}

// frames advance: the picture keeps changing (sim state, hud counters)
const shot = async () => (await t.cdp('Page.captureScreenshot', { format: 'png' })).data;
const first = await shot();
let last = first;
for (let i = 0; i < 20 && last === first; i++) { await sleep(250); last = await shot(); }
await want('the canvas keeps changing', () => last !== first, () => '', 100);
// a blank 800x600 png is about 3 kb. anything drawn is far bigger.
// judge the later shot: the first can land before the first frame
await want('the canvas is not blank', () => last.length > 8000, () => ` (png is ${last.length} base64 chars)`, 100);

const errors = t.errors();
await want('no errors from the app or page', () => errors.length === 0, () => '\n       ' + errors.slice(0, 5).join('\n       '), 100);

// kill, do not ask. waiting on the browser can hang after the last check
t.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
