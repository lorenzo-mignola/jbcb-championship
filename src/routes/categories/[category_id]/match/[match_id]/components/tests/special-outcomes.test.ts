import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { matchState } from '#state/match/match-state.svelte';
import categoryMock from '#tests/mock/category.json';
import matchMock from '#tests/mock/match.json';
import match2Mock from '#tests/mock/match2.json';

// eslint-disable-next-line no-restricted-imports -- test imports route page
import Match from '../../+page.svelte';

const data = {
  category: categoryMock,
  isMedalMatch: true,
  match: {
    ...matchMock,
    blue: { ...matchMock.blue, club: 'Dojo Blu' },
    white: { ...matchMock.white, club: 'Dojo Bianco' },
  },
  nextMatch: match2Mock,
  phaseLabel: 'Finale Oro',
};

function renderMatchWithNavDialog() {
  render(Match, { data });
}

describe('match decisions dialog and scoreboard presentation', () => {
  it('renders judoka clubs and explicit match phase label', () => {
    renderMatchWithNavDialog();

    expect(screen.getByTestId('match-phase')).toHaveTextContent('Finale Oro');
    expect(screen.getByText('Dojo Bianco')).toBeInTheDocument();
    expect(screen.getByText('Dojo Blu')).toBeInTheDocument();
  });

  it('applies direct Hansoku-make without adding technical ippon and supports undo', async () => {
    const user = userEvent.setup();
    renderMatchWithNavDialog();

    await user.click(screen.getByTestId('match-decisions-trigger'));
    const dialog = screen.getByRole('dialog');
    const hansokuButtons = within(dialog).getAllByRole('button', { name: /Hansoku-make/i });
    // First is white direct Hansoku-make
    await user.click(hansokuButtons[0]);

    expect(matchState.match?.winner).toBe('blue');
    expect(matchState.match?.winReason).toBe('hansoku_make');
    expect(matchState.match?.excludeLoser).toBeUndefined();
    expect(matchState.match?.blue?.ippon).toBe(0);

    const blueCard = screen.getByTestId(`judoka-card-${data.match.blue.id}`);
    expect(blueCard.classList).toContain('local-winner');

    // Reopen dialog to undo decision
    await user.click(screen.getByTestId('match-decisions-trigger'));
    await user.click(screen.getByTestId('clear-match-decision'));
    expect(matchState.match?.winner).toBeUndefined();
    expect(matchState.match?.winReason).toBeUndefined();
  });

  it('applies direct Hansoku-make with tournament exclusion flag', async () => {
    const user = userEvent.setup();
    renderMatchWithNavDialog();

    await user.click(screen.getByTestId('match-decisions-trigger'));
    const dialog = screen.getByRole('dialog');
    const expulsionButtons = within(dialog).getAllByRole('button', { name: /Espulsione/i });
    // Second is blue expulsion
    await user.click(expulsionButtons[1]);

    expect(matchState.match?.winner).toBe('white');
    expect(matchState.match?.winReason).toBe('hansoku_make');
    expect(matchState.match?.excludeLoser).toBe(true);

    const whiteCard = screen.getByTestId(`judoka-card-${data.match.white.id}`);
    expect(whiteCard.classList).toContain('local-winner');
  });

  it('applies forfeit (Fusen-gachi / Kiken-gachi) and highlights winner', async () => {
    const user = userEvent.setup();
    renderMatchWithNavDialog();

    await user.click(screen.getByTestId('match-decisions-trigger'));
    const dialog = screen.getByRole('dialog');
    const forfeitButtons = within(dialog).getAllByRole('button', { name: /Assenza \/ Ritiro/i });
    await user.click(forfeitButtons[0]);

    expect(matchState.match?.winner).toBe('blue');
    expect(matchState.match?.winReason).toBe('forfeit');
    expect(matchState.match?.excludeLoser).toBe(true);

    const blueCard = screen.getByTestId(`judoka-card-${data.match.blue.id}`);
    expect(blueCard.classList).toContain('local-winner');
  });

  it('applies Double Hansoku-make setting winner to none', async () => {
    const user = userEvent.setup();
    renderMatchWithNavDialog();

    await user.click(screen.getByTestId('match-decisions-trigger'));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Double Hansoku-make/i }));

    expect(matchState.match?.winner).toBe('none');
    expect(matchState.match?.winReason).toBe('hansoku_make');

    const whiteCard = screen.getByTestId(`judoka-card-${data.match.white.id}`);
    const blueCard = screen.getByTestId(`judoka-card-${data.match.blue.id}`);
    expect(whiteCard.classList).not.toContain('local-winner');
    expect(blueCard.classList).not.toContain('local-winner');
  });
});
