// worker entry. runs one emscripten app on an OffscreenCanvas and answers the
// main thread (index.js). started as a module worker.
import { install } from './worker/dom.js';
import { makeRpc } from './worker/rpc.js';

const send = (type, payload) => postMessage(payload === undefined ? { type } : { type, payload });
const dom = install(self);
const rpc = makeRpc(send);

// the app is a classic script and a module worker has no importScripts.
// fetch it and run it as global code, so its top-level vars land on self
async function loadScript(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${url}: http ${response.status}`);
  (0, eval)((await response.text()) + '\n//# sourceURL=' + url);
}

// the compiled wasm, sent by the page once it has it
let gotWasm;
const wasm = new Promise((resolve) => { gotWasm = resolve; });

async function init({ scriptUrl, hasWasm, canvas, exports, cwrap, moduleFactoryName, webglContextAttributes }) {
  dom.setCanvas(canvas);
  rpc.allow(exports, cwrap);

  let usedFactory = false;
  const ready = (instance) => {
    if (rpc.module) return;
    rpc.module = instance;
    send('ready');
  };
  const config = {
    canvas,
    webglContextAttributes: webglContextAttributes || undefined,
    locateFile: (path) => new URL(path, scriptUrl).toString(),
    print: (text) => send('log', { text }),
    printErr: (text) => send('error', { message: text }),
    // non-modular builds have no factory. this is their only ready signal
    onRuntimeInitialized: () => { if (!usedFactory) ready(self.Module); },
  };
  // instantiate the module the page compiled, in place of emscripten's own fetch
  if (hasWasm) {
    config.instantiateWasm = (imports, done) => {
      wasm.then((module) => WebAssembly.instantiate(module, imports).then((instance) => done(instance, module)))
        .catch((err) => send('error', { message: 'Failed to instantiate wasm', detail: String(err) }));
      return {};
    };
  }
  self.Module = config;

  try {
    await loadScript(scriptUrl);
  } catch (err) {
    return send('error', { message: 'Failed to import script', detail: String(err) });
  }

  const factory = moduleFactoryName && self[moduleFactoryName];
  if (typeof factory !== 'function') {
    if (moduleFactoryName) send('log', { text: `Factory ${moduleFactoryName} missing, using Module global` });
    return;
  }
  usedFactory = true;
  try {
    ready(await factory(config));
  } catch (err) {
    send('error', { message: 'createModule failed', detail: String(err) });
  }
}

// memory numbers for the leak test page
function stats() {
  const m = rpc.module;
  if (!m) return { module: false };
  return {
    module: true,
    wasmBytes: (m.wasmMemory?.buffer || m.HEAP8?.buffer)?.byteLength || 0,
    heldBytes: m._leak_held_bytes?.() || 0,
    heldBlocks: m._leak_block_count?.() || 0,
  };
}

function shutdown() {
  try { rpc.module?._emscripten_shutdown?.(); } catch {}
  rpc.module = null;
  send('shutdown');
}

self.onmessage = ({ data: { type, payload } }) => {
  if (type === 'input') dom.input(payload.target, payload.data);
  else if (type === 'size') dom.setSize(payload);
  else if (rpc.handles(type)) rpc.handle(type, payload);
  else if (type === 'init') init(payload);
  else if (type === 'wasm') gotWasm(payload);
  else if (type === 'stats') send('stats', stats());
  else if (type === 'shutdown') shutdown();
};
