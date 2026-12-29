import type { PoolCategory } from '#types/category.type';
import type { Judoka } from '#types/judoka.type';

import { createMatchesPool } from '../shared/pool-matches';

export { createMatchesPool } from '../shared/pool-matches';

export function createSinglePool(
  name: string,
  athletes: Judoka[],
  duration: number,
  tournament = '',
  doubleBronze = false,
): Omit<PoolCategory, 'id'> {
  const matches = createMatchesPool(athletes);

  return {
    athletes,
    currentMatch: matches.length > 0
      ? matches[0].id
      : null,
    ...(doubleBronze
      ? { doubleBronze: true }
      : {}),
    duration,
    matches,
    name,
    tournament,
    type: 'pool',
  };
}
