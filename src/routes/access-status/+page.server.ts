import { redirect } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';
import type { AccessStatusKind } from './status';

import { resolvePublicErrorKind } from './status';

export const load: PageServerLoad = async ({ locals, url }) => {
  const isApprovedOperator = Boolean(
    locals.user?.emailVerified && locals.account?.status === 'approved',
  );

  if (isApprovedOperator) {
    redirect(303, '/');
  }

  if (locals.user) {
    if (locals.account?.status === 'pending' && locals.user.emailVerified) {
      return {
        email: locals.user.email,
        kind: 'pending' as AccessStatusKind,
        signedIn: true,
      };
    }

    return {
      email: locals.user.email,
      kind: 'denied' as AccessStatusKind,
      signedIn: true,
    };
  }

  const rawCode = url.searchParams.get('error') ?? url.searchParams.get('code');
  const kind = resolvePublicErrorKind(rawCode);
  if (!kind) {
    redirect(303, '/login');
  }

  return {
    email: null,
    kind,
    signedIn: false,
  };
};
