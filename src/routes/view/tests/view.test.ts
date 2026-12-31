import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import MatchPage from '#routes/categories/[category_id]/match/[match_id]/+page.svelte';
import {
  localStorageMatchState,
} from '#state/match/local-storage-match-state.svelte';
import categoryMock from '#tests/mock/category.json';
import matchMock from '#tests/mock/match.json';
import match2Mock from '#tests/mock/match2.json';
import { ONE_SECOND_TIMER, TIME_CLOCK_MULTIPLIER } from '#tests/util/constants';

import ViewPage from '../+page.svelte';

const baseData = {
  category: {
    ...categoryMock,
    name: 'M U18 -66Kg',
  },
  isMedalMatch: true,
  match: {
    ...matchMock,
    blue: { ...matchMock.blue, club: 'Judo Lugano' },
    white: { ...matchMock.white, club: 'JBCB Bellinzona' },
  },
  nextMatch: match2Mock,
  phaseLabel: 'Finale Oro',
};

describe('spectator scoreboard (/view) synchronized with table scoreboard (IJF Sec. F1.2)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorageMatchState.resetStorageMatch();
  });

  afterEach(() => {
    localStorageMatchState.resetStorageMatch();
    vi.restoreAllMocks();
  });

  it('displays category, phase, clubs, White/Blue, scores, shido, osaekomi, and GS', async () => {
    const user = userEvent.setup();
    render(MatchPage, { data: baseData });
    const { container: viewContainer } = render(ViewPage);
    const view = within(viewContainer);

    // Core F1.2 presentation elements on Spectator Scoreboard
    expect(view.getByRole('heading', { name: 'M U18 -66Kg' })).toBeInTheDocument();
    expect(view.getByTestId('view-phase')).toHaveTextContent('Finale Oro');
    expect(view.getByTestId('view-medal-badge')).toHaveTextContent('Finale Oro');
    expect(view.getByText(baseData.match.white.name)).toBeInTheDocument();
    expect(view.getByText(baseData.match.blue.name)).toBeInTheDocument();
    expect(view.getByText('JBCB Bellinzona')).toBeInTheDocument();
    expect(view.getByText('Judo Lugano')).toBeInTheDocument();

    // White card appears above Blue card on /view
    const whiteCardView = viewContainer.querySelector('.judoka-white-card')!;
    const blueCardView = viewContainer.querySelector('.judoka-blue-card')!;
    expect(
      whiteCardView.compareDocumentPosition(blueCardView) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    // Start match timer and record technical scores & shido on table scoreboard
    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const whiteTableCard = screen.getByTestId(`judoka-card-${baseData.match.white.id}`);
    const blueTableCard = screen.getByTestId(`judoka-card-${baseData.match.blue.id}`);

    await user.click(playPauseButton);
    await user.click(within(whiteTableCard).getByRole('button', { name: /Waza-ari/i }));
    await user.click(within(blueTableCard).getByRole('button', { name: /Waza-ari/i }));
    await user.click(within(blueTableCard).getByRole('button', { name: /Shido/i }));

    await waitFor(() => {
      expect(within(whiteCardView as HTMLElement).getByTestId('judoka-score'))
        .toHaveTextContent('0 1 0');
      expect(within(blueCardView as HTMLElement).getByTestId('judoka-score'))
        .toHaveTextContent('0 1 0');
      expect(within(blueCardView as HTMLElement).queryAllByTestId('shido-yellow')).toHaveLength(1);
    });

    // Activate Osae-komi and verify /view shows Osae-komi timer
    await user.click(within(whiteTableCard).getByRole('button', { name: /Osae-komi/i }));
    vi.advanceTimersByTime(3 * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(view.getByTestId('timer-osaekomi-white')).toHaveTextContent('3');
    });

    // Stop Osae-komi (Toketa) before 5s, advance to 00:00 tied 1-1 Waza-ari, enter Golden Score
    await user.click(within(whiteTableCard).getByRole('button', { name: /Toketa/i }));
    vi.advanceTimersByTime(baseData.category.duration * TIME_CLOCK_MULTIPLIER);
    await waitFor(() => {
      expect(view.getByTestId('timer')).toHaveTextContent('00:00');
    });

    await user.click(playPauseButton);
    vi.advanceTimersByTime(5 * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(view.getByTestId('golden-score-badge')).toBeVisible();
      expect(view.getByTestId('timer')).toHaveTextContent('00:05');
    });
  });

  it('highlights winner on /view for Hansoku-make, Forfeit, and Double Hansoku-make', async () => {
    const user = userEvent.setup();
    render(MatchPage, { data: baseData });
    const { container: viewContainer } = render(ViewPage);
    const whiteCardView = viewContainer.querySelector('.judoka-white-card') as HTMLElement;
    const blueCardView = viewContainer.querySelector('.judoka-blue-card') as HTMLElement;

    // Direct Hansoku-make with expulsion on Blue -> White highlighted as winner
    await user.click(screen.getByTestId('match-decisions-trigger'));
    let dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getAllByRole('button', { name: /Espulsione/i })[1]);

    await waitFor(() => {
      expect(whiteCardView.classList).toContain('local-winner');
      expect(blueCardView.classList).not.toContain('local-winner');
      expect(within(whiteCardView).getByTestId('judoka-score')).toHaveTextContent('0 0 0');
    });

    // Undo and apply Forfeit on White -> Blue highlighted as winner
    await user.click(screen.getByTestId('match-decisions-trigger'));
    await user.click(screen.getByTestId('clear-match-decision'));

    await user.click(screen.getByTestId('match-decisions-trigger'));
    dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getAllByRole('button', { name: /Assenza \/ Ritiro/i })[0]);

    await waitFor(() => {
      expect(blueCardView.classList).toContain('local-winner');
      expect(whiteCardView.classList).not.toContain('local-winner');
    });

    // Undo and apply Double Hansoku-make -> neither highlighted as winner
    await user.click(screen.getByTestId('match-decisions-trigger'));
    await user.click(screen.getByTestId('clear-match-decision'));

    await user.click(screen.getByTestId('match-decisions-trigger'));
    dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Double Hansoku-make/i }));

    await waitFor(() => {
      expect(whiteCardView.classList).not.toContain('local-winner');
      expect(blueCardView.classList).not.toContain('local-winner');
    });
  });
});
