import type { AccessAccount, AccountStatus } from '#types/account.type';

import type { AccountStore } from '../store';

function cloneValue<T>(value: T): T {
  return structuredClone(value);
}

export interface InMemoryAccountStore extends AccountStore {
  readonly transactionCount: number;
  readonly writeCount: number;
}

export function createInMemoryAccountStore(
  initial: AccessAccount[] = [],
): InMemoryAccountStore {
  const docs = new Map<string, AccessAccount>(
    initial.map(account => [
      account.email,
      cloneValue(account),
    ]),
  );
  let transactionCount = 0;
  let writeCount = 0;

  return {
    async countByStatus(status: AccountStatus): Promise<number> {
      return [
        ...docs.values(),
      ].filter(account => account.status === status).length;
    },

    async findByEmail(normalizedEmail: string): Promise<AccessAccount | undefined> {
      const found = docs.get(normalizedEmail);
      return found
        ? cloneValue(found)
        : undefined;
    },

    async findByUserId(userId: string): Promise<AccessAccount | undefined> {
      for (const account of docs.values()) {
        if (account.userId === userId) {
          return cloneValue(account);
        }
      }
      return undefined;
    },

    async listAll(): Promise<AccessAccount[]> {
      return [
        ...docs.values(),
      ].map(cloneValue);
    },

    async runTransaction<T>(fn: Parameters<AccountStore['runTransaction']>[0]): Promise<T> {
      transactionCount += 1;
      const pendingOps: Array<() => void> = [];

      const assertReadsBeforeWrites = () => {
        if (pendingOps.length > 0) {
          throw new Error(
            'Firestore transactions require all reads to be executed before all writes',
          );
        }
      };

      const result = await fn({
        async countActiveAdmins() {
          assertReadsBeforeWrites();
          return [
            ...docs.values(),
          ].filter(
            account => account.role === 'admin' && account.status === 'approved',
          ).length;
        },
        delete(normalizedEmail: string) {
          pendingOps.push(() => {
            docs.delete(normalizedEmail);
            writeCount += 1;
          });
        },
        async getByEmail(normalizedEmail: string) {
          assertReadsBeforeWrites();
          const found = docs.get(normalizedEmail);
          return found
            ? cloneValue(found)
            : undefined;
        },
        set(normalizedEmail: string, data: AccessAccount) {
          pendingOps.push(() => {
            docs.set(normalizedEmail, cloneValue(data));
            writeCount += 1;
          });
        },
        update(normalizedEmail: string, data: Partial<AccessAccount>) {
          pendingOps.push(() => {
            const current = docs.get(normalizedEmail);
            if (!current) {
              throw new Error(`Document ${normalizedEmail} does not exist`);
            }
            docs.set(normalizedEmail, {
              ...current,
              ...cloneValue(data),
            });
            writeCount += 1;
          });
        },
      });

      for (const apply of pendingOps) {
        apply();
      }

      return result as T;
    },

    get transactionCount() {
      return transactionCount;
    },

    get writeCount() {
      return writeCount;
    },
  };
}
