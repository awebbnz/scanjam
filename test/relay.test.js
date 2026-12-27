import { expect, it } from 'vitest';
import { openChannel } from '../src/net/relay.js';

it('only the same code can read a message, or find where it was sent', async () => {
  const [a, b, other] = await Promise.all(['K7PQ', 'K7PQ', 'K7PR'].map(openChannel));
  const sealed = await a.seal({ hello: 'Mia' });
  expect(await b.unseal(sealed)).toEqual({ hello: 'Mia' });
  expect(await other.unseal(sealed)).toBeNull();
  expect(await b.unseal(new Uint8Array(3))).toBeNull();
  expect(new TextDecoder().decode(sealed)).not.toContain('Mia');
  expect(a.topic).toBe(b.topic);
  expect(a.topic).not.toBe(other.topic);
  expect(a.topic).not.toContain('K7PQ');
});
