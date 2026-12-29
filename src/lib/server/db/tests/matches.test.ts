import { describe, expect, it } from 'vitest';

import type { Judoka } from '#types/judoka.type';

import { createCategoriesDb } from '#db/categories';
import { createMatchesDb } from '#db/matches';
import { createMatch } from '#server/categories/shared/match';

import { createInMemoryCategoryStore } from './in-memory-store';

function makeJudoka(count: number): Judoka[] {
  return Array.from({ length: count }, (_, i) => ({
    club: `Club ${(i % 4) + 1}`,
    id: `m-${i + 1}`,
    name: `Judoka ${i + 1}`,
  }));
}

describe('db/matches', () => {
  it('commits saveMatch and cascading bye skips in a single atomic transaction', async () => {
    const store = createInMemoryCategoryStore();
    const categoriesDb = createCategoriesDb(store);
    const matchesDb = createMatchesDb(store);

    const categoryId = await categoriesDb.createCategory({
      athletes: makeJudoka(6),
      duration: 2400,
      name: 'U18 M -66',
      tournament: 'T1',
      type: 'brackets',
    });

    const initial = (await categoriesDb.getCategory(categoryId))!;
    const firstMatch = initial.matches.find(match => match.id === initial.currentMatch)!;
    const writesBefore = store.writeCount;
    const txBefore = store.transactionCount;

    const winner = firstMatch.white ? 'white' : 'blue';
    const updated = await matchesDb.saveMatch(categoryId, {
      ...firstMatch,
      winner,
    });

    expect(updated).toBeDefined();
    expect(store.transactionCount - txBefore).toBe(1);
    expect(store.writeCount - writesBefore).toBe(1);

    if (updated?.currentMatch) {
      const next = updated.matches.find(match => match.id === updated.currentMatch)!;
      expect(next.white).toBeDefined();
      expect(next.blue).toBeDefined();
    }
  });

  it('returns undefined when saving a match on a missing category', async () => {
    const store = createInMemoryCategoryStore();
    const matchesDb = createMatchesDb(store);

    const result = await matchesDb.saveMatch('missing', createMatch(undefined, undefined));
    expect(result).toBeUndefined();
  });

  it('returns only pending non-bye matches from getNextMatches', async () => {
    const store = createInMemoryCategoryStore();
    const categoriesDb = createCategoriesDb(store);
    const matchesDb = createMatchesDb(store);

    const categoryId = await categoriesDb.createCategory({
      athletes: makeJudoka(6),
      duration: 2400,
      name: 'U18 M -73',
      tournament: 'T1',
      type: 'brackets',
    });

    const nextMatches = await matchesDb.getNextMatches(categoryId);
    expect(nextMatches.length).toBeGreaterThan(0);
    expect(
      nextMatches.every(match => !match.winner && Boolean(match.white && match.blue)),
    ).toBe(true);
    expect(await matchesDb.getNextMatches('missing')).toEqual([]);
  });
});
