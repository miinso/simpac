import assert from 'node:assert/strict';
import { test } from 'node:test';
import { route } from './protocol.js';

test('When a known message arrives, Then its handler gets the payload', () => {
  const got = [];
  route({ log: (p) => got.push(p) }, { type: 'log', payload: { text: 'hi' } }, () => got.push('unknown'));
  assert.deepEqual(got, [{ text: 'hi' }]);
});

test('When an unknown message arrives, Then it is reported with its type', () => {
  const got = [];
  route({ log: () => got.push('log') }, { type: 'event', payload: 1 }, (type) => got.push(type));
  assert.deepEqual(got, ['event']);
});

test('When the type names something every object has, Then it is still unknown', () => {
  const got = [];
  route({}, { type: 'toString' }, (type) => got.push(type));
  assert.deepEqual(got, ['toString']);
});

test('When something that is not a message arrives, Then it is reported, not thrown', () => {
  const got = [];
  route({}, undefined, (type) => got.push(type));
  route({}, 'text', (type) => got.push(type));
  assert.deepEqual(got, [undefined, undefined]);
});
