import { produce } from 'immer';

import type { BracketsCategory } from '#types/category.type';
import type { JudokaType, Match } from '#types/match.type';
import type { BracketRound } from '#types/rounds.type';

import { getOpponentType, isJudokaWinner } from '#utils/judoka-utils';

import { resetMatchJudoka } from '../shared/match';
import { getMatchIndex, isWhiteOrBlueNext } from './find-round-and-match';

interface NextMatchCoordinate {
  match: number;
  whiteOrBlue: JudokaType;
}

function getNextCoordinate(
  { match, round }: { match: number; round: number },
  winnerMatches: number,
) {
  const whiteOrBlue = isWhiteOrBlueNext(match);

  const winnerCoordinate: NextMatchCoordinate = {
    match: Math.floor(match / 2),
    whiteOrBlue,
  };

  const isFirstRound = round === 0;
  const isOddRound = round % 2 !== 0;
  const loserCoordinate: NextMatchCoordinate = isFirstRound
    ? {
      match: Math.floor(match / 2),
      whiteOrBlue,
    }
    : {
      match: isOddRound
        ? winnerMatches - 1 - match
        : match,
      whiteOrBlue: 'white',
    };

  return {
    loser: loserCoordinate,
    round: round + 1,
    winner: winnerCoordinate,
  };
}

export function updateWinnerBrackets(
  brackets: BracketsCategory,
  round: BracketRound,
  roundIndex: number,
  match: Match,
) {
  if (!match.winner) {
    return brackets.rounds;
  }

  const matchIndex = getMatchIndex(round, match, 'winner');
  if (matchIndex === null) {
    return brackets.rounds;
  }

  const nextCoordinate = getNextCoordinate(
    { match: matchIndex, round: roundIndex },
    round.winner.length,
  );

  const loserType = getOpponentType(match.winner);
  const winner = isJudokaWinner(match.winner)
    ? match[match.winner]
    : undefined;
  const loser = !match.excludeLoser && loserType
    ? match[loserType]
    : undefined;
  const isLastRound = nextCoordinate.round === brackets.rounds.length;

  return produce(brackets.rounds, (rounds) => {
    rounds[roundIndex].winner[matchIndex] = match;

    if (isLastRound) {
      return;
    }

    if (roundIndex !== 0) {
      rounds[roundIndex].repechage[nextCoordinate.loser.match][
        nextCoordinate.loser.whiteOrBlue
      ] = resetMatchJudoka(loser);
    }

    rounds[nextCoordinate.round].winner[nextCoordinate.winner.match][
      nextCoordinate.winner.whiteOrBlue
    ] = resetMatchJudoka(winner);

    if (roundIndex === 0 && brackets.rounds.length > 2) {
      rounds[nextCoordinate.round].loser[nextCoordinate.loser.match][
        nextCoordinate.loser.whiteOrBlue
      ] = resetMatchJudoka(loser);
    }
  });
}
