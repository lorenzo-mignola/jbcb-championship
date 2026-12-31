import type { JudokaType, Match } from '#types/match.type';

import { getOpponentType } from '#utils/judoka-utils';

export type AutomaticOutcomeKind = 'score' | 'shido' | null;

export interface AutoOutcomeContext {
  isOverTimer: boolean;
  isPinnedInOsaekomi: boolean;
  points: { ippon: number; wazari: number };
}

export function isWinnerByWazari(match: Match | undefined, type: JudokaType): boolean {
  if (!match) {
    return false;
  }

  const wazari = match[type]?.wazari ?? 0;
  const opponentType = getOpponentType(type);
  if (!opponentType) {
    return false;
  }
  const judoka = match[type]!;
  const opponent = match[opponentType]!;

  if (judoka.ippon > 0 || opponent.ippon > 0) {
    return false;
  }

  const wazariOpponent = match[opponentType]?.wazari ?? 0;
  const ipponOpponent = match[opponentType]?.ippon ?? 0;
  if (ipponOpponent || wazariOpponent >= 2) {
    return false;
  }

  if (wazari === 0) {
    return false;
  }

  return wazari > wazariOpponent;
}

export function isWinnerByYuko(match: Match | undefined, type: JudokaType): boolean {
  if (!match) {
    return false;
  }

  const opponentType = getOpponentType(type);
  if (!opponentType) {
    return false;
  }
  const judoka = match[type];
  const opponent = match[opponentType];
  if (!judoka || !opponent) {
    return false;
  }

  if (judoka.ippon > 0 || opponent.ippon > 0) {
    return false;
  }

  const wazari = judoka.wazari ?? 0;
  const wazariOpponent = opponent.wazari ?? 0;
  if (wazari !== wazariOpponent) {
    return false;
  }

  const yuko = judoka.yuko ?? 0;
  const yukoOpponent = opponent.yuko ?? 0;
  if (yuko === 0) {
    return false;
  }

  return yuko > yukoOpponent;
}

export function getAutomaticOutcomeKind(
  match: Match,
  type: JudokaType,
  context: AutoOutcomeContext,
): AutomaticOutcomeKind {
  if (context.points.ippon === 1 || context.points.wazari === 2) {
    return 'score';
  }

  if (
    context.isOverTimer
    && !context.isPinnedInOsaekomi
    && (isWinnerByWazari(match, type) || isWinnerByYuko(match, type))
  ) {
    return 'score';
  }

  if (match[type]?.shido === 3) {
    return 'shido';
  }

  return null;
}
