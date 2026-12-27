import { produce } from 'immer';

import type { DoublePoolCategory } from '../../../types/category.type';
import type { Match } from '../../../types/match.type';

import { isJudokaWinner } from '../../../utils/judoka-utils';
import { getRankingPool } from '../../ranking/category';
import { resetAthlete } from '../brackets/reset-athlete';
import { applyPoolMatchUpdate, getExcludedLoserId } from '../singlePool/update-single-pool';

function isPoolMatch(category: DoublePoolCategory, matchId: string) {
  const { A, B } = category.pools;
  return (
    A.some(match => match.id === matchId)
    || B.some(match => match.id === matchId)
  );
}

function isPoolAorB(category: DoublePoolCategory, matchId: string) {
  const { A, B } = category.pools;
  if (A.some(match => match.id === matchId)) {
    return 'A';
  }
  if (B.some(match => match.id === matchId)) {
    return 'B';
  }
  throw new Error('No pool found');
}

function isSemiFinalMatch(category: DoublePoolCategory, matchId: string) {
  const { semifinals } = category;
  return semifinals.some(match => match.id === matchId);
}

function isFinalMatch(category: DoublePoolCategory, matchId: string) {
  const { finalMatch } = category;
  return finalMatch.id === matchId;
}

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

function getWhiteAndBlueSemifinal(category: DoublePoolCategory, index: 0 | 1) {
  const winnerPool = category.pools[index === 0
    ? 'A'
    : 'B'];
  const winnerPoolAthletes
    = category.pools[index === 0
      ? 'aAthletes'
      : 'bAthletes'];
  const loserPool = category.pools[index === 0
    ? 'B'
    : 'A'];
  const loserPoolAthletes
    = category.pools[index === 0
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
    blue: resetAthlete(
      category.athletes.find(athlete => athlete.id === blueId),
    ),
    white: resetAthlete(
      category.athletes.find(athlete => athlete.id === whiteId),
    ),
  };
}

function updateSemifinals(
  category: DoublePoolCategory,
): DoublePoolCategory['semifinals'] {
  const { semifinals } = category;

  return semifinals.map((match, index) => {
    return {
      ...match,
      ...getWhiteAndBlueSemifinal(category, index as 0 | 1),
    };
  }) as [Match, Match];
}

function updatePoolMatch(category: DoublePoolCategory, matchUpdated: Match) {
  const currentMatch = category.matches.findIndex(
    match => match.id === matchUpdated.id,
  );
  const poolKey = isPoolAorB(category, matchUpdated.id);
  const poolUpdated = produce(category.pools, (pools) => {
    pools[poolKey] = applyPoolMatchUpdate(pools[poolKey], matchUpdated);
  });
  const matchesUpdated = applyPoolMatchUpdate(category.matches, matchUpdated);
  const nextMatchObj = matchesUpdated.find((match, idx) => idx > currentMatch && !match.winner)
    ?? matchesUpdated.find(match => !match.winner);
  const nextMatch = nextMatchObj?.id ?? null;
  const isNextMatchSemifinal = Boolean(nextMatch && isSemiFinalMatch(category, nextMatch));
  const categoryUpdated: DoublePoolCategory = {
    ...category,
    currentMatch: nextMatch,
    matches: matchesUpdated,
    pools: poolUpdated,
  };

  if (isNextMatchSemifinal) {
    categoryUpdated.semifinals = updateSemifinals(categoryUpdated);
    const firstSemifinalMatchIndex = categoryUpdated.matches.length - 3;
    const secondSemifinalMatchIndex = categoryUpdated.matches.length - 2;
    categoryUpdated.matches = categoryUpdated.matches.map((match, index) => {
      if (index === firstSemifinalMatchIndex) {
        return {
          ...match,
          ...getWhiteAndBlueSemifinal(categoryUpdated, 0),
        };
      }
      if (index === secondSemifinalMatchIndex) {
        return {
          ...match,
          ...getWhiteAndBlueSemifinal(categoryUpdated, 1),
        };
      }
      return match;
    });
  }
  return categoryUpdated;
}

function updateSemiFinalMatch(
  category: DoublePoolCategory,
  matchUpdated: Match,
) {
  const currentMatch = category.matches.findIndex(
    match => match.id === matchUpdated.id,
  );
  const categoryUpdated: DoublePoolCategory = {
    ...category,
    currentMatch: category.matches[currentMatch + 1].id,
    matches: category.matches.map((match) => {
      if (match.id !== matchUpdated.id) {
        return match;
      }
      return matchUpdated;
    }),
    semifinals: category.semifinals.map((match) => {
      if (match.id !== matchUpdated.id) {
        return match;
      }
      return matchUpdated;
    }) as [Match, Match],
  };

  const isLastSemifinal = currentMatch === category.matches.length - 2;
  if (isLastSemifinal) {
    const firstSemi = categoryUpdated.semifinals[0];
    const secondSemi = categoryUpdated.semifinals[1];
    const winnerFirstSemi = isJudokaWinner(firstSemi.winner)
      ? firstSemi[firstSemi.winner]
      : undefined;
    const winnerSecondSemi = isJudokaWinner(secondSemi.winner)
      ? secondSemi[secondSemi.winner]
      : undefined;
    categoryUpdated.finalMatch = {
      ...categoryUpdated.finalMatch,
      blue: resetAthlete(winnerSecondSemi),
      white: resetAthlete(winnerFirstSemi),
    };
    categoryUpdated.matches = categoryUpdated.matches.map((match) => {
      if (match.id !== categoryUpdated.finalMatch.id) {
        return match;
      }
      return categoryUpdated.finalMatch;
    });
  }
  return categoryUpdated;
}

function updateFinalMatch(category: DoublePoolCategory, matchUpdated: Match) {
  const categoryUpdated: DoublePoolCategory = {
    ...category,
    currentMatch: null,
    finalMatch: matchUpdated,
    matches: category.matches.map((match) => {
      if (match.id !== matchUpdated.id) {
        return match;
      }
      return matchUpdated;
    }),
  };

  return categoryUpdated;
}

export function updateDoublePool(
  category: DoublePoolCategory,
  matchUpdated: Match,
): DoublePoolCategory {
  if (isPoolMatch(category, matchUpdated.id)) {
    return updatePoolMatch(category, matchUpdated);
  }

  if (isSemiFinalMatch(category, matchUpdated.id)) {
    return updateSemiFinalMatch(category, matchUpdated);
  }

  if (isFinalMatch(category, matchUpdated.id)) {
    return updateFinalMatch(category, matchUpdated);
  }

  return category;
}
