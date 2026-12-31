import type { AccessAccount } from '#types/account.type';

import { firestoreAccountStore } from '#server/db/firestore';
import { InvalidOperationError, NotFoundError } from '#server/errors';

import type { AccountDeps } from './account-shared';

import { defaultNow, normalizeEmail } from './account-shared';

export async function preauthorizeEmail(
  email: string,
  actorUserId: string,
  deps: Pick<AccountDeps, 'now' | 'store'> = {},
): Promise<AccessAccount> {
  const store = deps.store ?? firestoreAccountStore;
  const now = (deps.now ?? defaultNow)();
  const normalizedEmail = normalizeEmail(email);

  return store.runTransaction(async (tx) => {
    const existing = await tx.getByEmail(normalizedEmail);
    if (existing) {
      throw new InvalidOperationError(
        `Esiste già un account o una pre-autorizzazione per ${normalizedEmail}`,
      );
    }

    const record: AccessAccount = {
      createdAt: now,
      email: normalizedEmail,
      reviewedAt: now,
      reviewedBy: actorUserId,
      role: 'operator',
      status: 'preauthorized',
      updatedAt: now,
      userId: null,
    };
    tx.set(normalizedEmail, record);
    return record;
  });
}

export async function cancelPreauthorization(
  email: string,
  deps: Pick<AccountDeps, 'store'> = {},
): Promise<void> {
  const store = deps.store ?? firestoreAccountStore;
  const normalizedEmail = normalizeEmail(email);

  await store.runTransaction(async (tx) => {
    const existing = await tx.getByEmail(normalizedEmail);
    if (!existing) {
      throw new NotFoundError(`Account ${normalizedEmail} non trovato`);
    }
    if (existing.status !== 'preauthorized') {
      throw new InvalidOperationError(
        'Solo le pre-autorizzazioni non ancora utilizzate possono essere annullate',
      );
    }
    tx.delete(normalizedEmail);
  });
}
