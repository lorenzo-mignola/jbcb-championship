import type { RankingAthlete } from '../../types/category.type';
import type { Match } from '../../types/match.type';

import { getMatchRanking } from './match-ranking';

export function getRankingBrackets(matches: Match[]): RankingAthlete[] {
  const goldFinal = matches.at(-1);
  if (!goldFinal) {
    return [];
  }

  const bronzeFinals = [
    matches.at(-2),
    matches.at(-3),
  ].filter(match => match != null);

  const goldRanking = getMatchRanking(goldFinal, {
    bothDisqualifiedRank: 2,
    loserRank: 2,
    winnerRank: 1,
  });
  const bronzeRanking = bronzeFinals.flatMap(bronzeFinal =>
    getMatchRanking(bronzeFinal, {
      bothDisqualifiedRank: 5,
      loserRank: 5,
      winnerRank: 3,
    }),
  );

  return goldRanking.concat(bronzeRanking).sort((a, b) => a.rank - b.rank);
}
