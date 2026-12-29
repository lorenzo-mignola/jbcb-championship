import type { Judoka } from '#types/judoka.type';
import type { Rounds } from '#types/rounds.type';

import { getRandomElement } from '#utils/match-utils';

import { createRoundMatches } from './create-matches';
import { removeJudoka } from './remove-judoka';

function getCountsAndFirstRound(athletes: Judoka[]) {
  const athletesCount = athletes.length;
  const winnerRounds = Math.log2(athletesCount);

  if (winnerRounds === Math.floor(winnerRounds)) {
    return {
      athleteFirstRound: athletes,
      athletesCount,
      byeAthletes: [],
      winnerRounds,
    };
  }

  const nextWinnerRounds = Math.floor(winnerRounds) + 1;
  const athletesCountCeil = 2 ** nextWinnerRounds;
  let remaining = athletes;
  const athletesToPick = athletesCount - (athletesCountCeil - athletesCount);
  const athleteFirstRound = Array.from({ length: athletesToPick }).map(() => {
    const picked = getRandomElement(remaining);
    remaining = removeJudoka(remaining, picked);
    return picked;
  });

  return {
    athleteFirstRound,
    athletesCount: athletesCountCeil,
    byeAthletes: remaining,
    winnerRounds: nextWinnerRounds,
  };
}

export function createRounds(athletes: Judoka[]): Rounds {
  const { athleteFirstRound, athletesCount, byeAthletes, winnerRounds }
    = getCountsAndFirstRound(athletes);

  const rounds: Rounds = [];

  let winnerAthletesCount = athletesCount / 2;
  for (let round = 1; round <= winnerRounds; round++) {
    const isFirstRound = round === 1;
    const isLastRound = round === winnerRounds;
    const isFirstOrLast = isFirstRound || isLastRound;

    const roundMatch = {
      loser: isFirstOrLast
        ? []
        : createRoundMatches(winnerAthletesCount).map(match => ({
          ...match,
          isRepechage: true,
        })),
      repechage: isFirstOrLast
        ? []
        : createRoundMatches(winnerAthletesCount).map(match => ({
          ...match,
          isRepechage: true,
        })),
      winner: isFirstRound
        ? createRoundMatches(winnerAthletesCount, athleteFirstRound, byeAthletes)
        : createRoundMatches(winnerAthletesCount),
    };
    rounds.push(roundMatch);
    winnerAthletesCount /= 2;
  }

  return rounds;
}
