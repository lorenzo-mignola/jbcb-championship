import { render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockPage = vi.hoisted(() => ({
  error: { message: 'Diritti di amministratore richiesti' } as { message: string } | null,
  status: 403,
  url: new URL('http://localhost:5173/error?title=PhishingTitle&message=PhishingBody'),
}));

vi.mock('$app/state', () => ({
  page: mockPage,
}));

const { default: ErrorPage } = await import('./+error.svelte');

describe('routes/+error.svelte', () => {
  beforeEach(() => {
    mockPage.status = 403;
    mockPage.error = { message: 'Diritti di amministratore richiesti' };
    mockPage.url = new URL('http://localhost:5173/error?title=PhishingTitle&message=PhishingBody');
  });

  it('renders localized 403 heading and ignores untrusted title/message query parameters', () => {
    render(ErrorPage);

    expect(screen.getByText('Accesso negato')).toBeInTheDocument();
    expect(screen.queryByText('PhishingTitle')).not.toBeInTheDocument();
    expect(screen.queryByText('PhishingBody')).not.toBeInTheDocument();
  });
});
