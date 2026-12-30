import type { Category, MedalType, RankingAthlete } from '#types/category.type';

import { getRankingBrackets } from './ranking-brackets';
import { getRankingDoublePool } from './ranking-double-pool';
import { getRankingPool } from './ranking-single-pool';

export interface MedalOptions {
  athletesCount?: number;
  doubleBronze?: boolean;
  rank: number;
}

export function getMedalType({
  athletesCount,
  doubleBronze = false,
  rank,
}: MedalOptions): MedalType | null {
  if (rank === 1) {
    return 'gold';
  }
  if (rank === 2) {
    return 'silver';
  }
  if (rank === 3 && (athletesCount === undefined || athletesCount >= 3)) {
    return 'bronze';
  }
  if (
    rank === 4
    && athletesCount !== undefined
    && (athletesCount >= 6 || (doubleBronze && athletesCount >= 4))
  ) {
    return 'bronze';
  }
  return null;
}

export function getRanking(category?: Category): RankingAthlete[] {
  if (!category) {
    return [];
  }

  if (category.currentMatch) {
    return [];
  }

  if (category.type === 'pool') {
    return getRankingPool(category.matches, category.athletes);
  }
  if (category.type === 'double_pool') {
    return getRankingDoublePool(category.semifinals, category.finalMatch);
  }
  if (category.type === 'brackets') {
    return getRankingBrackets(category.matches);
  }
  return [];
}
