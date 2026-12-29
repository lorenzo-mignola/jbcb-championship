import { describe, expect, it } from 'vitest';

import type { Judoka } from '#types/judoka.type';

import { createCategoriesDb } from '#db/categories';
import { InvalidOperationError, NotFoundError } from '#db/errors';
import { createMatchesDb } from '#db/matches';

import { createInMemoryCategoryStore } from './in-memory-store';

function makeJudoka(count: number, prefix = 'j'): Judoka[] {
  return Array.from({ length: count }, (_, i) => ({
    club: `Club ${(i % 3) + 1}`,
    id: `${prefix}-${i + 1}`,
    name: `Judoka ${prefix}-${i + 1}`,
  }));
}

describe('db/categories', () => {
  it('creates, fetches, and filters categories by tournament and status', async () => {
    const store = createInMemoryCategoryStore();
    const categoriesDb = createCategoriesDb(store);
    const matchesDb = createMatchesDb(store);

    const poolId = await categoriesDb.createCategory({
      athletes: makeJudoka(2, 'a'),
      duration: 1800,
      name: 'U13 M -40',
      tournament: 'T1',
      type: 'pool',
    });
    const otherId = await categoriesDb.createCategory({
      athletes: makeJudoka(3, 'b'),
      duration: 1800,
      name: 'U13 F -40',
      tournament: 'T1',
      type: 'pool',
    });
    await categoriesDb.createCategory({
      athletes: makeJudoka(2, 'c'),
      duration: 1800,
      name: 'Other Tournament',
      tournament: 'T2',
      type: 'pool',
    });

    const fetched = await categoriesDb.getCategory(poolId);
    expect(fetched?.name).toBe('U13 M -40');
    expect(await categoriesDb.getAllCategories('T1')).toHaveLength(2);
    expect(await categoriesDb.getNotStartedCategories('T1')).toHaveLength(2);
    expect(await categoriesDb.getAllEndedCategories('T1')).toHaveLength(0);
    expect(await categoriesDb.getAllEndedCategories('')).toEqual([]);

    // Complete the sole match in poolId so it becomes both started and ended
    const soleMatch = fetched!.matches[0];
    await matchesDb.saveMatch(poolId, { ...soleMatch, winner: 'white' });

    const notStarted = await categoriesDb.getNotStartedCategories('T1');
    expect(notStarted.map(c => c.id)).toEqual([otherId]);

    const ended = await categoriesDb.getAllEndedCategories('T1');
    expect(ended.map(c => c.id)).toEqual([poolId]);
  });

  it('regenerates unstarted categories and blocks structural edits once started', async () => {
    const store = createInMemoryCategoryStore();
    const categoriesDb = createCategoriesDb(store);
    const matchesDb = createMatchesDb(store);

    const athletes4 = makeJudoka(4, 'e');
    const categoryId = await categoriesDb.createCategory({
      athletes: athletes4,
      doubleBronze: false,
      duration: 1800,
      name: 'U15 M -50',
      tournament: 'T1',
      type: 'pool',
    });

    // Unstarted structural edit regenerates the category
    await categoriesDb.editCategory(categoryId, {
      athletes: athletes4,
      doubleBronze: true,
      duration: 2400,
      name: 'U15 M -50 Updated',
      tournament: 'T1',
      type: 'double_pool',
    });

    const regenerated = await categoriesDb.getCategory(categoryId);
    expect(regenerated?.type).toBe('double_pool');
    expect(regenerated?.duration).toBe(2400);

    // Complete one match so the category is now started
    const firstMatch = regenerated!.matches[0];
    await matchesDb.saveMatch(categoryId, { ...firstMatch, winner: 'white' });

    // Structural change must be rejected with InvalidOperationError
    await expect(
      categoriesDb.editCategory(categoryId, {
        athletes: athletes4.slice(0, 3),
        duration: 2400,
        name: 'U15 M -50 Updated',
        tournament: 'T1',
        type: 'pool',
      }),
    ).rejects.toBeInstanceOf(InvalidOperationError);

    // Metadata-only edit is allowed on started category
    await categoriesDb.editCategory(categoryId, {
      athletes: athletes4,
      duration: 2000,
      name: 'U15 M -50 Renamed',
      tournament: 'T1',
      type: 'double_pool',
    });

    const updated = await categoriesDb.getCategory(categoryId);
    expect(updated?.name).toBe('U15 M -50 Renamed');
    expect(updated?.duration).toBe(2000);
    expect(updated?.type).toBe('double_pool');
  });

  it('throws NotFoundError when editing a missing category', async () => {
    const store = createInMemoryCategoryStore();
    const categoriesDb = createCategoriesDb(store);

    await expect(
      categoriesDb.editCategory('missing-id', {
        athletes: makeJudoka(2),
        duration: 1800,
        name: 'Missing',
        tournament: 'T1',
        type: 'pool',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
