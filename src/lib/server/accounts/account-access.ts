import type { AccessAccount, AccountStatus } from '#types/account.type';

import { firestoreAccountStore } from '#server/db/firestore';
import { InvalidOperationError, NotFoundError } from '#server/errors';

import type { AccountDeps } from './account-shared';

import {

  defaultNow,
  noopSessionRevoker,
  normalizeEmail,
} from './account-shared';

export async function revokeAccount(
  email: string,
  actorUserId: string,
  deps: Pick<AccountDeps, 'now' | 'sessionRevoker' | 'store'> = {},
): Promise<AccessAccount> {
  const store = deps.store ?? firestoreAccountStore;
  const sessionRevoker = deps.sessionRevoker ?? noopSessionRevoker;
  const now = (deps.now ?? defaultNow)();
  const normalizedEmail = normalizeEmail(email);

  const updated = await store.runTransaction(async (tx) => {
    const existing = await tx.getByEmail(normalizedEmail);
    if (!existing) {
      throw new NotFoundError(`Account ${normalizedEmail} non trovato`);
    }
    if (existing.status !== 'approved') {
      throw new InvalidOperationError(
        'Solo gli account attivi possono essere revocati',
      );
    }
    if (existing.userId === actorUserId) {
      throw new InvalidOperationError('Non puoi revocare il tuo stesso account');
    }
    if (existing.role === 'admin') {
      const activeAdmins = await tx.countActiveAdmins();
      if (activeAdmins <= 1) {
        throw new InvalidOperationError(
          'Impossibile revocare l\'ultimo amministratore attivo',
        );
      }
    }

    const next: AccessAccount = {
      ...existing,
      reviewedAt: now,
      reviewedBy: actorUserId,
      role: 'operator',
      status: 'revoked',
      updatedAt: now,
    };
    tx.update(normalizedEmail, {
      reviewedAt: now,
      reviewedBy: actorUserId,
      role: 'operator',
      status: 'revoked',
      updatedAt: now,
    });
    return next;
  });

  if (updated.userId) {
    await sessionRevoker.revokeAllForUser(updated.userId);
  }
  return updated;
}

export async function reenableAccount(
  email: string,
  actorUserId: string,
  deps: Pick<AccountDeps, 'now' | 'store'> = {},
): Promise<AccessAccount> {
  const store = deps.store ?? firestoreAccountStore;
  const now = (deps.now ?? defaultNow)();
  const normalizedEmail = normalizeEmail(email);

  return store.runTransaction(async (tx) => {
    const existing = await tx.getByEmail(normalizedEmail);
    if (!existing) {
      throw new NotFoundError(`Account ${normalizedEmail} non trovato`);
    }
    if (existing.status !== 'revoked') {
      throw new InvalidOperationError(
        'Solo gli account revocati possono essere riabilitati',
      );
    }

    const nextStatus: AccountStatus = existing.userId
      ? 'approved'
      : 'preauthorized';
    const next: AccessAccount = {
      ...existing,
      reviewedAt: now,
      reviewedBy: actorUserId,
      role: 'operator',
      status: nextStatus,
      updatedAt: now,
    };
    tx.update(normalizedEmail, {
      reviewedAt: now,
      reviewedBy: actorUserId,
      role: 'operator',
      status: nextStatus,
      updatedAt: now,
    });
    return next;
  });
}
