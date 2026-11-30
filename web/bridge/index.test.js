import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { reports as reportNames } from './protocol.js';
import { SimpacWorker } from './index.js';

// the page side with a fake Worker. node has none of these globals
class FakeWorker {
  static made = [];
  constructor(url, options) {
    Object.assign(this, { url: String(url), options, posted: [], transfers: [], terminated: false });
    FakeWorker.made.push(this);
  }
  postMessage(message, transfer) { this.posted.push(message); this.transfers.push(transfer); }
  terminate() { this.terminated = true; }
  // the worker reports to the page
  report(type, payload) { this.onmessage({ data: { type, payload } }); }
  sent(type) { return this.posted.filter((m) => m.type === type).map((m) => m.payload); }
}
const globals = ['Worker', 'location', 'fetch', 'window'];
const real = {};
let compiles, fetched;
beforeEach(() => {
  for (const k of globals) real[k] = globalThis[k];
  real.compileStreaming = WebAssembly.compileStreaming;
  FakeWorker.made = [];
  compiles = 0;
  fetched = []; // [url, cache mode]
  globalThis.Worker = FakeWorker;
  globalThis.window = Object.assign(new EventTarget(), { document: new EventTarget(), innerWidth: 1000 });
  globalThis.location = { href: 'http://site/docs/page' };
  globalThis.fetch = async (url, { cache } = {}) => {
    fetched.push([url, cache]);
    return { ok: !url.includes('missing'), status: 404, url, text: async () => `text of ${url}` };
  };
  WebAssembly.compileStreaming = async (source) => { compiles++; return { compiledFrom: (await source).url }; };
});
afterEach(() => {
  for (const k of globals) globalThis[k] = real[k];
  WebAssembly.compileStreaming = real.compileStreaming;
});

const offscreen = { offscreen: true };
const canvas = () => Object.assign(new EventTarget(), {
  style: {}, clientWidth: 800, clientHeight: 600,
  getBoundingClientRect: () => ({ left: 0, top: 0 }),
  transferControlToOffscreen: () => offscreen,
});
// a started app with input off, and what its callbacks heard
function started(wasmUrl = null, options = {}) {
  const heard = [];
  const app = new SimpacWorker(canvas(), wasmUrl, 'app/main.js', {
    enableInput: false,
    onReady: () => heard.push(['ready']),
    onLog: (text) => heard.push(['log', text]),
    onError: (message, detail) => heard.push(['error', message, detail]),
    onShutdown: () => heard.push(['shutdown']),
    ...options,
  });
  app.start();
  return { app, worker: FakeWorker.made.at(-1), heard };
}
const tick = () => new Promise((r) => setTimeout(r, 0));

test('When asked what it accepts from the worker, Then it is exactly the reports in the protocol', () => {
  const { app } = started();
  assert.deepEqual(Object.keys(app._reports).sort(), [...reportNames].sort());
});

test('When it starts, Then a module worker gets one init with the canvas and absolute urls', () => {
  const { worker } = started();
  assert.match(worker.url, /\/worker\.js$/);
  assert.deepEqual(worker.options, { type: 'module' });
  const [init] = worker.sent('init');
  assert.equal(init.scriptUrl, 'http://site/docs/app/main.js');
  assert.equal(init.canvas, offscreen);
  assert.equal(init.moduleFactoryName, 'createModule');
  assert.deepEqual(worker.transfers[0], [offscreen]);
});

test('Given input turned off, When it starts, Then the worker still gets the canvas size but no events', () => {
  const { app, worker } = started();
  assert.deepEqual(worker.sent('size').map((s) => [s.width, s.height, s.innerWidth]), [[800, 600, 1000]]);
  app.canvas.dispatchEvent(new Event('mousedown'));
  assert.deepEqual(worker.sent('input'), []);
});

test('When the worker cannot load or throws, Then the page hears an error', () => {
  const { worker, heard } = started();
  worker.onerror({ message: 'Uncaught RuntimeError: unreachable' });
  worker.onerror({}); // a module that failed to load carries no message
  worker.onmessageerror({});
  assert.deepEqual(heard, [
    ['error', 'Worker failed', 'Uncaught RuntimeError: unreachable'],
    ['error', 'Worker failed', 'could not load the worker'],
    ['error', 'Worker failed', 'a message could not be read'],
  ]);
});

test('When started twice, Then there is still one worker', () => {
  const { app } = started();
  app.start();
  assert.equal(FakeWorker.made.length, 1);
});

test('Given a single-file app, When it starts, Then it gets the script text and nothing is compiled on the page', async () => {
  const { worker } = started(null);
  await tick();
  assert.equal(worker.sent('init')[0].hasWasm, false);
  assert.deepEqual(worker.sent('script'), ['text of http://site/docs/app/main.js']);
  assert.deepEqual([compiles, worker.sent('wasm').length], [0, 0]);
});

test('When an app loads, Then the script and the wasm both ask the server for the current build', async () => {
  started('app/fresh.wasm');
  await tick();
  assert.deepEqual(fetched, [['http://site/docs/app/main.js', 'no-cache'], ['http://site/docs/app/fresh.wasm', 'no-cache']]);
});

test('Given an app that ran before, When it starts again, Then nothing is fetched and it gets the same script and module', async () => {
  const first = started('app/again.wasm');
  await tick();
  fetched = [];
  first.app.terminate();
  const second = started('app/again.wasm');
  await tick();
  assert.deepEqual([fetched, compiles], [[], 1]);
  assert.equal(second.worker.sent('script')[0], first.worker.sent('script')[0]);
  assert.equal(second.worker.sent('wasm')[0], first.worker.sent('wasm')[0]);
});

test('Given a script that cannot be fetched, When the app starts, Then the page hears an error and the next start fetches again', async () => {
  const start = () => new SimpacWorker(canvas(), null, 'app/missing.js', { onError: (...heard) => errors.push(heard) }).start();
  const errors = [];
  start();
  await tick();
  assert.deepEqual(errors, [['Failed to load script', 'Error: http://site/docs/app/missing.js: http 404']]);
  start();
  await tick();
  assert.equal(fetched.length, 2);
});

test('Given an app with its own wasm file, When it starts, Then the page compiles it and sends the module', async () => {
  const { worker } = started('app/a.wasm');
  await tick();
  assert.equal(worker.sent('init')[0].hasWasm, true);
  assert.deepEqual(worker.sent('wasm'), [{ compiledFrom: 'http://site/docs/app/a.wasm' }]);
});

test('Given two apps on one wasm url, When both start, Then it is compiled once and both get the same module', async () => {
  const first = started('app/b.wasm');
  const second = started('app/b.wasm');
  await tick();
  assert.equal(compiles, 1);
  assert.equal(first.worker.sent('wasm')[0], second.worker.sent('wasm')[0]);
});

test('Given a wasm that fails to compile, When the app starts, Then the page hears an error and the next start compiles again', async () => {
  WebAssembly.compileStreaming = async () => { compiles++; throw new Error('bad wasm'); };
  const { heard } = started('app/c.wasm');
  await tick();
  assert.deepEqual(heard, [['error', 'Failed to compile wasm', 'Error: bad wasm']]);
  started('app/c.wasm');
  await tick();
  assert.equal(compiles, 2);
});

test('When the worker reports ready, log, error and shutdown, Then the callbacks hear them', () => {
  const { app, worker, heard } = started();
  worker.report('ready');
  assert.equal(app.ready, true);
  worker.report('log', { text: 'out' });
  worker.report('error', { message: 'bad' });
  worker.report('shutdown');
  assert.equal(app.ready, false);
  assert.deepEqual(heard, [['ready'], ['log', 'out'], ['error', 'bad', ''], ['shutdown']]);
});

test('When the app hides the cursor, Then the canvas cursor follows', () => {
  const { app, worker } = started();
  worker.report('cursor', { visible: false });
  assert.equal(app.canvas.style.cursor, 'none');
  worker.report('cursor', { visible: true });
  assert.equal(app.canvas.style.cursor, 'default');
});

test('When the worker sends something outside the protocol, Then it is reported as an error', () => {
  const { worker, heard } = started();
  worker.report('event', { name: 'x' });
  assert.deepEqual(heard, [['error', 'unknown report', 'event']]);
});

test('When an export is called, Then the request carries a fresh id and resolves with the reply', async () => {
  const { app, worker } = started();
  const a = app.call('_add', 2, 3);
  const b = app.callCwrap('req', 'string', ['string'], 'x');
  const [first] = worker.sent('call');
  const [second] = worker.sent('cwrap');
  assert.deepEqual(first, { id: first.id, fn: '_add', args: [2, 3] });
  assert.notEqual(first.id, second.id);
  worker.report('reply', { id: second.id, result: 'pong' });
  worker.report('reply', { id: first.id, result: 5 });
  assert.deepEqual(await Promise.all([a, b]), [5, 'pong']);
});

test('When the reply is an error, Then the request rejects with its text', async () => {
  const { app, worker } = started();
  const read = app.fsRead('/nope');
  worker.report('reply', { id: worker.sent('fsRead')[0].id, error: 'path missing' });
  await assert.rejects(read, /path missing/);
});

test('Given no worker yet, When an export is called, Then the request rejects', async () => {
  const app = new SimpacWorker(canvas(), null, 'app/main.js');
  await assert.rejects(app.call('_f'), /worker not running/);
});

test('When it is terminated, Then the worker ends, open requests reject, and a late reply is ignored', async () => {
  const { app, worker } = started();
  const open = app.call('_slow');
  app.terminate();
  assert.equal(worker.terminated, true);
  assert.equal(app.worker, null);
  await assert.rejects(open, /worker terminated/);
  worker.report('reply', { id: worker.sent('call')[0].id, result: 1 });
});

test('When shutdown is asked, Then the worker gets the command and keeps running', () => {
  const { app, worker } = started();
  app.shutdown();
  assert.equal(worker.sent('shutdown').length, 1);
  assert.equal(worker.terminated, false);
});
