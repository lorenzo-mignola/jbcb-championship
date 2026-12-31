import { isRedirect } from '@sveltejs/kit';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { goto, invalidateAll } from '$app/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { signOut } from '#auth/auth-client';

import { load } from './+page.server';
import AccessStatusPage from './+page.svelte';
import { resolvePublicErrorKind } from './status';

vi.mock('$app/navigation', () => ({
  goto: vi.fn(),
  invalidateAll: vi.fn(),
}));

vi.mock('#auth/auth-client', () => ({
  signOut: vi.fn(),
}));

describe('routes/access-status', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('maps only allowlisted public error codes and falls back to generic auth_error', () => {
    expect(resolvePublicErrorKind(null)).toBeNull();
    expect(resolvePublicErrorKind('ACCESS_DENIED')).toBe('denied');
    expect(resolvePublicErrorKind('access_denied')).toBe('denied');
    expect(resolvePublicErrorKind('PENDING_QUEUE_FULL')).toBe('queue_full');
    expect(resolvePublicErrorKind('queue_full')).toBe('queue_full');
    expect(resolvePublicErrorKind('arbitrary_spoofed_text')).toBe('auth_error');
  });

  it('redirects approved operators to / and guests without code to /login', async () => {
    let approvedRedirect: unknown;
    try {
      await load({
        locals: {
          account: { role: 'operator', status: 'approved' },
          user: { email: 'op@jbcb.ch', emailVerified: true, id: 'u-op' },
        },
        url: new URL('http://localhost:5173/access-status'),
      } as Parameters<typeof load>[0]);
    } catch (err) {
      approvedRedirect = err;
    }
    expect(isRedirect(approvedRedirect)).toBe(true);
    expect((approvedRedirect as { location: string }).location).toBe('/');

    let loginRedirect: unknown;
    try {
      await load({
        locals: { account: null, user: undefined },
        url: new URL('http://localhost:5173/access-status'),
      } as Parameters<typeof load>[0]);
    } catch (err) {
      loginRedirect = err;
    }
    expect(isRedirect(loginRedirect)).toBe(true);
    expect((loginRedirect as { location: string }).location).toBe('/login');
  });

  it('renders pending view with re-check and switch-account actions', async () => {
    const user = userEvent.setup();
    render(AccessStatusPage, {
      props: {
        data: {
          email: 'pending@jbcb.ch',
          kind: 'pending',
          signedIn: true,
        },
      },
    });

    expect(screen.getByText('Richiesta in attesa di approvazione')).toBeInTheDocument();
    expect(screen.getByText('pending@jbcb.ch')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ricontrolla stato' }));
    expect(invalidateAll).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Esci / Cambia account Google' }));
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(goto).toHaveBeenCalledWith('/login', { invalidateAll: true });
  });

  it('renders fixed copy for denied state without echoing untrusted text', () => {
    render(AccessStatusPage, {
      props: {
        data: {
          email: null,
          kind: 'denied',
          signedIn: false,
        },
      },
    });

    expect(screen.getByText('Accesso non autorizzato')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Torna al login' })).toHaveAttribute('href', '/login');
  });
});
