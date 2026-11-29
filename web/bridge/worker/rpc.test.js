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

test('a request before the module is up gets "module not ready"', () => {
  const { rpc, sent } = setup(null);
  rpc.handle('call', { id: 1, fn: '_f' });
  assert.deepEqual(sent, [['callError', { id: 1, message: 'module not ready' }]]);
});

test('call runs the export and replies with its result', () => {
  const { rpc, sent } = setup({ _add: (a, b) => a + b });
  rpc.handle('call', { id: 7, fn: '_add', args: [2, 3] });
  assert.deepEqual(sent, [['callResult', { id: 7, result: 5 }]]);
});

test('call of a name the module lacks is refused', () => {
  const { rpc, sent } = setup({});
  rpc.handle('call', { id: 1, fn: '_nope' });
  assert.deepEqual(sent, [['callError', { id: 1, message: 'function missing' }]]);
});

test('with an allow list, only listed exports may be called', () => {
  const { rpc, sent } = setup({ _a: () => 1, _b: () => 2 });
  rpc.allow(['_a'], null);
  rpc.handle('call', { id: 1, fn: '_a' });
  rpc.handle('call', { id: 2, fn: '_b' });
  assert.deepEqual(sent, [
    ['callResult', { id: 1, result: 1 }],
    ['callError', { id: 2, message: 'function not allowed' }],
  ]);
});

test('an export that throws becomes an error reply, not a dead worker', () => {
  const { rpc, sent } = setup({ _boom: () => { throw new Error('unreachable'); } });
  rpc.handle('call', { id: 1, fn: '_boom' });
  assert.deepEqual(sent, [['callError', { id: 1, message: 'Error: unreachable' }]]);
});

test('cwrap builds the wrapper once per signature', () => {
  let built = 0;
  const { rpc, sent } = setup({ cwrap: (name, ret, types) => { built++; return (...a) => `${name}:${ret}:${types}:${a}`; } });
  rpc.handle('cwrap', { id: 1, name: 'req', returnType: 'string', argTypes: ['string'], args: ['x'] });
  rpc.handle('cwrap', { id: 2, name: 'req', returnType: 'string', argTypes: ['string'], args: ['y'] });
  rpc.handle('cwrap', { id: 3, name: 'req', returnType: 'number', argTypes: ['string'], args: ['z'] });
  assert.equal(built, 2);
  assert.deepEqual(sent.map(([, p]) => p.result), ['req:string:string:x', 'req:string:string:y', 'req:number:string:z']);
});

test('cwrap honours its own allow list', () => {
  const { rpc, sent } = setup({ cwrap: () => () => 0 });
  rpc.allow(null, ['ok']);
  rpc.handle('cwrap', { id: 1, name: 'other' });
  assert.deepEqual(sent, [['cwrapError', { id: 1, message: 'function not allowed' }]]);
});

test('cwrap without a name, or in a build without cwrap, is refused', () => {
  const { rpc, sent } = setup({});
  rpc.handle('cwrap', { id: 1 });
  rpc.handle('cwrap', { id: 2, name: 'f' });
  assert.deepEqual(sent.map(([, p]) => p.message), ['name missing', 'cwrap not available']);
});

test('fsRead and fsWrite go through the module FS, utf8 by default', () => {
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

test('fs requests without a path, or in a build without FS, are refused', () => {
  const { rpc, sent } = setup({});
  rpc.handle('fsRead', { id: 1 });
  rpc.handle('fsRead', { id: 2, path: '/a' });
  rpc.handle('fsWrite', { id: 3, path: '/a' });
  assert.deepEqual(sent.map(([, p]) => p.message), ['path missing', 'FS.readFile missing', 'FS.writeFile missing']);
});

test('handles() knows the request types and nothing else', () => {
  const { rpc } = setup({});
  assert.deepEqual(['call', 'cwrap', 'fsRead', 'fsWrite', 'input', 'toString'].map(rpc.handles),
    [true, true, true, true, false, false]);
});
