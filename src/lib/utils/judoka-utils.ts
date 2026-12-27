import type { JudokaType, MatchWinner } from '../types/match.type';

export function isJudokaWinner(winner?: MatchWinner | null): winner is JudokaType {
  return winner === 'white' || winner === 'blue';
}

export function getOpponentType(type: MatchWinner | null | undefined): JudokaType | null {
  if (type === 'white') {
    return 'blue';
  }
  if (type === 'blue') {
    return 'white';
  }
  return null;
}
