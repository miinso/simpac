// main thread half of input: listens on the real canvas and posts plain
// copies of each event to the worker, which replays them (worker/dom.js).
// only the fields glfw and emscripten read are copied.

export const mouseProps = [
  'pageX', 'pageY', 'clientX', 'clientY', 'screenX', 'screenY',
  'movementX', 'movementY', 'button', 'buttons', 'offsetX', 'offsetY',
];
export const wheelProps = [
  'deltaX', 'deltaY', 'deltaMode', 'wheelDelta', 'wheelDeltaX', 'wheelDeltaY',
  'pageX', 'pageY', 'clientX', 'clientY',
];
export const keyProps = [
  'keyCode', 'key', 'code', 'charCode', 'which',
  'ctrlKey', 'metaKey', 'shiftKey', 'altKey', 'repeat',
];
const scrollKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '];

export const pick = (e, props) => {
  const data = { type: e.type };
  for (const p of props) data[p] = e[p];
  return data;
};

export const copyTouches = (list) => Array.from(list || [], (t) => ({
  identifier: t.identifier,
  pageX: t.pageX, pageY: t.pageY,
  clientX: t.clientX, clientY: t.clientY,
  screenX: t.screenX, screenY: t.screenY,
}));

// one touch event -> the events to forward. raylib's touchend handler stops
// after the first lifted finger, so a multi-finger lift is split into one
// event per finger. otherwise its touch count goes stale
export function splitTouch(type, touches, changed, target) {
  const lift = type === 'touchend' || type === 'touchcancel';
  if (!lift || changed.length < 2) return [{ touches, changedTouches: changed, targetTouches: target }];
  return changed.map((t, k) => {
    const rest = touches.concat(changed.slice(k + 1));
    return { touches: rest, changedTouches: [t], targetTouches: rest };
  });
}

// post(type, payload) sends one message to the worker. returns detach()
export function attachInput(canvas, post, { allowContextMenu = false } = {}, win = window) {
  const doc = win.document;
  const offs = [];
  const on = (target, type, handler, options) => {
    target.addEventListener(type, handler, options);
    offs.push(() => target.removeEventListener(type, handler, options));
  };

  // the worker serves getBoundingClientRect and window metrics from this
  const sendSize = () => {
    const rect = canvas.getBoundingClientRect();
    post('size', {
      left: rect.left, top: rect.top,
      width: canvas.clientWidth, height: canvas.clientHeight,
      scrollX: win.scrollX, scrollY: win.scrollY,
      dpr: win.devicePixelRatio,
      innerWidth: win.innerWidth, innerHeight: win.innerHeight,
    });
  };
  const toCanvas = (data) => { sendSize(); post('input', { target: 'canvas', data }); };
  const toWindow = (data) => post('input', { target: 'window', data });
  sendSize();

  // mouse. capture keeps move/up coming when a drag leaves the canvas.
  // mouse pointers only: capturing touch breaks browser gestures
  on(canvas, 'pointerdown', (e) => { if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId); });
  for (const type of ['pointerup', 'pointercancel']) {
    on(canvas, type, (e) => { if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId); });
  }
  for (const type of ['mousemove', 'mousedown', 'mouseup', 'mouseenter', 'mouseleave', 'click']) {
    on(canvas, type, (e) => toCanvas(pick(e, mouseProps)));
  }

  on(canvas, 'wheel', (e) => { e.preventDefault(); toCanvas(pick(e, wheelProps)); }, { passive: false });

  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    on(canvas, type, (e) => {
      e.preventDefault();
      const mods = { ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey, metaKey: e.metaKey };
      const parts = splitTouch(e.type, copyTouches(e.touches), copyTouches(e.changedTouches), copyTouches(e.targetTouches));
      for (const part of parts) toCanvas({ type: e.type, ...part, ...mods });
    }, { passive: false });
  }

  // keyboard. heard on the canvas (needs focus), replayed on window where
  // glfw listens
  canvas.tabIndex = 0;
  canvas.style.outline = 'none';
  for (const type of ['keydown', 'keyup', 'keypress']) {
    on(canvas, type, (e) => {
      if (scrollKeys.includes(e.key)) e.preventDefault(); // keep the page still
      toWindow(pick(e, keyProps));
    });
  }

  if (!allowContextMenu) on(canvas, 'contextmenu', (e) => e.preventDefault());
  on(canvas, 'focus', (e) => toCanvas(pick(e, [])));
  on(canvas, 'blur', (e) => toCanvas(pick(e, [])));

  // a tab switch can swallow the mouseup. send one so no button stays stuck
  on(doc, 'visibilitychange', () => {
    if (!doc.hidden) return;
    const up = { type: 'mouseup' };
    for (const p of mouseProps) up[p] = 0;
    toCanvas(up);
  });

  // keep the worker's rect fresh. ResizeObserver fires after layout settles
  // (orientation change, css resize)
  if (win.ResizeObserver) {
    const observer = new win.ResizeObserver(sendSize);
    observer.observe(canvas);
    offs.push(() => observer.disconnect());
  }
  on(win, 'resize', sendSize);
  // capture: the page may scroll an inner container, not the window
  on(doc, 'scroll', sendSize, { capture: true, passive: true });

  return () => { for (const off of offs) off(); };
}
