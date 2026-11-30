import assert from 'node:assert/strict';
import { test } from 'node:test';
import { attachInput, copyTouches, mouseProps, pick, splitTouch } from './input.js';

const finger = (identifier) => ({ identifier, pageX: identifier, pageY: 0, clientX: 0, clientY: 0, screenX: 0, screenY: 0 });

// a canvas, a window and a document that are just event targets
function page(options = {}) {
  const canvas = new EventTarget();
  Object.assign(canvas, {
    style: {}, clientWidth: 800, clientHeight: 600,
    getBoundingClientRect: () => ({ left: 5, top: 6 }),
    captured: [],
    setPointerCapture(id) { this.captured.push(id); },
    hasPointerCapture(id) { return this.captured.includes(id); },
    releasePointerCapture(id) { this.captured = this.captured.filter((c) => c !== id); },
  });
  const win = new EventTarget();
  Object.assign(win, { scrollX: 1, scrollY: 2, devicePixelRatio: 2, innerWidth: 1000, innerHeight: 700 });
  win.document = Object.assign(new EventTarget(), { hidden: false });
  const posts = [];
  const detach = attachInput(canvas, (type, payload) => posts.push({ type, payload }), options, win);
  const inputs = () => posts.filter((p) => p.type === 'input').map((p) => p.payload);
  return { canvas, win, posts, inputs, detach };
}
const fire = (target, type, fields = {}) => {
  const e = Object.assign(new Event(type, { cancelable: true }), fields);
  target.dispatchEvent(e);
  return e;
};

test('When an event is picked, Then only its type and the named fields are copied', () => {
  assert.deepEqual(pick({ type: 'wheel', deltaY: -120, secret: 1 }, ['deltaY']), { type: 'wheel', deltaY: -120 });
});

test('When a touch list is copied, Then it becomes plain objects', () => {
  const list = { length: 2, 0: { ...finger(4), force: 1 }, 1: finger(9) };
  assert.deepEqual(copyTouches(list), [finger(4), finger(9)]);
  assert.deepEqual(copyTouches(undefined), []);
});

test('When fingers move, Then the touch stays one event', () => {
  const [a, b] = [finger(0), finger(1)];
  assert.deepEqual(splitTouch('touchmove', [a, b], [a, b], [a, b]),
    [{ touches: [a, b], changedTouches: [a, b], targetTouches: [a, b] }]);
});

test('When one finger lifts, Then the touch stays one event', () => {
  const [a, b] = [finger(0), finger(1)];
  assert.equal(splitTouch('touchend', [a], [b], [a]).length, 1);
});

test('When two fingers lift at once, Then they become two events, one finger each', () => {
  const [a, b, c] = [finger(0), finger(1), finger(2)];
  // c stays down, a and b lift together
  assert.deepEqual(splitTouch('touchend', [c], [a, b], [c]), [
    { touches: [c, b], changedTouches: [a], targetTouches: [c, b] },
    { touches: [c], changedTouches: [b], targetTouches: [c] },
  ]);
});

test('When input is attached, Then the canvas size is sent first', () => {
  const { posts } = page();
  assert.deepEqual(posts, [{ type: 'size', payload: {
    left: 5, top: 6, width: 800, height: 600, scrollX: 1, scrollY: 2, dpr: 2, innerWidth: 1000, innerHeight: 700,
  } }]);
});

test('When the mouse is pressed, Then it goes to the canvas target after a fresh size', () => {
  const { canvas, posts } = page();
  fire(canvas, 'mousedown', { button: 2, buttons: 2, clientX: 40, clientY: 50 });
  assert.deepEqual(posts.map((p) => p.type), ['size', 'size', 'input']);
  const { target, data } = posts[2].payload;
  assert.equal(target, 'canvas');
  assert.deepEqual([data.type, data.button, data.clientX, data.clientY], ['mousedown', 2, 40, 50]);
});

test('When a mouse pointer goes down and up, Then it is captured and released; a touch pointer never is', () => {
  const { canvas } = page();
  fire(canvas, 'pointerdown', { pointerType: 'touch', pointerId: 1 });
  assert.deepEqual(canvas.captured, []);
  fire(canvas, 'pointerdown', { pointerType: 'mouse', pointerId: 2 });
  assert.deepEqual(canvas.captured, [2]);
  fire(canvas, 'pointerup', { pointerId: 2 });
  assert.deepEqual(canvas.captured, []);
});

test('When the wheel turns, Then it is forwarded and the page does not scroll', () => {
  const { canvas, inputs } = page();
  const e = fire(canvas, 'wheel', { deltaY: -120 });
  assert.equal(e.defaultPrevented, true);
  assert.equal(inputs()[0].data.deltaY, -120);
});

test('When a key is pressed, Then it goes to the window target', () => {
  const { canvas, inputs } = page();
  const e = fire(canvas, 'keydown', { key: 'a', code: 'KeyA', keyCode: 65 });
  assert.equal(e.defaultPrevented, false);
  assert.deepEqual(inputs().map((i) => [i.target, i.data.type, i.data.keyCode]), [['window', 'keydown', 65]]);
});

test('When an arrow key or space is pressed, Then the page does not scroll', () => {
  const { canvas } = page();
  assert.equal(fire(canvas, 'keydown', { key: 'ArrowDown' }).defaultPrevented, true);
  assert.equal(fire(canvas, 'keydown', { key: ' ' }).defaultPrevented, true);
});

test('When two fingers lift in one event, Then two touchend events are forwarded', () => {
  const { canvas, inputs } = page();
  fire(canvas, 'touchend', { touches: [], changedTouches: [finger(0), finger(1)], targetTouches: [] });
  assert.deepEqual(inputs().map((i) => i.data.changedTouches.map((t) => t.identifier)), [[0], [1]]);
  assert.deepEqual(inputs().map((i) => i.data.touches.length), [1, 0]);
});

test('When the context menu is asked for, Then it is blocked unless allowed', () => {
  const { canvas } = page();
  assert.equal(fire(canvas, 'contextmenu').defaultPrevented, true);
  const open = new EventTarget();
  Object.assign(open, { style: {}, getBoundingClientRect: () => ({}) });
  const win = Object.assign(new EventTarget(), { document: new EventTarget() });
  attachInput(open, () => {}, { allowContextMenu: true }, win);
  assert.equal(fire(open, 'contextmenu').defaultPrevented, false);
});

test('When the tab is hidden, Then every button gets its own mouseup', () => {
  const { win, inputs } = page();
  win.document.hidden = true;
  fire(win.document, 'visibilitychange');
  assert.deepEqual(inputs().map((i) => [i.target, i.data.type, i.data.button, i.data.buttons]),
    [['canvas', 'mouseup', 0, 0], ['canvas', 'mouseup', 1, 0], ['canvas', 'mouseup', 2, 0]]);
  assert.deepEqual(Object.keys(inputs()[0].data), ['type', ...mouseProps]);
});

test('When the canvas loses focus, Then both the canvas and the window target hear blur', () => {
  const { canvas, inputs } = page();
  fire(canvas, 'blur');
  assert.deepEqual(inputs().map((i) => [i.target, i.data.type]), [['canvas', 'blur'], ['window', 'blur']]);
});

test('Given input turned off, When events fire, Then only sizes are sent', () => {
  const { canvas, win, posts } = page({ enableInput: false });
  fire(canvas, 'mousedown');
  fire(canvas, 'keydown', { key: 'a' });
  fire(win, 'resize');
  assert.deepEqual(posts.map((p) => p.type), ['size', 'size']);
});

test('When the tab is shown again, Then nothing is sent', () => {
  const { win, inputs } = page();
  fire(win.document, 'visibilitychange');
  assert.deepEqual(inputs(), []);
});

test('When the window resizes or the page scrolls, Then the size is sent again', () => {
  const { win, posts } = page();
  fire(win, 'resize');
  fire(win.document, 'scroll');
  assert.deepEqual(posts.map((p) => p.type), ['size', 'size', 'size']);
});

test('Given input is detached, When events fire, Then nothing is forwarded', () => {
  const { canvas, win, posts, detach } = page();
  detach();
  fire(canvas, 'mousedown');
  fire(canvas, 'keydown', { key: 'a' });
  fire(win, 'resize');
  assert.equal(posts.length, 1);
});
