import { listEnrichedAccounts } from '#server/accounts';
import { assertAdmin } from '#server/rpc';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  const { user } = assertAdmin();
  const accounts = await listEnrichedAccounts();

  return {
    accounts,
    currentUserId: user.id,
  };
};
