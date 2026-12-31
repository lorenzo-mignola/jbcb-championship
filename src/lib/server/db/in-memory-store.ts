import type { Category, CategoryDraft } from '#types/category.type';

import type { AccountStore, CategoryPatch, CategoryStore } from './store';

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

export function createInMemoryAccountStore(
  accounts: Array<{ email: string; enabled: boolean }> = [],
): AccountStore {
  return {
    async isEmailEnabled(email: string): Promise<boolean> {
      return accounts.some(
        account => account.email === email && account.enabled,
      );
    },
  };
}
