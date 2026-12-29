import { produce } from 'immer';

import type { DoublePoolCategory } from '#types/category.type';
import type { Match } from '#types/match.type';

import { getRankingPool } from '#models/ranking/category';
import { isJudokaWinner } from '#utils/judoka-utils';

import { resetMatchJudoka } from '../shared/match';
import { applyPoolMatchUpdate, getExcludedLoserId } from '../shared/pool-matches';

function isPoolMatch(category: DoublePoolCategory, matchId: string) {
  const { A, B } = category.pools;
  return (
    A.some(match => match.id === matchId)
    || B.some(match => match.id === matchId)
  );
}

function getPoolKey(category: DoublePoolCategory, matchId: string) {
  if (category.pools.A.some(match => match.id === matchId)) {
    return 'A';
  }
  if (category.pools.B.some(match => match.id === matchId)) {
    return 'B';
  }
  throw new Error('No pool found');
}

function isSemiFinalMatch(category: DoublePoolCategory, matchId: string) {
  return category.semifinals.some(match => match.id === matchId);
}

function isFinalMatch(category: DoublePoolCategory, matchId: string) {
  return category.finalMatch.id === matchId;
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

function getSemifinalPair(category: DoublePoolCategory, index: 0 | 1) {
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

function updateSemifinals(
  category: DoublePoolCategory,
): DoublePoolCategory['semifinals'] {
  return category.semifinals.map((match, index) => ({
    ...match,
    ...getSemifinalPair(category, index as 0 | 1),
  })) as [Match, Match];
}

function updatePoolMatch(category: DoublePoolCategory, matchUpdated: Match) {
  const currentMatch = category.matches.findIndex(
    match => match.id === matchUpdated.id,
  );
  const poolKey = getPoolKey(category, matchUpdated.id);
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
          ...getSemifinalPair(categoryUpdated, 0),
        };
      }
      if (index === secondSemifinalMatchIndex) {
        return {
          ...match,
          ...getSemifinalPair(categoryUpdated, 1),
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
    matches: category.matches.map(match =>
      match.id !== matchUpdated.id
        ? match
        : matchUpdated,
    ),
    semifinals: category.semifinals.map(match =>
      match.id !== matchUpdated.id
        ? match
        : matchUpdated,
    ) as [Match, Match],
  };

  const isLastSemifinal = currentMatch === category.matches.length - 2;
  if (isLastSemifinal) {
    const [firstSemi, secondSemi] = categoryUpdated.semifinals;
    const winnerFirstSemi = isJudokaWinner(firstSemi.winner)
      ? firstSemi[firstSemi.winner]
      : undefined;
    const winnerSecondSemi = isJudokaWinner(secondSemi.winner)
      ? secondSemi[secondSemi.winner]
      : undefined;
    categoryUpdated.finalMatch = {
      ...categoryUpdated.finalMatch,
      blue: resetMatchJudoka(winnerSecondSemi),
      white: resetMatchJudoka(winnerFirstSemi),
    };
    categoryUpdated.matches = categoryUpdated.matches.map(match =>
      match.id !== categoryUpdated.finalMatch.id
        ? match
        : categoryUpdated.finalMatch,
    );
  }
  return categoryUpdated;
}

function updateFinalMatch(category: DoublePoolCategory, matchUpdated: Match) {
  return {
    ...category,
    currentMatch: null,
    finalMatch: matchUpdated,
    matches: category.matches.map(match =>
      match.id !== matchUpdated.id
        ? match
        : matchUpdated,
    ),
  };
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
