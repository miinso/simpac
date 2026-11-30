import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commands as commandNames } from '../protocol.js';
import { makeCommands } from './app.js';

// the worker side with a fake scope. script is what running the app script
// does to the scope; sent collects every report
function setup({ script = () => {} } = {}) {
  const sent = [];
  const scope = {};
  const ran = [];
  const commands = makeCommands(scope, (type, payload) => sent.push([type, payload]), (text) => { ran.push(text); script(scope); });
  commands.script('app text'); // the page has the script by the time most tests start
  const init = (more = {}) => commands.init({ scriptUrl: 'http://site/app/main.js', canvas: {}, moduleFactoryName: 'createModule', ...more });
  const types = () => sent.map(([type]) => type);
  return { scope, commands, sent, init, types, ran };
}
// an app whose factory hands back this module
const app = (module) => (scope) => { scope.createModule = async () => module; };
const emptyWasm = () => new WebAssembly.Module(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]));

test('When asked for its commands, Then they are exactly the ones in the protocol', () => {
  assert.deepEqual(Object.keys(setup().commands).sort(), [...commandNames].sort());
});

test('When the app script loads and its factory resolves, Then the page hears ready once', async () => {
  const { init, types } = setup({ script: app({}) });
  await init();
  assert.deepEqual(types(), ['ready']);
});

test('When the app prints, Then stdout becomes a log and stderr an error', async () => {
  const { init, sent } = setup({ script: (scope) => {
    scope.createModule = async (config) => { config.print('out'); config.printErr('err'); return {}; };
  } });
  await init();
  assert.deepEqual(sent.slice(0, 2), [['log', { text: 'out' }], ['error', { message: 'err' }]]);
});

test('When the app asks where a file is, Then it is next to the script', async () => {
  let where;
  const { init } = setup({ script: (scope) => {
    scope.createModule = async (config) => { where = config.locateFile('main.data'); return {}; };
  } });
  await init();
  assert.equal(where, 'http://site/app/main.data');
});

test('When the page sends the script, Then exactly that text runs, named after its url', async () => {
  const { init, ran } = setup({ script: app({}) });
  await init();
  assert.deepEqual(ran, ['app text\n//# sourceURL=http://site/app/main.js']);
});

test('When the script throws, Then the page hears an error and no ready', async () => {
  const { init, sent } = setup({ script: () => { throw new Error('bad script'); } });
  await init();
  assert.deepEqual(sent, [['error', { message: 'Failed to run script', detail: 'Error: bad script' }]]);
});

test('When the factory fails, Then the page hears an error and no ready', async () => {
  const { init, sent } = setup({ script: (scope) => { scope.createModule = async () => { throw new Error('boom'); }; } });
  await init();
  assert.deepEqual(sent, [['error', { message: 'createModule failed', detail: 'Error: boom' }]]);
});

test('Given a build without a factory, When its runtime comes up, Then the page hears ready', async () => {
  const { scope, init, types } = setup();
  await init();
  assert.deepEqual(types(), ['log']); // says the factory is missing
  scope.Module.onRuntimeInitialized();
  assert.deepEqual(types(), ['log', 'ready']);
});

test('Given an app with its own wasm file, When the page sends the module, Then the app instantiates that module', async () => {
  let instantiated;
  const { commands, init, types } = setup({ script: (scope) => {
    scope.createModule = (config) => new Promise((resolve) => {
      config.instantiateWasm({}, (instance, module) => { instantiated = [instance, module]; resolve({}); });
    });
  } });
  const up = init({ hasWasm: true });
  await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual(types(), []); // waits for the module
  const module = emptyWasm();
  commands.wasm(module);
  await up;
  assert.deepEqual(types(), ['ready']);
  assert.ok(instantiated[0] instanceof WebAssembly.Instance);
  assert.equal(instantiated[1], module);
});

test('Given a single-file app, When it starts, Then it gets no instantiate hook', async () => {
  let hook;
  const { init } = setup({ script: (scope) => { scope.createModule = async (config) => { hook = config.instantiateWasm; return {}; }; } });
  await init({ hasWasm: false });
  assert.equal(hook, undefined);
});

test('Given a running app, When the page calls an export, Then it gets a reply', async () => {
  const { commands, init, sent } = setup({ script: app({ _seven: () => 7 }) });
  await init();
  commands.call({ id: 1, fn: '_seven' });
  assert.deepEqual(sent.at(-1), ['reply', { id: 1, result: 7 }]);
});

test('Given an allow list at init, When another export is called, Then it is refused', async () => {
  const { commands, init, sent } = setup({ script: app({ _a: () => 1, _b: () => 2 }) });
  await init({ exports: ['_a'] });
  commands.call({ id: 1, fn: '_b' });
  assert.deepEqual(sent.at(-1), ['reply', { id: 1, error: 'function not allowed' }]);
});

test('Given a running app, When it is shut down, Then the app hook runs, the page hears it, and calls are refused', async () => {
  let stopped = 0;
  const { commands, init, sent } = setup({ script: app({ _emscripten_shutdown: () => { stopped++; }, _f: () => 1 }) });
  await init();
  commands.shutdown();
  assert.equal(stopped, 1);
  assert.equal(sent.at(-1)[0], 'shutdown');
  commands.call({ id: 2, fn: '_f' });
  assert.deepEqual(sent.at(-1), ['reply', { id: 2, error: 'module not ready' }]);
});

test('Given an app still loading, When it is shut down, Then it stops once it is up and the page never hears ready', async () => {
  let stopped = 0;
  const { commands, init, types } = setup({ script: app({ _emscripten_shutdown: () => { stopped++; } }) });
  const up = init();
  commands.shutdown();
  assert.deepEqual([stopped, types()], [0, []]); // nothing to stop yet
  await up;
  await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual([stopped, types()], [1, ['shutdown']]);
});

test('Given an app whose shutdown hook is missing or throws, When it is shut down, Then the page hears an error, not shutdown', async () => {
  for (const module of [{}, { _emscripten_shutdown: () => { throw new Error('boom'); } }]) {
    const { commands, init, sent } = setup({ script: app(module) });
    await init();
    commands.shutdown();
    assert.deepEqual([sent.length, sent.at(-1)[0], sent.at(-1)[1].message], [2, 'error', 'Failed to shut down']);
  }
});

test('Given a canvas from init, When size and input arrive, Then the app sees them on that canvas', async () => {
  const canvas = {};
  const { commands, init } = setup({ script: app({}) });
  await init({ canvas });
  commands.size({ left: 1, top: 2, width: 800, height: 600 });
  assert.equal(canvas.getBoundingClientRect().right, 801);
  const heard = [];
  canvas.addEventListener('mousedown', (e) => heard.push(e.button));
  commands.input({ target: 'canvas', data: { type: 'mousedown', button: 2 } });
  assert.deepEqual(heard, [2]);
});
