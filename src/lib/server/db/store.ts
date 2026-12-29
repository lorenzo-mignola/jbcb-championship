import type { CategoryDraft } from '#server/categories';
import type {
  BracketsCategory,
  Category,
  DoublePoolCategory,
  PoolCategory,
} from '#types/category.type';

export type CategoryPatch
  = | Partial<Omit<PoolCategory, 'id'>>
    | Partial<Omit<BracketsCategory, 'id'>>
    | Partial<Omit<DoublePoolCategory, 'id'>>;

export interface CategoryTransaction {
  get: (id: string) => Promise<Category | undefined>;
  set: (id: string, data: CategoryDraft) => void;
  update: (id: string, data: CategoryPatch) => void;
}

export interface CategoryStore {
  create: (data: CategoryDraft) => Promise<string>;
  findByTournament: (tournament: string) => Promise<Category[]>;
  findEndedByTournament: (tournament: string) => Promise<Category[]>;
  getById: (id: string) => Promise<Category | undefined>;
  runTransaction: <T>(fn: (tx: CategoryTransaction) => Promise<T>) => Promise<T>;
}

export interface AccountStore {
  isEmailEnabled: (email: string) => Promise<boolean>;
}
