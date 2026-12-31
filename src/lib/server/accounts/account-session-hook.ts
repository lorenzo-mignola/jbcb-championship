import { APIError } from 'better-auth';

import { firestoreAccountStore } from '#server/db/firestore';

import type { AccountDeps } from './account-shared';

import {

  defaultNow,
  MAX_PENDING_ACCOUNTS,
  normalizeEmail,
} from './account-shared';

function throwAccessDenied(): never {
  throw APIError.from('FORBIDDEN', {
    code: 'ACCESS_DENIED',
    message: 'Access denied',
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
      throwAccessDenied();
    }
    return;
  }

  if (!input.email) {
    throwAccessDenied();
  }

  const normalizedEmail = normalizeEmail(input.email);
  const existingByEmail = await store.findByEmail(normalizedEmail);

  if (existingByEmail?.status === 'rejected' || existingByEmail?.status === 'revoked') {
    throwAccessDenied();
  }

  if (existingByEmail && existingByEmail.userId && existingByEmail.userId !== input.userId) {
    throwAccessDenied();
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
