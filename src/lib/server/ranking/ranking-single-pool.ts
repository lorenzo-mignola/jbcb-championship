import type { RankingAthlete } from '#types/category.type';
import type { Judoka } from '#types/judoka.type';
import type { JudokaType, Match, MatchJudoka, WinReason } from '#types/match.type';

import { getOpponentType, isJudokaWinner } from '#utils/judoka-utils';

import type { AthleteStanding } from './ranking-tie-breakers';

import { groupByKey, resolveTieGroup } from './ranking-tie-breakers';

interface EvaluationPointOptions {
  isWinner?: boolean;
  opponentShido?: number;
  winReason?: WinReason;
}

const SIDES: readonly JudokaType[] = ['white', 'blue'];

export function getEvaluationPoint(
  judoka?: MatchJudoka | null,
  options?: EvaluationPointOptions,
): number {
  if (!judoka) {
    return 0;
  }
  const isSpecialWin
    = Boolean(options?.isWinner)
      && (options?.winReason === 'hansoku_make'
        || options?.winReason === 'forfeit'
        || (options?.opponentShido ?? 0) >= 3);

  if (isSpecialWin || judoka.ippon >= 1 || judoka.wazari >= 2) {
    return 100;
  }

  const rawPoints = judoka.wazari * 10 + (judoka.yuko ?? 0);
  return Math.min(100, rawPoints);
}

function getMatchShidoForJudoka(
  match: Match,
  type: JudokaType,
  judoka: MatchJudoka,
): number {
  if (!judoka) {
    return 0;
  }
  if (match.winner === 'none') {
    return 3;
  }
  const isLoser = isJudokaWinner(match.winner) && match.winner !== type;
  if (isLoser && (match.winReason === 'hansoku_make' || judoka.shido >= 3)) {
    return 3;
  }
  return judoka.shido;
}

export function getRankingPool(matches: Match[], athletes: Judoka[]): RankingAthlete[] {
  const athleteMap: Record<string, AthleteStanding> = Object.fromEntries(
    athletes.map(athlete => [
      athlete.id,
      {
        evaluationPoint: 0,
        id: athlete.id,
        matchPoint: 0,
        opponentWin: [],
        remainingTimeInWin: 0,
        shido: 0,
      },
    ]),
  );

  matches
    .filter(match => Boolean(match.winner))
    .forEach((match) => {
      SIDES.forEach((side) => {
        const judoka = match[side];
        const standing = judoka
          ? athleteMap[judoka.id]
          : undefined;
        if (!judoka || !standing) {
          return;
        }

        const opponentType = getOpponentType(side);
        const opponent = opponentType
          ? match[opponentType]
          : undefined;
        const isWinner = match.winner === side;

        standing.evaluationPoint += getEvaluationPoint(judoka, {
          isWinner,
          opponentShido: opponent?.shido,
          winReason: match.winReason,
        });
        standing.shido += getMatchShidoForJudoka(match, side, judoka);

        if (isWinner) {
          standing.matchPoint += 2;
          if (opponent?.id) {
            standing.opponentWin.push(opponent.id);
          }
          if (match.finalTime !== null) {
            standing.remainingTimeInWin
              += match.finalTime * (match.goldenScore
                ? -1
                : 1);
          }
        }
      });
    });

  const standings = Object.values(athleteMap);

  // 1. Match points (wins), 2. Evaluation points, 3-5. Tie-breakers with equal placing
  const groupedByPrimary = groupByKey(standings, a => a.matchPoint, 'desc')
    .flatMap(group => groupByKey(group, a => a.evaluationPoint, 'desc'))
    .flatMap(group => resolveTieGroup(group));

  return groupedByPrimary.reduce<{ currentRank: number; ranked: RankingAthlete[] }>(
    ({ currentRank, ranked }, tiedGroup) => ({
      currentRank: currentRank + tiedGroup.length,
      ranked: [
        ...ranked,
        ...tiedGroup.map(athlete => ({
          evaluationPoint: athlete.evaluationPoint,
          id: athlete.id,
          matchPoint: athlete.matchPoint,
          rank: currentRank,
        })),
      ],
    }),
    { currentRank: 1, ranked: [] },
  ).ranked;
}
