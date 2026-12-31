import type { AccessAccount, AccountRole } from '#types/account.type';

import { firestoreAccountStore } from '#server/db/firestore';
import { InvalidOperationError, NotFoundError } from '#server/errors';

import type { AccountDeps } from './account-shared';

import { defaultNow, normalizeEmail } from './account-shared';

export async function setAccountRole(
  email: string,
  role: AccountRole,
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
    if (existing.status !== 'approved' || !existing.userId) {
      throw new InvalidOperationError(
        'È possibile modificare il ruolo solo per account approvati e registrati',
      );
    }
    if (existing.userId === actorUserId && role !== 'admin') {
      throw new InvalidOperationError('Non puoi rimuovere il tuo stesso ruolo di amministratore');
    }
    if (existing.role === 'admin' && role !== 'admin') {
      const activeAdmins = await tx.countActiveAdmins();
      if (activeAdmins <= 1) {
        throw new InvalidOperationError(
          'Impossibile rimuovere il ruolo all\'ultimo amministratore attivo',
        );
      }
    }
    if (existing.role === role) {
      return existing;
    }

    const next: AccessAccount = {
      ...existing,
      reviewedAt: now,
      reviewedBy: actorUserId,
      role,
      updatedAt: now,
    };
    tx.update(normalizedEmail, {
      reviewedAt: now,
      reviewedBy: actorUserId,
      role,
      updatedAt: now,
    });
    return next;
  });
}
