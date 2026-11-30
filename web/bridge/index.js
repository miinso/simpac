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
// worker.js is the other half, protocol.js lists the messages between the two.
// urls must be absolute or relative to the page.
// pass null as the wasm url for a single-file build.
// a canvas can be handed to a worker once: to run again after terminate(),
// make a new SimpacWorker on a new canvas.
import { attachInput } from './input.js';
import { route } from './protocol.js';

// an app's script text and compiled wasm, held by the page. a worker that ends
// takes its compiled code with it, so without this every restart compiles from
// cold. with it, a restart or a second canvas of the same app loads nothing.
// the two are fetched together and kept as a pair: a script from one build
// never meets the wasm of another, however long the tab stays open
const loaded = new Map();
function load(scriptUrl, wasmUrl) {
  const key = `${scriptUrl} ${wasmUrl}`;
  if (!loaded.has(key)) {
    // no-cache = ask the server each page load, so a reload shows a new build
    const get = (url) => fetch(url, { cache: 'no-cache' });
    const app = {
      script: get(scriptUrl).then((response) => {
        if (!response.ok) throw new Error(`${scriptUrl}: http ${response.status}`);
        return response.text();
      }),
      module: wasmUrl ? WebAssembly.compileStreaming(get(wasmUrl)) : null,
    };
    const evict = () => loaded.delete(key); // let a later start try again
    app.script.catch(evict);
    app.module?.catch(evict);
    loaded.set(key, app);
  }
  return loaded.get(key);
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
      onShutdown: () => {},
    };
    this.options = {};
    for (const k in defaults) this.options[k] = options[k] ?? defaults[k];
    // an explicit null means a non-modular build, so ?? cannot pick the default
    this.options.moduleFactoryName = 'moduleFactoryName' in options ? options.moduleFactoryName : 'createModule';
    this._detachInput = () => {};
    this._callId = 0;
    this._pending = new Map(); // request id -> { resolve, reject }

    // what the worker may report. the whole list, see protocol.js
    const o = this.options;
    this._reports = {
      ready: () => { this.ready = true; o.onReady(); },
      log: ({ text }) => o.onLog(text),
      error: ({ message, detail = '' }) => o.onError(message, detail),
      shutdown: () => { this.ready = false; o.onShutdown(); },
      cursor: ({ visible }) => { this.canvas.style.cursor = visible ? 'default' : 'none'; },
      reply: ({ id, result, error }) => {
        const pending = this._pending.get(id);
        if (!pending) return; // answered after a terminate
        this._pending.delete(id);
        if (error === undefined) pending.resolve(result);
        else pending.reject(new Error(error));
      },
    };
  }

  start() {
    if (this.worker) return;
    const o = this.options;
    const offscreen = this.canvas.transferControlToOffscreen();
    this.worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e) => route(this._reports, e.data, (type) => o.onError('unknown report', String(type)));
    // a worker module that fails to load, or a throw nothing caught. no report comes for these
    this.worker.onerror = (e) => o.onError('Worker failed', e.message || 'could not load the worker');
    this.worker.onmessageerror = () => o.onError('Worker failed', 'a message could not be read');

    const { exports, cwrap, moduleFactoryName, webglContextAttributes } = o;
    const worker = this.worker;
    // the worker resolves urls against its own location, not the page's
    const scriptUrl = new URL(this.scriptUrl, location.href).href;
    const wasmUrl = this.wasmUrl && new URL(this.wasmUrl, location.href).href;
    worker.postMessage({
      type: 'init',
      payload: {
        scriptUrl,
        hasWasm: !!wasmUrl, // no wasm url = single-file build, wasm is in the script
        canvas: offscreen,
        exports, cwrap, moduleFactoryName, webglContextAttributes,
      },
    }, [offscreen]);
    // both load here while the worker starts. each goes over as soon as it is in
    const app = load(scriptUrl, wasmUrl);
    app.script.then(
      (text) => worker.postMessage({ type: 'script', payload: text }),
      (err) => o.onError('Failed to load script', String(err)),
    );
    app.module?.then(
      (module) => worker.postMessage({ type: 'wasm', payload: module }),
      (err) => o.onError('Failed to compile wasm', String(err)),
    );

    this._detachInput = attachInput(this.canvas, (type, payload) => this.worker?.postMessage({ type, payload }), o);
  }

  _request(type, payload) {
    if (!this.worker) return Promise.reject(new Error('worker not running'));
    const id = ++this._callId;
    this.worker.postMessage({ type, payload: { id, ...payload } });
    return new Promise((resolve, reject) => this._pending.set(id, { resolve, reject }));
  }

  call(fn, ...args) { return this._request('call', { fn, args }); }
  callCwrap(name, returnType, argTypes, ...args) { return this._request('cwrap', { name, returnType, argTypes, args }); }
  fsRead(path, encoding = 'utf8') { return this._request('fsRead', { path, encoding }); }
  fsWrite(path, contents, encoding = 'utf8') { return this._request('fsWrite', { path, contents, encoding }); }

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
