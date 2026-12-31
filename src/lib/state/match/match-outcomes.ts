import { produce } from 'immer';

import type { JudokaType, Match } from '#types/match.type';

import { getOpponentType } from '#utils/judoka-utils';

export interface TimerSnapshot {
  isGoldenScore: boolean;
  timer: number;
}

export function applyDirectHansokuMake(
  match: Match,
  loserType: JudokaType,
  excludeLoser: boolean,
  snapshot: TimerSnapshot,
): Match | undefined {
  const opponentType = getOpponentType(loserType);
  if (!opponentType || !match[opponentType]) {
    return undefined;
  }

  return produce(match, (draft) => {
    draft.winner = opponentType;
    draft.winReason = 'hansoku_make';
    draft.excludeLoser = excludeLoser || undefined;
    draft.finalTime = snapshot.timer;
    draft.goldenScore = snapshot.isGoldenScore;
  });
}

export function applyForfeit(
  match: Match,
  loserType: JudokaType,
  snapshot: TimerSnapshot,
): Match | undefined {
  const opponentType = getOpponentType(loserType);
  if (!opponentType || !match[opponentType]) {
    return undefined;
  }

  return produce(match, (draft) => {
    draft.winner = opponentType;
    draft.winReason = 'forfeit';
    draft.excludeLoser = true;
    draft.finalTime = snapshot.timer;
    draft.goldenScore = snapshot.isGoldenScore;
  });
}

export function applyDoubleHansokuMake(match: Match, snapshot: TimerSnapshot): Match {
  return produce(match, (draft) => {
    draft.winner = 'none';
    draft.winReason = 'hansoku_make';
    draft.excludeLoser = undefined;
    draft.finalTime = snapshot.timer;
    draft.goldenScore = snapshot.isGoldenScore;
  });
}

export function applyClearSpecialOutcome(match: Match): Match {
  return produce(match, (draft) => {
    draft.winner = undefined;
    draft.winReason = undefined;
    draft.excludeLoser = undefined;
    draft.finalTime = null;
    draft.goldenScore = null;
  });
}

export function applyScoreWinner(
  match: Match,
  type: JudokaType,
  snapshot: TimerSnapshot,
): Match {
  return produce(match, (draft) => {
    if (!draft[type]) {
      return;
    }
    draft.winner = type;
    draft.finalTime = snapshot.timer;
    draft.goldenScore = snapshot.isGoldenScore;
  });
}

export function applyShidoDisqualification(
  match: Match,
  type: JudokaType,
  snapshot: TimerSnapshot,
): Match | undefined {
  const opponentType = getOpponentType(type);
  if (!opponentType || !match[opponentType]) {
    return undefined;
  }

  return produce(match, (draft) => {
    if (!draft[opponentType]) {
      return;
    }
    draft.winner = opponentType;
    draft.winReason = 'hansoku_make';
    draft.excludeLoser = undefined;
    draft.finalTime = snapshot.timer;
    draft.goldenScore = snapshot.isGoldenScore;
  });
}
