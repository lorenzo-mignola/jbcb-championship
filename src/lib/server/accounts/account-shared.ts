import { z } from 'zod';

import type { AccountStore, AuthUserLookup, SessionRevoker } from '#server/db/store';

import { InvalidOperationError } from '#server/errors';

// shortcut: hardcoded cap of 50 simultaneous pending access requests using a
// non-transactional count check; upgrade to a Firestore setting or atomic
// counter if multi-club onboarding scales beyond a single tournament.
export const MAX_PENDING_ACCOUNTS = 50;

export const CLI_MIGRATION_REVIEWER = 'cli-migration';

const EmailSchema = z.string().trim().pipe(z.email());

export interface AccountDeps {
  now?: () => string;
  sessionRevoker?: SessionRevoker;
  store?: AccountStore;
  userLookup?: AuthUserLookup;
}

export const noopSessionRevoker: SessionRevoker = {
  async revokeAllForUser() {},
};

export function defaultNow(): string {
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
