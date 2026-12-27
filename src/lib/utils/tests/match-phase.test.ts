import { describe, expect, it } from 'vitest';

import type {
  BracketsCategory,
  DoublePoolCategory,
  PoolCategory,
} from '#lib/types/category.type';

import { createBrackets } from '#lib/models/categories/brackets/create-brackets';
import { createDoublePool } from '#lib/models/categories/doublePool/create-double-pool';
import { createSinglePool } from '#lib/models/categories/singlePool/create-single-pool';

import { getMatchPhase } from '../match-phase';

function makeAthletes(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    club: `Club ${(i % 3) + 1}`,
    id: `ath-${i + 1}`,
    name: `Judoka ${i + 1}`,
  }));
}

describe('getMatchPhase', () => {
  it('returns Girone Unico for single pool', () => {
    const category = {
      ...createSinglePool('Pool', makeAthletes(4), 1800),
      id: 'cat-pool',
    } as PoolCategory;

    expect(getMatchPhase(category, category.matches[0].id)).toStrictEqual({
      isMedalMatch: false,
      label: 'Girone Unico',
    });
  });

  it('returns Pool A, Pool B, Semifinale, and Finale Oro for double pool', () => {
    const category = {
      ...createDoublePool('Double', makeAthletes(6), 1800),
      id: 'cat-dp',
    } as DoublePoolCategory;

    expect(getMatchPhase(category, category.pools.A[0].id)).toStrictEqual({
      isMedalMatch: false,
      label: 'Pool A',
    });
    expect(getMatchPhase(category, category.pools.B[0].id)).toStrictEqual({
      isMedalMatch: false,
      label: 'Pool B',
    });
    expect(getMatchPhase(category, category.semifinals[0].id)).toStrictEqual({
      isMedalMatch: false,
      label: 'Semifinale',
    });
    expect(getMatchPhase(category, category.finalMatch.id)).toStrictEqual({
      isMedalMatch: true,
      label: 'Finale Oro',
    });
  });

  it('returns Quarti, Semifinale, Ripescaggio, Finale Bronzo, Finale Oro for 8 brackets', () => {
    const category = {
      ...createBrackets('Brackets 8', makeAthletes(8), 2400),
      id: 'cat-b8',
    } as BracketsCategory;

    expect(getMatchPhase(category, category.rounds[0].winner[0].id)).toStrictEqual({
      isMedalMatch: false,
      label: 'Quarti',
    });
    expect(getMatchPhase(category, category.rounds[1].winner[0].id)).toStrictEqual({
      isMedalMatch: false,
      label: 'Semifinale',
    });
    expect(getMatchPhase(category, category.rounds[1].loser[0].id)).toStrictEqual({
      isMedalMatch: false,
      label: 'Ripescaggio',
    });
    expect(getMatchPhase(category, category.rounds[1].repechage[0].id)).toStrictEqual({
      isMedalMatch: true,
      label: 'Finale Bronzo',
    });
    expect(getMatchPhase(category, category.rounds[2].winner[0].id)).toStrictEqual({
      isMedalMatch: true,
      label: 'Finale Oro',
    });
  });

  it('returns Ottavi for round 0 of 16-athlete brackets', () => {
    const category = {
      ...createBrackets('Brackets 16', makeAthletes(16), 2400),
      id: 'cat-b16',
    } as BracketsCategory;

    expect(getMatchPhase(category, category.rounds[0].winner[0].id)).toStrictEqual({
      isMedalMatch: false,
      label: 'Ottavi',
    });
    expect(getMatchPhase(category, category.rounds[1].repechage[0].id)).toStrictEqual({
      isMedalMatch: false,
      label: 'Ripescaggio',
    });
    expect(getMatchPhase(category, category.rounds[2].repechage[0].id)).toStrictEqual({
      isMedalMatch: true,
      label: 'Finale Bronzo',
    });
  });
});
