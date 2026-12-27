// How phones reach each other. Direct (PeerJS) is tried first because it is quickest and private.
// If that hasn't worked after a few seconds, the relay is tried as well and the first to connect wins.
import { Peer } from 'peerjs';
import { relayAttempt, relayHost } from './relay.js';

const PREFIX = 'scanjam-v1-';
const LETTERS = 'ABCDEFGHJKLMNPQRTUVWXYZ234679'; // no lookalikes such as O/0, I/1, S/5, B/8
const PING_MS = 3000;
const DEAD_MS = 12000;
const CONNECT_MS = 15000;
const HEAD_START_MS = 4000; // how long direct gets before the relay joins in

// PeerJS's own defaults list relay servers that are reported to be shut down, so set ours. These
// only help phones find a direct route: with no relay, some pairs of networks can't connect.
const config = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] };
const peerOptions = import.meta.env.VITE_PEER ? JSON.parse(import.meta.env.VITE_PEER) : { config };

export const newCode = () =>
  [...crypto.getRandomValues(new Uint8Array(4))].map((n) => LETTERS[n % LETTERS.length]).join('');
export const isCode = (s) => /^[A-Z0-9]{4}$/.test(s);

/** The direct half of hosting. Keeps the link to the PeerJS server alive until stop(). */
function directHost(code, { onStatus, onMessage, onGone }) {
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
 * Listen as the host, on both routes. Calls onStatus('open' | 'offline' | 'taken', { direct, relay }),
 * onMessage(connId, msg) and onGone(connId).
 */
export function hostTransport(code, { onStatus, onMessage, onGone }) {
  const up = { direct: false, relay: false };
  const report = () => onStatus(up.direct || up.relay ? 'open' : 'offline', { ...up });
  const direct = directHost(code, {
    onMessage,
    onGone,
    onStatus(status) {
      if (status === 'taken') return onStatus('taken', { ...up });
      up.direct = status === 'open';
      return report();
    },
  });
  const relay = relayHost(code, {
    onMessage: (id, msg) => onMessage(`r-${id}`, msg),
    onGone: (id) => onGone(`r-${id}`),
    onReady(ready) { if (up.relay !== ready) { up.relay = ready; report(); } },
  });
  const route = (id) => (id.startsWith('r-') ? [relay, id.slice(2)] : [direct, id]);
  return {
    send(id, msg) { const [via, to] = route(id); via.send(to, msg); },
    close(id) { const [via, to] = route(id); via.close(to); },
    stop() { direct.stop(); relay.stop(); },
  };
}

/** One try at a direct connection. */
function directAttempt(code, { onOpen, onMessage, onFail }) {
  const peer = new Peer(peerOptions);
  const routes = new Set(); // what this phone could offer: host (same network), srflx (internet)
  let conn, seen;
  let reached = false;
  let done = false;

  const fail = (type) => {
    if (done) return;
    stop();
    onFail(type, { reached, routes: [...routes].sort().join('+') || 'none' });
  };
  let lastTick = Date.now();
  const timer = setInterval(() => {
    const now = Date.now();
    if (now - lastTick > PING_MS * 2) seen = now; // this phone was asleep: ping before giving up
    lastTick = now;
    if (!conn?.open) return;
    if (now - seen > DEAD_MS) fail('silent');
    else conn.send({ t: 'ping' });
  }, PING_MS);
  const giveUp = setTimeout(() => fail('timeout'), CONNECT_MS);
  function stop() {
    done = true;
    clearInterval(timer);
    clearTimeout(giveUp);
    setTimeout(() => peer.destroy(), 500); // let a last message leave
  }

  peer.on('error', (e) => { if (!conn?.open) fail(e.type); });
  peer.on('open', () => {
    if (done || conn) return;
    reached = true;
    conn = peer.connect(PREFIX + code, { reliable: true });
    conn.peerConnection?.addEventListener('icecandidate', (e) => {
      if (e.candidate?.type) routes.add(e.candidate.type);
    });
    conn.on('open', () => {
      if (done) return;
      clearTimeout(giveUp);
      seen = Date.now();
      onOpen();
    });
    conn.on('data', (msg) => {
      if (done) return;
      seen = Date.now();
      if (msg?.t !== 'pong') onMessage(msg);
    });
    conn.on('close', () => fail('closed'));
    conn.on('error', () => fail('refused'));
  });
  return { send: (msg) => { if (conn?.open) conn.send(msg); }, stop };
}

/**
 * Connect to a host and keep reconnecting. Calls onMessage(msg) and onStatus(status, detail):
 * 'connecting', 'open' (detail 'direct' or 'relay'), 'lost', or a dead end: 'notfound',
 * 'noservice' (neither service could be reached) or 'blocked' (reached, but no way through).
 */
export function guestTransport(code, { onStatus, onMessage }) {
  let tries = {}; // the attempts now running: { direct, relay }
  let failed = {};
  let active = null;
  let lastRoute = null;
  let stopped = false;
  let misses = 0;
  let timer;

  const start = (kind) => {
    if (stopped || active || tries[kind] || failed[kind]) return;
    const attempt = kind === 'direct' ? directAttempt : relayAttempt;
    const round = tries;
    round[kind] = attempt(code, {
      onOpen() {
        if (stopped || active || round !== tries) return;
        active = lastRoute = kind;
        misses = 0;
        clearTimeout(timer);
        tries[kind === 'direct' ? 'relay' : 'direct']?.stop();
        onStatus('open', kind);
      },
      onMessage: (msg) => { if (!stopped && active === kind && round === tries) onMessage(msg); },
      onFail(type, more) {
        if (stopped || round !== tries || (active && active !== kind)) return;
        failed[kind] = { type, ...more };
        if (active) { again(500); return; }
        if (failed.direct && failed.relay) settle();
        else start(kind === 'direct' ? 'relay' : 'direct');
      },
    });
  };

  const race = () => {
    tries = {};
    failed = {};
    active = null;
    if (lastRoute === 'relay') start('relay');
    start('direct');
    timer = setTimeout(start, HEAD_START_MS, 'relay');
  };

  const again = (wait) => {
    onStatus('lost');
    clearTimeout(timer);
    timer = setTimeout(race, wait);
  };

  const settle = () => {
    clearTimeout(timer);
    const { direct, relay } = failed;
    if (lastRoute) { misses += 1; again(Math.min(1000 * misses, 5000)); return; }
    if (direct.type === 'peer-unavailable') onStatus('notfound');
    else if (!direct.reached && relay.type === 'no answer') onStatus('notfound');
    else onStatus(direct.reached ? 'blocked' : 'noservice', `direct ${direct.type}, routes ${direct.routes}; relay ${relay.type}`);
  };

  onStatus('connecting');
  race();

  return {
    send: (msg) => { if (active) tries[active].send(msg); },
    stop() {
      stopped = true;
      clearTimeout(timer);
      Object.values(tries).forEach((t) => t.stop());
    },
  };
}
