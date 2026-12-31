import { produce } from 'immer';

import type { DoublePoolCategory } from '#types/category.type';
import type { Match } from '#types/match.type';

import { applyPoolMatchUpdate } from '../shared/pool-matches';
import { populateFinalFromSemifinals, populateSemifinals } from './double-pool-semifinals';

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

  return isNextMatchSemifinal
    ? populateSemifinals(categoryUpdated)
    : categoryUpdated;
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
  return isLastSemifinal
    ? populateFinalFromSemifinals(categoryUpdated)
    : categoryUpdated;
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
