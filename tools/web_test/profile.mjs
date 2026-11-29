// cpu profile of one app load, by function. not a test: it prints and exits.
// the worker host is profiled inside the worker, from its first instruction.
// usage: node profile.mjs <browser.mjs> <chrome> <host.html> <bridge/index.js> <main.wasm> [focus]
// focus is a regex. the function it matches gets its own breakdown (default: main).
// build with --linkopt=--profiling-funcs, or wasm functions have no names.
import { pathToFileURL } from 'node:url';

const { open, sleep } = await import(pathToFileURL(process.argv[2]));
const t = await open(process.argv.slice(3));
const focus = new RegExp(t.extra[0] || '^(main|__main_argc_argv)$');

let session; // cdp session to profile. undefined = the page itself
const startProfile = async () => {
  await t.cdp('Profiler.enable', {}, session);
  await t.cdp('Profiler.setSamplingInterval', { interval: 100 }, session);
  await t.cdp('Profiler.start', {}, session);
};

// a worker is held at its first instruction until the profiler is on
const inWorker = process.argv[4].includes('worker');
if (inWorker) {
  await t.cdp('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
  t.listeners.push(async (m) => {
    if (m.method !== 'Target.attachedToTarget') return;
    session = m.params.sessionId;
    await startProfile();
    await t.cdp('Runtime.runIfWaitingForDebugger', {}, session);
  });
}

// the last of a few loads: the first one pays for a cold browser
let profile, ms;
for (let i = 0; i < 4; i++) {
  if (!inWorker) await startProfile();
  ms = await t.load(1);
  await sleep(50);
  profile = (await t.cdp('Profiler.stop', {}, session)).profile;
}

// self time per call tree node, from the samples
const nodes = new Map(profile.nodes.map((n) => [n.id, { ...n, self: 0, total: 0 }]));
profile.samples.forEach((id, i) => { nodes.get(id).self += profile.timeDeltas[i] / 1000; });
const root = nodes.get(profile.nodes[0].id);
const kids = (n) => (n.children || []).map((id) => nodes.get(id));
const total = (n) => (n.total = n.self + kids(n).reduce((s, c) => s + total(c), 0));
total(root);
const name = (n) => (n.callFrame.functionName || '(anonymous)').replace(/\(.*$/, '').slice(0, 70) || '(anonymous)';

// self time by function name over a set of subtrees
const byName = (tops) => {
  const sums = new Map();
  const walk = (n) => { sums.set(name(n), (sums.get(name(n)) || 0) + n.self); kids(n).forEach(walk); };
  tops.forEach(walk);
  return [...sums].sort((a, b) => b[1] - a[1]);
};
const print = (rows, count) => {
  for (const [fn, self] of rows.slice(0, count)) console.log(`  ${self.toFixed(1).padStart(7)} ms  ${fn}`);
};
// outermost nodes matching focus
const find = (n) => (focus.test(name(n)) ? [n] : kids(n).flatMap(find));
const hits = find(root);

console.log(`\nload took ${ms} ms on ${await t.gpu()}`);
console.log(`\ntop self time, ${inWorker ? 'worker' : 'page'} thread, ${root.total.toFixed(0)} ms sampled:`);
print(byName([root]), 20);
console.log(`\ninside /${focus.source}/: ${hits.map((n) => `${name(n)} ${n.total.toFixed(1)} ms`).join(', ') || 'no match'}`);
print(byName(hits), 25);

t.close();
process.exit(0);
