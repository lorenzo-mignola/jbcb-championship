import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import CategoriesPage from './+page.svelte';

describe('routes/categories/+page.svelte', () => {
  it('distinguishes not started, in progress, and completed categories', () => {
    render(CategoriesPage, {
      data: {
        categories: [
          {
            currentMatch: 'm1',
            id: 'cat-1',
            name: 'M U15 -50Kg',
            started: false,
          },
          {
            currentMatch: 'm2',
            id: 'cat-2',
            name: 'F U18 -57Kg',
            started: true,
          },
          {
            currentMatch: null,
            id: 'cat-3',
            name: 'M U13 -40Kg',
            started: true,
          },
        ],
      },
    });

    const notStartedRow = screen.getByRole('link', { name: /M U15 -50Kg/i });
    const inProgressRow = screen.getByRole('link', { name: /F U18 -57Kg/i });
    const completedRow = screen.getByRole('link', { name: /M U13 -40Kg/i });

    expect(within(notStartedRow).getByText('Da iniziare')).toBeInTheDocument();
    expect(within(inProgressRow).getByText('In corso')).toBeInTheDocument();
    expect(within(completedRow).getByText('Completata')).toBeInTheDocument();
  });
});
