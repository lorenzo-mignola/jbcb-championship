import type { RankingAthlete } from '../../types/category.type';
import type { Match } from '../../types/match.type';

import { getOpponentType, isJudokaWinner } from '../../utils/judoka-utils';

export interface MatchRankConfig {
  bothDisqualifiedRank: number;
  loserRank: number;
  winnerRank?: number;
}

export function getMatchRanking(match: Match, config: MatchRankConfig): RankingAthlete[] {
  if (match.winner === 'none') {
    return [match.white, match.blue]
      .filter(athlete => athlete != null)
      .map(({ id }) => ({ id, rank: config.bothDisqualifiedRank }));
  }

  if (!isJudokaWinner(match.winner)) {
    return [];
  }

  const winner = match[match.winner];
  const loser = match[getOpponentType(match.winner)!];
  const ranking: RankingAthlete[] = [];

  if (config.winnerRank !== undefined && winner) {
    ranking.push({ id: winner.id, rank: config.winnerRank });
  }

  if (loser) {
    ranking.push({ id: loser.id, rank: config.loserRank });
  }

  return ranking;
}
