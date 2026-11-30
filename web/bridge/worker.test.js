import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

// the worker entry on a fake worker global. it wires itself up on import
const sent = [];
globalThis.postMessage = (message) => sent.push(message);
globalThis.self = {};
await import('./worker.js');
const command = (type, payload) => self.onmessage({ data: { type, payload } });
beforeEach(() => { sent.length = 0; });

test('When a command outside the protocol arrives, Then the page hears an error', async () => {
  await command('nope');
  assert.deepEqual(sent, [{ type: 'error', payload: { message: 'unknown command', detail: 'nope' } }]);
});

test('When a command throws, Then the page hears which one failed', async () => {
  await command('input', null);
  assert.equal(sent.length, 1);
  assert.deepEqual([sent[0].type, sent[0].payload.message], ['error', 'Command input failed']);
  assert.match(sent[0].payload.detail, /TypeError/);
});

test('When an async command rejects, Then the page hears which one failed', async () => {
  await command('init', { canvas: null }); // no canvas to set up
  assert.deepEqual(sent.map((m) => [m.type, m.payload.message]), [['error', 'Command init failed']]);
});
