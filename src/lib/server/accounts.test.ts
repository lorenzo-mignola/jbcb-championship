import { describe, expect, it } from 'vitest';

import type { AccessAccount } from '#types/account.type';

import {
  approveAccount,
  cancelPreauthorization,
  countPendingAccounts,
  getAccountForUser,
  handleSessionCreateBefore,
  handleUserCreateAfter,
  handleUserCreateBefore,
  listEnrichedAccounts,
  MAX_PENDING_ACCOUNTS,
  normalizeEmail,
  preauthorizeEmail,
  reenableAccount,
  rejectAccount,
  revokeAccount,
  setAccountRole,
} from './accounts';
import {
  createInMemoryAccountStore,
  createInMemoryAuthUserLookup,
  createInMemorySessionRevoker,
} from './db/in-memory-store';
import { InvalidOperationError, NotFoundError } from './errors';

const FIXED_NOW = () => '2026-12-31T12:00:00.000Z';

function makeAccount(overrides: Partial<AccessAccount> & { email: string }): AccessAccount {
  return {
    createdAt: '2026-12-01T10:00:00.000Z',
    reviewedAt: '2026-12-01T10:00:00.000Z',
    reviewedBy: 'admin-1',
    role: 'operator',
    status: 'approved',
    updatedAt: '2026-12-01T10:00:00.000Z',
    userId: 'user-default',
    ...overrides,
  };
}

describe('server/accounts', () => {
  it('normalizes valid emails and rejects empty, malformed, or slash-containing emails', () => {
    expect(normalizeEmail('  Admin@JBCB.ch  ')).toBe('admin@jbcb.ch');
    expect(() => normalizeEmail('')).toThrow(InvalidOperationError);
    expect(() => normalizeEmail('not-an-email')).toThrow(InvalidOperationError);
    expect(() => normalizeEmail('a/b@jbcb.ch')).toThrow(InvalidOperationError);
  });

  it('looks up accounts by userId and counts pending accounts', async () => {
    const store = createInMemoryAccountStore([
      makeAccount({ email: 'admin@jbcb.ch', role: 'admin', userId: 'u-admin' }),
      makeAccount({ email: 'p1@jbcb.ch', status: 'pending', userId: 'u-p1' }),
      makeAccount({ email: 'p2@jbcb.ch', status: 'pending', userId: 'u-p2' }),
    ]);

    expect((await getAccountForUser('u-admin', store))?.role).toBe('admin');
    expect(await getAccountForUser('missing', store)).toBeNull();
    expect(await getAccountForUser('', store)).toBeNull();
    expect(await countPendingAccounts(store)).toBe(2);
  });

  it('enriches accounts from auth users without storing duplicate profile fields', async () => {
    const store = createInMemoryAccountStore([
      makeAccount({
        email: 'approved@jbcb.ch',
        reviewedBy: 'u-admin',
        role: 'operator',
        status: 'approved',
        userId: 'u-op',
      }),
      makeAccount({
        createdAt: '2026-12-30T10:00:00.000Z',
        email: 'pending@jbcb.ch',
        reviewedAt: null,
        reviewedBy: null,
        status: 'pending',
        userId: 'u-pending',
      }),
      makeAccount({
        email: 'admin@jbcb.ch',
        reviewedBy: 'cli-migration',
        role: 'admin',
        status: 'approved',
        userId: 'u-admin',
      }),
      makeAccount({
        email: 'pre@jbcb.ch',
        reviewedBy: 'u-admin',
        status: 'preauthorized',
        userId: null,
      }),
    ]);

    const userLookup = createInMemoryAuthUserLookup([
      {
        email: 'admin@jbcb.ch',
        id: 'u-admin',
        image: null,
        name: 'Lorenzo Admin',
      },
      {
        email: 'approved@jbcb.ch',
        id: 'u-op',
        image: 'https://img/op.png',
        name: 'Mario Rossi',
      },
      {
        email: 'pending@jbcb.ch',
        id: 'u-pending',
        image: null,
        name: 'Nuovo Utente',
      },
    ]);

    const list = await listEnrichedAccounts({ store, userLookup });
    expect(list.map(item => item.email)).toEqual([
      'pending@jbcb.ch',
      'admin@jbcb.ch',
      'approved@jbcb.ch',
      'pre@jbcb.ch',
    ]);
    expect(list[0]).toMatchObject({ name: 'Nuovo Utente', reviewedByLabel: null });
    expect(list[1]).toMatchObject({ name: 'Lorenzo Admin', reviewedByLabel: 'Migrazione CLI' });
    expect(list[2]).toMatchObject({
      image: 'https://img/op.png',
      name: 'Mario Rossi',
      reviewedByLabel: 'Lorenzo Admin',
    });
    expect(list[3]).toMatchObject({ image: null, name: null, reviewedByLabel: 'Lorenzo Admin' });
  });

  it('preauthorizes as operator, blocks duplicates, and cancels preauth only', async () => {
    const store = createInMemoryAccountStore([
      makeAccount({ email: 'existing@jbcb.ch', userId: 'u-existing' }),
    ]);

    const created = await preauthorizeEmail('  New@JBCB.ch ', 'u-admin', {
      now: FIXED_NOW,
      store,
    });
    expect(created).toMatchObject({
      email: 'new@jbcb.ch',
      role: 'operator',
      status: 'preauthorized',
      userId: null,
    });

    await expect(
      preauthorizeEmail('new@jbcb.ch', 'u-admin', { store }),
    ).rejects.toThrow(InvalidOperationError);

    await expect(
      preauthorizeEmail('existing@jbcb.ch', 'u-admin', { store }),
    ).rejects.toThrow(InvalidOperationError);

    await expect(
      cancelPreauthorization('existing@jbcb.ch', { store }),
    ).rejects.toThrow(InvalidOperationError);

    await cancelPreauthorization('new@jbcb.ch', { store });
    expect(await store.findByEmail('new@jbcb.ch')).toBeUndefined();

    await expect(
      cancelPreauthorization('missing@jbcb.ch', { store }),
    ).rejects.toThrow(NotFoundError);
  });

  it('approves pending and rejected accounts, rejects pending and revokes sessions', async () => {
    const store = createInMemoryAccountStore([
      makeAccount({ email: 'pending@jbcb.ch', status: 'pending', userId: 'u-p' }),
    ]);
    const sessionRevoker = createInMemorySessionRevoker();

    const rejected = await rejectAccount('pending@jbcb.ch', 'u-admin', {
      now: FIXED_NOW,
      sessionRevoker,
      store,
    });
    expect(rejected.status).toBe('rejected');
    expect(sessionRevoker.revokedUserIds).toEqual(['u-p']);

    await expect(
      rejectAccount('pending@jbcb.ch', 'u-admin', { sessionRevoker, store }),
    ).rejects.toThrow(InvalidOperationError);

    const approved = await approveAccount('pending@jbcb.ch', 'u-admin', {
      now: FIXED_NOW,
      store,
    });
    expect(approved).toMatchObject({
      reviewedBy: 'u-admin',
      role: 'operator',
      status: 'approved',
    });
  });

  it('enforces anti-lockout on revoke and setAccountRole and revokes sessions', async () => {
    const store = createInMemoryAccountStore([
      makeAccount({
        email: 'admin1@jbcb.ch',
        role: 'admin',
        status: 'approved',
        userId: 'u-a1',
      }),
      makeAccount({
        email: 'op@jbcb.ch',
        role: 'operator',
        status: 'approved',
        userId: 'u-op',
      }),
      makeAccount({
        email: 'pre@jbcb.ch',
        role: 'operator',
        status: 'preauthorized',
        userId: null,
      }),
    ]);
    const sessionRevoker = createInMemorySessionRevoker();

    // Cannot promote preauthorized account
    await expect(
      setAccountRole('pre@jbcb.ch', 'admin', 'u-a1', { store }),
    ).rejects.toThrow(InvalidOperationError);

    // Cannot self-revoke or self-demote
    await expect(
      revokeAccount('admin1@jbcb.ch', 'u-a1', { sessionRevoker, store }),
    ).rejects.toThrow(InvalidOperationError);
    await expect(
      setAccountRole('admin1@jbcb.ch', 'operator', 'u-a1', { store }),
    ).rejects.toThrow(InvalidOperationError);

    // Promote op to admin -> now 2 active admins
    const promoted = await setAccountRole('op@jbcb.ch', 'admin', 'u-a1', {
      now: FIXED_NOW,
      store,
    });
    expect(promoted.role).toBe('admin');

    // admin1 can now demote op back to operator
    const demoted = await setAccountRole('op@jbcb.ch', 'operator', 'u-a1', {
      now: FIXED_NOW,
      store,
    });
    expect(demoted.role).toBe('operator');

    // Revoking op works and revokes sessions
    const revoked = await revokeAccount('op@jbcb.ch', 'u-a1', {
      now: FIXED_NOW,
      sessionRevoker,
      store,
    });
    expect(revoked).toMatchObject({ role: 'operator', status: 'revoked' });
    expect(sessionRevoker.revokedUserIds).toEqual(['u-op']);

    // Re-enabling restores as operator
    const reenabled = await reenableAccount('op@jbcb.ch', 'u-a1', {
      now: FIXED_NOW,
      store,
    });
    expect(reenabled).toMatchObject({ role: 'operator', status: 'approved' });
  });

  it('prevents revoking or demoting the last active admin even by another actor', async () => {
    const store = createInMemoryAccountStore([
      makeAccount({
        email: 'sole-admin@jbcb.ch',
        role: 'admin',
        status: 'approved',
        userId: 'u-sole',
      }),
    ]);

    await expect(
      revokeAccount('sole-admin@jbcb.ch', 'u-other', { store }),
    ).rejects.toThrow(InvalidOperationError);
    await expect(
      setAccountRole('sole-admin@jbcb.ch', 'operator', 'u-other', { store }),
    ).rejects.toThrow(InvalidOperationError);
  });

  it('enforces MAX_PENDING_ACCOUNTS cap while letting preauthorized emails bypass it', async () => {
    const pendingAccounts = Array.from({ length: MAX_PENDING_ACCOUNTS }, (_, index) =>
      makeAccount({
        email: `pending${index}@jbcb.ch`,
        status: 'pending',
        userId: `u-p-${index}`,
      }));
    const store = createInMemoryAccountStore([
      ...pendingAccounts,
      makeAccount({ email: 'invited@jbcb.ch', status: 'preauthorized', userId: null }),
      makeAccount({ email: 'blocked@jbcb.ch', status: 'rejected', userId: 'u-blocked' }),
    ]);

    await expect(
      handleUserCreateBefore('stranger@jbcb.ch', { store }),
    ).rejects.toMatchObject({
      body: { code: 'PENDING_QUEUE_FULL' },
    });

    await expect(
      handleUserCreateBefore('blocked@jbcb.ch', { store }),
    ).rejects.toMatchObject({
      body: { code: 'ACCESS_DENIED' },
    });

    // Preauthorized bypasses pending cap
    await expect(
      handleUserCreateBefore('INVITED@jbcb.ch', { store }),
    ).resolves.toBeUndefined();

    await handleUserCreateAfter(
      { email: 'INVITED@jbcb.ch', id: 'u-invited' },
      { now: FIXED_NOW, store },
    );

    expect(await store.findByEmail('invited@jbcb.ch')).toMatchObject({
      role: 'operator',
      status: 'approved',
      userId: 'u-invited',
    });
  });

  it('blocks sessions for rejected/revoked users and links preauthorized users', async () => {
    const store = createInMemoryAccountStore([
      makeAccount({ email: 'rejected@jbcb.ch', status: 'rejected', userId: 'u-rej' }),
      makeAccount({ email: 'revoked@jbcb.ch', status: 'revoked', userId: 'u-rev' }),
      makeAccount({ email: 'pending@jbcb.ch', status: 'pending', userId: 'u-pend' }),
      makeAccount({
        email: 'pre@jbcb.ch',
        role: 'admin',
        status: 'preauthorized',
        userId: null,
      }),
    ]);

    await expect(
      handleSessionCreateBefore({ userId: 'u-rej' }, { store }),
    ).rejects.toMatchObject({
      body: { code: 'ACCESS_DENIED' },
    });

    await expect(
      handleSessionCreateBefore({ userId: 'u-rev' }, { store }),
    ).rejects.toMatchObject({
      body: { code: 'ACCESS_DENIED' },
    });

    await expect(
      handleSessionCreateBefore({ userId: 'u-pend' }, { store }),
    ).resolves.toBeUndefined();

    // Returning user with preauthorized email transitions to approved keeping CLI role
    await handleSessionCreateBefore(
      { email: 'pre@jbcb.ch', userId: 'u-pre-returning' },
      { now: FIXED_NOW, store },
    );
    expect(await store.findByUserId('u-pre-returning')).toMatchObject({
      role: 'admin',
      status: 'approved',
      userId: 'u-pre-returning',
    });

    // Returning previously-unlisted user creates pending record
    await handleSessionCreateBefore(
      { email: 'returning@jbcb.ch', userId: 'u-returning' },
      { now: FIXED_NOW, store },
    );
    expect(await store.findByUserId('u-returning')).toMatchObject({
      role: 'operator',
      status: 'pending',
      userId: 'u-returning',
    });
  });
});
