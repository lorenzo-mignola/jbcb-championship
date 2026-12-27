import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { athletesState } from '#lib/state/category-edit/athletes-state.svelte';
import { categoryTypeState } from '#lib/state/category-edit/category-type-state.svelte';
import { doubleBronzeState } from '#lib/state/category-edit/double-bronze-state.svelte';

import CategoryDoubleBronze from '../category-double-bronze.svelte';

function makeAthletes(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: `ath-${i + 1}`,
    name: `Judoka ${i + 1}`,
  }));
}

describe('category-double-bronze', () => {
  beforeEach(() => {
    athletesState.resetAthletes();
    categoryTypeState.type = null;
    doubleBronzeState.doubleBronze = false;
  });

  it('is hidden when category is not a 4-5 athlete single pool', () => {
    athletesState.athletes = makeAthletes(3);
    categoryTypeState.type = 'pool';
    render(CategoryDoubleBronze);

    expect(screen.queryByText(/Assegna 2 medaglie di bronzo/i)).not.toBeInTheDocument();
  });

  it('shows switch for 4-5 athlete single pool and toggles doubleBronzeState', async () => {
    const user = userEvent.setup();
    athletesState.athletes = makeAthletes(4);
    categoryTypeState.type = 'pool';
    render(CategoryDoubleBronze);

    const checkbox = screen.getByRole<HTMLInputElement>('checkbox');
    expect(checkbox.checked).toBe(false);

    await user.click(checkbox);
    expect(doubleBronzeState.doubleBronze).toBe(true);

    // Changing type to double_pool hides and resets doubleBronze
    categoryTypeState.type = 'double_pool';
    await Promise.resolve();
    expect(doubleBronzeState.doubleBronze).toBe(false);
  });
});
