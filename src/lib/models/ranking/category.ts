import { complement } from 'ramda';

import type { Category, RankingAthlete } from '../../types/category.type';
import type { Match } from '../../types/match.type';

import { getRankingBrackets } from './ranking-brackets';
import { getRankingDoublePool } from './ranking-double-pool';
import { getRankingPool } from './ranking-single-pool';

export { getRankingBrackets } from './ranking-brackets';
export { getRankingDoublePool } from './ranking-double-pool';
export { getEvaluationPoint, getRankingPool } from './ranking-single-pool';

export const isByeMatch = ({ blue, white }: Match) => !white || !blue;

export const isNotByeMatch = complement(isByeMatch);

export type MedalType = 'gold' | 'silver' | 'bronze';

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

export function getRankingIcon({
  athletesCount,
  doubleBronze = false,
  rank,
}: MedalOptions) {
  const medal = getMedalType({ athletesCount, doubleBronze, rank });
  switch (medal) {
    case 'gold':
      return '🥇';
    case 'silver':
      return '🥈';
    case 'bronze':
      return '🥉';
    default:
      return `#${rank.toString()}`;
  }
}

export function shuffleArray<T>(originalArray: T[]) {
  const array = JSON.parse(JSON.stringify(originalArray)) as T[];
  return array.sort(() => Math.random() - 0.5);
}

export function getRanking(category?: Category): RankingAthlete[] {
  if (!category) {
    return [];
  }

  // category is not ended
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
