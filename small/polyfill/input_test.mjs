// checks that injected input reaches raylib in the polyfill app. the app
// prints one "[input]" line per state change; this reads them from the page
// console. the same checks run for the worker and the main thread host.
// usage: node input_test.mjs <browser.mjs> <chrome> <host.html> <bridge/index.js> <main.wasm>
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { pathToFileURL } from 'node:url';

const { open, until, sleep } = await import(pathToFileURL(process.argv[2]));
const t = await open(process.argv.slice(3));
const { cdp } = t;
// kill, do not ask. waiting on the browser can hang
after(() => t.close());

// last "[input]" line, parsed
const state = () => {
  const line = t.lines.findLast((l) => l.includes('[input] '));
  return line && Object.fromEntries(line.slice(line.indexOf('[input] ') + 8).split(' ').map((kv) => kv.split('=')));
};
// the app's state comes to satisfy pred
const sees = async (pred, timeout = 5000) => {
  const ok = await until(() => { const s = state(); return s && pred(s); }, timeout);
  assert.ok(ok, 'last state: ' + JSON.stringify(state()));
};

const mouse = (type, x, y, button = 'none', buttons = 0) =>
  cdp('Input.dispatchMouseEvent', { type, x, y, button, buttons, clickCount: type === 'mouseMoved' ? 0 : 1 });
const wheel = (deltaY) => cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 200, y: 150, deltaX: 0, deltaY });
const key = (type, k, code, vk) =>
  cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
const touch = (type, pts) =>
  cdp('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });

// steps in one block build on each other: a button stays down until released.
// input goes in as css pixels. the app works in canvas pixels, so it reports
// css * ratio. the last case is Simpac.vue on a desktop hidpi screen: the
// device is 2x but the canvas stays 1x
for (const [dpr, ratio] of [[1, 1], [2, 2], [2, 1]]) describe(`Given a ${dpr}x screen and a ${ratio}x canvas`, () => {
  const near = (s, x, y) => {
    const [mx, my] = s.mouse.split(',').map(Number);
    return Math.abs(mx - x * ratio) <= ratio && Math.abs(my - y * ratio) <= ratio;
  };
  before(() => t.load(dpr, ratio));

  test('When it starts, Then the screen is the canvas size in canvas pixels', () =>
    sees((s) => s.screen === `${800 * ratio}x${600 * ratio}`, 15000));

  describe('Given a mouse', () => {
    test('When it moves, Then the app is in mouse mode at that position', async () => {
      await mouse('mouseMoved', 400, 300);
      await sees((s) => s.mode === 'MOUSE' && near(s, 400, 300));
    });
    test('When it moves again, Then the position follows', async () => {
      await mouse('mouseMoved', 123, 45);
      await sees((s) => near(s, 123, 45));
    });
    test('When the left button is pressed, Then it is down', async () => {
      await mouse('mousePressed', 123, 45, 'left', 1);
      await sees((s) => s.L === '1');
    });
    test('When the mouse drags, Then the button stays down and the position moves', async () => {
      await mouse('mouseMoved', 200, 150, 'left', 1);
      await sees((s) => s.L === '1' && near(s, 200, 150));
    });
    test('When the left button is released, Then it is up', async () => {
      await mouse('mouseReleased', 200, 150, 'left', 0);
      await sees((s) => s.L === '0');
    });
    test('When the right button is pressed and released, Then it goes down and up', async () => {
      await mouse('mousePressed', 200, 150, 'right', 2);
      await sees((s) => s.R === '1');
      await mouse('mouseReleased', 200, 150, 'right', 0);
      await sees((s) => s.R === '0');
    });
    // scrolling up (deltaY < 0) is positive in raylib
    test('When the wheel scrolls up, Then the wheel total grows', async () => {
      const before = Number(state().wheel);
      await wheel(-120);
      await sees((s) => Number(s.wheel) > before);
    });
    test('When the wheel scrolls down, Then the wheel total shrinks', async () => {
      const before = Number(state().wheel);
      await wheel(120);
      await sees((s) => Number(s.wheel) < before);
    });
  });

  // the bridge listens on the canvas, so it needs focus
  describe('Given a keyboard and a focused canvas', () => {
    before(() => cdp('Runtime.evaluate', { expression: "document.getElementById('canvas').focus()" }));

    test('When an arrow key is pressed and released, Then it goes down and up', async () => {
      await key('rawKeyDown', 'ArrowLeft', 'ArrowLeft', 37);
      await sees((s) => s.arrows === '--L-');
      await key('keyUp', 'ArrowLeft', 'ArrowLeft', 37);
      await sees((s) => s.arrows === '----');
    });
    test('When space is pressed and released, Then it goes down and up', async () => {
      await key('rawKeyDown', ' ', 'Space', 32);
      await sees((s) => s.space === '1');
      await key('keyUp', ' ', 'Space', 32);
      await sees((s) => s.space === '0');
    });
    test('When the A key is tapped, Then the app reports raylib KEY_A', async () => {
      await key('rawKeyDown', 'a', 'KeyA', 65);
      await key('keyUp', 'a', 'KeyA', 65);
      await sees((s) => s.key === '65');
    });
    // the keyup of a held key never reaches a canvas that lost focus
    test('When the canvas loses focus with space held, Then space goes up', async () => {
      await key('rawKeyDown', ' ', 'Space', 32);
      await sees((s) => s.space === '1');
      await cdp('Runtime.evaluate', { expression: "document.getElementById('canvas').blur()" });
      await sees((s) => s.space === '0');
    });
  });

  // raylib wants a few frames of movement before it calls it a drag or pinch
  describe('Given a touch screen', () => {
    before(() => cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }));
    after(() => cdp('Emulation.setTouchEmulationEnabled', { enabled: false }));

    test('When one finger touches, Then the app is in touch mode with one point', async () => {
      await touch('touchStart', [[300, 200]]);
      await sees((s) => s.touch === '1' && s.mode === 'TOUCH');
    });
    test('When the finger slides, Then the gesture is a drag', async () => {
      for (let i = 1; i <= 8; i++) { await touch('touchMove', [[300 + i * 10, 200 + i * 10]]); await sleep(40); }
      await sees((s) => s.touch === '1' && s.gesture === 'DRAG');
    });
    test('When the finger lifts, Then the app leaves touch mode', async () => {
      await touch('touchEnd', []);
      await sees((s) => s.touch === '0' && s.mode === 'IDLE');
    });
    test('When two fingers touch, Then the app has two points', async () => {
      await touch('touchStart', [[300, 300], [500, 300]]);
      await sees((s) => s.touch === '2');
    });
    test('When the two fingers move apart, Then the gesture is a pinch out', async () => {
      for (let i = 1; i <= 8; i++) { await touch('touchMove', [[300 - i * 10, 300], [500 + i * 10, 300]]); await sleep(40); }
      await sees((s) => s.gesture === 'PINCH_OUT');
    });
    test('When both fingers lift at once, Then no point is left', async () => {
      await touch('touchEnd', []);
      await sees((s) => s.touch === '0');
    });
  });

  test('When the run ends, Then the app and the page reported no errors', () => {
    assert.deepEqual(t.errors(), []);
  });
});
