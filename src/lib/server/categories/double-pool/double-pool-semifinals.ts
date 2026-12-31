import type { DoublePoolCategory } from '#types/category.type';
import type { Match } from '#types/match.type';

import { getRankingPool } from '#server/ranking';
import { isJudokaWinner } from '#utils/judoka-utils';

import { resetMatchJudoka } from '../shared/match';
import { getExcludedLoserId } from '../shared/pool-matches';

function getExcludedIds(matches: Match[]): Set<string> {
  const excluded = new Set<string>();
  for (const match of matches) {
    const id = getExcludedLoserId(match);
    if (id) {
      excluded.add(id);
    }
  }
  return excluded;
}

export function getSemifinalPair(category: DoublePoolCategory, index: 0 | 1) {
  const winnerPool = category.pools[index === 0
    ? 'A'
    : 'B'];
  const winnerPoolAthletes = category.pools[index === 0
    ? 'aAthletes'
    : 'bAthletes'];
  const loserPool = category.pools[index === 0
    ? 'B'
    : 'A'];
  const loserPoolAthletes = category.pools[index === 0
    ? 'bAthletes'
    : 'aAthletes'];
  const excludedWinner = getExcludedIds(winnerPool);
  const excludedLoser = getExcludedIds(loserPool);
  const whiteId = getRankingPool(winnerPool, winnerPoolAthletes)
    .filter(r => Boolean(r.id) && !excludedWinner.has(r.id!))[0]
    ?.id;
  const blueId = getRankingPool(loserPool, loserPoolAthletes)
    .filter(r => Boolean(r.id) && !excludedLoser.has(r.id!))[1]
    ?.id;

  return {
    blue: resetMatchJudoka(
      category.athletes.find(athlete => athlete.id === blueId),
    ),
    white: resetMatchJudoka(
      category.athletes.find(athlete => athlete.id === whiteId),
    ),
  };
}

export function populateSemifinals(category: DoublePoolCategory): DoublePoolCategory {
  const firstSemifinalIndex = category.matches.length - 3;
  const secondSemifinalIndex = category.matches.length - 2;
  const semifinals = category.semifinals.map((match, index) => ({
    ...match,
    ...getSemifinalPair(category, index as 0 | 1),
  })) as [Match, Match];

  const matches = category.matches.map((match, index) => {
    if (index === firstSemifinalIndex) {
      return {
        ...match,
        ...getSemifinalPair(category, 0),
      };
    }
    if (index === secondSemifinalIndex) {
      return {
        ...match,
        ...getSemifinalPair(category, 1),
      };
    }
    return match;
  });

  return {
    ...category,
    matches,
    semifinals,
  };
}

export function populateFinalFromSemifinals(category: DoublePoolCategory): DoublePoolCategory {
  const [firstSemi, secondSemi] = category.semifinals;
  const winnerFirstSemi = isJudokaWinner(firstSemi.winner)
    ? firstSemi[firstSemi.winner]
    : undefined;
  const winnerSecondSemi = isJudokaWinner(secondSemi.winner)
    ? secondSemi[secondSemi.winner]
    : undefined;
  const finalMatch: Match = {
    ...category.finalMatch,
    blue: resetMatchJudoka(winnerSecondSemi),
    white: resetMatchJudoka(winnerFirstSemi),
  };

  return {
    ...category,
    finalMatch,
    matches: category.matches.map(match =>
      match.id !== finalMatch.id
        ? match
        : finalMatch,
    ),
  };
}
