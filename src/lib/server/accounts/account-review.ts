import type { AccessAccount } from '#types/account.type';

import { firestoreAccountStore } from '#server/db/firestore';
import { InvalidOperationError, NotFoundError } from '#server/errors';

import type { AccountDeps } from './account-shared';

import {

  defaultNow,
  noopSessionRevoker,
  normalizeEmail,
} from './account-shared';

export async function approveAccount(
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
    if (existing.status !== 'pending' && existing.status !== 'rejected') {
      throw new InvalidOperationError(
        'Solo gli account in attesa o rifiutati possono essere approvati',
      );
    }
    if (!existing.userId) {
      throw new InvalidOperationError('Account non ancora associato a un utente');
    }

    const updated: AccessAccount = {
      ...existing,
      reviewedAt: now,
      reviewedBy: actorUserId,
      role: 'operator',
      status: 'approved',
      updatedAt: now,
    };
    tx.update(normalizedEmail, {
      reviewedAt: now,
      reviewedBy: actorUserId,
      role: 'operator',
      status: 'approved',
      updatedAt: now,
    });
    return updated;
  });
}

export async function rejectAccount(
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
    if (existing.status !== 'pending') {
      throw new InvalidOperationError(
        'Solo le richieste in attesa possono essere rifiutate',
      );
    }

    const next: AccessAccount = {
      ...existing,
      reviewedAt: now,
      reviewedBy: actorUserId,
      role: 'operator',
      status: 'rejected',
      updatedAt: now,
    };
    tx.update(normalizedEmail, {
      reviewedAt: now,
      reviewedBy: actorUserId,
      role: 'operator',
      status: 'rejected',
      updatedAt: now,
    });
    return next;
  });

  if (updated.userId) {
    await sessionRevoker.revokeAllForUser(updated.userId);
  }
  return updated;
}
