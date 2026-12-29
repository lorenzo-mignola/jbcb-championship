import { describe, expect, it } from 'vitest';

import { createAccountsDb } from '#db/accounts';

import { createInMemoryAccountStore } from './in-memory-store';

describe('db/accounts', () => {
  it('allows only non-empty enabled emails', async () => {
    const accountsDb = createAccountsDb(
      createInMemoryAccountStore([
        { email: 'admin@jbcb.ch', enabled: true },
        { email: 'disabled@jbcb.ch', enabled: false },
      ]),
    );

    expect(await accountsDb.isEmailAllowed('admin@jbcb.ch')).toBe(true);
    expect(await accountsDb.isEmailAllowed('disabled@jbcb.ch')).toBe(false);
    expect(await accountsDb.isEmailAllowed('unknown@jbcb.ch')).toBe(false);
    expect(await accountsDb.isEmailAllowed('')).toBe(false);
  });
});
