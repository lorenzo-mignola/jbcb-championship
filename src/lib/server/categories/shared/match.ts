import { nanoid } from 'nanoid';

import type { Judoka } from '#types/judoka.type';
import type { Match, MatchJudoka } from '#types/match.type';

export function resetMatchJudoka(
  judoka?: MatchJudoka | Judoka,
): MatchJudoka | undefined {
  if (!judoka) {
    return undefined;
  }

  const reset: NonNullable<MatchJudoka> = {
    id: judoka.id,
    ippon: 0,
    name: judoka.name,
    shido: 0,
    wazari: 0,
    yuko: 0,
  };

  if (judoka.club !== undefined) {
    reset.club = judoka.club;
  }

  return reset;
}

export function createMatch(white?: Judoka, blue?: Judoka): Match {
  return {
    blue: resetMatchJudoka(blue),
    finalTime: null,
    goldenScore: null,
    id: nanoid(),
    white: resetMatchJudoka(white),
  };
}
