import { nanoid } from 'nanoid';

import type { Judoka } from '../types/judoka.type';
import type { Match, MatchJudoka } from '../types/match.type';

function createMatchJudoka(athlete: Judoka): NonNullable<MatchJudoka> {
  const matchJudoka: NonNullable<MatchJudoka> = {
    id: athlete.id,
    ippon: 0,
    name: athlete.name,
    shido: 0,
    wazari: 0,
    yuko: 0,
  };

  if (athlete.club !== undefined) {
    matchJudoka.club = athlete.club;
  }
  return matchJudoka;
}

export function createMatch(white?: Judoka, blue?: Judoka): Match {
  return {
    blue: blue
      ? createMatchJudoka(blue)
      : undefined,
    finalTime: null,
    goldenScore: null,
    id: nanoid(),
    white: white
      ? createMatchJudoka(white)
      : undefined,
  };
}
