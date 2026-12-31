import { APIError } from 'better-auth';
import { z } from 'zod';

import type {
  AccessAccount,
  AccountRole,
  AccountStatus,
  EnrichedAccessAccount,
} from '#types/account.type';

import type { AccountStore, AuthUserLookup, SessionRevoker } from './db/store';

import {
  firestoreAccountStore,
  firestoreAuthUserLookup,
} from './db/firestore-store';
import { InvalidOperationError, NotFoundError } from './errors';

// shortcut: hardcoded cap of 50 simultaneous pending access requests using a
// non-transactional count check; upgrade to a Firestore setting or atomic
// counter if multi-club onboarding scales beyond a single tournament.
export const MAX_PENDING_ACCOUNTS = 50;

const CLI_MIGRATION_REVIEWER = 'cli-migration';

const STATUS_SORT_ORDER: Record<AccountStatus, number> = {
  approved: 1,
  pending: 0,
  preauthorized: 2,
  rejected: 4,
  revoked: 3,
};

const EmailSchema = z.string().trim().pipe(z.email());

export interface AccountDeps {
  now?: () => string;
  sessionRevoker?: SessionRevoker;
  store?: AccountStore;
  userLookup?: AuthUserLookup;
}

const noopSessionRevoker: SessionRevoker = {
  async revokeAllForUser() {},
};

function defaultNow(): string {
  return new Date().toISOString();
}

export function normalizeEmail(email: string): string {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed || trimmed.includes('/')) {
    throw new InvalidOperationError('Indirizzo email non valido');
  }
  const parsed = EmailSchema.safeParse(trimmed);
  if (!parsed.success) {
    throw new InvalidOperationError('Indirizzo email non valido');
  }
  return trimmed;
}

export async function getAccountForUser(
  userId: string,
  store: AccountStore = firestoreAccountStore,
): Promise<AccessAccount | null> {
  if (!userId) {
    return null;
  }
  const account = await store.findByUserId(userId);
  return account ?? null;
}

export async function countPendingAccounts(
  store: AccountStore = firestoreAccountStore,
): Promise<number> {
  return store.countByStatus('pending');
}

export async function listEnrichedAccounts(
  deps: Pick<AccountDeps, 'store' | 'userLookup'> = {},
): Promise<EnrichedAccessAccount[]> {
  const store = deps.store ?? firestoreAccountStore;
  const userLookup = deps.userLookup ?? firestoreAuthUserLookup;

  const accounts = await store.listAll();
  const userIds = accounts.flatMap(account => [
    account.userId,
    account.reviewedBy && account.reviewedBy !== CLI_MIGRATION_REVIEWER
      ? account.reviewedBy
      : null,
  ]).filter((id): id is string => Boolean(id));

  const profiles = await userLookup.findByIds(userIds);

  return accounts
    .map((account): EnrichedAccessAccount => {
      const profile = account.userId
        ? profiles.get(account.userId)
        : undefined;
      let reviewedByLabel: string | null = null;
      if (account.reviewedBy === CLI_MIGRATION_REVIEWER) {
        reviewedByLabel = 'Migrazione CLI';
      } else if (account.reviewedBy) {
        const reviewer = profiles.get(account.reviewedBy);
        reviewedByLabel = reviewer?.name || reviewer?.email || account.reviewedBy;
      }

      return {
        ...account,
        image: profile?.image ?? null,
        name: profile?.name ?? null,
        reviewedByLabel,
      };
    })
    .sort((a, b) => {
      const statusDiff = STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status];
      if (statusDiff !== 0) {
        return statusDiff;
      }
      if (a.status === 'pending') {
        return b.createdAt.localeCompare(a.createdAt);
      }
      return a.email.localeCompare(b.email);
    });
}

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

    const nextStatus: AccountStatus = existing.userId ? 'approved' : 'preauthorized';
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

export async function handleUserCreateBefore(
  email: string,
  deps: Pick<AccountDeps, 'store'> = {},
): Promise<void> {
  const store = deps.store ?? firestoreAccountStore;
  let normalizedEmail: string;
  try {
    normalizedEmail = normalizeEmail(email);
  } catch {
    throw APIError.from('BAD_REQUEST', {
      code: 'INVALID_EMAIL',
      message: 'Invalid email address',
    });
  }

  const existing = await store.findByEmail(normalizedEmail);
  if (existing?.status === 'preauthorized') {
    return;
  }
  if (existing?.status === 'rejected' || existing?.status === 'revoked') {
    throw APIError.from('FORBIDDEN', {
      code: 'ACCESS_DENIED',
      message: 'Access denied',
    });
  }
  if (!existing) {
    const pendingCount = await store.countByStatus('pending');
    if (pendingCount >= MAX_PENDING_ACCOUNTS) {
      throw APIError.from('TOO_MANY_REQUESTS', {
        code: 'PENDING_QUEUE_FULL',
        message: 'Pending approval queue is full',
      });
    }
  }
}

export async function handleUserCreateAfter(
  user: { email: string; id: string },
  deps: Pick<AccountDeps, 'now' | 'store'> = {},
): Promise<void> {
  const store = deps.store ?? firestoreAccountStore;
  const now = (deps.now ?? defaultNow)();
  const normalizedEmail = normalizeEmail(user.email);

  await store.runTransaction(async (tx) => {
    const existing = await tx.getByEmail(normalizedEmail);
    if (existing?.status === 'preauthorized') {
      tx.update(normalizedEmail, {
        status: 'approved',
        updatedAt: now,
        userId: user.id,
      });
      return;
    }
    if (!existing) {
      tx.set(normalizedEmail, {
        createdAt: now,
        email: normalizedEmail,
        reviewedAt: null,
        reviewedBy: null,
        role: 'operator',
        status: 'pending',
        updatedAt: now,
        userId: user.id,
      });
    }
  });
}

export async function handleSessionCreateBefore(
  input: { email?: string | null; userId: string },
  deps: Pick<AccountDeps, 'now' | 'store'> = {},
): Promise<void> {
  const store = deps.store ?? firestoreAccountStore;
  const existingByUser = await store.findByUserId(input.userId);
  if (existingByUser) {
    if (existingByUser.status === 'rejected' || existingByUser.status === 'revoked') {
      throw APIError.from('FORBIDDEN', {
        code: 'ACCESS_DENIED',
        message: 'Access denied',
      });
    }
    return;
  }

  if (!input.email) {
    throw APIError.from('FORBIDDEN', {
      code: 'ACCESS_DENIED',
      message: 'Access denied',
    });
  }

  const normalizedEmail = normalizeEmail(input.email);
  const existingByEmail = await store.findByEmail(normalizedEmail);

  if (existingByEmail?.status === 'rejected' || existingByEmail?.status === 'revoked') {
    throw APIError.from('FORBIDDEN', {
      code: 'ACCESS_DENIED',
      message: 'Access denied',
    });
  }

  if (existingByEmail && existingByEmail.userId && existingByEmail.userId !== input.userId) {
    throw APIError.from('FORBIDDEN', {
      code: 'ACCESS_DENIED',
      message: 'Access denied',
    });
  }

  const now = (deps.now ?? defaultNow)();
  if (!existingByEmail) {
    const pendingCount = await store.countByStatus('pending');
    if (pendingCount >= MAX_PENDING_ACCOUNTS) {
      throw APIError.from('TOO_MANY_REQUESTS', {
        code: 'PENDING_QUEUE_FULL',
        message: 'Pending approval queue is full',
      });
    }
  }

  await store.runTransaction(async (tx) => {
    const current = await tx.getByEmail(normalizedEmail);
    if (current?.status === 'preauthorized') {
      tx.update(normalizedEmail, {
        status: 'approved',
        updatedAt: now,
        userId: input.userId,
      });
      return;
    }
    const isLinkable = current?.status === 'approved' || current?.status === 'pending';
    if (current && !current.userId && isLinkable) {
      tx.update(normalizedEmail, {
        updatedAt: now,
        userId: input.userId,
      });
      return;
    }
    if (!current) {
      tx.set(normalizedEmail, {
        createdAt: now,
        email: normalizedEmail,
        reviewedAt: null,
        reviewedBy: null,
        role: 'operator',
        status: 'pending',
        updatedAt: now,
        userId: input.userId,
      });
    }
  });
}
