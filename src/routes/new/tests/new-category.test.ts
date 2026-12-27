import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { goto } from '$app/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createCategoryCommand } from '#lib/remote/categories.remote';
import { athletesState } from '#lib/state/category-edit/athletes-state.svelte';
import { categoryNameState } from '#lib/state/category-edit/category-name-state.svelte';
import { categoryTypeState } from '#lib/state/category-edit/category-type-state.svelte';
import { doubleBronzeState } from '#lib/state/category-edit/double-bronze-state.svelte';
import { durationState } from '#lib/state/category-edit/duration-state.svelte';

import NewCategoryPage from '../+page.svelte';

vi.mock('#lib/remote/categories.remote', () => ({
  createCategoryCommand: vi.fn(),
}));
vi.mock('$app/navigation', () => ({
  goto: vi.fn(),
}));

async function addJudoka(user: ReturnType<typeof userEvent.setup>, name: string) {
  const input = screen.getByPlaceholderText('Nome');
  await user.clear(input);
  await user.type(input, name);
  await user.click(screen.getByRole('button', { name: 'Aggiungi' }));
}

describe('new category page (IJF duration & minimum athlete validation)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    athletesState.resetAthletes();
    categoryNameState.name = '';
    categoryTypeState.type = null;
    doubleBronzeState.doubleBronze = false;
    durationState.duration = 4 * 60 * 10;
  });

  it('configures contest duration from 01:00 to 04:00 in 30-second steps', async () => {
    const user = userEvent.setup();
    render(NewCategoryPage);

    expect(screen.getByText('04:00')).toBeInTheDocument();

    // Find the decrement and increment icon buttons surrounding the duration display
    const durationDisplay = screen.getByText('04:00');
    const durationRow = durationDisplay.parentElement!;
    const buttons = durationRow.querySelectorAll('button');
    const subtractBtn = buttons[0];
    const addBtn = buttons[1];

    // At 04:00 max, add button is disabled
    expect(addBtn).toBeDisabled();
    expect(subtractBtn).toBeEnabled();

    // Step down: 04:00 -> 03:30 -> 03:00 (13/14 yr) -> 02:30 -> 02:00 (11/12 yr) -> 01:30 -> 01:00
    const expectedSteps = [
      '03:30',
      '03:00',
      '02:30',
      '02:00',
      '01:30',
      '01:00',
    ];
    for (const label of expectedSteps) {
      await user.click(subtractBtn);
      expect(screen.getByText(label)).toBeInTheDocument();
    }

    // At 01:00 min, subtract button is disabled
    expect(subtractBtn).toBeDisabled();
    expect(addBtn).toBeEnabled();

    // Step back up to 02:00
    await user.click(addBtn);
    await user.click(addBtn);
    expect(screen.getByText('02:00')).toBeInTheDocument();
    expect(durationState.duration).toBe(2 * 60 * 10);
  });

  it('enforces min athletes per system and submits a 6-athlete brackets category', async () => {
    const mockCreate = vi.mocked(createCategoryCommand);
    mockCreate.mockResolvedValueOnce('cat-new-1');

    const user = userEvent.setup();
    render(NewCategoryPage);

    const poolBtn = screen.getByRole<HTMLButtonElement>('button', { name: 'Pool singola' });
    const doublePoolBtn = screen.getByRole<HTMLButtonElement>('button', { name: 'Pool doppia' });
    const bracketsBtn = screen.getByRole<HTMLButtonElement>('button', { name: '2 KO' });
    const submitBtn = screen.getByRole<HTMLButtonElement>('button', { name: /Crea Categoria/i });

    // 0 athletes -> all types disabled
    expect(poolBtn).toBeDisabled();
    expect(doublePoolBtn).toBeDisabled();
    expect(bracketsBtn).toBeDisabled();
    expect(submitBtn).toBeDisabled();

    // 1 athlete -> still all disabled
    await addJudoka(user, 'Judoka 1');
    expect(poolBtn).toBeDisabled();
    expect(doublePoolBtn).toBeDisabled();
    expect(bracketsBtn).toBeDisabled();

    // 2 athletes -> only Single Pool enabled
    await addJudoka(user, 'Judoka 2');
    expect(poolBtn).toBeEnabled();
    expect(doublePoolBtn).toBeDisabled();
    expect(bracketsBtn).toBeDisabled();

    // 4 athletes -> Single Pool & Double Pool enabled; Brackets still disabled (< 6)
    await addJudoka(user, 'Judoka 3');
    await addJudoka(user, 'Judoka 4');
    expect(poolBtn).toBeEnabled();
    expect(doublePoolBtn).toBeEnabled();
    expect(bracketsBtn).toBeDisabled();

    // 5 athletes -> Brackets still disabled (< 6)
    await addJudoka(user, 'Judoka 5');
    expect(bracketsBtn).toBeDisabled();

    // 6 athletes -> Brackets enabled (>= 6)
    await addJudoka(user, 'Judoka 6');
    expect(bracketsBtn).toBeEnabled();

    // Fill category name, choose 3:00 duration, pick Brackets, and create
    await user.type(screen.getByPlaceholderText('Categoria'), 'M U15 -50Kg');
    const durationRow = screen.getByText('04:00').parentElement!;
    const subtractBtn = durationRow.querySelectorAll('button')[0];
    await user.click(subtractBtn);
    await user.click(subtractBtn);
    expect(screen.getByText('03:00')).toBeInTheDocument();

    await user.click(bracketsBtn);
    expect(submitBtn).toBeEnabled();
    await user.click(submitBtn);

    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        duration: 3 * 60 * 10,
        name: 'M U15 -50Kg',
        type: 'brackets',
      }),
    );
    expect(mockCreate.mock.calls[0][0].athletes).toHaveLength(6);
    expect(goto).toHaveBeenCalled();
  });
});
