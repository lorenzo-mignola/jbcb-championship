import type { AccountStore } from '../store';

export function createIsEmailAllowed(store: AccountStore) {
  return {
    async isEmailAllowed(email: string): Promise<boolean> {
      if (!email) {
        return false;
      }
      return store.isEmailEnabled(email);
    },
  };
}
