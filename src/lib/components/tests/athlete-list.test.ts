import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { refreshAll } from '$app/navigation';
import { createRawSnippet } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { markWeightCheckedCommand } from '#remote/judoka.remote';
import { toaster } from '#state/utils/toaster-state';

import AthleteList from '../athlete-list/athlete-list.svelte';

vi.mock('$app/navigation', () => ({
  refreshAll: vi.fn(),
}));
vi.mock('$app/state', () => ({
  page: {
    url: new URL('http://localhost/categories/cat-1'),
  },
}));
vi.mock('#remote/judoka.remote', () => ({
  markWeightCheckedCommand: vi.fn(),
  moveJudokaCommand: vi.fn(),
}));

describe('<AthleteList />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders a flat list without weight actions by default', () => {
    render(AthleteList, {
      athletes: [
        {
          club: 'JBCB',
          id: 'a-1',
          name: 'Mario Rossi',
          weightOk: true,
        },
        { id: 'a-2', name: 'Luigi Verdi', weightOk: false },
      ],
    });

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByText('Mario Rossi')).toBeInTheDocument();
    expect(screen.getByText('JBCB')).toBeInTheDocument();
    expect(screen.getByText('Luigi Verdi')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Peso ok' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Peso non ok' })).not.toBeInTheDocument();
  });

  it('renders optional title snippet in flat mode only when athletes exist', () => {
    const title = createRawSnippet(() => ({
      render: () => '<span>Judoka</span>',
    }));

    const { unmount } = render(AthleteList, {
      athletes: [
        { id: 'a-1', name: 'Mario Rossi' },
      ],
      title,
    });
    expect(screen.getByRole('heading', { name: 'Judoka' })).toBeInTheDocument();
    unmount();

    render(AthleteList, {
      athletes: [],
      title,
    });
    expect(screen.queryByRole('heading', { name: 'Judoka' })).not.toBeInTheDocument();
  });

  it('renders optional title snippet in grouped mode', () => {
    const title = createRawSnippet(() => ({
      render: () => '<span>Controllo peso</span>',
    }));

    render(AthleteList, {
      athletes: [
        { category: 'U13 M -40', id: 'a-1', name: 'Mario Rossi' },
      ],
      groupByCategory: true,
      title,
    });

    expect(screen.getByText('Controllo peso')).toBeInTheDocument();
  });

  it('shows 2-state weight actions in flat mode when enabled', async () => {
    const user = userEvent.setup();
    vi.mocked(markWeightCheckedCommand).mockResolvedValue(undefined);

    render(AthleteList, {
      allowWeightCheck: true,
      athletes: [
        { club: 'JBCB', id: 'a-1', name: 'Mario Rossi' },
        {
          club: 'Kodokan',
          id: 'a-2',
          name: 'Luigi Verdi',
          weightOk: true,
        },
        { id: 'a-3', name: 'Anna Bianchi', weightOk: false },
      ],
      categoryId: 'cat-1',
    });

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);

    // Unchecked athlete: both buttons enabled, no status icon
    const uncheckedRow = items[0];
    expect(within(uncheckedRow).getByRole('button', { name: 'Peso ok' })).toBeEnabled();
    expect(within(uncheckedRow).getByRole('button', { name: 'Peso non ok' })).toBeEnabled();

    await user.click(within(uncheckedRow).getByRole('button', { name: 'Peso ok' }));
    expect(markWeightCheckedCommand).toHaveBeenCalledWith({
      categoryId: 'cat-1',
      judokaId: 'a-1',
      weightOk: true,
    });
    expect(refreshAll).toHaveBeenCalledTimes(1);

    // Checked OK athlete: OK button disabled, KO button clickable to switch
    const okRow = items[1];
    expect(within(okRow).getByRole('button', { name: 'Peso ok' })).toBeDisabled();
    expect(within(okRow).getByRole('button', { name: 'Peso non ok' })).toBeEnabled();

    await user.click(within(okRow).getByRole('button', { name: 'Peso non ok' }));
    expect(markWeightCheckedCommand).toHaveBeenCalledWith({
      categoryId: 'cat-1',
      judokaId: 'a-2',
      weightOk: false,
    });

    // Checked KO athlete: KO button disabled, OK button enabled
    const koRow = items[2];
    expect(within(koRow).getByRole('button', { name: 'Peso non ok' })).toBeDisabled();
    expect(within(koRow).getByRole('button', { name: 'Peso ok' })).toBeEnabled();
  });

  it('shows toast error when markWeightCheckedCommand fails', async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(toaster, 'error').mockImplementation(() => '');
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(markWeightCheckedCommand).mockRejectedValueOnce(new Error('network error'));

    render(AthleteList, {
      allowWeightCheck: true,
      athletes: [
        { id: 'a-1', name: 'Mario Rossi' },
      ],
      categoryId: 'cat-1',
    });

    await user.click(screen.getByRole('button', { name: 'Peso ok' }));

    expect(errorSpy).toHaveBeenCalled();
    expect(refreshAll).not.toHaveBeenCalled();
    errorSpy.mockRestore();
    consoleSpy.mockRestore();
  });

  it('hides weight actions when allowWeightCheck is false', () => {
    render(AthleteList, {
      allowWeightCheck: false,
      athletes: [
        { id: 'a-1', name: 'Mario Rossi', weightOk: true },
      ],
      categoryId: 'cat-1',
    });

    expect(screen.getByText('Mario Rossi')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Peso ok' })).not.toBeInTheDocument();
  });

  it('groups by category, filters by name/club/category, and respects weightEditable', async () => {
    const user = userEvent.setup();
    vi.mocked(markWeightCheckedCommand).mockResolvedValue(undefined);

    render(AthleteList, {
      allowWeightCheck: true,
      athletes: [
        {
          category: 'U13 M -40',
          categoryId: 'cat-1',
          club: 'JBCB',
          id: 'a-1',
          name: 'Mario Rossi',
          weightEditable: true,
        },
        {
          category: 'U15 F -52',
          categoryId: 'cat-2',
          club: 'Kodokan',
          id: 'a-2',
          name: 'Anna Bianchi',
          weightEditable: false,
          weightOk: true,
        },
      ],
      groupByCategory: true,
    });

    expect(screen.getByText('U13 M -40')).toBeInTheDocument();
    expect(screen.getByText('U15 F -52')).toBeInTheDocument();

    // Only the editable athlete has interactive weight check buttons
    expect(screen.getAllByRole('button', { name: 'Peso ok' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Peso non ok' })).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Peso non ok' }));
    expect(markWeightCheckedCommand).toHaveBeenCalledWith({
      categoryId: 'cat-1',
      judokaId: 'a-1',
      weightOk: false,
    });

    // Search by category name
    const searchInput = screen.getByPlaceholderText('Cerca...');
    await user.type(searchInput, 'U15');
    expect(screen.queryByText('Mario Rossi')).not.toBeInTheDocument();
    expect(screen.getByText('Anna Bianchi')).toBeInTheDocument();

    // Search by club
    await user.clear(searchInput);
    await user.type(searchInput, 'jbcb');
    expect(screen.getByText('Mario Rossi')).toBeInTheDocument();
    expect(screen.queryByText('Anna Bianchi')).not.toBeInTheDocument();

    // Empty search result
    await user.clear(searchInput);
    await user.type(searchInput, 'nessuno');
    expect(screen.getByText('Nessun judoka trovato')).toBeInTheDocument();
  });
});
