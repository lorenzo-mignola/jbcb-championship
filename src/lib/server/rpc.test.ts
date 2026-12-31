import { isHttpError } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';
import { describe, expect, it, vi } from 'vitest';

import type { AccessAccount } from '#types/account.type';

import { InvalidOperationError, NotFoundError } from './errors';
import { assertAdmin, assertOperator, withRemoteErrorHandling } from './rpc';

vi.mock('$app/server', () => ({
  command: vi.fn(),
  getRequestEvent: vi.fn(),
  query: vi.fn(),
}));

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

function captureError(fn: () => unknown): unknown {
  try {
    fn();
    return undefined;
  } catch (err) {
    return err;
  }
}

describe('server/rpc', () => {
  it('allows approved verified operators and admins in assertOperator', () => {
    vi.mocked(getRequestEvent).mockReturnValue({
      locals: {
        account: makeAccount({ role: 'operator', status: 'approved' }),
        user: { email: 'op@jbcb.ch', emailVerified: true, id: 'u-op' },
      },
    } as ReturnType<typeof getRequestEvent>);

    expect(assertOperator().account.role).toBe('operator');

    vi.mocked(getRequestEvent).mockReturnValue({
      locals: {
        account: makeAccount({ role: 'admin', status: 'approved' }),
        user: { email: 'admin@jbcb.ch', emailVerified: true, id: 'u-admin' },
      },
    } as ReturnType<typeof getRequestEvent>);

    expect(assertAdmin().account.role).toBe('admin');
  });

  it('returns 401 when unauthenticated and 403 when unverified, unapproved, or non-admin', () => {
    vi.mocked(getRequestEvent).mockReturnValue({
      locals: { account: null, user: undefined },
    } as ReturnType<typeof getRequestEvent>);
    expect(isHttpError(captureError(() => assertOperator()), 401)).toBe(true);
    expect(isHttpError(captureError(() => assertAdmin()), 401)).toBe(true);

    vi.mocked(getRequestEvent).mockReturnValue({
      locals: {
        account: makeAccount({ status: 'approved' }),
        user: { email: 'op@jbcb.ch', emailVerified: false, id: 'u-op' },
      },
    } as ReturnType<typeof getRequestEvent>);
    expect(isHttpError(captureError(() => assertOperator()), 403)).toBe(true);

    vi.mocked(getRequestEvent).mockReturnValue({
      locals: {
        account: makeAccount({ status: 'pending' }),
        user: { email: 'pending@jbcb.ch', emailVerified: true, id: 'u-pending' },
      },
    } as ReturnType<typeof getRequestEvent>);
    expect(isHttpError(captureError(() => assertOperator()), 403)).toBe(true);

    vi.mocked(getRequestEvent).mockReturnValue({
      locals: {
        account: makeAccount({ role: 'operator', status: 'approved' }),
        user: { email: 'op@jbcb.ch', emailVerified: true, id: 'u-op' },
      },
    } as ReturnType<typeof getRequestEvent>);
    expect(isHttpError(captureError(() => assertAdmin()), 403)).toBe(true);
  });

  it('maps domain errors to HTTP 404/400 and rethrows unexpected errors', async () => {
    await expect(withRemoteErrorHandling(async () => 'ok')).resolves.toBe('ok');

    let notFoundErr: unknown;
    try {
      await withRemoteErrorHandling(async () => {
        throw new NotFoundError('Missing');
      });
    } catch (err) {
      notFoundErr = err;
    }
    expect(isHttpError(notFoundErr, 404)).toBe(true);

    let invalidErr: unknown;
    try {
      await withRemoteErrorHandling(async () => {
        throw new InvalidOperationError('Bad state');
      });
    } catch (err) {
      invalidErr = err;
    }
    expect(isHttpError(invalidErr, 400)).toBe(true);

    await expect(
      withRemoteErrorHandling(async () => {
        throw new Error('Unexpected');
      }),
    ).rejects.toThrow('Unexpected');
  });
});
