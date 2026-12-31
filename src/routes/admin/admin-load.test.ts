import { isHttpError } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockListEnrichedAccounts = vi.fn();

vi.mock('$app/server', () => ({
  command: vi.fn(),
  getRequestEvent: vi.fn(),
  query: vi.fn(),
}));

vi.mock('#server/accounts', () => ({
  listEnrichedAccounts: (...args: unknown[]) => mockListEnrichedAccounts(...args),
}));

const { load } = await import('./+page.server');

describe('routes/admin/+page.server.ts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects non-admin operators with 403 defense-in-depth', async () => {
    vi.mocked(getRequestEvent).mockReturnValue({
      locals: {
        account: { role: 'operator', status: 'approved', userId: 'u-op' },
        user: { email: 'op@jbcb.ch', emailVerified: true, id: 'u-op' },
      },
    } as ReturnType<typeof getRequestEvent>);

    let caught: unknown;
    try {
      await load({} as Parameters<typeof load>[0]);
    } catch (err) {
      caught = err;
    }
    expect(isHttpError(caught, 403)).toBe(true);
    expect(mockListEnrichedAccounts).not.toHaveBeenCalled();
  });

  it('loads enriched accounts and currentUserId for approved administrators', async () => {
    vi.mocked(getRequestEvent).mockReturnValue({
      locals: {
        account: { role: 'admin', status: 'approved', userId: 'u-admin' },
        user: { email: 'admin@jbcb.ch', emailVerified: true, id: 'u-admin' },
      },
    } as ReturnType<typeof getRequestEvent>);
    mockListEnrichedAccounts.mockResolvedValue([
      { email: 'admin@jbcb.ch' },
    ]);

    const result = await load({} as Parameters<typeof load>[0]);
    expect(result).toEqual({
      accounts: [
        { email: 'admin@jbcb.ch' },
      ],
      currentUserId: 'u-admin',
    });
  });
});
