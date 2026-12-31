import { APIError } from 'better-auth';

import { firestoreAccountStore } from '#server/db/firestore';

import type { AccountDeps } from './account-shared';

import {

  defaultNow,
  MAX_PENDING_ACCOUNTS,
  normalizeEmail,
} from './account-shared';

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
