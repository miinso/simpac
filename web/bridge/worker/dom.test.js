import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dispatch, install, listen, unlisten } from './dom.js';

test('a listener hears only its own event type', () => {
  const map = {};
  const heard = [];
  listen(map, 'keydown', (e) => heard.push(e));
  dispatch(map, 'keyup', 1);
  dispatch(map, 'keydown', 2);
  assert.deepEqual(heard, [2]);
});

test('a removed listener hears nothing, the others still do', () => {
  const map = {};
  const heard = [];
  const a = () => heard.push('a');
  const b = () => heard.push('b');
  listen(map, 'x', a);
  listen(map, 'x', b);
  unlisten(map, 'x', a);
  dispatch(map, 'x', {});
  assert.deepEqual(heard, ['b']);
});

test('dispatch with no listeners does nothing', () => {
  dispatch({}, 'x', {});
});

test('install gives the scope a window, document, screen and matchMedia', () => {
  const scope = {};
  install(scope);
  assert.equal(scope.window, scope);
  assert.equal(scope.document.visibilityState, 'visible');
  assert.equal(scope.matchMedia('(any)').matches, false);
  scope.screen.addEventListener('change', () => {});
});

test('install keeps what the scope already has', () => {
  const navigator = { userAgent: 'real' };
  const scope = { navigator };
  install(scope);
  assert.equal(scope.navigator, navigator);
});

test('before a canvas is set, lookups return a harmless stand-in', () => {
  const scope = {};
  install(scope);
  const el = scope.document.getElementById('canvas');
  el.addEventListener('x', () => {});
  el.style.setProperty('cursor', 'none');
  assert.equal(el.getContext('webgl2'), null);
});

test('the canvas is found by id, selector and tag', () => {
  const scope = {};
  const dom = install(scope);
  const canvas = {};
  dom.setCanvas(canvas);
  assert.equal(canvas.id, 'canvas');
  assert.equal(scope.document.getElementById('canvas'), canvas);
  assert.equal(scope.document.querySelector('#canvas'), canvas);
  assert.deepEqual(scope.document.querySelectorAll('canvas'), [canvas]);
  assert.deepEqual(scope.document.getElementsByTagName('CANVAS'), [canvas]);
  assert.equal(scope.document.querySelector('body'), scope.document.body);
  assert.deepEqual(scope.document.querySelectorAll('#nope'), []);
});

test('setSize moves the canvas rect and the window metrics', () => {
  const scope = {};
  const dom = install(scope);
  const canvas = {};
  dom.setCanvas(canvas);
  dom.setSize({ left: 10, top: 20, width: 800, height: 600, scrollX: 3, scrollY: 4, dpr: 2, innerWidth: 1000, innerHeight: 700 });
  assert.deepEqual(canvas.getBoundingClientRect(), { left: 10, top: 20, width: 800, height: 600, right: 810, bottom: 620, x: 10, y: 20 });
  assert.equal(canvas.clientWidth, 800);
  assert.equal(canvas.clientHeight, 600);
  assert.equal(scope.devicePixelRatio, 2);
  assert.deepEqual([scope.scrollX, scope.pageYOffset], [3, 4]);
  assert.deepEqual([scope.innerWidth, scope.innerHeight], [1000, 700]);
});

test('a size without a pixel ratio means ratio 1, never undefined', () => {
  const scope = {};
  install(scope).setSize({ width: 800, height: 600 });
  assert.equal(scope.devicePixelRatio, 1);
  assert.equal(scope.innerWidth, 0);
});

test('canvas input reaches canvas listeners with the canvas as target', () => {
  const scope = {};
  const dom = install(scope);
  const canvas = {};
  dom.setCanvas(canvas);
  const heard = [];
  canvas.addEventListener('mousedown', (e) => heard.push(e));
  scope.addEventListener('mousedown', () => heard.push('window'));
  dom.input('canvas', { type: 'mousedown', button: 0 });
  assert.equal(heard.length, 1);
  assert.equal(heard[0].target, canvas);
  heard[0].preventDefault();
  heard[0].stopPropagation();
});

test('window input reaches window listeners only', () => {
  const scope = {};
  const dom = install(scope);
  const canvas = {};
  dom.setCanvas(canvas);
  const heard = [];
  canvas.addEventListener('keydown', () => heard.push('canvas'));
  scope.addEventListener('keydown', (e) => heard.push(e.key));
  dom.input('window', { type: 'keydown', key: 'a' });
  assert.deepEqual(heard, ['a']);
});

test('a listener removed from the canvas stops hearing input', () => {
  const dom = install({});
  const canvas = {};
  dom.setCanvas(canvas);
  let count = 0;
  const h = () => count++;
  canvas.addEventListener('wheel', h);
  dom.input('canvas', { type: 'wheel' });
  canvas.removeEventListener('wheel', h);
  dom.input('canvas', { type: 'wheel' });
  assert.equal(count, 1);
});
