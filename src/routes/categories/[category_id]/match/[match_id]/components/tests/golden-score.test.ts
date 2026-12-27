import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { matchState } from '#state/match/match-state.svelte';
import { timerState } from '#state/match/timer-state.svelte';
import categoryMock from '#tests/mock/category.json';
import matchMock from '#tests/mock/match.json';
import match2Mock from '#tests/mock/match2.json';
import { ONE_SECOND_TIMER, TIME_CLOCK_MULTIPLIER } from '#tests/util/constants';

// eslint-disable-next-line no-restricted-imports -- test imports route page
import Match from '../../+page.svelte';

const data = {
  category: categoryMock,
  isMedalMatch: false,
  match: matchMock,
  nextMatch: match2Mock,
};

async function setupGoldenScore() {
  const user = userEvent.setup();
  render(Match, { data });

  // start play timer
  const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
  await user.click(playPauseButton);

  vi.advanceTimersByTime(data.category.duration * TIME_CLOCK_MULTIPLIER);

  await waitFor(() => {
    expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
  });

  // start golden score
  await user.click(playPauseButton);
  expect(playPauseButton.classList).toContain('stop');
}

describe('golden score', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should show the golden score badge when is golden score', async () => {
    await setupGoldenScore();

    expect(screen.getByTestId('golden-score-badge')).toBeVisible();
  });

  it('should have the time go up', async () => {
    await setupGoldenScore();

    vi.advanceTimersByTime(10 * ONE_SECOND_TIMER);

    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:10');
    });
  });

  it.each([
    ['white', 'blue'],
  ] as const)(
    'should set winner %s when wazari on golden score',
    async (type) => {
      const user = userEvent.setup();
      const { id } = data.match[type];

      await setupGoldenScore();

      const card = screen.getByTestId(`judoka-card-${id}`);
      const buttonWazari = within(card).getByRole<HTMLButtonElement>('button', {
        name: /Waza-ari/i,
      });

      await user.click(buttonWazari);

      expect(matchState.match?.winner).toBe(type);
    },
  );

  it.each([
    ['white', 'blue'],
  ] as const)(
    'should set winner %s when yuko on golden score',
    async (type) => {
      const user = userEvent.setup();
      const { id } = data.match[type];

      await setupGoldenScore();

      const card = screen.getByTestId(`judoka-card-${id}`);
      const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
      const buttonYuko = within(card).getByRole<HTMLButtonElement>('button', {
        name: /Yuko/i,
      });

      await user.click(buttonYuko);

      expect(matchState.match?.winner).toBe(type);
      expect(playPauseButton.classList).toContain('play');
    },
  );

  it.each([
    ['white', 'blue'],
  ] as const)(
    'should set winner %s when wazari on golden score',
    async (type) => {
      const user = userEvent.setup();
      const { id } = data.match[type];

      await setupGoldenScore();

      const card = screen.getByTestId(`judoka-card-${id}`);
      const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
      const buttonWazari = within(card).getByRole<HTMLButtonElement>('button', {
        name: /Waza-ari/i,
      });

      await user.click(buttonWazari);

      expect(matchState.match?.winner).toBe(type);
      expect(playPauseButton.classList).toContain('play');
    },
  );

  it.each([
    ['white', 'blue'],
  ] as const)(
    'should set winner %s when wazari on golden score when score is 1-1',
    async (type) => {
      const user = userEvent.setup();
      const { id } = data.match[type];

      await setupGoldenScore();
      // match.update((currentMatch) =>
      //   produce(currentMatch, (draft) => {
      //     if (draft?.blue && draft.white) {
      //       draft.blue.wazari = 1;
      //       draft.white.wazari = 1;
      //     }
      //   })
      // );

      const card = screen.getByTestId(`judoka-card-${id}`);
      const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
      const buttonWazari = within(card).getByRole<HTMLButtonElement>('button', {
        name: /Waza-ari/i,
      });

      await user.click(buttonWazari);

      expect(matchState.match?.winner).toBe(type);
      expect(playPauseButton.classList).toContain('play');
    },
  );

  it.each([
    ['white', 'blue'],
  ] as const)(
    'should set winner %s when ippon on golden score',
    async (type) => {
      const user = userEvent.setup();
      const { id } = data.match[type];

      await setupGoldenScore();

      const card = screen.getByTestId(`judoka-card-${id}`);
      const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
      const buttonIppon = within(card).getByRole<HTMLButtonElement>('button', {
        name: /Ippon/i,
      });

      await user.click(buttonIppon);

      expect(matchState.match?.winner).toBe(type);
      expect(playPauseButton.classList).toContain('play');
    },
  );

  it('preserves golden score timer and badge when a match is won by yuko', async () => {
    const user = userEvent.setup();
    const { id } = data.match.white;

    await setupGoldenScore();
    vi.advanceTimersByTime(12 * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:12');
    });

    const card = screen.getByTestId(`judoka-card-${id}`);
    await user.click(within(card).getByRole('button', { name: /Yuko/i }));

    expect(matchState.match?.winner).toBe('white');
    expect(timerState.isGoldenScore).toBe(true);
    expect(screen.getByTestId('golden-score-badge')).toBeVisible();
    expect(screen.getByTestId('timer')).toHaveTextContent('00:12');
  });

  it('ends match immediately after 5s osaekomi (Yuko) in golden score', async () => {
    const user = userEvent.setup();
    const { id } = data.match.white;

    await setupGoldenScore();
    vi.advanceTimersByTime(3 * ONE_SECOND_TIMER);

    const card = screen.getByTestId(`judoka-card-${id}`);
    await user.click(within(card).getByRole('button', { name: /Osae-komi/i }));

    vi.advanceTimersByTime(5 * ONE_SECOND_TIMER);

    await waitFor(() => {
      expect(matchState.match?.winner).toBe('white');
    });
    expect(matchState.match?.white?.yuko).toBe(1);
    expect(matchState.match?.goldenScore).toBe(true);
    expect(screen.getByTestId<HTMLButtonElement>('play-pause').classList).toContain('play');
  });

  it('carries shido from regular time into golden score and ends on 3rd shido', async () => {
    const user = userEvent.setup();
    const whiteId = data.match.white.id;
    const blueId = data.match.blue.id;
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const whiteCard = screen.getByTestId(`judoka-card-${whiteId}`);
    const blueCard = screen.getByTestId(`judoka-card-${blueId}`);

    await user.click(playPauseButton);
    // Give 2 shidos to blue during regular time
    const blueShidoButton = within(blueCard).getByRole('button', { name: /Shido/i });
    await user.click(blueShidoButton);
    await user.click(blueShidoButton);

    // End regular time -> 2 shidos do not decide winner
    vi.advanceTimersByTime(data.category.duration * TIME_CLOCK_MULTIPLIER);
    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    });
    expect(matchState.match?.winner).toBeUndefined();

    // Start Golden Score -> 2 yellow cards still shown
    await user.click(playPauseButton);
    expect(screen.getByTestId('golden-score-badge')).toBeVisible();
    expect(within(blueCard).queryAllByTestId('shido-yellow')).toHaveLength(2);

    // 3rd shido in Golden Score -> white wins by Hansoku-make without technical ippon
    await user.click(blueShidoButton);
    expect(matchState.match?.winner).toBe('white');
    expect(matchState.match?.winReason).toBe('hansoku_make');
    expect(matchState.match?.goldenScore).toBe(true);
    expect(within(blueCard).getByTestId('shido-red')).toBeInTheDocument();
    expect(within(whiteCard).getByTestId('judoka-score')).toHaveTextContent('0 0 0');
  });
});
