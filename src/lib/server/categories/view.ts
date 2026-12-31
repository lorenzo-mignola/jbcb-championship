import type {
  Category,
  CategoryView,
  RankingAthlete,
  RankingEntry,
} from '#types/category.type';
import type { Judoka } from '#types/judoka.type';

import { getMedalType, getRanking, getRankingPool } from '#server/ranking';
import { normalizeDoubleBronze } from '#types/category-rules';
import { isNotByeMatch } from '#types/match.type';

import { hasCategoryStarted } from './lifecycle';

function hydrateRankingEntries(
  ranking: RankingAthlete[],
  athletes: Judoka[],
  doubleBronze: boolean,
): RankingEntry[] {
  const athletesById = new Map(athletes.map(athlete => [athlete.id, athlete]));
  const athletesCount = athletes.length;

  return ranking.flatMap((entry) => {
    if (!entry.id) {
      return [];
    }
    const athlete = athletesById.get(entry.id);
    return [
      {
        club: athlete?.club,
        evaluationPoint: entry.evaluationPoint,
        id: entry.id,
        matchPoint: entry.matchPoint,
        medal: getMedalType({ athletesCount, doubleBronze, rank: entry.rank }),
        name: athlete?.name,
        rank: entry.rank,
      },
    ];
  });
}

export function buildCategoryView(category: Category): CategoryView {
  const hasDoubleBronze = normalizeDoubleBronze(
    category.type,
    category.athletes.length,
    category.doubleBronze,
  );
  const ranking = hydrateRankingEntries(
    getRanking(category),
    category.athletes,
    hasDoubleBronze,
  );
  const poolRankings = category.type === 'double_pool'
    ? {
      A: hydrateRankingEntries(
        getRankingPool(category.pools.A, category.pools.aAthletes),
        category.pools.aAthletes,
        false,
      ),
      B: hydrateRankingEntries(
        getRankingPool(category.pools.B, category.pools.bAthletes),
        category.pools.bAthletes,
        false,
      ),
    }
    : undefined;

  return {
    category,
    hasDoubleBronze,
    playableMatches: category.matches.filter(isNotByeMatch),
    ...(poolRankings
      ? { poolRankings }
      : {}),
    ranking,
    started: hasCategoryStarted(category),
  };
}
