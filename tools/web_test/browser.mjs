// shared harness for browser tests. three pieces, each usable alone:
//   serve(lookup)   static file server with the site's headers
//   launch(chrome)  headless chrome with a cdp connection and the page console
//   open(argv)      both, set up for one wasm app behind a host page
// tests load this by path (argv[2]); the rest of argv is theirs.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// sleep that blocks the thread, for cleanup that runs right before an exit
const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// poll until pred() holds. false if it never did
export async function until(pred, timeout = 5000) {
  for (const t0 = Date.now(); Date.now() - t0 < timeout; await sleep(25)) if (await pred()) return true;
  return false;
}

// same headers as the site (small/vue/vercel.json). they turn on cross origin
// isolation, which blocks any load that does not opt in
const isolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'credentialless',
  'Cross-Origin-Resource-Policy': 'cross-origin',
};
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.wasm': 'application/wasm', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};

// lookup(url path) returns the file to send, or nothing for a 404
export async function serve(lookup) {
  const hits = {}; // requests per path
  const missing = []; // paths answered with 404
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    hits[url] = (hits[url] || 0) + 1;
    const file = lookup(url);
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) { missing.push(url); res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', ...isolation });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { origin: `http://127.0.0.1:${server.address().port}`, hits, missing, close: () => server.close() };
}

export async function launch(chromePath) {
  const verbose = !!process.env.TEST_VERBOSE; // echo the page console

  let chrome, profile;
  const close = () => {
    // on windows a plain kill ends the browser only. its children outlive it
    // and hold the profile open, for seconds on a busy machine. end the tree
    try {
      if (process.platform === 'win32') execFileSync('taskkill', ['/pid', String(chrome.pid), '/t', '/f'], { stdio: 'ignore' });
      else chrome.kill();
    } catch {} // already gone
    // the dying tree keeps the profile locked for up to a few seconds more.
    // rmSync's own maxRetries gave up at once here, so the wait is spelled out
    for (let left = 100; ; left--) {
      try {
        fs.rmSync(profile, { recursive: true, force: true });
        break;
      } catch (err) {
        if (!left) { console.log(`warning: profile left behind at ${profile}: ${err.message}`); break; }
        pause(100);
      }
    }
  };
  const die = (msg) => { console.log('FAIL: ' + msg); close(); process.exit(1); };
  // hard stop. a stuck browser must never hang the test
  setTimeout(() => die('watchdog: test did not finish in 90s'), 90000).unref();

  profile = fs.mkdtempSync(path.join(os.tmpdir(), 'web-test-'));
  chrome = spawn(chromePath, [
    '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-sandbox', '--window-size=800,600',
    // the real gpu where there is one, so load times mean something. software
    // rendering otherwise: a webgl context in a worker then costs about 300 ms
    '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', 'about:blank',
  ], { stdio: 'ignore' });
  chrome.on('error', (e) => die('cannot start chrome: ' + e.message));

  // the port file exists before it is written, and the page comes a moment after the port
  let port, page;
  await until(() => {
    try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {}
    return port;
  }, 10000);
  if (!port) die('chrome did not open a debugging port');
  await until(async () => {
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    return page = targets.find((t) => t.type === 'page');
  }, 10000);
  if (!page) die('chrome did not open a page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));

  const listeners = []; // called with every cdp event
  let nextId = 0;
  const pending = new Map();
  const lines = []; // every console line. tests clear it when they start over
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.method) for (const f of listeners) f(m);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    let text;
    if (m.method === 'Runtime.consoleAPICalled') text = m.params.args.map((a) => a.value ?? a.description ?? '').join(' ');
    if (m.method === 'Runtime.exceptionThrown') text = '[exception] ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (text === undefined) return;
    lines.push(text);
    if (verbose) console.log('     | ' + text);
  });
  // sessionId picks another target, such as a worker. see profile.mjs
  const cdp = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, (m) => (m.error ? reject(new Error(method + ': ' + m.error.message)) : resolve(m.result)));
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  await cdp('Runtime.enable');
  await cdp('Page.enable');

  // run js in the page. a promise is awaited
  const evaluate = async (expression) =>
    (await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

  // memory of the page's process in mb, as the os sees it. workers live in
  // the same process. browser tools do not show worker memory; the os does
  const browserWs = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl;
  async function memory() {
    const ws = new WebSocket(browserWs);
    await new Promise((r) => ws.addEventListener('open', r));
    ws.send(JSON.stringify({ id: 1, method: 'SystemInfo.getProcessInfo' }));
    const reply = await new Promise((r) => ws.addEventListener('message', (ev) => r(JSON.parse(ev.data)), { once: true }));
    ws.close();
    const pid = reply.result.processInfo.find((p) => p.type === 'renderer').id;
    if (process.platform === 'win32') {
      // "name","pid","session","n","12,345 K"
      const row = execFileSync('tasklist', ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'], { encoding: 'utf8' });
      return Number(row.trim().split('","')[4].replace(/[^0-9]/g, '')) / 1024;
    }
    return Number(execFileSync('ps', ['-o', 'rss=', '-p', String(pid)], { encoding: 'utf8' })) / 1024;
  }

  // what draws: a real gpu or software (swiftshader)
  const gpu = () => evaluate(`(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown';
  })()`);

  // time limits only hold on a real gpu. software rendering is several times
  // slower and uneven: a cloth restart takes 0.15 s on a gpu, 1 to 1.6 s without
  const softwareGpu = async () => /swiftshader|llvmpipe|software/i.test(await gpu());

  return { cdp, listeners, lines, evaluate, memory, gpu, softwareGpu, close, die };
}

// one wasm app behind a host page.
// argv after the harness path: <chrome> <host.html> <bridge/index.js> <main.wasm> [extra...]
export async function open(argv) {
  const [chromePath, hostHtml, bridgeJs, appWasm, ...extra] = argv;

  // wasm_cc_binary names main.wasm as its output. the js loader sits next to it
  const files = { '/': hostHtml, '/main.wasm': appWasm, '/main.js': appWasm.replace(/[.]wasm$/, '.js') };
  // the bridge is a folder of modules: /bridge/* comes from next to index.js
  const server = await serve((url) => files[url] ?? (url.startsWith('/bridge/') && path.join(path.dirname(bridgeJs), url.slice(8))));
  const browser = await launch(chromePath);
  const { cdp, lines, die } = browser;
  const close = () => { browser.close(); server.close(); };

  // wait for the host page to say the app is up. returns the ms it took
  async function ready(t0 = Date.now()) {
    while (!lines.includes('[host] ready')) {
      if (Date.now() - t0 > 20000) die('app never became ready\n' + lines.slice(-15).join('\n'));
      await sleep(10);
    }
    return Date.now() - t0;
  }

  // (re)load the host page and wait for the app. dpr is the device pixel
  // ratio, ratio is canvas pixels per css pixel. returns the load time in ms
  async function load(dpr = 1, ratio = dpr) {
    lines.length = 0;
    await cdp('Emulation.setDeviceMetricsOverride', { width: 800, height: 600, deviceScaleFactor: dpr, mobile: false });
    const t0 = Date.now();
    await cdp('Page.navigate', { url: `${server.origin}/?ratio=${ratio}` });
    return ready(t0);
  }

  // lines the host page marks as errors, or uncaught page exceptions
  const errors = () => lines.filter((l) => l.startsWith('[err]') || l.startsWith('[exception]'));

  return { ...browser, load, ready, errors, close, hits: server.hits, extra };
}
