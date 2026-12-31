import type { AccessAccount, AccountStatus } from '#types/account.type';
import type { Category, CategoryDraft } from '#types/category.type';

import type {
  AccountStore,
  AuthUserLookup,
  AuthUserProfile,
  CategoryPatch,
  CategoryStore,
  SessionRevoker,
} from './store';

function cloneValue<T>(value: T): T {
  return structuredClone(value);
}

export interface InMemoryCategoryStore extends CategoryStore {
  readonly transactionCount: number;
  readonly writeCount: number;
}

export function createInMemoryCategoryStore(
  initial: Category[] = [],
): InMemoryCategoryStore {
  const docs = new Map<string, Category>(
    initial.map(category => [
      category.id,
      cloneValue(category),
    ]),
  );
  let nextId = 1;
  let transactionCount = 0;
  let writeCount = 0;

  return {
    async create(data: CategoryDraft): Promise<string> {
      const id = `cat-${nextId++}`;
      docs.set(id, {
        id,
        ...cloneValue(data),
      } as Category);
      writeCount += 1;
      return id;
    },

    async findByTournament(tournament: string): Promise<Category[]> {
      return [
        ...docs.values(),
      ]
        .filter(category => category.tournament === tournament)
        .map(cloneValue);
    },

    async findEndedByTournament(tournament: string): Promise<Category[]> {
      return [
        ...docs.values(),
      ]
        .filter(
          category =>
            category.tournament === tournament && category.currentMatch === null,
        )
        .map(cloneValue);
    },

    async getById(id: string): Promise<Category | undefined> {
      const found = docs.get(id);
      return found
        ? cloneValue(found)
        : undefined;
    },

    async runTransaction<T>(fn: Parameters<CategoryStore['runTransaction']>[0]): Promise<T> {
      transactionCount += 1;
      const pendingOps: Array<() => void> = [];

      const result = await fn({
        async get(id: string) {
          if (pendingOps.length > 0) {
            throw new Error(
              'Firestore transactions require all reads to be executed before all writes',
            );
          }
          const found = docs.get(id);
          return found
            ? cloneValue(found)
            : undefined;
        },
        set(id: string, data: CategoryDraft) {
          pendingOps.push(() => {
            docs.set(id, {
              id,
              ...cloneValue(data),
            } as Category);
            writeCount += 1;
          });
        },
        update(id: string, data: CategoryPatch) {
          pendingOps.push(() => {
            const current = docs.get(id);
            if (!current) {
              throw new Error(`Document ${id} does not exist`);
            }
            docs.set(id, {
              ...current,
              ...cloneValue(data),
            } as Category);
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

export function createInMemoryAuthUserLookup(
  users: AuthUserProfile[] = [],
): AuthUserLookup {
  const byId = new Map<string, AuthUserProfile>(
    users.map(user => [
      user.id,
      cloneValue(user),
    ]),
  );

  return {
    async findByIds(userIds: string[]): Promise<Map<string, AuthUserProfile>> {
      const result = new Map<string, AuthUserProfile>();
      for (const id of userIds) {
        const user = byId.get(id);
        if (user) {
          result.set(id, cloneValue(user));
        }
      }
      return result;
    },
  };
}

export interface InMemorySessionRevoker extends SessionRevoker {
  readonly revokedUserIds: string[];
}

export function createInMemorySessionRevoker(): InMemorySessionRevoker {
  const revokedUserIds: string[] = [];

  return {
    async revokeAllForUser(userId: string): Promise<void> {
      revokedUserIds.push(userId);
    },
    get revokedUserIds() {
      return [...revokedUserIds];
    },
  };
}
