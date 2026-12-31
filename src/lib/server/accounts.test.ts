import { describe, expect, it } from 'vitest';

import { isEmailAllowed } from './accounts';
import { createInMemoryAccountStore } from './db/in-memory-store';

describe('server/accounts', () => {
  it('allows only non-empty enabled emails', async () => {
    const store = createInMemoryAccountStore([
      { email: 'admin@jbcb.ch', enabled: true },
      { email: 'disabled@jbcb.ch', enabled: false },
    ]);

    expect(await isEmailAllowed('admin@jbcb.ch', store)).toBe(true);
    expect(await isEmailAllowed('disabled@jbcb.ch', store)).toBe(false);
    expect(await isEmailAllowed('unknown@jbcb.ch', store)).toBe(false);
    expect(await isEmailAllowed('', store)).toBe(false);
  });
});
