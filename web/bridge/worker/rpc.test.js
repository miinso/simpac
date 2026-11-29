import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeRpc } from './rpc.js';

// rpc with a fake module. sent collects every reply
function setup(module) {
  const sent = [];
  const rpc = makeRpc((type, payload) => sent.push([type, payload]));
  rpc.module = module;
  return { rpc, sent };
}

test('Given no module yet, When a request arrives, Then the reply is "module not ready"', () => {
  const { rpc, sent } = setup(null);
  rpc.handle('call', { id: 1, fn: '_f' });
  assert.deepEqual(sent, [['callError', { id: 1, message: 'module not ready' }]]);
});

test('When an export is called, Then the reply carries its result', () => {
  const { rpc, sent } = setup({ _add: (a, b) => a + b });
  rpc.handle('call', { id: 7, fn: '_add', args: [2, 3] });
  assert.deepEqual(sent, [['callResult', { id: 7, result: 5 }]]);
});

test('When a name the module lacks is called, Then the call is refused', () => {
  const { rpc, sent } = setup({});
  rpc.handle('call', { id: 1, fn: '_nope' });
  assert.deepEqual(sent, [['callError', { id: 1, message: 'function missing' }]]);
});

test('Given an allow list, When exports are called, Then only the listed ones run', () => {
  const { rpc, sent } = setup({ _a: () => 1, _b: () => 2 });
  rpc.allow(['_a'], null);
  rpc.handle('call', { id: 1, fn: '_a' });
  rpc.handle('call', { id: 2, fn: '_b' });
  assert.deepEqual(sent, [
    ['callResult', { id: 1, result: 1 }],
    ['callError', { id: 2, message: 'function not allowed' }],
  ]);
});

test('When an export throws, Then the reply is an error and the worker lives', () => {
  const { rpc, sent } = setup({ _boom: () => { throw new Error('unreachable'); } });
  rpc.handle('call', { id: 1, fn: '_boom' });
  assert.deepEqual(sent, [['callError', { id: 1, message: 'Error: unreachable' }]]);
});

test('When the same signature is wrapped twice, Then the wrapper is built once', () => {
  let built = 0;
  const { rpc, sent } = setup({ cwrap: (name, ret, types) => { built++; return (...a) => `${name}:${ret}:${types}:${a}`; } });
  rpc.handle('cwrap', { id: 1, name: 'req', returnType: 'string', argTypes: ['string'], args: ['x'] });
  rpc.handle('cwrap', { id: 2, name: 'req', returnType: 'string', argTypes: ['string'], args: ['y'] });
  rpc.handle('cwrap', { id: 3, name: 'req', returnType: 'number', argTypes: ['string'], args: ['z'] });
  assert.equal(built, 2);
  assert.deepEqual(sent.map(([, p]) => p.result), ['req:string:string:x', 'req:string:string:y', 'req:number:string:z']);
});

test('Given a cwrap allow list, When another name is wrapped, Then it is refused', () => {
  const { rpc, sent } = setup({ cwrap: () => () => 0 });
  rpc.allow(null, ['ok']);
  rpc.handle('cwrap', { id: 1, name: 'other' });
  assert.deepEqual(sent, [['cwrapError', { id: 1, message: 'function not allowed' }]]);
});

test('When cwrap has no name, or the build has no cwrap, Then it is refused', () => {
  const { rpc, sent } = setup({});
  rpc.handle('cwrap', { id: 1 });
  rpc.handle('cwrap', { id: 2, name: 'f' });
  assert.deepEqual(sent.map(([, p]) => p.message), ['name missing', 'cwrap not available']);
});

test('When a file is written and read back, Then both go through the module FS as utf8', () => {
  const disk = {};
  const FS = {
    readFile: (path, { encoding }) => `${disk[path]}/${encoding}`,
    writeFile: (path, contents) => { disk[path] = contents; },
  };
  const { rpc, sent } = setup({ FS });
  rpc.handle('fsWrite', { id: 1, path: '/a.txt', contents: 'hi' });
  rpc.handle('fsRead', { id: 2, path: '/a.txt' });
  assert.deepEqual(sent, [
    ['fsWriteResult', { id: 1, result: true }],
    ['fsReadResult', { id: 2, result: 'hi/utf8' }],
  ]);
});

test('When a file request has no path, or the build has no FS, Then it is refused', () => {
  const { rpc, sent } = setup({});
  rpc.handle('fsRead', { id: 1 });
  rpc.handle('fsRead', { id: 2, path: '/a' });
  rpc.handle('fsWrite', { id: 3, path: '/a' });
  assert.deepEqual(sent.map(([, p]) => p.message), ['path missing', 'FS.readFile missing', 'FS.writeFile missing']);
});

test('When asked what it handles, Then it names the four request types and nothing else', () => {
  const { rpc } = setup({});
  assert.deepEqual(['call', 'cwrap', 'fsRead', 'fsWrite', 'input', 'toString'].map(rpc.handles),
    [true, true, true, true, false, false]);
});
