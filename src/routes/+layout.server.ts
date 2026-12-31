import { countPendingAccounts } from '#server/accounts';

import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
  if (!locals.user) {
    return {};
  }

  const isAdmin = Boolean(
    locals.user.emailVerified
    && locals.account?.status === 'approved'
    && locals.account.role === 'admin',
  );

  let pendingAccountsCount = 0;
  if (isAdmin) {
    try {
      pendingAccountsCount = await countPendingAccounts();
    } catch {
      pendingAccountsCount = 0;
    }
  }

  return {
    isAdmin,
    pendingAccountsCount,
    session: locals.session,
    user: locals.user,
  };
};
