// Phone-to-phone connections over PeerJS. Everything PeerJS-specific lives in this file.
import { Peer } from 'peerjs';

const PREFIX = 'scanjam-v1-';
const LETTERS = 'ABCDEFGHJKLMNPQRTUVWXYZ234679'; // no lookalikes such as O/0, I/1, S/5, B/8
const PING_MS = 3000;
const DEAD_MS = 12000;
const CONNECT_MS = 15000;

const peerOptions = import.meta.env.VITE_PEER ? JSON.parse(import.meta.env.VITE_PEER) : {};

export const newCode = () =>
  [...crypto.getRandomValues(new Uint8Array(4))].map((n) => LETTERS[n % LETTERS.length]).join('');
export const isCode = (s) => /^[A-Z0-9]{4}$/.test(s);

/**
 * Listen as the host. Calls: onStatus('open' | 'offline' | 'taken'), onMessage(connId, msg),
 * onGone(connId). Keeps the sign-up link to the PeerJS server alive until stop().
 */
export function hostTransport(code, { onStatus, onMessage, onGone }) {
  const conns = new Map(); // id -> { conn, seen }
  let peer;
  let nextConn = 1;
  let stopped = false;

  const drop = (id) => {
    const entry = conns.get(id);
    if (!entry) return;
    conns.delete(id);
    entry.conn.close();
    onGone(id);
  };

  const open = () => {
    peer = new Peer(PREFIX + code, peerOptions);
    peer.on('open', () => onStatus('open'));
    peer.on('disconnected', () => !stopped && onStatus('offline'));
    peer.on('error', (e) => {
      if (stopped) return;
      if (e.type === 'unavailable-id') onStatus('taken');
      // One guest failing to connect also lands here. That doesn't mean the service is down.
      else if (peer.disconnected || peer.destroyed) onStatus('offline');
    });
    peer.on('connection', (conn) => {
      const id = `c${nextConn++}`; // our own id: the guest picks connectionId, so don't trust it
      conn.on('open', () => conns.set(id, { conn, seen: Date.now() }));
      conn.on('data', (msg) => {
        const entry = conns.get(id);
        if (!entry) return;
        entry.seen = Date.now();
        if (msg?.t === 'ping') conn.send({ t: 'pong' });
        else onMessage(id, msg);
      });
      conn.on('close', () => drop(id));
      conn.on('error', () => drop(id));
    });
  };

  let lastTick = Date.now();
  const tick = () => {
    const now = Date.now();
    // After this phone has been asleep, give everyone a fresh chance before calling them gone.
    if (now - lastTick > PING_MS * 2) for (const entry of conns.values()) entry.seen = now;
    lastTick = now;
    for (const [id, entry] of conns) if (now - entry.seen > DEAD_MS) drop(id);
    if (peer.destroyed) open();
    else if (peer.disconnected) peer.reconnect();
  };
  const timer = setInterval(tick, PING_MS);
  open();

  return {
    send: (id, msg) => { const e = conns.get(id); if (e?.conn.open) e.conn.send(msg); },
    // Give the last message time to leave before hanging up.
    close: (id) => setTimeout(() => drop(id), 500),
    stop() {
      stopped = true;
      clearInterval(timer);
      setTimeout(() => peer.destroy(), 500);
    },
  };
}

/**
 * Connect to a host and keep reconnecting. Calls onStatus('connecting' | 'open' | 'lost' |
 * 'notfound' | 'blocked') and onMessage(msg).
 */
export function guestTransport(code, { onStatus, onMessage }) {
  let peer, conn, seen, retry, giveUp;
  let everOpen = false;
  let stopped = false;
  let fails = 0;

  const failed = (type) => {
    if (stopped) return;
    clearTimeout(giveUp);
    clearTimeout(retry);
    conn = null;
    const old = peer;
    peer = null;
    old?.destroy();
    fails += 1;
    if (!everOpen && type === 'peer-unavailable') return onStatus('notfound');
    if (!everOpen && fails >= 2) return onStatus('blocked');
    onStatus(everOpen ? 'lost' : 'connecting');
    retry = setTimeout(connect, Math.min(1000 * fails, 5000));
  };

  function connect() {
    const mine = new Peer(peerOptions);
    peer = mine;
    const current = () => peer === mine && !stopped; // ignore events from earlier attempts
    giveUp = setTimeout(() => current() && failed('timeout'), CONNECT_MS);
    mine.on('error', (e) => { if (current() && !conn?.open) failed(e.type); });
    mine.on('open', () => {
      if (!current() || conn) return;
      conn = mine.connect(PREFIX + code, { reliable: true });
      conn.on('open', () => {
        if (!current()) return;
        clearTimeout(giveUp);
        everOpen = true;
        fails = 0;
        seen = Date.now();
        onStatus('open');
      });
      conn.on('data', (msg) => {
        if (!current()) return;
        seen = Date.now();
        if (msg?.t !== 'pong') onMessage(msg);
      });
      conn.on('close', () => current() && failed('closed'));
      conn.on('error', () => current() && failed('conn'));
    });
  }

  let lastTick = Date.now();
  const timer = setInterval(() => {
    const now = Date.now();
    if (now - lastTick > PING_MS * 2) seen = now; // this phone was asleep: ping before giving up
    lastTick = now;
    if (!conn?.open) return;
    if (now - seen > DEAD_MS) failed('silent');
    else conn.send({ t: 'ping' });
  }, PING_MS);

  onStatus('connecting');
  connect();

  return {
    send: (msg) => { if (conn?.open) conn.send(msg); },
    stop() {
      stopped = true;
      clearInterval(timer);
      clearTimeout(retry);
      clearTimeout(giveUp);
      const old = peer;
      setTimeout(() => old?.destroy(), 500);
    },
  };
}
