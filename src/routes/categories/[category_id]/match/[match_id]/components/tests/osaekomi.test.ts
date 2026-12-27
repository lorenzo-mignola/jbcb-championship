import type { UserEvent } from '@testing-library/user-event';

import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { matchState } from '#state/match/match-state.svelte';
import { osaekomiState } from '#state/match/osaekomi-state.svelte';
import { timerState } from '#state/match/timer-state.svelte';
import categoryMock from '#tests/mock/category.json';
import matchMock from '#tests/mock/match.json';
import match2Mock from '#tests/mock/match2.json';
import { ONE_SECOND_TIMER, TIME_CLOCK_MULTIPLIER } from '#tests/util/constants';
import { getOpponentType } from '#utils/judoka-utils';

// eslint-disable-next-line no-restricted-imports -- test imports route page
import Match from '../../+page.svelte';

const data = {
  category: categoryMock,
  isMedalMatch: false,
  match: matchMock,
  nextMatch: match2Mock,
};

async function setupOsaekomi(user: UserEvent, id: string) {
  render(Match, { data });

  // start play timer
  const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
  await user.click(playPauseButton);

  vi.advanceTimersByTime(3 * ONE_SECOND_TIMER);
  const card = screen.getByTestId(`judoka-card-${id}`);
  const buttonOsaekomi = within(card).getByRole<HTMLButtonElement>('button', {
    name: /Osae-komi/i,
  });

  await user.click(buttonOsaekomi);
  return {
    card,
    playPauseButton,
  };
}

describe.each([
  ['white', 'blue'],
] as const)('osaekomi for %s', (type) => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should activate osaekomi on click', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    await setupOsaekomi(user, id);

    expect(screen.getByTestId(`timer-osaekomi-${type}`)).toBeInTheDocument();
  });

  it('should have toketa button', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const { card } = await setupOsaekomi(user, id);

    expect(within(card).getByRole('button', { name: /Toketa/i })).toBeInTheDocument();
  });

  it('should stop osakeomi when timer is stopped (click)', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const { playPauseButton } = await setupOsaekomi(user, id);

    expect(screen.getByTestId(`timer-osaekomi-${type}`)).toBeInTheDocument();

    // stop
    await user.click(playPauseButton);

    expect(screen.queryByTestId(`timer-osaekomi-${type}`)).toBeNull();
  });

  it('should stop osakeomi when timer is stopped (keyboard)', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    await setupOsaekomi(user, id);

    expect(screen.getByTestId(`timer-osaekomi-${type}`)).toBeInTheDocument();

    // stop
    await user.keyboard(' ');

    expect(screen.queryByTestId(`timer-osaekomi-${type}`)).toBeNull();
  });

  it('should have osakeomi when toketa button is clicked', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const { card } = await setupOsaekomi(user, id);

    const buttonToketa = within(card).getByRole<HTMLButtonElement>('button', {
      name: /Toketa/i,
    });

    await user.click(buttonToketa);

    expect(within(card).getByRole('button', { name: /Osae-komi/i })).toBeInTheDocument();
    expect(screen.queryByTestId(`timer-osaekomi-${type}`)).not.toBeInTheDocument();
  });

  it('after 5 seconds should have 1 yuko', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const { card } = await setupOsaekomi(user, id);

    vi.advanceTimersByTime(5 * ONE_SECOND_TIMER);

    await waitFor(() => {
      expect(within(card).getByTestId('judoka-score')).toHaveTextContent('0 0 1');
    });

    await waitFor(() => {
      expect(matchState.match?.[type]?.yuko).toBe(1);
    });
  });

  it('after 10 seconds should have 1 point', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const { card } = await setupOsaekomi(user, id);

    vi.advanceTimersByTime(10 * ONE_SECOND_TIMER);

    await waitFor(() => {
      expect(within(card).getByTestId('judoka-score')).toHaveTextContent('0 1 0');
    });
  });

  it('after 10 seconds should have 1 wazari', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    await setupOsaekomi(user, id);

    vi.advanceTimersByTime(10 * ONE_SECOND_TIMER);

    await waitFor(() => {
      expect(matchState.match?.[type]?.wazari).toBe(1);
    });
  });

  it('after 20 seconds should have 1 ippon', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const { card } = await setupOsaekomi(user, id);

    vi.advanceTimersByTime(10 * ONE_SECOND_TIMER);
    await waitFor(() => expect(matchState.match?.[type]?.wazari).toBe(1));

    vi.advanceTimersByTime(10 * ONE_SECOND_TIMER);

    await waitFor(() => {
      expect(within(card).getByTestId('judoka-score')).toHaveTextContent('1 0 0');
    });

    await waitFor(() => {
      expect(matchState.match?.[type]?.wazari).toBe(0);
      expect(matchState.match?.[type]?.ippon).toBe(1);
    });
  });

  it('when 1 wazari is set after 10 seconds should have 2 wazari', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const { card } = await setupOsaekomi(user, id);

    const buttonWazari = within(card).getByRole<HTMLButtonElement>('button', {
      name: /Waza-ari/i,
    });

    await user.click(buttonWazari);

    vi.advanceTimersByTime(10 * ONE_SECOND_TIMER);

    await waitFor(() => {
      expect(within(card).getByTestId('judoka-score')).toHaveTextContent('0 2 0');
    });

    await waitFor(() => {
      expect(matchState.match?.[type]?.wazari).toBe(2);
      expect(matchState.match?.[type]?.ippon).toBe(0);
      expect(matchState.match?.winner).toBe(type);
    });
  });

  it('allows awarding shido to pinned uke without interrupting osaekomi', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const opponentType = getOpponentType(type)!;
    const { id: opponentId } = data.match[opponentType];
    await setupOsaekomi(user, id);

    const opponentCard = screen.getByTestId(`judoka-card-${opponentId}`);
    const opponentShidoButton = within(opponentCard).getByRole<HTMLButtonElement>('button', {
      name: /Shido/i,
    });
    const opponentIpponButton = within(opponentCard).getByRole<HTMLButtonElement>('button', {
      name: /Ippon/i,
    });

    expect(opponentShidoButton.disabled).toBe(false);
    expect(opponentIpponButton.disabled).toBe(true);

    await user.click(opponentShidoButton);

    expect(matchState.match?.[opponentType]?.shido).toBe(1);
    expect(osaekomiState.type).toBe(type);
    expect(osaekomiState.isPlaying).toBe(true);
    expect(screen.getByTestId(`timer-osaekomi-${type}`)).toBeInTheDocument();
  });

  it('does not let pinned leader win at 00:00 during osaekomi and lets tori win', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const opponentType = getOpponentType(type)!;
    const { id: opponentId } = data.match[opponentType];
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const toriCard = screen.getByTestId(`judoka-card-${id}`);
    const ukeCard = screen.getByTestId(`judoka-card-${opponentId}`);

    await user.click(playPauseButton);
    // Uke scores a yuko and leads
    await user.click(within(ukeCard).getByRole('button', { name: /Yuko/i }));

    // Advance near end of regulation time, then Tori initiates osaekomi
    vi.advanceTimersByTime((data.category.duration - 20) * TIME_CLOCK_MULTIPLIER);
    await user.click(within(toriCard).getByRole('button', { name: /Osae-komi/i }));

    // Reach 00:00 while hold is active (2s elapsed in hold)
    vi.advanceTimersByTime(2 * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    });

    // Uke must NOT win prematurely; extra time continues
    expect(matchState.match?.winner).toBeUndefined();
    expect(osaekomiState.isExtraTime).toBe(true);
    const ukeOsaekomiButton = within(ukeCard).getByRole<HTMLButtonElement>('button', {
      name: /Osae-komi/i,
    });
    expect(ukeOsaekomiButton.disabled).toBe(true);

    // At 5s hold -> Tori gets yuko (tied 1-1 yuko), match still continues
    vi.advanceTimersByTime(3 * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(matchState.match?.[type]?.yuko).toBe(1);
    });
    expect(matchState.match?.winner).toBeUndefined();

    // At 10s hold -> Tori upgrades yuko to waza-ari and wins in extra time
    vi.advanceTimersByTime(5 * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(matchState.match?.winner).toBe(type);
    });

    // Timer display must remain at 00:00 (not reset to full duration)
    expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    expect(timerState.timer).toBe(0);
    const toriToketaButton = within(toriCard).getByRole<HTMLButtonElement>('button', {
      name: /Toketa/i,
    });
    expect(toriToketaButton.disabled).toBe(true);
  });

  it('awards win to pinned leader after toketa in extra time if still leading', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const opponentType = getOpponentType(type)!;
    const { id: opponentId } = data.match[opponentType];
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const toriCard = screen.getByTestId(`judoka-card-${id}`);
    const ukeCard = screen.getByTestId(`judoka-card-${opponentId}`);

    await user.click(playPauseButton);
    await user.click(within(ukeCard).getByRole('button', { name: /Waza-ari/i }));

    vi.advanceTimersByTime((data.category.duration - 20) * TIME_CLOCK_MULTIPLIER);
    await user.click(within(toriCard).getByRole('button', { name: /Osae-komi/i }));

    vi.advanceTimersByTime(2 * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    });
    expect(matchState.match?.winner).toBeUndefined();

    // Uke escapes before Tori catches up
    await user.click(within(toriCard).getByRole('button', { name: /Toketa/i }));

    await waitFor(() => {
      expect(matchState.match?.winner).toBe(opponentType);
    });
    expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
  });

  it('freezes both clocks on Sono-mama and resumes both on Yoshi until threshold', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const { card, playPauseButton } = await setupOsaekomi(user, id);

    // Hold for 3 seconds
    vi.advanceTimersByTime(3 * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(screen.getByTestId(`timer-osaekomi-${type}`)).toHaveTextContent('3');
    });

    // Sono-mama: click the pause button inside the timer row (next to Osae-komi)
    const timerContainer = screen.getByTestId('timer');
    const sonomamaButton = within(timerContainer).getByRole<HTMLButtonElement>('button');
    await user.click(sonomamaButton);

    expect(osaekomiState.isPlaying).toBe(false);
    expect(timerState.isPlaying).toBe(false);
    const frozenMainTimer = timerState.timer;
    const frozenOsaekomiTimer = osaekomiState.timer;
    const frozenTimerText = screen.getByTestId('timer').textContent;

    // Time passing during Sono-mama must NOT advance either clock
    vi.advanceTimersByTime(4 * ONE_SECOND_TIMER);
    expect(timerState.timer).toBe(frozenMainTimer);
    expect(osaekomiState.timer).toBe(frozenOsaekomiTimer);
    expect(screen.getByTestId('timer').textContent).toBe(frozenTimerText);

    // Yoshi: click main play button to resume both main timer and Osae-komi
    await user.click(playPauseButton);
    expect(osaekomiState.isPlaying).toBe(true);
    expect(timerState.isPlaying).toBe(true);

    // Remaining seconds to reach 5s threshold -> Yuko awarded
    vi.advanceTimersByTime((5 - frozenOsaekomiTimer) * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(within(card).getByTestId('judoka-score')).toHaveTextContent('0 0 1');
    });
    expect(matchState.match?.[type]?.yuko).toBe(1);
  });

  it('ends match immediately when pinned uke receives 3rd shido during osaekomi', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    const opponentType = getOpponentType(type)!;
    const { id: opponentId } = data.match[opponentType];
    const { card } = await setupOsaekomi(user, id);

    const opponentCard = screen.getByTestId(`judoka-card-${opponentId}`);
    const opponentShidoButton = within(opponentCard).getByRole<HTMLButtonElement>('button', {
      name: /Shido/i,
    });

    await user.click(opponentShidoButton);
    await user.click(opponentShidoButton);
    await user.click(opponentShidoButton);

    expect(matchState.match?.winner).toBe(type);
    expect(matchState.match?.winReason).toBe('hansoku_make');
    expect(within(card).getByTestId('judoka-score')).toHaveTextContent('0 0 0');
    expect(within(opponentCard).getByTestId('shido-red')).toBeInTheDocument();
  });

  it('exits extra time on toketa when tied and allows starting Golden Score', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const toriCard = screen.getByTestId(`judoka-card-${id}`);

    await user.click(playPauseButton);
    vi.advanceTimersByTime((data.category.duration - 20) * TIME_CLOCK_MULTIPLIER);
    await user.click(within(toriCard).getByRole('button', { name: /Osae-komi/i }));

    vi.advanceTimersByTime(2 * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    });
    expect(osaekomiState.isExtraTime).toBe(true);
    expect(playPauseButton.disabled).toBe(true);

    // Uke escapes at 2s (before 5s Yuko) -> scores remain tied 0-0
    await user.click(within(toriCard).getByRole('button', { name: /Toketa/i }));
    await waitFor(() => {
      expect(osaekomiState.isExtraTime).toBe(false);
    });
    expect(matchState.match?.winner).toBeUndefined();
    expect(playPauseButton.disabled).toBe(false);

    // Referee starts Golden Score
    await user.click(playPauseButton);
    expect(timerState.isGoldenScore).toBe(true);
    expect(screen.getByTestId('golden-score-badge')).toBeVisible();
  });

  it('resumes extra-time osaekomi on Yoshi after Sono-mama without Golden Score', async () => {
    const user = userEvent.setup();
    const { id } = data.match[type];
    render(Match, { data });

    const playPauseButton = screen.getByTestId<HTMLButtonElement>('play-pause');
    const toriCard = screen.getByTestId(`judoka-card-${id}`);

    await user.click(playPauseButton);
    vi.advanceTimersByTime((data.category.duration - 20) * TIME_CLOCK_MULTIPLIER);
    await user.click(within(toriCard).getByRole('button', { name: /Osae-komi/i }));

    // Reach 00:00 while hold is active -> enters Osae-komi Extra Time
    vi.advanceTimersByTime(2 * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
    });
    expect(osaekomiState.isExtraTime).toBe(true);
    expect(playPauseButton.disabled).toBe(true);

    // Sono-mama during extra time freezes hold and enables Play (Yoshi)
    const timerContainer = screen.getByTestId('timer');
    const sonomamaButton = within(timerContainer).getByRole<HTMLButtonElement>('button');
    await user.click(sonomamaButton);

    expect(osaekomiState.isPlaying).toBe(false);
    expect(playPauseButton.disabled).toBe(false);
    const frozenHold = osaekomiState.timer;

    vi.advanceTimersByTime(4 * ONE_SECOND_TIMER);
    expect(osaekomiState.timer).toBe(frozenHold);
    expect(timerState.isGoldenScore).toBe(false);

    // Yoshi resumes extra-time hold without flipping into Golden Score
    await user.click(playPauseButton);
    expect(osaekomiState.isPlaying).toBe(true);
    expect(timerState.isGoldenScore).toBe(false);
    expect(timerState.timer).toBe(0);
    expect(playPauseButton.disabled).toBe(true);

    // Reaching 5s awards Yuko and wins in extra time at 00:00 (not Golden Score)
    vi.advanceTimersByTime((5 - frozenHold) * ONE_SECOND_TIMER);
    await waitFor(() => {
      expect(matchState.match?.winner).toBe(type);
    });
    expect(matchState.match?.goldenScore).toBe(false);
    expect(matchState.match?.finalTime).toBe(0);
    expect(screen.getByTestId('timer')).toHaveTextContent('00:00');
  });
});
