import type { AccessAccount, AccountStatus } from '#types/account.type';
import type {
  BracketsCategory,
  Category,
  CategoryDraft,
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

export interface AccountTransaction {
  countActiveAdmins: () => Promise<number>;
  delete: (normalizedEmail: string) => void;
  getByEmail: (normalizedEmail: string) => Promise<AccessAccount | undefined>;
  set: (normalizedEmail: string, data: AccessAccount) => void;
  update: (normalizedEmail: string, data: Partial<AccessAccount>) => void;
}

export interface AccountStore {
  countByStatus: (status: AccountStatus) => Promise<number>;
  findByEmail: (normalizedEmail: string) => Promise<AccessAccount | undefined>;
  findByUserId: (userId: string) => Promise<AccessAccount | undefined>;
  listAll: () => Promise<AccessAccount[]>;
  runTransaction: <T>(fn: (tx: AccountTransaction) => Promise<T>) => Promise<T>;
}

export interface AuthUserProfile {
  email: string;
  id: string;
  image: string | null;
  name: string | null;
}

export interface AuthUserLookup {
  findByIds: (userIds: string[]) => Promise<Map<string, AuthUserProfile>>;
}

export interface SessionRevoker {
  revokeAllForUser: (userId: string) => Promise<void>;
}
