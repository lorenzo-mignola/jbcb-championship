import type { JudokaType, Match } from '#types/match.type';

import { getOpponentType } from '#utils/judoka-utils';

export function incrementIppon(match: Match | undefined, type: JudokaType) {
  const judoka = match?.[type];
  if (!judoka) {
    return;
  }
  judoka.ippon += 1;
}

export function incrementWazari(match: Match | undefined, type: JudokaType) {
  const judoka = match?.[type];
  if (!judoka) {
    return;
  }
  judoka.wazari += 1;
}

export function incrementYuko(match: Match | undefined, type: JudokaType) {
  const judoka = match?.[type];
  if (!judoka) {
    return;
  }
  judoka.yuko = (judoka.yuko ?? 0) + 1;
}

export function incrementShido(match: Match | undefined, type: JudokaType) {
  const judoka = match?.[type];
  if (!judoka) {
    return;
  }
  judoka.shido += 1;
}

export function decrementIppon(match: Match | undefined, type: JudokaType) {
  const judoka = match?.[type];
  if (!judoka) {
    return;
  }
  if (judoka.ippon > 0) {
    judoka.ippon -= 1;
  }
  if (match?.winner) {
    match.winner = undefined;
  }
}

export function decrementWazari(match: Match | undefined, type: JudokaType) {
  const judoka = match?.[type];
  if (!judoka) {
    return;
  }
  if (judoka.wazari > 0) {
    judoka.wazari -= 1;
  }
  if (match?.winner) {
    match.winner = undefined;
  }
}

export function decrementYuko(match: Match | undefined, type: JudokaType) {
  const judoka = match?.[type];
  if (!judoka) {
    return;
  }
  const yuko = judoka.yuko ?? 0;
  if (yuko > 0) {
    judoka.yuko = yuko - 1;
  }
  if (match?.winner) {
    match.winner = undefined;
  }
}

export function decrementShido(match: Match | undefined, type: JudokaType) {
  const judoka = match?.[type];
  if (!judoka) {
    return;
  }
  const previousShido = judoka.shido;
  if (judoka.shido > 0) {
    judoka.shido -= 1;
  }
  const opponentType = getOpponentType(type);
  // If shido drops from 3 to 2, reverse disqualification Hansoku-make
  if (previousShido === 3 && match?.winner === opponentType) {
    match.winner = undefined;
    match.winReason = undefined;
    match.excludeLoser = undefined;
  }
}
