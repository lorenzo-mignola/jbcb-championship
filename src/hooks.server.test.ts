import type { RequestEvent } from '@sveltejs/kit';

import { isHttpError, isRedirect } from '@sveltejs/kit';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AccessAccount } from '#types/account.type';

const mockGetSession = vi.fn();
const mockGetAccountForUser = vi.fn();

vi.mock('$app/env', () => ({
  building: false,
}));

vi.mock('better-auth/svelte-kit', () => ({
  svelteKitHandler: vi.fn(async ({ event, resolve }) => resolve(event)),
}));

vi.mock('#server/auth', () => ({
  auth: {
    api: {
      getSession: (...args: unknown[]) => mockGetSession(...args),
    },
  },
}));

vi.mock('#server/accounts', () => ({
  getAccountForUser: (...args: unknown[]) => mockGetAccountForUser(...args),
}));

const { handle, matchesRoute } = await import('./hooks.server');

function makeEvent(
  pathname: string,
  options: { isRemoteRequest?: boolean } = {},
): RequestEvent {
  return {
    isRemoteRequest: options.isRemoteRequest ?? false,
    locals: {},
    request: new Request(`http://localhost:5173${pathname}`),
    url: new URL(`http://localhost:5173${pathname}`),
  } as unknown as RequestEvent;
}

function makeAccount(overrides: Partial<AccessAccount> = {}): AccessAccount {
  return {
    createdAt: '2026-12-01T10:00:00.000Z',
    email: 'op@jbcb.ch',
    reviewedAt: '2026-12-01T10:00:00.000Z',
    reviewedBy: 'u-admin',
    role: 'operator',
    status: 'approved',
    updatedAt: '2026-12-01T10:00:00.000Z',
    userId: 'u-op',
    ...overrides,
  };
}

const okResolve = vi.fn(async () => new Response('ok', { status: 200 }));

describe('hooks.server', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSession.mockResolvedValue(null);
    mockGetAccountForUser.mockResolvedValue(null);
  });

  it('matches routes only on exact segment boundaries', () => {
    expect(matchesRoute('/view', '/view')).toBe(true);
    expect(matchesRoute('/view/123', '/view')).toBe(true);
    expect(matchesRoute('/view-admin', '/view')).toBe(false);
    expect(matchesRoute('/api/auth/callback/google', '/api/auth')).toBe(true);
    expect(matchesRoute('/api/authorize', '/api/auth')).toBe(false);
  });

  it('allows public routes and rejects prefix-spoofed routes when unauthenticated', async () => {
    const viewRes = await handle({
      event: makeEvent('/view'),
      resolve: okResolve,
    });
    expect(viewRes.status).toBe(200);

    const authApiRes = await handle({
      event: makeEvent('/api/auth/get-session'),
      resolve: okResolve,
    });
    expect(authApiRes.status).toBe(200);

    let caught: unknown;
    try {
      await handle({
        event: makeEvent('/view-admin'),
        resolve: okResolve,
      });
    } catch (err) {
      caught = err;
    }
    expect(isRedirect(caught)).toBe(true);
    expect((caught as { location: string }).location).toBe('/login');
  });

  it('returns 401 for unauthenticated and 403 for unapproved remote/API requests', async () => {
    const unauthRemote = await handle({
      event: makeEvent('/_remote', { isRemoteRequest: true }),
      resolve: okResolve,
    });
    expect(unauthRemote.status).toBe(401);

    const unauthApi = await handle({
      event: makeEvent('/api/authorize'),
      resolve: okResolve,
    });
    expect(unauthApi.status).toBe(401);

    mockGetSession.mockResolvedValue({
      session: { id: 's1' },
      user: { email: 'pending@jbcb.ch', emailVerified: true, id: 'u-p' },
    });
    mockGetAccountForUser.mockResolvedValue(makeAccount({ status: 'pending', userId: 'u-p' }));

    const pendingRemote = await handle({
      event: makeEvent('/_remote', { isRemoteRequest: true }),
      resolve: okResolve,
    });
    expect(pendingRemote.status).toBe(403);
  });

  it('rejects unverified emails even when account is approved', async () => {
    mockGetSession.mockResolvedValue({
      session: { id: 's1' },
      user: { email: 'op@jbcb.ch', emailVerified: false, id: 'u-op' },
    });
    mockGetAccountForUser.mockResolvedValue(makeAccount({ status: 'approved' }));

    let caught: unknown;
    try {
      await handle({
        event: makeEvent('/'),
        resolve: okResolve,
      });
    } catch (err) {
      caught = err;
    }
    expect(isRedirect(caught)).toBe(true);
    expect((caught as { location: string }).location).toBe('/access-status');
  });

  it('enforces admin role on /admin and redirects signed-in users from /login', async () => {
    mockGetSession.mockResolvedValue({
      session: { id: 's1' },
      user: { email: 'op@jbcb.ch', emailVerified: true, id: 'u-op' },
    });
    mockGetAccountForUser.mockResolvedValue(makeAccount({ role: 'operator', status: 'approved' }));

    let adminErr: unknown;
    try {
      await handle({
        event: makeEvent('/admin'),
        resolve: okResolve,
      });
    } catch (err) {
      adminErr = err;
    }
    expect(isHttpError(adminErr, 403)).toBe(true);

    let loginRedirect: unknown;
    try {
      await handle({
        event: makeEvent('/login'),
        resolve: okResolve,
      });
    } catch (err) {
      loginRedirect = err;
    }
    expect(isRedirect(loginRedirect)).toBe(true);
    expect((loginRedirect as { location: string }).location).toBe('/');

    mockGetAccountForUser.mockResolvedValue(makeAccount({ role: 'admin', status: 'approved' }));
    const adminRes = await handle({
      event: makeEvent('/admin'),
      resolve: okResolve,
    });
    expect(adminRes.status).toBe(200);
  });
});
