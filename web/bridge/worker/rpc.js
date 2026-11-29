// calls from the main thread into the wasm module. every request carries an
// id and gets exactly one reply back: { id, result } or { id, error }.

// null list = everything allowed
const allowed = (list, name) => !list || list.has(name);
const toSet = (list) => (Array.isArray(list) ? new Set(list) : null);

export function makeRpc(send) {
  const rpc = { module: null, exports: null, cwraps: null, commands: {} };
  const wrapped = new Map(); // cwrap is slow to build, keep one per signature

  rpc.allow = (exportsList, cwrapList) => {
    rpc.exports = toSet(exportsList);
    rpc.cwraps = toSet(cwrapList);
  };

  // each op returns the result or throws the refusal text
  const ops = {
    call(m, { fn, args }) {
      if (!fn || typeof m[fn] !== 'function') throw 'function missing';
      if (!allowed(rpc.exports, fn)) throw 'function not allowed';
      return m[fn](...(args || []));
    },
    cwrap(m, { name, returnType = 'number', argTypes, args }) {
      if (!name) throw 'name missing';
      if (typeof m.cwrap !== 'function') throw 'cwrap not available';
      if (!allowed(rpc.cwraps, name)) throw 'function not allowed';
      const types = Array.isArray(argTypes) ? argTypes : [];
      const key = `${name}|${returnType}|${types}`;
      if (!wrapped.has(key)) wrapped.set(key, m.cwrap(name, returnType, types));
      return wrapped.get(key)(...(args || []));
    },
    fsRead(m, { path, encoding = 'utf8' }) {
      if (!path) throw 'path missing';
      if (typeof m.FS?.readFile !== 'function') throw 'FS.readFile missing';
      return m.FS.readFile(path, { encoding });
    },
    fsWrite(m, { path, contents, encoding = 'utf8' }) {
      if (!path) throw 'path missing';
      if (typeof m.FS?.writeFile !== 'function') throw 'FS.writeFile missing';
      m.FS.writeFile(path, contents ?? '', { encoding });
      return true;
    },
  };

  // one command per op: run it, answer with one reply
  for (const type in ops) {
    rpc.commands[type] = (payload = {}) => {
      const { id } = payload;
      if (!rpc.module) return send('reply', { id, error: 'module not ready' });
      try {
        send('reply', { id, result: ops[type](rpc.module, payload) });
      } catch (err) {
        send('reply', { id, error: String(err) });
      }
    };
  }

  return rpc;
}
