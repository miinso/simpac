// the dom an app expects, faked inside a worker. glfw and emscripten register
// their handlers here as if on a page; the main thread forwards the real events.

const noop = () => {};

// listener map: event type -> handlers
export const listen = (map, type, handler) => { (map[type] ||= []).push(handler); };
export const unlisten = (map, type, handler) => {
  if (map[type]) map[type] = map[type].filter((h) => h !== handler);
};
export const dispatch = (map, type, event) => { for (const h of map[type] || []) h(event); };

// scope is the worker global (self). tests pass a plain object
export function install(scope) {
  const dom = {
    canvas: null,
    rect: { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0 },
    canvasL: {},
    windowL: {},
  };

  const style = { removeProperty: noop, setProperty: noop };
  const element = () => ({ style, addEventListener: noop, removeEventListener: noop });
  // stands in for anything the app looks up that is not the canvas
  const dummy = { ...element(), getBoundingClientRect: () => dom.rect, getContext: () => null };
  const canvasTarget = () => dom.canvas || dummy;

  const body = element();
  const documentElement = element();
  const find = (name) => {
    if (name === 'canvas' || name === '#canvas') return canvasTarget();
    if (name === 'body') return body;
    if (name === 'html' || name === 'document') return documentElement;
    return null;
  };
  const lower = (s) => String(s || '').toLowerCase();
  const documentStub = {
    hidden: false,
    visibilityState: 'visible',
    addEventListener: noop,
    removeEventListener: noop,
    body,
    documentElement,
    getElementById: (id) => find(String(id || '')) || dummy,
    querySelector: (selector) => find(lower(selector)) || dummy,
    querySelectorAll: (selector) => [find(lower(selector))].filter(Boolean),
    getElementsByTagName: (tag) => [find(lower(tag))].filter(Boolean),
    createElement: () => ({ ...element(), getContext: () => null }),
  };

  scope.window = scope;
  scope.screen ||= { addEventListener: noop, removeEventListener: noop };
  scope.document ||= documentStub;
  scope.navigator ||= { userAgent: 'worker', platform: '' };
  scope.matchMedia ||= () => ({
    matches: false,
    addListener: noop,
    removeListener: noop,
    addEventListener: noop,
    removeEventListener: noop,
  });
  // glfw registers keyboard handlers on window
  scope.addEventListener = (type, handler) => listen(dom.windowL, type, handler);
  scope.removeEventListener = (type, handler) => unlisten(dom.windowL, type, handler);
  scope.scrollX = 0;
  scope.scrollY = 0;

  // make an OffscreenCanvas pass for the page canvas
  dom.setCanvas = (canvas) => {
    dom.canvas = canvas;
    // emscripten looks the canvas up as "#" + Module.canvas.id. without an id
    // the lookup fails silently and touch callbacks never register
    canvas.id ||= 'canvas';
    canvas.style ||= { ...style };
    canvas.addEventListener = (type, handler) => listen(dom.canvasL, type, handler);
    canvas.removeEventListener = (type, handler) => unlisten(dom.canvasL, type, handler);
    canvas.dispatchEvent = (event) => dispatch(dom.canvasL, event.type, event);
    canvas.getBoundingClientRect = () => dom.rect;
    canvas.focus = noop;
    canvas.setPointerCapture = noop;
    canvas.releasePointerCapture = noop;
    Object.defineProperty(canvas, 'clientWidth', { get: () => dom.rect.width, configurable: true });
    Object.defineProperty(canvas, 'clientHeight', { get: () => dom.rect.height, configurable: true });
  };

  // where the canvas sits on the page, and the window metrics glfw/raylib read
  dom.setSize = ({ left = 0, top = 0, width = 0, height = 0, scrollX = 0, scrollY = 0, dpr, innerWidth, innerHeight }) => {
    dom.rect = { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top };
    scope.scrollX = scope.pageXOffset = scrollX;
    scope.scrollY = scope.pageYOffset = scrollY;
    // raylib reads these from window. undefined turns its screen size into 0x0
    scope.devicePixelRatio = dpr || 1;
    scope.innerWidth = innerWidth || 0;
    scope.innerHeight = innerHeight || 0;
  };

  // replay one forwarded event on the handlers the app registered
  dom.input = (target, event) => {
    event.preventDefault = noop;
    event.stopPropagation = noop;
    event.stopImmediatePropagation = noop;
    if (target === 'window') return dispatch(dom.windowL, event.type, event);
    event.target = dom.canvas;
    dispatch(dom.canvasL, event.type, event);
  };

  return dom;
}
