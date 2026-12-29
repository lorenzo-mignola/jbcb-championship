import type { Category } from '#types/category.type';
import type { Match } from '#types/match.type';

import { isByeMatch } from '#models/ranking/category';

export function needSkipMatch(
  category: Pick<Category, 'currentMatch' | 'matches'>,
): boolean {
  if (!category.currentMatch) {
    return false;
  }

  const nextMatch = category.matches.find(
    match => match.id === category.currentMatch,
  );

  return nextMatch
    ? isByeMatch(nextMatch)
    : false;
}

export function getByeWinner(match: Match): 'white' | 'blue' | 'none' {
  if (match.white) {
    return 'white';
  }
  if (match.blue) {
    return 'blue';
  }
  return 'none';
}
