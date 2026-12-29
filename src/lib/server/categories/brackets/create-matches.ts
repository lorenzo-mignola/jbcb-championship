import { T } from 'ramda';

import type { Judoka } from '#types/judoka.type';
import type { Match } from '#types/match.type';
import type { Rounds } from '#types/rounds.type';

import { getRandomElement } from '#utils/match-utils';

import { createMatch } from '../shared/match';
import { removeJudoka } from './remove-judoka';

function pickJudoka(
  remaining: (Judoka | undefined)[],
  otherClub?: string,
) {
  const filterFn = otherClub
    ? (judoka: Judoka | undefined) => judoka?.club !== otherClub
    : undefined;
  const candidates = remaining.filter(filterFn ?? T);
  const picked = getRandomElement(
    candidates.length < 2
      ? remaining
      : candidates,
  );
  return {
    picked,
    remaining: removeJudoka(remaining, picked),
  };
}

function buildHalfRoundMatches(
  matchInRound: number,
  athletes?: (Judoka | undefined)[],
) {
  const matches: Match[] = [];
  let remaining = athletes;

  for (let index = 0; index < matchInRound / 2; index++) {
    if (!athletes || !remaining) {
      matches.push(createMatch());
      continue;
    }

    if (remaining.length === 0) {
      break;
    }

    const first = pickJudoka(remaining);
    remaining = first.remaining;

    const second = pickJudoka(remaining, first.picked?.club);
    remaining = second.remaining;

    matches.push(createMatch(first.picked, second.picked));
  }

  return {
    matches,
    remaining,
  };
}

export function getMatches(rounds: Rounds): Match[] {
  return rounds
    .flatMap(({ loser, repechage, winner }) => [loser, winner, repechage])
    .flat();
}

export function createRoundMatches(
  matchInRound: number,
  athletes?: (Judoka | undefined)[],
  byeAthletes?: (Judoka | undefined)[],
): Match[] {
  const oddPass = buildHalfRoundMatches(matchInRound, athletes);
  const evenPass = buildHalfRoundMatches(matchInRound, oddPass.remaining);

  const matches: Match[] = [];
  let remainingByes = byeAthletes ?? [];

  for (let index = 0; index < matchInRound; index++) {
    const isEven = index % 2 === 0;
    const indexInArray = Math.floor(index / 2);
    const match = isEven
      ? evenPass.matches[indexInArray]
      : oddPass.matches[indexInArray];

    if (!match) {
      const byePick = pickJudoka(remainingByes);
      remainingByes = byePick.remaining;
      matches.push(createMatch(byePick.picked, undefined));
      continue;
    }

    matches.push(match);
  }

  return matches;
}
