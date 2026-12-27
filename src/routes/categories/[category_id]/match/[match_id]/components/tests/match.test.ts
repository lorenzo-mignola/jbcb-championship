import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { matchState } from '#state/match/match-state.svelte';
import categoryMock from '#tests/mock/category.json';
import matchMock from '#tests/mock/match.json';
import matc2hMock from '#tests/mock/match2.json';
import { ONE_SECOND_TIMER, TIME_CLOCK_MULTIPLIER } from '#tests/util/constants';

// eslint-disable-next-line no-restricted-imports -- test imports route page
import Match from '../../+page.svelte';

const data = {
  category: categoryMock,
  isMedalMatch: false,
  match: matchMock,
  nextMatch: matc2hMock,
};

describe('match data', () => {
  it('should render the category name', () => {
    render(Match, { data });

    expect(screen.getByText('TEST CATEGORY')).toBeInTheDocument();
  });

  it('should render next match', () => {
    render(Match, { data });
    const nextMatchElement = screen.getByTestId('next-match');

    expect(within(nextMatchElement).getByText('BIANCO judoka')).toBeInTheDocument();
    expect(within(nextMatchElement).getByText('BLU judoka')).toBeInTheDocument();
  });

  it('renders white judoka on top and blue judoka on bottom', () => {
    render(Match, { data });

    const whiteCard = screen.getByTestId(`judoka-card-${data.match.white.id}`);
    const blueCard = screen.getByTestId(`judoka-card-${data.match.blue.id}`);

    expect(whiteCard.classList).toContain('judoka-white-card');
    expect(blueCard.classList).toContain('judoka-blue-card');
    expect(
      whiteCard.compareDocumentPosition(blueCard) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});

describe('initial state match', () => {
  it('should render the time', () => {
    render(Match, { data });

    expect(screen.getByTestId('timer')).toHaveTextContent('02:00');
  });

  it('should have the play button enabled', () => {
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');

    expect(playPauseButton.disabled).toBeFalsy();
  });

  it('should have the play button enabled with "play" class', () => {
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');

    expect(playPauseButton.classList).toContain('play');
  });

  it('should have the play button enabled with "play" icon', () => {
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');

    expect(within(playPauseButton).getByTestId('play-icon')).toBeInTheDocument();
  });
});

describe('play timer', () => {
  it('when play button is clicked should have "stop" class', async () => {
    const user = userEvent.setup();
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    await user.click(playPauseButton);

    expect(playPauseButton.classList).toContain('stop');
  });

  it('when play button is clicked should have "stop" icon', async () => {
    const user = userEvent.setup();
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    await user.click(playPauseButton);

    expect(within(playPauseButton).getByTestId('stop-icon')).toBeInTheDocument();
  });
});

describe('end match', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('after 2 sec timer should show (categoryDuration - 2)', async () => {
    const user = userEvent.setup({
      advanceTimers: (ms: number) => vi.advanceTimersByTime(ms),
    });
    render(Match, { data });

    // start play timer
    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    await user.click(playPauseButton);

    vi.advanceTimersByTime(2 * ONE_SECOND_TIMER);

    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('01:58');
    });
  });

  it('when time is ended timer should be 00:00', async () => {
    const user = userEvent.setup({
      advanceTimers: (ms: number) => vi.advanceTimersByTime(ms),
    });
    render(Match, { data });

    // start play timer
    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    await user.click(playPauseButton);

    vi.advanceTimersByTime(data.category.duration * TIME_CLOCK_MULTIPLIER);

    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    });
    expect(matchState.match?.winner).toBeUndefined();
  });

  it('when time is ended should show play button', async () => {
    const user = userEvent.setup({
      advanceTimers: (ms: number) => vi.advanceTimersByTime(ms),
    });
    render(Match, { data });

    // start play timer
    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    await user.click(playPauseButton);

    vi.advanceTimersByTime(data.category.duration * TIME_CLOCK_MULTIPLIER);

    await waitFor(() => {
      expect(playPauseButton.classList).toContain('play');
    });
    expect(within(playPauseButton).getByTestId('play-icon')).toBeInTheDocument();
  });

  it.each([
    ['white', 'blue'],
  ] as const)(
    'when time is ended and %s has 1 wazari is the winner',
    async (type) => {
      const user = userEvent.setup({
        advanceTimers: (ms: number) => vi.advanceTimersByTime(ms),
      });
      const { id } = data.match[type];
      render(Match, { data });

      // start play timer
      const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
      const buttonWazari = within(
        screen.getByTestId(`judoka-card-${id}`),
      ).getByRole<HTMLButtonElement>('button', {
        name: /Waza-ari/i,
      });

      await user.click(playPauseButton);
      await user.click(buttonWazari);
      vi.advanceTimersByTime(data.category.duration * TIME_CLOCK_MULTIPLIER);

      await waitFor(() => {
        expect(playPauseButton.classList).toContain('play');
      });
      expect(matchState.match?.winner).toBe(type);
    },
  );

  it('should not set winner when both has 1 wazari', async () => {
    const user = userEvent.setup({
      advanceTimers: (ms: number) => vi.advanceTimersByTime(ms),
    });
    const { blue, white } = data.match;
    const whiteId = white.id;
    const blueId = blue.id;
    expect(matchState.match?.winner).toBeUndefined();
    render(Match, { data });

    // start play timer
    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const buttonWazariWhite = within(
      screen.getByTestId(`judoka-card-${whiteId}`),
    ).getByRole<HTMLButtonElement>('button', {
      name: /Waza-ari/i,
    });
    const buttonWazariBlue = within(
      screen.getByTestId(`judoka-card-${blueId}`),
    ).getByRole<HTMLButtonElement>('button', {
      name: /Waza-ari/i,
    });

    await user.click(playPauseButton);
    await waitFor(() => {
      expect(playPauseButton.classList).toContain('stop');
    });
    await user.click(buttonWazariWhite);
    await user.click(buttonWazariBlue);

    vi.advanceTimersByTime(data.category.duration * TIME_CLOCK_MULTIPLIER);

    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    });
    expect(matchState.match?.winner).toBeUndefined();
  });

  it('does not accumulate yuko and decides waza-ari ties by yuko at 00:00', async () => {
    const user = userEvent.setup({
      advanceTimers: (ms: number) => vi.advanceTimersByTime(ms),
    });
    const whiteCardId = data.match.white.id;
    const blueCardId = data.match.blue.id;
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const whiteCard = screen.getByTestId(`judoka-card-${whiteCardId}`);
    const blueCard = screen.getByTestId(`judoka-card-${blueCardId}`);

    await user.click(playPauseButton);
    // Both score 1 waza-ari, white scores 2 yuko, blue scores 1 yuko
    await user.click(within(whiteCard).getByRole('button', { name: /Waza-ari/i }));
    await user.click(within(blueCard).getByRole('button', { name: /Waza-ari/i }));
    await user.click(within(whiteCard).getByRole('button', { name: /Yuko/i }));
    await user.click(within(whiteCard).getByRole('button', { name: /Yuko/i }));
    await user.click(within(blueCard).getByRole('button', { name: /Yuko/i }));

    // 2 Yuko must NOT accumulate into a 2nd Waza-ari or end the match early
    expect(within(whiteCard).getByTestId('judoka-score')).toHaveTextContent('0 1 2');
    expect(matchState.match?.winner).toBeUndefined();

    // At 00:00, higher Yuko breaks the 1-1 Waza-ari tie
    vi.advanceTimersByTime(data.category.duration * TIME_CLOCK_MULTIPLIER);
    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    });
    expect(matchState.match?.winner).toBe('white');
  });

  it('awards win to 1 waza-ari over multiple yuko at 00:00', async () => {
    const user = userEvent.setup({
      advanceTimers: (ms: number) => vi.advanceTimersByTime(ms),
    });
    const whiteCardId = data.match.white.id;
    const blueCardId = data.match.blue.id;
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const whiteCard = screen.getByTestId(`judoka-card-${whiteCardId}`);
    const blueCard = screen.getByTestId(`judoka-card-${blueCardId}`);

    await user.click(playPauseButton);
    await user.click(within(whiteCard).getByRole('button', { name: /Waza-ari/i }));
    await user.click(within(blueCard).getByRole('button', { name: /Yuko/i }));
    await user.click(within(blueCard).getByRole('button', { name: /Yuko/i }));
    await user.click(within(blueCard).getByRole('button', { name: /Yuko/i }));

    expect(within(blueCard).getByTestId('judoka-score')).toHaveTextContent('0 0 3');
    expect(matchState.match?.winner).toBeUndefined();

    vi.advanceTimersByTime(data.category.duration * TIME_CLOCK_MULTIPLIER);
    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    });
    expect(matchState.match?.winner).toBe('white');
  });

  it('does not break a regulation tie using 1 or 2 shido at 00:00', async () => {
    const user = userEvent.setup({
      advanceTimers: (ms: number) => vi.advanceTimersByTime(ms),
    });
    const blueCardId = data.match.blue.id;
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const blueCard = screen.getByTestId(`judoka-card-${blueCardId}`);

    await user.click(playPauseButton);
    await user.click(within(blueCard).getByRole('button', { name: /Shido/i }));
    await user.click(within(blueCard).getByRole('button', { name: /Shido/i }));

    vi.advanceTimersByTime(data.category.duration * TIME_CLOCK_MULTIPLIER);
    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    });
    expect(matchState.match?.winner).toBeUndefined();
  });
});
