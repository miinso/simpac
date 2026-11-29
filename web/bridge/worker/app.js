// the worker side of the bridge: loads one emscripten app onto an
// OffscreenCanvas and serves the commands the page sends (protocol.js).
import { install } from './dom.js';
import { makeRpc } from './rpc.js';

// run a classic script as global code, so its top-level vars land on the scope
const runGlobal = (text) => (0, eval)(text);

// scope is the worker global (self). send(type, payload) reports to the page.
// returns the table of commands. tests pass a fake scope and their own run
export function makeCommands(scope, send, run = runGlobal) {
  const dom = install(scope);
  const rpc = makeRpc(send);

  // the compiled wasm, sent by the page once it has it
  let gotWasm;
  const wasm = new Promise((resolve) => { gotWasm = resolve; });
  let stopAsked = false;

  // the app is a classic script and a module worker has no importScripts
  async function loadScript(url) {
    const response = await scope.fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`${url}: http ${response.status}`);
    run((await response.text()) + '\n//# sourceURL=' + url);
  }

  async function init({ scriptUrl, hasWasm, canvas, exports, cwrap, moduleFactoryName, webglContextAttributes }) {
    dom.setCanvas(canvas);
    rpc.allow(exports, cwrap);

    let usedFactory = false;
    const ready = (instance) => {
      if (rpc.module) return;
      // asked to stop while loading: never report ready. the timeout puts the
      // stop after main, which a non-modular build has not run yet at this point
      if (stopAsked) return void setTimeout(() => stop(instance), 0);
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
      onRuntimeInitialized: () => { if (!usedFactory) ready(scope.Module); },
    };
    // instantiate the module the page compiled, in place of emscripten's own fetch
    if (hasWasm) {
      config.instantiateWasm = (imports, done) => {
        wasm.then((module) => WebAssembly.instantiate(module, imports).then((instance) => done(instance, module)))
          .catch((err) => send('error', { message: 'Failed to instantiate wasm', detail: String(err) }));
        return {};
      };
    }
    scope.Module = config;

    try {
      await loadScript(scriptUrl);
    } catch (err) {
      return send('error', { message: 'Failed to import script', detail: String(err) });
    }

    const factory = moduleFactoryName && scope[moduleFactoryName];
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

  // the page hears shutdown only after the app's own hook has run
  function stop(module) {
    try {
      module._emscripten_shutdown();
    } catch (err) {
      return send('error', { message: 'Failed to shut down', detail: String(err) });
    }
    send('shutdown');
  }

  function shutdown() {
    const module = rpc.module;
    rpc.module = null;
    if (module) return stop(module);
    stopAsked = true; // not up yet. init stops it once it is
  }

  return {
    init,
    wasm: (module) => gotWasm(module),
    input: ({ target, data }) => dom.input(target, data),
    size: (rect) => dom.setSize(rect),
    shutdown,
    ...rpc.commands,
  };
}
