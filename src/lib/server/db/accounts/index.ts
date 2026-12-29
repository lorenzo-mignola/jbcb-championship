import type { AccountStore } from '../store';

import { firestoreAccountStore } from '../firestore-store';
import { createIsEmailAllowed } from './is-email-allowed';

export function createAccountsDb(store: AccountStore) {
  return {
    ...createIsEmailAllowed(store),
  };
}

const defaultAccountsDb = createAccountsDb(firestoreAccountStore);

export const { isEmailAllowed } = defaultAccountsDb;
