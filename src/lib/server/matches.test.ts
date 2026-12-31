import { describe, expect, it } from 'vitest';

import type {
  BracketsCategory,
  DoublePoolCategory,
  PoolCategory,
} from '#types/category.type';
import type { Judoka } from '#types/judoka.type';

import { createCategory, getCategory } from '#server/categories';
import { createBrackets } from '#server/categories/brackets/create-brackets';
import { createDoublePool } from '#server/categories/double-pool/create-double-pool';
import { createMatch } from '#server/categories/shared/match';
import { createSinglePool } from '#server/categories/single-pool/create-single-pool';
import { createInMemoryCategoryStore } from '#server/db/in-memory-store';
import { NotFoundError } from '#server/errors';
import { getMatchPhase, getNextMatches, saveMatch } from '#server/matches';

function makeJudoka(count: number): Judoka[] {
  return Array.from({ length: count }, (_, i) => ({
    club: `Club ${(i % 4) + 1}`,
    id: `m-${i + 1}`,
    name: `Judoka ${i + 1}`,
  }));
}

describe('server/matches', () => {
  it('commits saveMatch and cascading bye skips in a single atomic transaction', async () => {
    const store = createInMemoryCategoryStore();

    const categoryId = await createCategory({
      athletes: makeJudoka(6),
      duration: 2400,
      name: 'U18 M -66',
      tournament: 'T1',
      type: 'brackets',
    }, store);

    const initial = (await getCategory(categoryId, store))!;
    const firstMatch = initial.matches.find(match => match.id === initial.currentMatch)!;
    const writesBefore = store.writeCount;
    const txBefore = store.transactionCount;

    const winner = firstMatch.white ? 'white' : 'blue';
    const updated = await saveMatch(categoryId, {
      ...firstMatch,
      winner,
    }, store);

    expect(updated).toBeDefined();
    expect(store.transactionCount - txBefore).toBe(1);
    expect(store.writeCount - writesBefore).toBe(1);

    if (updated.currentMatch) {
      const next = updated.matches.find(match => match.id === updated.currentMatch)!;
      expect(next.white).toBeDefined();
      expect(next.blue).toBeDefined();
    }
  });

  it('throws NotFoundError when saving a match on a missing category', async () => {
    const store = createInMemoryCategoryStore();

    await expect(
      saveMatch('missing', createMatch(undefined, undefined), store),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('returns only pending non-bye matches from getNextMatches', async () => {
    const store = createInMemoryCategoryStore();

    const categoryId = await createCategory({
      athletes: makeJudoka(6),
      duration: 2400,
      name: 'U18 M -73',
      tournament: 'T1',
      type: 'brackets',
    }, store);

    const nextMatches = await getNextMatches(categoryId, store);
    expect(nextMatches.length).toBeGreaterThan(0);
    expect(
      nextMatches.every(match => !match.winner && Boolean(match.white && match.blue)),
    ).toBe(true);
    expect(await getNextMatches('missing', store)).toEqual([]);
  });
});

describe('getMatchPhase', () => {
  it('returns Girone Unico for single pool', () => {
    const category = {
      ...createSinglePool('Pool', makeJudoka(4), 1800),
      id: 'cat-pool',
    } as PoolCategory;

    expect(getMatchPhase(category, category.matches[0].id)).toStrictEqual({
      isMedalMatch: false,
      label: 'Girone Unico',
    });
  });

  it('returns Pool A, Pool B, Semifinale, and Finale Oro for double pool', () => {
    const category = {
      ...createDoublePool('Double', makeJudoka(6), 1800),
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
      ...createBrackets('Brackets 8', makeJudoka(8), 2400),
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
      ...createBrackets('Brackets 16', makeJudoka(16), 2400),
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
