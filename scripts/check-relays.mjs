// Try each public relay server for real, using the game's own code. Run: npm run check-relays
import { RELAYS, relayAttempt, relayHost } from '../src/net/relay.js';


const every = [...RELAYS];
let working = 0;
for (const url of every) {
  RELAYS.splice(0, RELAYS.length, url); // one at a time
  const code = `T${Math.random().toString(36).slice(2, 10)}`.toUpperCase();
  const start = Date.now();
  let host, guest, limit;
  const result = await new Promise((done) => {
    limit = setTimeout(done, 20_000, 'FAILED: timed out');
    host = relayHost(code, {
      onReady(up) {
        if (!up || guest) return;
        const connected = Date.now() - start;
        let sentAt;
        guest = relayAttempt(code, {
          onOpen() { sentAt = Date.now(); guest.send({ n: 1 }); },
          onMessage(m) {
            if (m.n < 10) guest.send({ n: m.n + 1 });
            else done(`ok: connected in ${connected} ms, round trip about ${Math.round((Date.now() - sentAt) / 10)} ms`);
          },
          onFail: (type) => done(`FAILED: ${type}`),
        });
      },
      onMessage: (id, m) => host.send(id, m),
      onGone() {},
    });
  });
  clearTimeout(limit);
  guest?.stop();
  host.stop();
  if (result.startsWith('ok')) working += 1;
  console.log(`${url}  ${result}`);
}
console.log(`${working} of ${every.length} working`);
setTimeout(() => process.exit(working ? 0 : 1), 1000);
