import { z } from 'zod';

export const AccountRoleSchema = z.enum(['admin', 'operator']);
export type AccountRole = z.infer<typeof AccountRoleSchema>;

export const AccountStatusSchema = z.enum([
  'approved',
  'pending',
  'preauthorized',
  'rejected',
  'revoked',
]);
export type AccountStatus = z.infer<typeof AccountStatusSchema>;

export interface AccessAccount {
  createdAt: string;
  email: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  role: AccountRole;
  status: AccountStatus;
  updatedAt: string;
  userId: string | null;
}

export interface EnrichedAccessAccount extends AccessAccount {
  image: string | null;
  name: string | null;
  reviewedByLabel: string | null;
}
