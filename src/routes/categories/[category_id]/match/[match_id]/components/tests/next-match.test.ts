import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { saveMatchCommand } from '#remote/categories.remote';
import categoryMock from '#tests/mock/category.json';
import matchMock from '#tests/mock/match.json';
import match2Mock from '#tests/mock/match2.json';
import { ONE_SECOND_TIMER } from '#tests/util/constants';
import { formatTimeString } from '#utils/timer-utils';

// eslint-disable-next-line no-restricted-imports -- test imports route page
import Match from '../../+page.svelte';

vi.mock('#remote/categories.remote', () => ({
  saveMatchCommand: vi.fn(),
}));
vi.mock('$app/navigation', () => ({
  goto: vi.fn(),
}));

const data = {
  category: categoryMock,
  isMedalMatch: false,
  match: matchMock,
  nextMatch: match2Mock,
};

describe('next match', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should reset timer', async () => {
    const mockSaveMatch = vi.mocked(saveMatchCommand);
    mockSaveMatch.mockResolvedValueOnce({
      ...categoryMock,
      currentMatch: match2Mock.id,
    } as any);

    const user = userEvent.setup();
    const { id } = data.match.white;
    render(Match, { data });

    const card = screen.getByTestId(`judoka-card-${id}`);
    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const buttonIppon = within(card).getByRole<HTMLButtonElement>('button', {
      name: /Ippon/i,
    });

    await user.click(playPauseButton);

    vi.advanceTimersByTime(3 * ONE_SECOND_TIMER);

    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent(
        formatTimeString(data.category.duration - 3 * 10),
      );
    });
    await user.click(buttonIppon);

    await user.click(screen.getByText('Termina incontro'));

    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent(
        formatTimeString(data.category.duration),
      );
    });
    expect(screen.getByTestId<HTMLButtonElement>('play-pause').classList).toContain('play');
  });
});
