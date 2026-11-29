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
  rpc.commands.call({ id: 1, fn: '_f' });
  assert.deepEqual(sent, [['reply', { id: 1, error: 'module not ready' }]]);
});

test('When an export is called, Then the reply carries its result', () => {
  const { rpc, sent } = setup({ _add: (a, b) => a + b });
  rpc.commands.call({ id: 7, fn: '_add', args: [2, 3] });
  assert.deepEqual(sent, [['reply', { id: 7, result: 5 }]]);
});

test('When a name the module lacks is called, Then the call is refused', () => {
  const { rpc, sent } = setup({});
  rpc.commands.call({ id: 1, fn: '_nope' });
  assert.deepEqual(sent, [['reply', { id: 1, error: 'function missing' }]]);
});

test('Given an allow list, When exports are called, Then only the listed ones run', () => {
  const { rpc, sent } = setup({ _a: () => 1, _b: () => 2 });
  rpc.allow(['_a'], null);
  rpc.commands.call({ id: 1, fn: '_a' });
  rpc.commands.call({ id: 2, fn: '_b' });
  assert.deepEqual(sent, [
    ['reply', { id: 1, result: 1 }],
    ['reply', { id: 2, error: 'function not allowed' }],
  ]);
});

test('When an export throws, Then the reply is an error and the worker lives', () => {
  const { rpc, sent } = setup({ _boom: () => { throw new Error('unreachable'); } });
  rpc.commands.call({ id: 1, fn: '_boom' });
  assert.deepEqual(sent, [['reply', { id: 1, error: 'Error: unreachable' }]]);
});

test('When the same signature is wrapped twice, Then the wrapper is built once', () => {
  let built = 0;
  const { rpc, sent } = setup({ cwrap: (name, ret, types) => { built++; return (...a) => `${name}:${ret}:${types}:${a}`; } });
  rpc.commands.cwrap({ id: 1, name: 'req', returnType: 'string', argTypes: ['string'], args: ['x'] });
  rpc.commands.cwrap({ id: 2, name: 'req', returnType: 'string', argTypes: ['string'], args: ['y'] });
  rpc.commands.cwrap({ id: 3, name: 'req', returnType: 'number', argTypes: ['string'], args: ['z'] });
  assert.equal(built, 2);
  assert.deepEqual(sent.map(([, p]) => p.result), ['req:string:string:x', 'req:string:string:y', 'req:number:string:z']);
});

test('Given a cwrap allow list, When another name is wrapped, Then it is refused', () => {
  const { rpc, sent } = setup({ cwrap: () => () => 0 });
  rpc.allow(null, ['ok']);
  rpc.commands.cwrap({ id: 1, name: 'other' });
  assert.deepEqual(sent, [['reply', { id: 1, error: 'function not allowed' }]]);
});

test('When cwrap has no name, or the build has no cwrap, Then it is refused', () => {
  const { rpc, sent } = setup({});
  rpc.commands.cwrap({ id: 1 });
  rpc.commands.cwrap({ id: 2, name: 'f' });
  assert.deepEqual(sent.map(([, p]) => p.error), ['name missing', 'cwrap not available']);
});

test('When a file is written and read back, Then both go through the module FS as utf8', () => {
  const disk = {};
  const FS = {
    readFile: (path, { encoding }) => `${disk[path]}/${encoding}`,
    writeFile: (path, contents) => { disk[path] = contents; },
  };
  const { rpc, sent } = setup({ FS });
  rpc.commands.fsWrite({ id: 1, path: '/a.txt', contents: 'hi' });
  rpc.commands.fsRead({ id: 2, path: '/a.txt' });
  assert.deepEqual(sent, [
    ['reply', { id: 1, result: true }],
    ['reply', { id: 2, result: 'hi/utf8' }],
  ]);
});

test('When a file request has no path, or the build has no FS, Then it is refused', () => {
  const { rpc, sent } = setup({});
  rpc.commands.fsRead({ id: 1 });
  rpc.commands.fsRead({ id: 2, path: '/a' });
  rpc.commands.fsWrite({ id: 3, path: '/a' });
  assert.deepEqual(sent.map(([, p]) => p.error), ['path missing', 'FS.readFile missing', 'FS.writeFile missing']);
});

test('When asked for its commands, Then it has the four request types and nothing else', () => {
  const { rpc } = setup({});
  assert.deepEqual(Object.keys(rpc.commands), ['call', 'cwrap', 'fsRead', 'fsWrite']);
});
