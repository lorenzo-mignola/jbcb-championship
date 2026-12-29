import type { BracketsCategory } from '#types/category.type';
import type { Match } from '#types/match.type';

import { getMatches } from './create-matches';
import { getMatchType, getRoundByMatch } from './find-round-and-match';
import { updateLoserBrackets } from './update-loser-brackets';
import { updateWinnerBrackets } from './update-winner-brackets';

function getNextMatchId(matches: Match[], currentMatchId: string): string | null {
  const currentIndex = matches.findIndex(match => match.id === currentMatchId);
  if (currentIndex === -1 || currentIndex === matches.length - 1) {
    return null;
  }
  return matches[currentIndex + 1].id;
}

export function updateBrackets(
  brackets: BracketsCategory,
  match: Match,
): BracketsCategory {
  const type = getMatchType(brackets, match);
  if (type === null) {
    return brackets;
  }

  const { round, roundIndex } = getRoundByMatch(brackets.rounds, match, type);
  if (round === null) {
    return brackets;
  }

  const rounds = type === 'winner'
    ? updateWinnerBrackets(brackets, round, roundIndex, match)
    : updateLoserBrackets(brackets, round, roundIndex, match, type);

  return {
    ...brackets,
    currentMatch: getNextMatchId(brackets.matches, match.id),
    matches: getMatches(rounds),
    rounds,
  };
}
