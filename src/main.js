import '@fontsource/lilita-one/latin-400.css';
import '@fontsource-variable/nunito/wght.css';
import '@fontsource/bangers/latin-400.css';
import '@fontsource/cinzel/latin-700.css';
import '@fontsource/cinzel/latin-800.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/abril-fatface/latin-400.css';
import '@fontsource-variable/source-serif-4/wght.css';
import '@fontsource/goudy-bookletter-1911/latin-400.css';
import '@fontsource/eb-garamond/latin-600.css';
import '@fontsource/eb-garamond/latin-600-italic.css';
import '@fontsource/tilt-neon/latin-400.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import './style.css';
import './pop.css';
import './pub.css';
import './cards.css';
import './wall.css';
import './neon.css';
import './plain.css';
import { html, nothing, render } from 'lit-html';
import { unsafeHTML } from 'lit-html/directives/unsafe-html.js';
import { games } from './games/index.js';
import { pigSVG } from './art/pigs.js';
import { comicLogo, FULL_JAM } from './art/comic-logo.js';
import { cover, sampleOf } from './art/covers.js';
import { missing } from './baseline.js';
import { LENGTHS } from './lengths.js';
import { HostRoom } from './net/host-room.js';
import { guestTransport, hostTransport, isCode, newCode } from './net/transport.js';
import { cleanIcon, cleanName, cleanPub, COLOURS, ICONS, MAX_PLAYERS } from './profile.js';
import { DEFAULT_THEME, showTheme, startThemes, themeFor, themeName, THEMES } from './themes.js';
import { lightPage } from './ui/backdrop.js';
import { iconArt } from './ui/badges.js';
import { look } from './ui/look.js';
import { backButton, carousel, heading, people, pubSign, qr, topBar, tossPicker } from './ui/parts.js';
import { hideSplash } from './ui/splash.js';
import { shakeControl } from './ui/shake.js';
import { swayPage } from './ui/sway.js';

const NAME = 'Scan ’N Jam';
const PUB_IDEAS = [
  'The Thirsty Trotter', 'The Muddy Snout', 'The Crooked Tail', 'The Snug Sty', 'The Flying Pig',
  'The Truffle Arms', 'The Whole Hog', 'The Dizzy Sow', 'The Lucky Rasher', 'The Pig & Puddle',
];
const ROOM_LIFE_MS = 6 * 60 * 60 * 1000;

// ---- things remembered on this phone ----
const load = (key) => { try { return JSON.parse(localStorage.getItem(`scanjam.${key}`)); } catch { return null; } };
const store = (key, value) => localStorage.setItem(`scanjam.${key}`, JSON.stringify(value));
const forget = (key) => localStorage.removeItem(`scanjam.${key}`);

let token = load('token');
if (!token) store('token', token = [...crypto.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, '0')).join(''));
const random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const savedRoom = () => { const s = load('host'); return s?.v === 3 && Date.now() - s.at < ROOM_LIFE_MS ? s.room : null; };

// ---- app state ----
const app = {
  view: 'home', // home | code | profile | room | ended
  role: null, // host | guest
  code: null,
  room: null,
  me: null,
  status: null, // connection status from the transport
  routes: null, // host only: which ways in are working, { direct, relay }
  detail: '', // guest only: the route in use, or why it failed, to help work out problems
  info: null, // guest only: colours taken, room full
  joining: false,
  browse: null, // host only: looking through the games before enough people are in, { screen, choice }. Only on this phone
  ended: null,
  form: { name: load('profile')?.name ?? '', colour: load('profile')?.colour ?? 0, icon: cleanIcon(load('profile')?.icon), pub: load('pub') ?? PUB_IDEAS[Math.floor(Math.random() * PUB_IDEAS.length)], code: '' },
};
let host = null;
let net = null;

const set = (changes) => { Object.assign(app, changes); draw(); };
const setHash = (h) => history.replaceState(null, '', h ? `#${h}` : location.pathname + location.search);
const joinLink = () => `${location.origin}${location.pathname}${location.search}#${app.code}`;

function goHome() {
  hideSplash();
  net?.stop();
  net = host = null;
  setHash('');
  document.querySelector('dialog')?.close();
  set({ view: 'home', role: null, code: null, room: null, me: null, status: null, info: null, joining: false, browse: null });
}

function end(title, text) {
  goHome();
  set({ view: 'ended', ended: { title, text } });
}

// ---- hosting ----
function openRoom(saved) {
  const code = saved?.code ?? newCode();
  net?.stop();
  host = new HostRoom({
    code, saved, random, pub: app.form.pub, look: load('look') ?? DEFAULT_THEME,
    profile: app.form,
    send: (id, msg) => net?.send(id, msg),
    close: (id) => net?.close(id),
    onChange: (room) => { store('host', { v: 3, at: Date.now(), room: host.save() }); set({ room }); },
  });
  net = hostTransport(code, {
    onStatus(status, routes) {
      // A code already in use is only a problem for a new room. A restored one is usually our own
      // old connection that hasn't timed out yet, and the transport keeps trying.
      if (status === 'taken' && !saved) return openRoom();
      set({ status: status === 'open' ? 'open' : 'offline', routes });
    },
    onMessage: (id, msg) => host?.receive(id, msg),
    onGone: (id) => host?.disconnected(id),
  });
  setHash('host');
  Object.assign(app, { view: 'room', role: 'host', code, me: host.data.hostId, status: 'connecting' });
  host.changed();
}

function closeRoom() {
  if (!confirm(`Call time and close ${app.room.pub} for everyone?`)) return;
  host.closeRoom();
  forget('host');
  goHome();
}

// ---- joining ----
function joinRoom(code) {
  net?.stop();
  setHash(code);
  Object.assign(app, { view: 'profile', role: 'guest', code, info: null, room: null, joining: false });
  net = guestTransport(code, {
    onStatus(status, detail = '') {
      if (status === 'open') net.send({ t: 'hello', token });
      if (status !== 'open') app.joining = false;
      set({ status, detail });
    },
    onMessage(msg) {
      if (msg.t === 'info') {
        const free = COLOURS.map((_, i) => i).filter((i) => !msg.taken.includes(i));
        if (!free.includes(app.form.colour) && free.length) app.form.colour = free[0];
        set({ info: msg, joining: app.joining && !msg.full });
      } else if (msg.t === 'room') set({ view: 'room', room: msg.room, me: msg.you, joining: false });
      else if (msg.t === 'removed') end('You’re out', `The host took you out of ${pubName()}. Scan the code to come back in.`);
      else if (msg.t === 'closed') end('Time, please!', `${pubName()} has closed. Thanks for playing.`);
      else if (msg.t === 'replaced') end('Playing somewhere else', `${pubName()} is open in another tab on this phone.`);
    },
  });
}

const pubName = () => app.room?.pub ?? app.info?.pub ?? 'The pub';

function leaveRoom() {
  if (!confirm(`Leave ${pubName()}?`)) return;
  net.send({ t: 'bye' });
  goHome();
}

function submitProfile(e) {
  e.preventDefault();
  app.form.name = cleanName(app.form.name);
  app.form.pub = cleanPub(app.form.pub);
  if (!app.form.name || !app.form.pub) return;
  store('profile', { name: app.form.name, colour: app.form.colour, icon: app.form.icon });
  if (app.role === 'host') {
    store('pub', app.form.pub);
    openRoom();
  }
  else {
    net.send({ t: 'join', name: app.form.name, colour: app.form.colour, icon: app.form.icon });
    set({ joining: true });
  }
}

const command = (name, ...args) => host?.[name](...args);

// While the host waits for people, they can look through the games. Their phone goes ahead alone, and everyone
// else's stays in the lobby, with the code to scan, until a game is chosen.
const browsing = {
  showLobby: () => set({ browse: null }),
  showGames: () => set({ browse: { screen: 'pick', choice: null } }),
  showModes(game) {
    const { modes } = games[game];
    set({ browse: modes.length === 1 ? { screen: 'rules', choice: { game, mode: modes[0].id } } : { screen: 'modes', choice: { game, mode: null } } });
  },
  showRules: (mode) => set({ browse: { screen: 'rules', choice: { ...app.browse.choice, mode } } }),
  startGame() { // enough people are in now, so everyone sees the rules
    const { game, mode } = app.browse.choice;
    app.browse = null;
    command('showModes', game);
    command('showRules', mode);
  },
};
/** Moves between the lobby, the games and their rules: on every phone, or just this one while browsing. */
const go = (name, ...args) => (app.browse ? browsing[name](...args) : command(name, ...args));
/** What this phone shows of the room. */
const shown = () => ({ ...app.room, ...app.browse });
const act = (action, at) => (app.role === 'host' ? host.act(app.me, action, at) : net.send({ t: 'act', action, at }));
const removePlayer = (p) => { if (confirm(`Take ${p.name} out of the pub?`)) host.removePlayer(p.id); };

// ---- tap or shake ----
// A game marks the button that a shake presses with data-shake.
const shake = shakeControl({
  wanted: load('shake') === true,
  onChange: () => app.view === 'room' && draw(),
  onShake() {
    const button = document.querySelector('[data-shake]:not(:disabled)');
    if (!button || document.querySelector('dialog[open]')) return;
    navigator.vibrate?.(60);
    button.click();
  },
});
const chooseToss = (shaking) => {
  store('shake', shaking);
  if (shaking) shake.on();
  else shake.off();
};
const picker = (where) => tossPicker(shake, chooseToss, where);

// ---- screens ----
const pigArt = (pose, cls = '') => html`<div class="pig ${cls}">${unsafeHTML(pigSVG(pose))}</div>`;

// A surprise for anyone who taps the pig: the first tap covers it, and every tap fills more of the name. It's clean again next time they're home.
const pourJam = ({ currentTarget: pig }) => {
  const stage = pig.parentElement, taps = Number(stage.dataset.taps ?? 0) + 1;
  stage.dataset.taps = taps;
  stage.style.setProperty('--full', taps / FULL_JAM);
  pig.disabled = taps >= FULL_JAM;
};
// Pop art's name and pig are one picture in layers that move. Every other style has its own pig over the name.
const movingLogo = () => {
  const { squares, ...front } = comicLogo(NAME);
  return html`<div class="behind" aria-hidden="true"><i class="rays"></i><div data-layer="squares">${unsafeHTML(squares)}</div></div>
    <div class="grow"></div><h1 class="unseen">${NAME}</h1>
    <div class="stage">${Object.entries(front).map(([name, art]) => html`<div data-layer=${name} aria-hidden="true">${unsafeHTML(art)}</div>`)}
      <button class="poke" aria-label="Pour jam on the pig" @click=${pourJam}></button></div>`;
};

const homeScreen = () => {
  const saved = savedRoom();
  const moving = look() === 'pop';
  return html`<main class="screen yellow ${moving ? 'home' : ''}">
    ${moving ? movingLogo() : html`<div class="grow"></div>${pigArt('feet', 'hero')}${heading(NAME, 'logo')}`}
    <p class="centre lead">Phones out, pub’s open, pigs on the loose.</p>
    <div class="grow"></div>
    ${saved ? html`<button class="btn" @click=${() => openRoom(saved)}>Back to ${saved.pub}</button>` : nothing}
    <button class="btn ${saved ? 'light' : ''}" @click=${() => { setHash('new'); set({ view: 'profile', role: 'host' }); }}>Open a pub</button>
    <button class="btn light" @click=${() => set({ view: 'code' })}>Join a pub</button>
    <p class="centre small">Joining? Point your camera at the QR code on your friend’s phone.</p>
  </main>`;
};

const codeScreen = () => html`<main class="screen yellow">
  ${topBar('Join a pub', backButton('Back', goHome))}
  ${heading('Enter the code')}
  <form @submit=${(e) => { e.preventDefault(); if (isCode(app.form.code)) joinRoom(app.form.code); }}>
    <label for="code">The four characters under the QR code</label>
    <input id="code" class="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" autofocus
      .value=${app.form.code} @input=${(e) => { app.form.code = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); draw(); }}>
    <div class="grow"></div>${pigArt('nose', 'side')}
    <button class="btn" ?disabled=${!isCode(app.form.code)}>Find the pub</button>
  </form></main>`;

// Always two lines, however long the names are, so the form below stays put when they arrive.
const joinTitle = ({ host: name, pub }) => html`<h1 class="title join" style="--chars:${Math.max(name.length + 5, pub.length + 2)}">Join ${name} <span>@ ${pub}</span></h1>`;

const profileScreen = () => {
  const guest = app.role === 'guest';
  const taken = guest ? app.info?.taken ?? [] : [];
  if (guest && (['notfound', 'noservice', 'blocked'].includes(app.status) || app.info?.full)) {
    const [title, text] = app.info?.full
      ? ['Pub’s full', `All ${MAX_PLAYERS} stools at ${app.info.pub} are taken.`]
      : app.status === 'notfound'
        ? ['No pub there', `Can’t find a pub with the code ${app.code}. Check the code, and that the host’s phone is on and showing the game.`]
        : app.status === 'noservice'
          ? ['Can’t get online', 'This phone can’t reach the service that finds pubs. Check its internet connection, then try again.']
          : ['Can’t connect', 'We tried connecting directly and through a relay, and neither got through. Put both phones on the same home Wi-Fi or one phone’s hotspot, then try again.'];
    return html`<main class="screen yellow">${topBar(`Code ${app.code}`, backButton('Back', goHome))}
      ${heading(title)}<p class="lead" role="status">${text}</p>
      ${app.detail ? html`<p class="small centre">Details: ${app.detail}</p>` : nothing}<div class="grow"></div>${pigArt('back', 'side')}
      <button class="btn" @click=${() => joinRoom(app.code)}>Try again</button></main>`;
  }
  const waiting = guest && (!app.info || app.joining || app.status !== 'open');
  return html`<main class="screen yellow">
    ${topBar(guest ? `Code ${app.code}` : 'New pub', backButton('Back', goHome))}
    ${guest && app.info ? joinTitle(app.info) : heading(guest ? 'Finding the pub…' : 'Open your pub', guest ? 'title join' : 'title')}
    <form @submit=${submitProfile}>
      <label for="name">Your name</label>
      <input id="name" maxlength="12" autocomplete="given-name" .value=${app.form.name}
        @input=${(e) => { app.form.name = e.target.value; draw(); }}>
      ${guest ? nothing : html`<label for="pub">Name your pub</label>
        <input id="pub" class="long" maxlength="24" autocomplete="off" .value=${app.form.pub}
          @input=${(e) => { app.form.pub = e.target.value; draw(); }}>`}
      <fieldset><legend>Your colour</legend><div class="swatches">${COLOURS.map(([label, hex], i) => html`
        <label class=${taken.includes(i) ? 'taken' : ''}><input type="radio" name="colour" aria-label="${label}${taken.includes(i) ? ', taken' : ''}"
          .checked=${app.form.colour === i} ?disabled=${taken.includes(i)} @change=${() => { app.form.colour = i; draw(); }}>
          <i style="background:${hex}"></i></label>`)}</div></fieldset>
      <fieldset><legend>Your icon</legend><div class="swatches icons">${ICONS.map((label, i) => html`
        <label><input type="radio" name="icon" aria-label=${label} .checked=${app.form.icon === i} @change=${() => { app.form.icon = i; draw(); }}>
          <i class="dot" style="background:${COLOURS[app.form.colour][1]}">${iconArt(i) || app.form.name.trim()[0] || 'A'}</i></label>`)}</div></fieldset>
      <div class="grow"></div>
      <div class="actions"><button class="btn" ?disabled=${waiting || !cleanName(app.form.name) || (!guest && !cleanPub(app.form.pub))}>${guest
        ? app.joining ? 'Joining…' : waiting ? 'Finding the pub…' : 'Go in' : 'Open the doors'}</button></div>
    </form></main>`;
};

// The host's connection test: which ways in are open for guests right now.
const routeCheck = () => (app.routes && app.status === 'open' ? html`<p class="centre small routes">
  ${[['Direct', app.routes.direct], ['Relay', app.routes.relay]].map(([label, up]) => html`<span>${label} ${up ? 'ready' : 'not ready'}</span>`)}</p>` : nothing);

// How long to play. The score depends on how many are in, so it changes as people arrive.
const lengthPicker = (online) => {
  const at = LENGTHS.findIndex((l) => l.id === app.room.length);
  const go = (step) => LENGTHS[at + step] && command('setLength', LENGTHS[at + step].id);
  return carousel({
    label: 'Game length', at, count: LENGTHS.length, go,
    slide: html`<b>${LENGTHS[at].name}</b><span>${lengthNote(online)}</span>`,
  });
};
// With one game we can say what the length means. With several it depends on the game, so its own cards say.
const lengthNote = (online) => {
  const { note } = LENGTHS.find((l) => l.id === app.room.length);
  const [game, another] = Object.values(games);
  if (another) return note;
  const tag = game.tag(game.settings(game.modes[0].id, app.room.length, online));
  return `${note}, ${tag[0].toLowerCase()}${tag.slice(1)}`;
};

// Pictures of each style, on the page where the host picks one.
const themeDialog = () => {
  const close = () => document.querySelector('dialog').close();
  return html`<dialog class="screen white" aria-label="Pick a style">
    ${topBar(app.room.pub, backButton('Back to the lobby', close))}
    ${heading('Pick a style')}
    <p>It changes every phone in the pub.</p>
    <div class="themes" role="radiogroup" aria-label="Style">${THEMES.map((t) => html`
      <button class="card" role="radio" aria-checked=${app.room.look === t.id ? 'true' : 'false'}
        @click=${() => { store('look', t.id); command('setLook', t.id); }}>
        <span class="peek ${t.id}">${sampleOf(t.id)}</span>
        <span><h2>${t.name}${t.hd ? html` <em class="hd" role="img" aria-label="for newer phones">HD</em>` : nothing}</h2><p>${t.note}</p></span><i class="tick" aria-hidden="true"></i></button>`)}</div>
    <div class="grow"></div>
    <div class="actions"><button class="btn" @click=${close}>Done</button></div>
  </dialog>`;
};

const lobbyScreen = (players, isHost) => {
  const online = players.filter((p) => p.online).length;
  const left = MAX_PLAYERS - players.length;
  const hostName = players.find((p) => p.id === app.room.hostId)?.name;
  return html`<main class="screen yellow">
    ${topBar(isHost ? 'Your pub' : `${hostName}’s pub`, backButton(isHost ? 'Close the pub' : 'Leave the pub', isHost ? closeRoom : leaveRoom),
      isHost ? html`<button class="style" @click=${() => document.querySelector('dialog').showModal()}>Style</button>` : null)}
    ${pubSign(app.room.pub)}
    <div class="card invite">${isHost && app.status === 'connecting' ? html`<div class="qr wait">Opening…</div>` : qr(joinLink())}
      <div><span>Scan to come in, or enter code</span><b>${app.code}</b></div></div>
    <div class="crowd"><div class="count" role="status"><h2>${players.length} in the pub</h2>
      <span>${left ? `${left} ${left === 1 ? 'stool' : 'stools'} free` : 'Full house'}</span></div>
    ${people(players, app.me, isHost ? removePlayer : null)}</div>
    ${isHost ? routeCheck() : nothing}
    <div class="grow"></div>
    ${isHost ? html`<div class="actions">${lengthPicker(online)}<button class="btn" @click=${online < 2 ? browsing.showGames : () => command('showGames')}>${online < 2 ? 'Browse the games' : 'Choose a game'}</button>
      <p class="centre small" role="status">${app.status === 'offline'
        ? 'Can’t reach the connection service. New players can’t join until it’s back.'
        : online < 2 ? 'Have a look while people come in.' : 'Keep this phone open. It runs the pub.'}</p></div>`
    : html`<p class="centre">Waiting for ${hostName} to choose a game.</p>
      <p class="centre small">${lengthNote(online)}</p>
      <p class="centre small">Connected ${app.detail === 'relay' ? 'through the relay' : 'directly'}.</p>`}
  </main>${isHost ? themeDialog() : nothing}`;
};

/** Why a game can't start with this many people, or null if it can. */
const wrongSize = (game, online) => (online < game.min ? `Needs ${game.min} players` : online > game.max ? `For up to ${game.max} players` : null);

/** Who's in so far, for a host who has wandered off to look at the games. */
const stillIn = (online) => html`<p class="centre" role="status">${online} in the pub. Code: <b>${app.code}</b></p>`;

const pickScreen = (players, isHost) => {
  const online = players.filter((p) => p.online).length;
  const hostName = players.find((p) => p.id === app.room.hostId)?.name;
  const list = Object.values(games);
  const several = list.length > 1;
  const choose = (game) => () => go('showModes', game.id);
  const about = (game) => html`${cover(game)}<h2>${game.name}</h2><p>${game.blurb}</p>
    <ul class="tags"><li>${game.min}–${game.max} players</li>${game.tags.map((t) => html`<li>${t}</li>`)}
    ${game.themes.includes(app.room.look) ? nothing : html`<li>${themeName(game.themes[0])} style</li>`}</ul>`;
  // One game gets a poster. Several become a list of cards, each one a button.
  const card = (game) => {
    const wrong = wrongSize(game, online);
    if (several && isHost) {
      return html`<button class="game" data-suit=${game.suit ?? 'spade'} data-letter=${game.name[0]} style="--card:${game.colour}" aria-label="${app.browse ? 'Look at' : 'Choose'} ${game.name}" ?disabled=${wrong !== null && !app.browse} @click=${choose(game)}>
        ${about(game)}${wrong ? html`<span class="tag">${wrong}</span>` : nothing}</button>`;
    }
    return html`<section class="game" data-suit=${game.suit ?? 'spade'} data-letter=${game.name[0]} style="--card:${game.colour}">${about(game)}
      ${isHost ? html`<button class="btn" ?disabled=${wrong !== null && !app.browse} @click=${choose(game)}>${app.browse ? 'Look' : wrong ?? 'Choose'}</button>` : nothing}</section>`;
  };
  return html`<main class="screen yellow">
    ${topBar(app.room.pub, isHost ? backButton('Back to the lobby', () => go('showLobby')) : backButton('Leave the pub', leaveRoom))}
    ${heading(app.browse ? 'Have a look' : 'Pick a game')}
    ${app.browse ? stillIn(online) : nothing}
    <div class="games ${several ? 'several' : ''}">${list.map(card)}</div>
    ${several ? nothing : html`<div class="soon">More games will land here</div>`}
    <div class="grow"></div>
    <p class="centre small">${app.browse ? 'Only you can see this. Tap a game for its rules.' : isHost ? 'Only you can pick. Everyone else sees this screen and waits.' : `${hostName} is picking.`}</p>
  </main>`;
};

const styleNote = (game) => (game.themes.includes(app.room.look) ? nothing
  : html`<p class="card note">${game.name} doesn’t come in ${themeName(app.room.look)}, so every phone changes to ${themeName(game.themes[0])} for this game. Your pub’s style comes back afterwards.</p>`);

const modesScreen = (players, isHost) => {
  const game = games[shown().choice.game];
  const hostName = players.find((p) => p.id === app.room.hostId)?.name;
  const online = players.filter((p) => p.online).length;
  const card = (m) => html`<h2>${m.name}</h2><span class="tag">${game.tag(game.settings(m.id, app.room.length, online))}</span><p>${m.blurb}</p>`;
  return html`<main class="screen yellow">
    ${topBar(app.room.pub, isHost ? backButton('Back to games', () => go('showGames')) : backButton('Leave the pub', leaveRoom))}
    ${heading(app.browse ? game.name : isHost ? 'Which game type?' : game.name)}
    ${styleNote(game)}
    <ul class="modes">${game.modes.map((m) => html`<li>${isHost
      ? html`<button class="card" @click=${() => go('showRules', m.id)}>${card(m)}</button>`
      : html`<div class="card">${card(m)}</div>`}</li>`)}</ul>
    <div class="grow"></div>
    <p class="centre small">${isHost ? 'Tap one to see its rules before you start.' : `${hostName} is choosing.`}</p>
  </main>`;
};

const rulesScreen = (players, isHost) => {
  const { game: id, mode } = shown().choice;
  const game = games[id];
  const online = players.filter((p) => p.online).length;
  const wrong = wrongSize(game, online);
  const hostName = players.find((p) => p.id === app.room.hostId)?.name;
  return html`<main class="screen white">
    ${topBar(app.room.pub, isHost ? (game.modes.length > 1 ? backButton('Back to game types', () => go('showModes', id)) : backButton('Back to games', () => go('showGames'))) : backButton('Leave the pub', leaveRoom))}
    ${game.modes.length > 1 ? nothing : styleNote(game)}
    ${game.guide(mode, game.settings(mode, app.room.length, online))}
    <div class="grow"></div>
    <div class="actions">${isHost
      ? html`<button class="btn" ?disabled=${wrong !== null} @click=${() => go('startGame')}>
          ${wrong ?? (app.browse ? 'Choose this game' : 'Start the game')}</button>`
      : html`<p class="centre">Have a read. ${hostName} will start the game.</p>`}</div>
  </main>`;
};

const guideDialog = () => {
  const { game } = app.room;
  const close = () => document.querySelector('dialog').close();
  const andClose = (fn) => () => { close(); fn(); };
  const over = game.state.phase === 'over';
  return html`<dialog class="screen white" aria-label="How to play">
    ${topBar(games[game.id].name, backButton('Back to the game', close))}
    ${games[game.id].guide(game.state.mode, game.state)}
    ${games[game.id].shakes ? picker('guide') : nothing}
    <div class="grow"></div>
    <div class="actions"><button class="btn" @click=${close}>Got it</button></div>
    ${over ? nothing : html`<div class="links">${app.role === 'host'
      ? html`<button @click=${andClose(() => command('skipTurn'))}>Skip this turn</button>
        <button @click=${andClose(() => confirm('End this game for everyone?') && command('showGames'))}>End game</button>`
      : html`<button @click=${andClose(leaveRoom)}>Leave the pub</button>`}</div>`}
  </dialog>`;
};

const gameScreen = (players, isHost) => {
  const { id, state } = app.room.game;
  const waitingFor = isHost && state.phase !== 'over' ? games[id].waitingOn(state) : [];
  const gone = players.find((p) => waitingFor.includes(p.id) && !p.online);
  return html`${games[id].view({
    state, me: app.me, pub: app.room.pub, players, isHost, act, command, redraw: draw,
    shaking: shake.status === 'on', tossPicker: () => picker('turn'),
    openGuide: () => document.querySelector('dialog').showModal(),
  })}${guideDialog()}
  ${gone ? html`<div class="notice" role="alert"><p>${gone.name} has dropped out. They can come back by opening the page again.</p>
    <div class="links"><button @click=${() => command('skipTurn')}>Skip turn</button>
    <button @click=${() => removePlayer(gone)}>Remove</button></div></div>` : nothing}`;
};

const connectionNotice = () => {
  if (app.view !== 'room') return nothing;
  if (app.role === 'guest' && app.status !== 'open') {
    return html`<div class="notice" role="alert"><p>Lost the host’s phone. Trying to get back in…</p>
      <div class="links"><button @click=${leaveRoom}>Leave the pub</button></div></div>`;
  }
  return nothing;
};

// A browser too old for the baseline. Better to say so than to half work.
let tryAnyway = false;
const lacking = missing();
const tooOldScreen = () => html`<main class="screen yellow"><div class="grow"></div>${heading('Update needed', 'centre')}
  <p class="centre lead">This browser is too old for ${NAME}. Update your phone, or open this page in the latest Chrome or Safari.</p>
  <p class="centre small">Missing: ${lacking.join(', ')}.</p>
  <div class="grow"></div><button class="btn light" @click=${() => { tryAnyway = true; start(); }}>Try anyway</button></main>`;

const screen = () => {
  if (lacking.length && !tryAnyway) return tooOldScreen();
  if (app.view === 'code') return codeScreen();
  if (app.view === 'profile') return profileScreen();
  if (app.view === 'ended') {
    return html`<main class="screen yellow"><div class="grow"></div>${pigArt('sideSpot', 'hero')}
      ${heading(app.ended.title, 'centre')}<p class="centre lead">${app.ended.text}</p>
      <div class="grow"></div><button class="btn" @click=${goHome}>Home</button></main>`;
  }
  if (app.view !== 'room') return homeScreen();
  const isHost = app.role === 'host';
  const players = app.room.players.map((p) => ({ ...p, hex: COLOURS[p.colour][1] }));
  const by = { lobby: lobbyScreen, pick: pickScreen, modes: modesScreen, rules: rulesScreen, game: gameScreen }[shown().screen];
  return by(players, isHost);
};

let lastScreen = '';
function draw() {
  const now = [app.view, shown().screen, app.browse?.choice?.game, app.room?.game?.state.phase, app.room?.game?.state.turn].join();
  if (now !== lastScreen) scrollTo(0, 0);
  lastScreen = now;
  // The host chooses the look for the whole pub. Outside one, use this phone's last choice. That
  // includes the join form: restyling it when the pub is found would move it under someone's finger.
  const inGame = app.room && ['modes', 'rules', 'game'].includes(shown().screen) && games[shown().choice?.game];
  showTheme(themeFor(app.room?.look ?? load('look'), inGame), inGame || undefined);
  render(html`${screen()}${connectionNotice()}`, document.getElementById('app'));
  const bg = document.querySelector('main.screen');
  if (bg) {
    const css = getComputedStyle(bg), colour = css.getPropertyValue('--behind') || css.backgroundColor; // --behind: this style puts its own picture behind a clear page
    document.body.style.background = colour;
    document.querySelector('meta[name=theme-color]').content = colour;
  }
  lightPage();
  swayPage();
  keepAwake();
}

// ---- keep the screen on while in a room ----
let lock = null;
async function keepAwake() {
  const want = app.view === 'room' && document.visibilityState === 'visible';
  if (!want) { const old = lock; lock = null; if (old?.release) old.release(); return; }
  if (lock || !navigator.wakeLock) return;
  lock = {}; // asking
  try {
    const got = await navigator.wakeLock.request('screen');
    lock = got;
    got.addEventListener('release', () => { if (lock === got) lock = null; });
  } catch { setTimeout(() => { lock = null; }, 10000); } // refused, for example on low battery
}
document.addEventListener('visibilitychange', keepAwake);

// ---- start: a QR link joins, a reloaded host page restores its room ----
function start() {
  if (lacking.length && !tryAnyway) return draw();
  const hash = location.hash.slice(1);
  const saved = savedRoom();
  if (hash === 'host' && saved) openRoom(saved);
  else if (isCode(hash.toUpperCase())) joinRoom(hash.toUpperCase());
  else { setHash(''); draw(); }
}
window.addEventListener('hashchange', () => {
  const code = location.hash.slice(1).toUpperCase();
  if (isCode(code) && code !== app.code) joinRoom(code);
});
startThemes();
start();
