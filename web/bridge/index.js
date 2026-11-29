// runs an emscripten app in a worker and drives it from the page.
//
//   import { SimpacWorker } from '<here>/index.js';
//   const app = new SimpacWorker(canvas, 'main.wasm', 'main.js', {
//     exports: ['_emscripten_resize'],  // null = any export may be called
//     onReady: () => app.call('_emscripten_resize', 800, 600),
//   });
//   app.start();
//   const reply = await app.callCwrap('flecs_explorer_request', 'string',
//     ['string', 'string', 'string'], 'GET', '/query?expr=Tag', '');
//
// worker.js is the other half. urls must be absolute or relative to the page.
// pass null as the wasm url for a single-file build.
import { attachInput } from './input.js';

// compiled wasm by url, held by the page. a worker that ends takes its
// compiled code with it, so without this every restart compiles from cold.
// with it, a restart or a second canvas of the same app reuses the code
const compiled = new Map();
function compile(url) {
  if (!compiled.has(url)) {
    const module = WebAssembly.compileStreaming(fetch(url));
    module.catch(() => compiled.delete(url)); // let a later start try again
    compiled.set(url, module);
  }
  return compiled.get(url);
}

export class SimpacWorker {
  constructor(canvas, wasmUrl, scriptUrl, options = {}) {
    this.canvas = canvas;
    this.wasmUrl = wasmUrl;
    this.scriptUrl = scriptUrl;
    this.worker = null;
    this.ready = false;
    const defaults = {
      enableInput: true,
      allowContextMenu: false,
      webglContextAttributes: null,
      exports: null,
      cwrap: null,
      onReady: () => console.log('SimpacWorker: Ready'),
      onLog: (text) => console.log('WASM:', text),
      onError: (message, detail) => console.error('SimpacWorker Error:', message, detail),
      onStats: () => {},
      onShutdown: () => {},
    };
    this.options = {};
    for (const k in defaults) this.options[k] = options[k] ?? defaults[k];
    // an explicit null means a non-modular build, so ?? cannot pick the default
    this.options.moduleFactoryName = 'moduleFactoryName' in options ? options.moduleFactoryName : 'createModule';
    this._detachInput = () => {};
    this._callId = 0;
    this._pending = new Map(); // request id -> { resolve, reject }
  }

  start() {
    if (this.worker) return;
    const offscreen = this.canvas.transferControlToOffscreen();
    this.worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e) => this._onMessage(e.data);

    const { exports, cwrap, moduleFactoryName, webglContextAttributes } = this.options;
    const worker = this.worker;
    worker.postMessage({
      type: 'init',
      payload: {
        // the worker resolves urls against its own location, not the page's
        scriptUrl: new URL(this.scriptUrl, location.href).href,
        hasWasm: !!this.wasmUrl, // no wasm url = single-file build, wasm is in the script
        canvas: offscreen,
        exports, cwrap, moduleFactoryName, webglContextAttributes,
      },
    }, [offscreen]);
    // the wasm compiles here while the worker loads the script
    if (this.wasmUrl) {
      compile(new URL(this.wasmUrl, location.href).href).then(
        (module) => worker.postMessage({ type: 'wasm', payload: module }),
        (err) => this.options.onError('Failed to compile wasm', String(err)),
      );
    }

    if (this.options.enableInput) {
      this._detachInput = attachInput(this.canvas, (type, payload) => this.worker?.postMessage({ type, payload }), this.options);
    }
  }

  _onMessage({ type, payload }) {
    const o = this.options;
    if (type === 'ready') { this.ready = true; o.onReady(); }
    else if (type === 'log') o.onLog(payload.text);
    else if (type === 'error') o.onError(payload.message, payload.detail || '');
    else if (type === 'stats') o.onStats(payload);
    else if (type === 'cursor') this.canvas.style.cursor = payload.visible ? 'default' : 'none';
    else if (type === 'shutdown') { this.ready = false; o.onShutdown(); }
    // replies to _request: callResult, fsReadError, ...
    else if (type?.endsWith('Result')) this._settle(payload.id)?.resolve(payload.result);
    else if (type?.endsWith('Error')) this._settle(payload.id)?.reject(new Error(payload.message));
  }

  _request(type, payload) {
    if (!this.worker) return Promise.reject(new Error('worker not running'));
    const id = ++this._callId;
    this.worker.postMessage({ type, payload: { id, ...payload } });
    return new Promise((resolve, reject) => this._pending.set(id, { resolve, reject }));
  }

  _settle(id) {
    const pending = this._pending.get(id);
    this._pending.delete(id);
    return pending;
  }

  call(fn, ...args) { return this._request('call', { fn, args }); }
  callCwrap(name, returnType, argTypes, ...args) { return this._request('cwrap', { name, returnType, argTypes, args }); }
  fsRead(path, encoding = 'utf8') { return this._request('fsRead', { path, encoding }); }
  fsWrite(path, contents, encoding = 'utf8') { return this._request('fsWrite', { path, contents, encoding }); }
  requestStats() { this.worker?.postMessage({ type: 'stats' }); }

  // ask the app to stop. onShutdown fires when it has
  shutdown() { this.worker?.postMessage({ type: 'shutdown' }); }

  terminate() {
    if (!this.worker) return;
    this.worker.terminate();
    this.worker = null;
    this.ready = false;
    this._detachInput();
    for (const pending of this._pending.values()) pending.reject(new Error('worker terminated'));
    this._pending.clear();
  }
}
