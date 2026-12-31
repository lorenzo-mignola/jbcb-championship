import type { PoolCategory } from '#types/category.type';
import type { Match } from '#types/match.type';

import { applyPoolMatchUpdate } from '../shared/pool-matches';

export function updateSinglePool(
  category: PoolCategory,
  matchUpdated: Match,
): PoolCategory {
  const currentIndex = category.matches.findIndex(
    match => match.id === matchUpdated.id,
  );
  const matches = applyPoolMatchUpdate(category.matches, matchUpdated);
  const nextMatch = matches.find((match, idx) => idx > currentIndex && !match.winner)
    ?? matches.find(match => !match.winner);

  return {
    ...category,
    currentMatch: nextMatch?.id ?? null,
    matches,
  };
}
