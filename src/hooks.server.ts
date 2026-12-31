import type { Handle } from '@sveltejs/kit/hooks';

import { error, redirect } from '@sveltejs/kit';
import { building } from '$app/env';
import { svelteKitHandler } from 'better-auth/svelte-kit';

import { getAccountForUser } from '#server/accounts';
import { auth } from '#server/auth';

const publicRoutes = [
  '/login',
  '/view',
  '/access-status',
  '/api/auth',
] as const;

export function matchesRoute(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export const handle: Handle = async ({ event, resolve }) => {
  try {
    const session = await auth.api.getSession({
      headers: event.request.headers,
    });

    if (session) {
      event.locals.session = session.session;
      event.locals.user = session.user;
    }
  } catch {
    // Better-Auth database is unreachable (e.g. missing credentials in local dev)
  }

  if (event.locals.user?.id) {
    try {
      event.locals.account = await getAccountForUser(event.locals.user.id);
    } catch {
      event.locals.account = null;
    }
  } else {
    event.locals.account = null;
  }

  const isApprovedOperator = Boolean(
    event.locals.user?.emailVerified && event.locals.account?.status === 'approved',
  );
  const isAdministrator = Boolean(
    isApprovedOperator && event.locals.account?.role === 'admin',
  );

  const { pathname } = event.url;
  const isAuthApiRoute = matchesRoute(pathname, '/api/auth');
  const isPublicRoute = publicRoutes.some(route => matchesRoute(pathname, route));
  const isApiRoute = matchesRoute(pathname, '/api') && !isAuthApiRoute;
  const isRemoteFunction = event.isRemoteRequest;

  if (isApiRoute || isRemoteFunction) {
    if (!event.locals.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        headers: { 'Content-Type': 'application/json' },
        status: 401,
      });
    }
    if (!isApprovedOperator) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        headers: { 'Content-Type': 'application/json' },
        status: 403,
      });
    }
  } else if (matchesRoute(pathname, '/login')) {
    if (isApprovedOperator) {
      redirect(303, '/');
    }
    if (event.locals.user) {
      redirect(303, '/access-status');
    }
  } else if (matchesRoute(pathname, '/admin')) {
    if (!event.locals.user) {
      redirect(303, '/login');
    }
    if (!isApprovedOperator) {
      redirect(303, '/access-status');
    }
    if (!isAdministrator) {
      error(403, 'Diritti di amministratore richiesti');
    }
  } else if (!isPublicRoute) {
    if (!event.locals.user) {
      redirect(303, '/login');
    }
    if (!isApprovedOperator) {
      redirect(303, '/access-status');
    }
  }

  return svelteKitHandler({ auth, building, event, resolve });
};
