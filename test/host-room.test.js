import { describe, expect, it, vi } from 'vitest';

vi.stubGlobal('matchMedia', () => ({ matches: false })); // the screens ask about motion as they load
vi.stubGlobal('location', { search: '?sample' }); // the sample is the only game with one type
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
const { HostRoom } = await import('../src/net/host-room.js');
const { MAX_PLAYERS } = await import('../src/profile.js');

const tokenFor = (name) => name.padEnd(16, '-');
function setup(saved) {
  const sent = [];
  const room = new HostRoom({
    code: 'K7PQ', pub: '  The  White Swan ', saved, profile: { name: 'Sam', colour: 0 }, random: () => 0.7,
    send: (id, msg) => sent.push([id, msg]), close: vi.fn(), onChange: vi.fn(),
  });
  const last = (id) => sent.filter(([to]) => to === id).at(-1)?.[1];
  const join = (id, name = id, colour = 0) => {
    room.receive(id, { t: 'hello', token: tokenFor(id) });
    room.receive(id, { t: 'join', name, colour });
  };
  return { room, sent, last, join };
}
const play = (room, mode = 'classic') => { room.showModes('hogwash'); room.showRules(mode); room.startGame(); };
const names = (room) => room.data.players.map((p) => p.name);

describe('joining', () => {
  it('seats a guest and fixes clashing names and colours', () => {
    const { room, last, join } = setup();
    join('g1', '  sam ', 0);
    expect(names(room)).toEqual(['Sam', 'sam 2']);
    expect(room.data.players[1].colour).toBe(1);
    expect(last('g1')).toMatchObject({ t: 'room', you: 'p2' });
  });
  it('keeps the icon someone picked, or falls back to their initial', () => {
    const { room, join, last } = setup();
    join('g1');
    room.receive('g2', { t: 'hello', token: tokenFor('g2') });
    room.receive('g2', { t: 'join', name: 'Tom', colour: 3, icon: 2 });
    room.receive('g3', { t: 'hello', token: tokenFor('g3') });
    room.receive('g3', { t: 'join', name: 'Jo', colour: 4, icon: 'constructor' });
    expect(last('g1').room.players.map((p) => p.icon)).toEqual([0, 0, 2, 0]);
  });
  it('tells people whose pub it is before they join', () => {
    const { room, last } = setup();
    room.receive('g1', { t: 'hello', token: tokenFor('g1') });
    expect(last('g1')).toMatchObject({ t: 'info', host: 'Sam', pub: 'The White Swan' });
  });
  it('never sends rejoin tokens to anyone', () => {
    const { sent, join } = setup();
    join('g1');
    join('g2');
    expect(JSON.stringify(sent)).not.toContain(tokenFor('g1'));
  });
  it('turns people away when full', () => {
    const { room, last, join } = setup();
    for (let i = 1; i < MAX_PLAYERS; i++) join(`g${i}`);
    join('late');
    expect(room.data.players).toHaveLength(MAX_PLAYERS);
    expect(last('late')).toMatchObject({ t: 'info', full: true });
  });
  it('ignores junk', () => {
    const { room } = setup();
    for (const m of [null, 'x', {}, { t: 'join', name: 'x' }, { t: 'hello', token: 5 }, { t: 'act', action: 'roll', at: 0 }]) room.receive('bad', m);
    expect(names(room)).toEqual(['Sam']);
  });
});

describe('dropping out and coming back', () => {
  it('keeps the seat, and the newest page wins', () => {
    const { room, join, last } = setup();
    join('g1', 'Mia');
    room.disconnected('g1');
    expect(room.data.players[1].online).toBe(false);
    room.receive('g1b', { t: 'hello', token: tokenFor('g1') });
    expect(room.data.players).toHaveLength(2);
    expect(room.data.players[1].online).toBe(true);
    room.receive('g1c', { t: 'hello', token: tokenFor('g1') });
    expect(last('g1b')).toEqual({ t: 'replaced' });
    room.disconnected('g1b');
    expect(room.data.players[1].online).toBe(true);
  });
  it('restores a saved room with the game in progress', () => {
    const { room, join } = setup();
    join('g1', 'Mia');
    play(room);
    room.act('p1', 'roll', 0);
    const again = setup(JSON.parse(JSON.stringify(room.save())));
    expect(again.room.data.game.state.pot).toBe(20);
    again.room.receive('new', { t: 'hello', token: tokenFor('g1') });
    expect(again.last('new')).toMatchObject({ t: 'room', you: 'p2' });
  });
});

describe('playing', () => {
  it('needs two online players', () => {
    const { room, join } = setup();
    play(room);
    expect(room.data.game).toBeNull();
    join('g1');
    room.disconnected('g1');
    play(room);
    expect(room.data.game).toBeNull();
  });
  it('won’t start a game with too many people, and goes back to the games to pick another', () => {
    const { room, join } = setup();
    for (const id of ['a', 'b', 'c', 'd']) join(id);
    room.showModes('liars-dice');
    expect(room.data).toMatchObject({ screen: 'rules', choice: { mode: 'classic' } }); // it has one type
    room.startGame();
    expect(room.data.game.state.order).toHaveLength(5);
    join('e');
    room.startGame(); // play again
    expect(room.data).toMatchObject({ screen: 'pick', game: null });
  });
  it('only lets a guest act as themselves, on their turn', () => {
    const { room, join } = setup();
    join('g1');
    play(room);
    room.receive('g1', { t: 'act', action: 'roll', at: 0 });
    expect(room.data.game.state.rollId).toBe(0);
    room.act('p1', 'roll', 0);
    room.act('p1', 'bank', 1);
    room.receive('g1', { t: 'act', action: 'roll', at: 1 });
    expect(room.data.game.state).toMatchObject({ rollId: 2, pot: 20, turn: 1, scores: { p1: 20 } });
  });
  it('shows everyone the choice, and plays again with the same type', () => {
    const { room, join, last } = setup();
    join('g1');
    room.showModes('nope');
    room.startGame();
    expect(room.data.screen).toBe('lobby');
    room.showModes('hogwash');
    room.showRules('nope');
    expect(room.data.screen).toBe('modes');
    room.showRules('wild');
    expect(last('g1').room).toMatchObject({ screen: 'rules', choice: { game: 'hogwash', mode: 'wild' } });
    room.startGame();
    room.startGame();
    expect(room.data.game.state).toMatchObject({ mode: 'wild', rollId: 0, order: ['p2', 'p1'] });
  });
  it('goes straight to the rules of a game with only one type', () => {
    const { room, join, last } = setup();
    join('g1');
    join('g2'); // it needs three
    room.showModes('sample');
    expect(last('g1').room).toMatchObject({ screen: 'rules', choice: { game: 'sample', mode: 'classic' } });
    room.startGame();
    expect(last('g1').room.game).toMatchObject({ id: 'sample', state: { phase: 'picking', round: 1 } });
  });
  it('never sends the second pig before it is tossed', () => {
    const { room, join, last } = setup();
    join('g1');
    play(room);
    room.data.game.state = { ...room.data.game.state, phase: 'half', first: 'back', held: { pigs: ['back', 'nose'] } };
    room.changed();
    expect(last('g1').room.game.state).toMatchObject({ phase: 'half', first: 'back' });
    expect(JSON.stringify(last('g1'))).not.toContain('nose');
  });
  it('plays to the length the host picked, for the players who are there', () => {
    const { room, join, last } = setup();
    join('g1');
    room.setLength('constructor');
    expect(last('g1').room.length).toBe('medium');
    room.setLength('long');
    expect(last('g1').room.length).toBe('long');
    play(room);
    expect(room.data.game.state.target).toBe(150);
  });
  it('keeps bets secret, and closes them by itself', () => {
    vi.useFakeTimers();
    try {
      const { room, join, last } = setup();
      join('g1');
      join('g2');
      play(room, 'scratchings');
      room.act('p1', 'toss', 0);
      room.receive('g1', { t: 'act', action: 'bet:back:pint', at: 1 });
      expect(last('g1').room.game.state.bets.p2).toEqual({ on: 'back', stake: 4, free: false });
      expect(last('g2').room.game.state.bets).toEqual({ p2: 'in', p3: null });
      expect(room.onChange.mock.lastCall[0].game.state.bets).toEqual({ p2: 'in', p3: null });
      vi.advanceTimersByTime(14_000);
      expect(room.data.game.state.phase).toBe('betting');
      vi.advanceTimersByTime(1_100);
      expect(last('g2').room.game.state.phase).toBe('half');
    } finally { vi.useRealTimers(); }
  });
  it('never sends the deck, or anyone’s choice, in One More Round', () => {
    vi.useFakeTimers();
    const { room, join, sent, last } = setup();
    join('g1', 'Mia');
    join('g2', 'Tom');
    room.showModes('one-more-round');
    room.showRules('classic');
    room.startGame();
    for (let i = 0; i < 10 && room.data.game.state.phase === 'opening'; i++) vi.advanceTimersByTime(3000);
    const { beat } = room.data.game.state;
    expect(room.data.game.state).toMatchObject({ phase: 'picking', inn: ['p1', 'p2', 'p3'] });
    room.receive('g1', { t: 'act', action: 'go', at: beat });
    expect(last('g1').room.game.state.picks).toEqual({ p1: null, p2: 'go', p3: null });
    expect(last('g2').room.game.state.picks).toEqual({ p1: null, p2: 'in', p3: null });
    vi.advanceTimersByTime(15_000); // the others never picked, so they went home too
    expect(room.data.game.state).toMatchObject({ phase: 'home', inn: [] });
    expect(JSON.stringify(sent)).not.toContain('"deck"');
    room.closeRoom();
    vi.useRealTimers();
  });
  it('leaving mid-game hands the win to the last player', () => {
    const { room, join } = setup();
    join('g1');
    play(room);
    room.receive('g1', { t: 'bye' });
    expect(room.data.game.state).toMatchObject({ phase: 'over', winner: 'p1' });
  });
});
