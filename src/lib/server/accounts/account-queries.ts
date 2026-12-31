import type { AccountStore } from '#server/db/store';
import type {
  AccessAccount,
  AccountStatus,
  EnrichedAccessAccount,
} from '#types/account.type';

import {
  firestoreAccountStore,
  firestoreAuthUserLookup,
} from '#server/db/firestore';

import type { AccountDeps } from './account-shared';

import { CLI_MIGRATION_REVIEWER } from './account-shared';

const STATUS_SORT_ORDER: Record<AccountStatus, number> = {
  approved: 1,
  pending: 0,
  preauthorized: 2,
  rejected: 4,
  revoked: 3,
};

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
