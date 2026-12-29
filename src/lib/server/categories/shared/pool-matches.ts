import { clone, reverse } from 'ramda';

import type { Judoka } from '#types/judoka.type';
import type { Match } from '#types/match.type';

import { isNotByeMatch } from '#models/ranking/category';
import { getOpponentType, isJudokaWinner } from '#utils/judoka-utils';

import { createMatch } from './match';

function getRound(
  groupA: (Judoka | undefined)[],
  groupB: (Judoka | undefined)[],
) {
  return groupA.map((white, i) => createMatch(white, groupB[i]));
}

export function createMatchesPool(athletes: Judoka[]): Match[] {
  const matches: Match[] = [];

  const athletesArray = clone<(Judoka | undefined)[]>(athletes);
  if (athletesArray.length % 2 !== 0) {
    athletesArray.push(undefined);
  }

  const half = Math.ceil(athletesArray.length / 2);
  const groupA = athletesArray.slice(0, half);
  const groupB = reverse(athletesArray.slice(half));

  for (let round = 0; round < athletesArray.length - 1; round++) {
    if (round !== 0) {
      groupA.splice(1, 0, groupB.shift());
      groupB.push(groupA.pop());
    }
    getRound(groupA, groupB)
      .filter(isNotByeMatch)
      .forEach(match => matches.push(match));
  }

  return matches;
}

export function getExcludedLoserId(match: Match): string | undefined {
  if (!match.excludeLoser || !isJudokaWinner(match.winner)) {
    return undefined;
  }
  const loserSide = getOpponentType(match.winner);
  return loserSide ? match[loserSide]?.id : undefined;
}

export function applyPoolMatchUpdate(matches: Match[], matchUpdated: Match): Match[] {
  const excludedId = getExcludedLoserId(matchUpdated);
  return matches.map((match) => {
    if (match.id === matchUpdated.id) {
      return matchUpdated;
    }
    if (!excludedId || match.winner) {
      return match;
    }
    if (match.white?.id === excludedId && match.blue) {
      return {
        ...match,
        excludeLoser: true,
        winner: 'blue',
        winReason: matchUpdated.winReason,
      };
    }
    if (match.blue?.id === excludedId && match.white) {
      return {
        ...match,
        excludeLoser: true,
        winner: 'white',
        winReason: matchUpdated.winReason,
      };
    }
    return match;
  });
}
