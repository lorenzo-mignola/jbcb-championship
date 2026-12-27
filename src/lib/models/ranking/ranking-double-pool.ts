import type { DoublePoolCategory, RankingAthlete } from '../../types/category.type';

import { getMatchRanking } from './match-ranking';

export function getRankingDoublePool(
  semifinals: DoublePoolCategory['semifinals'],
  finalMatch: DoublePoolCategory['finalMatch'],
): RankingAthlete[] {
  if (!finalMatch.winner) {
    return [];
  }

  const finalRanking = getMatchRanking(finalMatch, {
    bothDisqualifiedRank: 2,
    loserRank: 2,
    winnerRank: 1,
  });
  const semifinalsRanking = semifinals.flatMap(semi =>
    getMatchRanking(semi, {
      bothDisqualifiedRank: 5,
      loserRank: 3,
    }),
  );

  return finalRanking.concat(semifinalsRanking).sort((a, b) => a.rank - b.rank);
}
