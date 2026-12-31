import type { BracketsCategory } from '#types/category.type';
import type { Match } from '#types/match.type';
import type { BracketRound, Rounds } from '#types/rounds.type';

export function getRoundByMatch(
  rounds: Rounds,
  match: Match,
  type: 'winner' | 'loser' | 'repechage',
) {
  const roundIndex = rounds.findIndex(round =>
    round[type].some(({ id }) => id === match.id),
  );

  if (roundIndex === -1) {
    return {
      round: null,
      roundIndex: null,
    };
  }

  return {
    round: rounds[roundIndex],
    roundIndex,
  };
}

export function getMatchIndex(
  round: BracketRound,
  match: Match,
  type: 'winner' | 'loser' | 'repechage',
) {
  const matchIndex = round[type].findIndex(({ id }) => id === match.id);
  return matchIndex === -1
    ? null
    : matchIndex;
}

export function isWhiteOrBlueNext(matchIndex: number) {
  return matchIndex % 2 !== 0
    ? 'blue'
    : 'white';
}

export function getMatchType(brackets: BracketsCategory, match: Match) {
  if (brackets.rounds.some(round => round.winner.some(m => m.id === match.id))) {
    return 'winner';
  }
  if (brackets.rounds.some(round => round.loser.some(m => m.id === match.id))) {
    return 'loser';
  }
  if (brackets.rounds.some(round => round.repechage.some(m => m.id === match.id))) {
    return 'repechage';
  }
  return null;
}
