import { isHttpError } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';
import { describe, expect, it, vi } from 'vitest';

import { InvalidOperationError, NotFoundError } from './errors';
import { assertAdmin, withRemoteErrorHandling } from './rpc';

vi.mock('$app/server', () => ({
  command: vi.fn(),
  getRequestEvent: vi.fn(),
  query: vi.fn(),
}));

describe('server/rpc', () => {
  it('allows authenticated whitelisted admins in assertAdmin', () => {
    vi.mocked(getRequestEvent).mockReturnValue({
      locals: {
        isAllowed: true,
        user: { email: 'admin@jbcb.ch' },
      },
    } as ReturnType<typeof getRequestEvent>);

    expect(() => assertAdmin()).not.toThrow();
  });

  it('rejects unauthenticated or non-whitelisted callers with 401', () => {
    vi.mocked(getRequestEvent).mockReturnValue({
      locals: { isAllowed: false, user: undefined },
    } as ReturnType<typeof getRequestEvent>);

    let caught: unknown;
    try {
      assertAdmin();
    } catch (err) {
      caught = err;
    }
    expect(isHttpError(caught, 401)).toBe(true);

    vi.mocked(getRequestEvent).mockReturnValue({
      locals: {
        isAllowed: false,
        user: { email: 'other@jbcb.ch' },
      },
    } as ReturnType<typeof getRequestEvent>);

    caught = undefined;
    try {
      assertAdmin();
    } catch (err) {
      caught = err;
    }
    expect(isHttpError(caught, 401)).toBe(true);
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
