// The room, as run by the host's phone. It knows nothing about the network: messages come in
// through receive() and go out through the send/close callbacks, so it can be tested directly.
import { games } from '../games/index.js';
import { DEFAULT_LENGTH, LENGTHS } from '../lengths.js';
import { cleanIcon, cleanName, cleanPub, COLOURS, MAX_PLAYERS } from '../profile.js';
import { DEFAULT_THEME, isTheme } from '../themes.js';

export class HostRoom {
  /** Pass `saved` (from save()) to restore a room, or `code`, `pub` and `profile` to open a new one. */
  constructor({ code, pub, look = DEFAULT_THEME, profile, saved, send, close, random, onChange }) {
    Object.assign(this, { send, close, random, onChange });
    this.conns = new Map(); // connection id -> { playerId, token }
    if (saved) {
      this.data = structuredClone(saved);
      for (const p of this.data.players) p.online = p.id === this.data.hostId;
    } else {
      this.data = { code, pub: cleanPub(pub), look, hostId: 'p1', nextId: 1, played: 0, length: DEFAULT_LENGTH, screen: 'lobby', players: [], choice: null, game: null };
      this.addPlayer(profile, null);
    }
  }

  save() { return this.data; }

  /** What one player may see. Rejoin tokens stay on this phone. */
  snapshot(playerId = this.data.hostId) {
    const { code, pub, look = DEFAULT_THEME, hostId, length, screen, players, choice, game } = this.data;
    const shown = game && { ...game, state: games[game.id].visible(game.state, playerId) };
    return { code, pub, look, hostId, length, screen, choice, game: shown, players: players.map(({ token, ...p }) => p) };
  }

  // ---- messages from guests ----

  receive(connId, msg) {
    if (!msg || typeof msg !== 'object') return;
    const conn = this.conns.get(connId) ?? { playerId: null, token: null };
    this.conns.set(connId, conn);

    if (msg.t === 'hello') {
      if (conn.playerId || typeof msg.token !== 'string' || msg.token.length < 16) return;
      conn.token = msg.token;
      const known = this.data.players.find((p) => p.token === msg.token);
      if (known) this.seat(connId, known);
      else this.send(connId, this.info());
    } else if (msg.t === 'join') {
      if (conn.playerId || !conn.token || !cleanName(msg.name)) return;
      if (this.data.players.length >= MAX_PLAYERS) this.send(connId, this.info());
      else this.seat(connId, this.addPlayer(msg, conn.token));
    } else if (msg.t === 'act' && conn.playerId) {
      this.act(conn.playerId, msg.action, msg.at);
    } else if (msg.t === 'bye' && conn.playerId) {
      this.removePlayer(conn.playerId);
    }
  }

  disconnected(connId) {
    const conn = this.conns.get(connId);
    this.conns.delete(connId);
    const player = conn && this.player(conn.playerId);
    if (player) {
      player.online = false;
      this.changed();
    }
  }

  // ---- things the host does ----

  showGames() { this.data.screen = 'pick'; this.data.game = null; this.changed(); }
  showLobby() { this.data.screen = 'lobby'; this.data.game = null; this.changed(); }

  setLook(look) {
    if (!isTheme(look)) return;
    this.data.look = look;
    this.changed();
  }

  setLength(length) {
    if (!LENGTHS.some((l) => l.id === length)) return;
    this.data.length = length;
    this.changed();
  }

  /** The two steps before a game: which type, then its rules on everyone's phone. */
  showModes(gameId) {
    if (!Object.hasOwn(games, gameId)) return;
    const { modes } = games[gameId];
    Object.assign(this.data, { screen: 'modes', choice: { game: gameId, mode: null }, game: null });
    if (modes.length === 1) this.showRules(modes[0].id); // nothing to choose
    else this.changed();
  }

  showRules(mode) {
    const { choice } = this.data;
    if (!choice || !games[choice.game].modes.some((m) => m.id === mode)) return;
    Object.assign(this.data, { screen: 'rules', choice: { ...choice, mode } });
    this.changed();
  }

  /** Start the chosen game. Also "play again", which keeps the same type. */
  startGame() {
    const { choice } = this.data;
    if (!choice?.mode) return;
    const { game: gameId, mode } = choice;
    const game = games[gameId];
    const ids = this.data.players.filter((p) => p.online).map((p) => p.id);
    if (ids.length < game.min) return;
    if (ids.length > game.max) { this.showGames(); return; } // more people came in since the last game, so pick one that fits
    this.data.game = { id: gameId, state: game.create(ids, { mode, length: this.data.length, first: this.data.played, random: this.random }) };
    this.data.played += 1;
    this.data.screen = 'game';
    this.changed();
  }

  act(playerId, action, at) {
    const { game } = this.data;
    if (!game) return;
    this.setGame(games[game.id].act(game.state, playerId, action, at, this.random));
  }

  skipTurn() {
    const { game } = this.data;
    if (game) this.setGame(games[game.id].skip(game.state, this.random));
  }

  removePlayer(id) {
    if (id === this.data.hostId || !this.player(id)) return;
    this.data.players = this.data.players.filter((p) => p.id !== id);
    for (const [connId, conn] of this.conns) {
      if (conn.playerId !== id) continue;
      this.conns.delete(connId);
      this.send(connId, { t: 'removed' });
      this.close(connId);
    }
    const { game } = this.data;
    if (game) game.state = games[game.id].remove(game.state, id, this.random);
    this.changed();
  }

  closeRoom() {
    clearTimeout(this.timer);
    for (const connId of this.conns.keys()) this.send(connId, { t: 'closed' });
  }

  // ---- internals ----

  player(id) { return this.data.players.find((p) => p.id === id); }

  info() {
    return {
      t: 'info',
      pub: this.data.pub,
      host: this.player(this.data.hostId).name,
      taken: this.data.players.map((p) => p.colour),
      full: this.data.players.length >= MAX_PLAYERS,
    };
  }

  addPlayer({ name, colour, icon }, token) {
    const { players } = this.data;
    const base = cleanName(name);
    const used = new Set(players.map((p) => p.name.toLowerCase()));
    let unique = base;
    for (let n = 2; used.has(unique.toLowerCase()); n++) unique = `${base.slice(0, 10)} ${n}`;
    const free = COLOURS.map((_, i) => i).filter((i) => !players.some((p) => p.colour === i));
    const player = {
      id: `p${this.data.nextId++}`, token, name: unique,
      colour: free.includes(colour) ? colour : free[0], icon: cleanIcon(icon), online: true,
    };
    players.push(player);
    return player;
  }

  seat(connId, player) {
    for (const [otherId, other] of this.conns) {
      if (otherId === connId || other.playerId !== player.id) continue;
      this.conns.delete(otherId); // same person, newer page: the newer one wins
      this.send(otherId, { t: 'replaced' });
      this.close(otherId);
    }
    this.conns.get(connId).playerId = player.id;
    player.online = true;
    this.changed();
  }

  setGame(state) {
    if (state === this.data.game.state) return;
    this.data.game.state = state;
    this.changed();
  }

  /** Let a game move on by itself, such as when betting time runs out. */
  watchClock() {
    const { game } = this.data;
    const due = game && games[game.id].deadline(game.state);
    if (due?.key === this.timerKey) return;
    clearTimeout(this.timer);
    this.timerKey = due?.key;
    if (due) this.timer = setTimeout(() => this.data.game && this.setGame(due.then(this.data.game.state, this.random)), due.ms);
  }

  changed() {
    this.watchClock();
    for (const [connId, conn] of this.conns) {
      if (conn.playerId) this.send(connId, { t: 'room', you: conn.playerId, room: this.snapshot(conn.playerId) });
      else if (conn.token) this.send(connId, this.info());
    }
    this.onChange(this.snapshot());
  }
}
