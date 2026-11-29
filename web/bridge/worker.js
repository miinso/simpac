// worker entry, started as a module worker by index.js. the work is in worker/app.js
import { route } from './protocol.js';
import { makeCommands } from './worker/app.js';

const send = (type, payload) => postMessage({ type, payload });
const commands = makeCommands(self, send);
// a command that throws or rejects must not die silently in here
self.onmessage = async ({ data }) => {
  try {
    await route(commands, data, (type) => send('error', { message: 'unknown command', detail: String(type) }));
  } catch (err) {
    send('error', { message: `Command ${data?.type} failed`, detail: String(err) });
  }
};
