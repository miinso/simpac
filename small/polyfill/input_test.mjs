// checks that injected input reaches raylib in the polyfill app. the app
// prints one "[input]" line per state change; this reads them from the page
// console. the same checks run for the worker and the main thread host.
// usage: node input_test.mjs <browser.mjs> <chrome> <host.html> <bridge/index.js> <main.wasm>
import { pathToFileURL } from 'node:url';

const { open, check, sleep } = await import(pathToFileURL(process.argv[2]));
const t = await open(process.argv.slice(3));
const { cdp } = t;

// last "[input]" line, parsed
const state = () => {
  for (let i = t.lines.length - 1; i >= 0; i--) {
    const at = t.lines[i].indexOf('[input] ');
    if (at >= 0) return Object.fromEntries(t.lines[i].slice(at + 8).split(' ').map((kv) => kv.split('=')));
  }
  return null;
};

let failed = 0;
let label = '';
const want = async (name, pred, timeout = 5000) => {
  const ok = await check(label + name, () => { const s = state(); return s && pred(s); },
    () => '\n       last state: ' + JSON.stringify(state()), timeout);
  if (!ok) failed++;
};
const mouse = (type, x, y, button = 'none', buttons = 0) =>
  cdp('Input.dispatchMouseEvent', { type, x, y, button, buttons, clickCount: type === 'mouseMoved' ? 0 : 1 });
const key = (type, k, code, vk) =>
  cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
const touch = (type, pts) =>
  cdp('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });

// input goes in as css pixels. the app works in device pixels, so it
// reports css * dpr
async function run(dpr) {
  label = `dpr ${dpr}: `;
  const near = (s, x, y) => {
    const [mx, my] = s.mouse.split(',').map(Number);
    return Math.abs(mx - x * dpr) <= dpr && Math.abs(my - y * dpr) <= dpr;
  };
  await t.load(dpr);
  await want('screen size is the canvas in device pixels', (s) => s.screen === `${800 * dpr}x${600 * dpr}`, 15000);

  // mouse
  await mouse('mouseMoved', 400, 300);
  await want('mouse move sets mode and position', (s) => s.mode === 'MOUSE' && near(s, 400, 300));
  await mouse('mouseMoved', 123, 45);
  await want('mouse position follows the pointer', (s) => near(s, 123, 45));
  await mouse('mousePressed', 123, 45, 'left', 1);
  await want('left button down', (s) => s.L === '1');
  await mouse('mouseMoved', 200, 150, 'left', 1);
  await want('drag keeps the button down and moves', (s) => s.L === '1' && near(s, 200, 150));
  await mouse('mouseReleased', 200, 150, 'left', 0);
  await want('left button up', (s) => s.L === '0');
  await mouse('mousePressed', 200, 150, 'right', 2);
  await want('right button down', (s) => s.R === '1');
  await mouse('mouseReleased', 200, 150, 'right', 0);
  await want('right button up', (s) => s.R === '0');

  // wheel. scrolling up (deltaY < 0) is positive in raylib
  const wheel0 = Number(state().wheel);
  await cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 200, y: 150, deltaX: 0, deltaY: -120 });
  await want('wheel up increases the wheel total', (s) => Number(s.wheel) > wheel0);
  const wheel1 = Number(state().wheel);
  await cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 200, y: 150, deltaX: 0, deltaY: 120 });
  await want('wheel down decreases the wheel total', (s) => Number(s.wheel) < wheel1);

  // keyboard. the bridge listens on the canvas, so it needs focus
  await cdp('Runtime.evaluate', { expression: "document.getElementById('canvas').focus()" });
  await key('rawKeyDown', 'ArrowLeft', 'ArrowLeft', 37);
  await want('arrow key down', (s) => s.arrows === '--L-');
  await key('keyUp', 'ArrowLeft', 'ArrowLeft', 37);
  await want('arrow key up', (s) => s.arrows === '----');
  await key('rawKeyDown', ' ', 'Space', 32);
  await want('space down', (s) => s.space === '1');
  await key('keyUp', ' ', 'Space', 32);
  await want('space up', (s) => s.space === '0');
  await key('rawKeyDown', 'a', 'KeyA', 65);
  await key('keyUp', 'a', 'KeyA', 65);
  await want('key press reports raylib KEY_A', (s) => s.key === '65');

  // touch. raylib wants a few frames of movement before it calls it a drag or pinch
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await touch('touchStart', [[300, 200]]);
  await want('one finger down', (s) => s.touch === '1' && s.mode === 'TOUCH');
  for (let i = 1; i <= 8; i++) { await touch('touchMove', [[300 + i * 10, 200 + i * 10]]); await sleep(40); }
  await want('one finger drag', (s) => s.touch === '1' && s.gesture === 'DRAG');
  await touch('touchEnd', []);
  await want('finger up leaves touch mode', (s) => s.touch === '0' && s.mode === 'IDLE');
  await touch('touchStart', [[300, 300], [500, 300]]);
  await want('two fingers down', (s) => s.touch === '2');
  for (let i = 1; i <= 8; i++) { await touch('touchMove', [[300 - i * 10, 300], [500 + i * 10, 300]]); await sleep(40); }
  await want('two fingers apart is a pinch out', (s) => s.gesture === 'PINCH_OUT');
  await touch('touchEnd', []);
  await want('both fingers up', (s) => s.touch === '0');
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: false });

  const errors = t.errors();
  if (errors.length) { failed++; console.log(`FAIL - ${label}no errors from the app or page\n       ` + errors.slice(0, 5).join('\n       ')); }
}

await run(1);
await run(2);

// kill, do not ask. waiting on the browser can hang after the last check
t.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
