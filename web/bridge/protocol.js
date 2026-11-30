// the messages between the page (index.js) and the worker (worker/app.js).
// every message is { type, payload }. these two lists are the whole protocol:
// each side routes through one table with exactly these keys. the tests check.
// to add a message: add it here, then add its handler to that side's table.

// page -> worker
export const commands = [
  'init',     // { scriptUrl, hasWasm, canvas, exports, cwrap, moduleFactoryName, webglContextAttributes }
  'script',   // the app script's text, fetched by the page. follows every init
  'wasm',     // the WebAssembly.Module the page compiled. follows an init with hasWasm
  'input',    // { target: 'canvas' | 'window', data: event fields }
  'size',     // { left, top, width, height, scrollX, scrollY, dpr, innerWidth, innerHeight }
  'shutdown', // ask the app to stop. answered with a shutdown report
  'call',     // { id, fn, args }                           answered with a reply
  'cwrap',    // { id, name, returnType, argTypes, args }   answered with a reply
  'fsRead',   // { id, path, encoding }                     answered with a reply
  'fsWrite',  // { id, path, contents, encoding }           answered with a reply
];

// worker -> page
export const reports = [
  'ready',    // the app is up
  'log',      // { text } app stdout
  'error',    // { message, detail } app stderr, or the bridge failing
  'shutdown', // the app stopped
  'cursor',   // { visible } posted by the app itself (graphics_platform_wasm.cpp)
  'reply',    // { id, result } or { id, error }: the answer to one request
];

// run the handler for one message. an unknown type is reported, never dropped
export function route(table, message, unknown) {
  const { type, payload } = message || {};
  if (!Object.hasOwn(table, type)) return unknown(type);
  return table[type](payload);
}
