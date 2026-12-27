import type { Category } from '../../../types/category.type';
import type { Match } from '../../../types/match.type';

import { getOpponentType, isJudokaWinner } from '../../../utils/judoka-utils';

export function getExcludedLoserId(match: Match): string | undefined {
  if (!match.excludeLoser || !isJudokaWinner(match.winner)) {
    return undefined;
  }
  const loserSide = getOpponentType(match.winner);
  return loserSide ? match[loserSide]?.id : undefined;
}

export function applyPoolMatchUpdate(matches: Match[], matchUpdated: Match): Match[] {
  const excludedId = getExcludedLoserId(matchUpdated);
  return matches.map((match) => {
    if (match.id === matchUpdated.id) {
      return matchUpdated;
    }
    if (!excludedId || match.winner) {
      return match;
    }
    if (match.white?.id === excludedId && match.blue) {
      return {
        ...match,
        excludeLoser: true,
        winner: 'blue',
        winReason: matchUpdated.winReason,
      };
    }
    if (match.blue?.id === excludedId && match.white) {
      return {
        ...match,
        excludeLoser: true,
        winner: 'white',
        winReason: matchUpdated.winReason,
      };
    }
    return match;
  });
}

export function updateSinglePool(category: Category, matchUpdated: Match) {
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
