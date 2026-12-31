import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { invalidateAll } from '$app/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { EnrichedAccessAccount } from '#types/account.type';

import {
  approveAccountCommand,
  cancelPreauthorizationCommand,
  preauthorizeEmailCommand,
  reenableAccountCommand,
  rejectAccountCommand,
  revokeAccountCommand,
  setAccountRoleCommand,
} from '#remote/accounts.remote';

import AdminPage from './+page.svelte';

vi.mock('$app/navigation', () => ({
  invalidateAll: vi.fn(),
}));

vi.mock('#remote/accounts.remote', () => ({
  approveAccountCommand: vi.fn(),
  cancelPreauthorizationCommand: vi.fn(),
  preauthorizeEmailCommand: vi.fn(),
  reenableAccountCommand: vi.fn(),
  rejectAccountCommand: vi.fn(),
  revokeAccountCommand: vi.fn(),
  setAccountRoleCommand: vi.fn(),
}));

function makeAccount(
  overrides: Partial<EnrichedAccessAccount> & { email: string },
): EnrichedAccessAccount {
  return {
    createdAt: '2026-12-30T10:00:00.000Z',
    image: null,
    name: null,
    reviewedAt: '2026-12-30T10:00:00.000Z',
    reviewedBy: 'u-admin',
    reviewedByLabel: 'Lorenzo Admin',
    role: 'operator',
    status: 'approved',
    updatedAt: '2026-12-30T10:00:00.000Z',
    userId: 'u-default',
    ...overrides,
  };
}

describe('routes/admin/+page.svelte', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('disables self/last-admin controls and omits role picker on pre-auth form', async () => {
    const user = userEvent.setup();
    render(AdminPage, {
      props: {
        data: {
          accounts: [
            makeAccount({
              email: 'admin@jbcb.ch',
              name: 'Lorenzo Admin',
              role: 'admin',
              status: 'approved',
              userId: 'u-admin',
            }),
            makeAccount({
              email: 'pending@jbcb.ch',
              name: 'Nuovo Giudice',
              reviewedAt: null,
              reviewedBy: null,
              reviewedByLabel: null,
              status: 'pending',
              userId: 'u-pending',
            }),
            makeAccount({
              email: 'pre@jbcb.ch',
              status: 'preauthorized',
              userId: null,
            }),
            makeAccount({
              email: 'op@jbcb.ch',
              name: 'Mario Operator',
              role: 'operator',
              status: 'approved',
              userId: 'u-op',
            }),
          ],
          currentUserId: 'u-admin',
        },
      },
    });

    // Pre-authorization form has no role select and submits email only
    const preauthSection = screen.getByRole('region', { name: 'Pre-autorizza email' });
    expect(within(preauthSection).queryByRole('combobox')).not.toBeInTheDocument();

    const emailInput = within(preauthSection).getByPlaceholderText('nome@esempio.com');
    await user.type(emailInput, 'giudice@jbcb.ch');
    await user.click(
      within(preauthSection).getByRole('button', { name: 'Pre-autorizza come Operator' }),
    );
    expect(preauthorizeEmailCommand).toHaveBeenCalledWith({ email: 'giudice@jbcb.ch' });
    expect(invalidateAll).toHaveBeenCalled();

    // Cancel unused pre-authorization
    await user.click(within(preauthSection).getByRole('button', { name: 'Annulla' }));
    expect(cancelPreauthorizationCommand).toHaveBeenCalledWith({ email: 'pre@jbcb.ch' });

    // Approve pending user directly
    const pendingSection = screen.getByRole('region', { name: 'Richieste in attesa' });
    await user.click(within(pendingSection).getByRole('button', { name: 'Approva' }));
    expect(approveAccountCommand).toHaveBeenCalledWith({ email: 'pending@jbcb.ch' });

    // Self / sole-admin controls are disabled
    const managedSection = screen.getByRole('region', { name: 'Account gestiti' });
    const adminRow = within(managedSection).getByText('admin@jbcb.ch').closest('li')!;
    expect(within(adminRow).getByRole('button', { name: 'Declassa a Operator' })).toBeDisabled();
    expect(within(adminRow).getByRole('button', { name: 'Revoca' })).toBeDisabled();

    // Operator row allows promotion via confirmation dialog
    const opRow = within(managedSection).getByText('op@jbcb.ch').closest('li')!;
    await user.click(within(opRow).getByRole('button', { name: 'Promuovi ad Administrator' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Promuovi ad Administrator' }));
    expect(setAccountRoleCommand).toHaveBeenCalledWith({ email: 'op@jbcb.ch', role: 'admin' });

    // Unused command mocks remain uncalled
    expect(rejectAccountCommand).not.toHaveBeenCalled();
    expect(revokeAccountCommand).not.toHaveBeenCalled();
    expect(reenableAccountCommand).not.toHaveBeenCalled();
  });
});
