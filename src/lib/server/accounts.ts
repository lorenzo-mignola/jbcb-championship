import type { AccountStore } from '#server/db/store';

import { firestoreAccountStore } from '#server/db/firestore-store';

export async function isEmailAllowed(
  email: string,
  store: AccountStore = firestoreAccountStore,
): Promise<boolean> {
  if (!email) {
    return false;
  }
  return store.isEmailEnabled(email);
}
