// The fallback when two phones can't connect directly: pass messages through public MQTT servers.
// Anyone can read those servers, so everything is encrypted with a key made from the pub's code.
// A four-character code is a light lock, not a strong one. It suits names and scores, nothing more.
import { mqttClient } from './mqtt.js';

export const RELAYS = import.meta.env?.VITE_RELAYS ? JSON.parse(import.meta.env.VITE_RELAYS) : [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://mqtt.eclipseprojects.io:443/mqtt', // a normal web port, for networks that block the others
];
const PING_MS = 3000;
const DEAD_MS = 12000;

const utf8 = new TextEncoder();
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/** The code gives both the key and the address, so the code itself is never sent. */
export async function openChannel(code) {
  const secret = await crypto.subtle.importKey('raw', utf8.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: utf8.encode('scanjam-relay-v1'), iterations: 150_000 }, secret, 384,
  ));
  const key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  return {
    topic: `scanjam/v1/${hex(bits.slice(32))}`,
    async seal(value) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, utf8.encode(JSON.stringify(value)));
      const out = new Uint8Array(12 + sealed.byteLength);
      out.set(iv);
      out.set(new Uint8Array(sealed), 12);
      return out;
    },
    /** null for anything that isn't ours */
    async unseal(bytes) {
      try {
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12));
        return JSON.parse(new TextDecoder().decode(plain));
      } catch { return null; }
    },
  };
}

/** One relay server, with sealing kept in order in both directions. */
function link(url, channel, topic, { onReady, onMessage, onClose }) {
  let sending = Promise.resolve();
  let receiving = Promise.resolve();
  const client = mqttClient(url, topic, {
    onReady,
    onClose,
    onMessage(bytes) {
      const opened = channel.unseal(bytes);
      receiving = receiving.then(async () => { const m = await opened; if (m && typeof m === 'object') onMessage(m); });
    },
  });
  return {
    send(to, value) {
      const sealed = channel.seal(value);
      sending = sending.then(async () => client.publish(to, await sealed));
    },
    close: () => { sending.then(() => client.close()); },
  };
}

/** Host side: listen on every relay server. onReady(true | false): whether any of them is up. */
export function relayHost(code, { onReady, onMessage, onGone }) {
  const guests = new Map(); // guest id -> { url, seen, got, sent, last }
  const links = new Map(); // url -> link, only while it is ready
  let stopped = false;

  const post = (id, value) => {
    const guest = guests.get(id);
    if (guest) links.get(guest.url)?.send(`${guest.topic}/g/${id}`, value);
  };
  const drop = (id) => { if (guests.delete(id)) onGone(id); };

  openChannel(code).then((channel) => {
    const connect = (url, tries = 0) => {
      if (stopped) return;
      let ready = false;
      const me = link(url, channel, `${channel.topic}/h`, {
        onReady() {
          if (stopped) return me.close();
          ready = true;
          links.set(url, me);
          return onReady(true);
        },
        onClose() {
          if (links.get(url) === me) links.delete(url);
          if (stopped) return;
          onReady(links.size > 0);
          setTimeout(connect, Math.min(2000 * 2 ** (ready ? 0 : tries), 30_000), url, ready ? 0 : tries + 1);
        },
        onMessage({ g: id, k, i, m, n }) {
          if (stopped || typeof id !== 'string') return;
          if (k === 'syn') {
            if (!guests.has(id)) guests.set(id, { url, topic: channel.topic, got: 0, sent: 0, last: null });
          } else if (!guests.has(id)) {
            me.send(`${channel.topic}/g/${id}`, { k: 'gone' });
            return;
          }
          const guest = guests.get(id);
          guest.seen = Date.now();
          if (k === 'syn') post(id, { k: 'ack' });
          else if (k === 'ping') {
            // Every message is a full picture, so a guest who missed some only needs the latest.
            if (guest.last && n < guest.sent) post(id, { k: 'msg', n: guest.sent, m: guest.last });
            post(id, { k: 'pong', got: guest.got });
          } else if (k === 'msg' && i === guest.got + 1) {
            guest.got = i;
            onMessage(id, m);
          }
        },
      });
    };
    RELAYS.forEach((url) => connect(url));
  });

  let lastTick = Date.now();
  const timer = setInterval(() => {
    const now = Date.now();
    if (now - lastTick > PING_MS * 2) for (const guest of guests.values()) guest.seen = now; // was asleep
    lastTick = now;
    for (const [id, guest] of guests) if (now - guest.seen > DEAD_MS) drop(id);
  }, PING_MS);

  return {
    send(id, m) {
      const guest = guests.get(id);
      if (!guest) return;
      guest.sent += 1;
      guest.last = m;
      post(id, { k: 'msg', n: guest.sent, m });
    },
    close: (id) => setTimeout(drop, 500, id),
    stop() {
      stopped = true;
      clearInterval(timer);
      setTimeout(() => links.forEach((l) => l.close()), 500);
    },
  };
}

/** Guest side, one attempt: ask on every relay server and use the first that answers. */
export function relayAttempt(code, { onOpen, onMessage, onFail }) {
  let winner = null;
  let done = false;
  let reached = false;
  let timer, giveUp;
  const all = new Set();

  const fail = (type) => {
    if (done) return;
    stop();
    onFail(type);
  };
  function stop() {
    done = true;
    clearInterval(timer);
    clearTimeout(giveUp);
    setTimeout(() => all.forEach((l) => l.close()), 300);
  }
  giveUp = setTimeout(() => fail(reached ? 'no answer' : 'unreachable'), 12_000);

  openChannel(code).then((channel) => {
    if (done) return;
    if (!RELAYS.length) fail('unreachable');
    for (const url of RELAYS) {
      const id = hex(crypto.getRandomValues(new Uint8Array(8)));
      const say = (value) => me.send(`${channel.topic}/h`, { g: id, ...value });
      let asking;
      let seen = 0; // latest message number received
      let sent = 0;
      let unsure = []; // messages the host hasn't confirmed
      const me = link(url, channel, `${channel.topic}/g/${id}`, {
        onReady() {
          if (done || winner) return;
          say({ k: 'syn' });
          asking = setInterval(() => (done || winner ? clearInterval(asking) : say({ k: 'syn' })), 1000);
          if (reached) return;
          reached = true;
          clearTimeout(giveUp);
          giveUp = setTimeout(() => fail('no answer'), 5000);
        },
        onClose() {
          clearInterval(asking);
          all.delete(me);
          if (winner === me) fail('closed');
          else if (!all.size && !winner) fail(reached ? 'no answer' : 'unreachable');
        },
        onMessage({ k, n, m, got }) {
          if (done || (winner && winner !== me)) return;
          me.heard = Date.now();
          if (k === 'ack' && !winner) {
            winner = me;
            clearTimeout(giveUp);
            for (const other of all) if (other !== me) other.close();
            me.post = (msg) => { sent += 1; unsure.push({ k: 'msg', i: sent, m: msg }); say(unsure.at(-1)); };
            let last = Date.now();
            timer = setInterval(() => {
              const now = Date.now();
              if (now - last > PING_MS * 2) me.heard = now; // this phone was asleep
              last = now;
              if (now - me.heard > DEAD_MS) fail('silent');
              else say({ k: 'ping', n: seen });
            }, PING_MS);
            onOpen();
          } else if (k === 'pong') {
            unsure = unsure.filter((u) => u.i > got);
            unsure.forEach(say);
          } else if (k === 'msg' && n > seen) {
            seen = n;
            onMessage(m);
          } else if (k === 'gone') fail('gone');
        },
      });
      all.add(me);
    }
  });

  return { send: (m) => winner?.post(m), stop };
}
