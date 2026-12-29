import { describe, expect, it } from 'vitest';

import type { Judoka } from '#types/judoka.type';

import { createCategoriesDb } from '#db/categories';
import { InvalidOperationError, NotFoundError } from '#db/errors';
import { createJudokaDb } from '#db/judoka';
import { createMatchesDb } from '#db/matches';

import { createInMemoryCategoryStore } from './in-memory-store';

function makeJudoka(count: number, prefix: string): Judoka[] {
  return Array.from({ length: count }, (_, i) => ({
    club: `Club ${(i % 3) + 1}`,
    id: `${prefix}-${i + 1}`,
    name: `Judoka ${prefix}-${i + 1}`,
  }));
}

describe('db/judoka', () => {
  it('moves a judoka atomically between two unstarted categories', async () => {
    const store = createInMemoryCategoryStore();
    const categoriesDb = createCategoriesDb(store);
    const judokaDb = createJudokaDb(store);

    const sourceId = await categoriesDb.createCategory({
      athletes: makeJudoka(3, 'src'),
      duration: 1800,
      name: 'U13 M -40',
      tournament: 'T1',
      type: 'pool',
    });
    const targetId = await categoriesDb.createCategory({
      athletes: makeJudoka(2, 'dst'),
      duration: 1800,
      name: 'U13 M -45',
      tournament: 'T1',
      type: 'pool',
    });

    const result = await judokaDb.moveJudoka({
      judokaId: 'src-2',
      newCategoryId: targetId,
      originalCategoryId: sourceId,
    });

    expect(result).toEqual({
      newCategoryId: targetId,
      originalCategoryId: sourceId,
    });

    const source = (await categoriesDb.getCategory(sourceId))!;
    const target = (await categoriesDb.getCategory(targetId))!;

    expect(source.athletes.map(j => j.id)).toEqual(['src-1', 'src-3']);
    expect(target.athletes.map(j => j.id)).toEqual(['dst-1', 'dst-2', 'src-2']);
    expect(source.matches).toHaveLength(1);
    expect(target.matches).toHaveLength(3);
  });

  it('rejects invalid judoka moves without mutating either category', async () => {
    const store = createInMemoryCategoryStore();
    const categoriesDb = createCategoriesDb(store);
    const judokaDb = createJudokaDb(store);
    const matchesDb = createMatchesDb(store);

    const sourceId = await categoriesDb.createCategory({
      athletes: makeJudoka(2, 's'),
      duration: 1800,
      name: 'U13 M -40',
      tournament: 'T1',
      type: 'pool',
    });
    const targetId = await categoriesDb.createCategory({
      athletes: makeJudoka(2, 't'),
      duration: 1800,
      name: 'U13 M -45',
      tournament: 'T1',
      type: 'pool',
    });

    // Same category
    await expect(
      judokaDb.moveJudoka({
        judokaId: 's-1',
        newCategoryId: sourceId,
        originalCategoryId: sourceId,
      }),
    ).rejects.toBeInstanceOf(InvalidOperationError);

    // Dropping source below minimum judoka count
    await expect(
      judokaDb.moveJudoka({
        judokaId: 's-1',
        newCategoryId: targetId,
        originalCategoryId: sourceId,
      }),
    ).rejects.toBeInstanceOf(InvalidOperationError);

    // Missing judoka
    await expect(
      judokaDb.moveJudoka({
        judokaId: 'unknown',
        newCategoryId: targetId,
        originalCategoryId: sourceId,
      }),
    ).rejects.toBeInstanceOf(NotFoundError);

    // Started category cannot participate in a transfer
    const source = (await categoriesDb.getCategory(sourceId))!;
    await matchesDb.saveMatch(sourceId, { ...source.matches[0], winner: 'white' });

    await expect(
      judokaDb.moveJudoka({
        judokaId: 's-1',
        newCategoryId: targetId,
        originalCategoryId: sourceId,
      }),
    ).rejects.toBeInstanceOf(InvalidOperationError);
  });

  it('updates canonical weightOk on a judoka and rejects missing category or judoka', async () => {
    const store = createInMemoryCategoryStore();
    const categoriesDb = createCategoriesDb(store);
    const judokaDb = createJudokaDb(store);

    const categoryId = await categoriesDb.createCategory({
      athletes: makeJudoka(2, 'w'),
      duration: 1800,
      name: 'U13 M -40',
      tournament: 'T1',
      type: 'pool',
    });

    await judokaDb.markWeightChecked({
      categoryId,
      judokaId: 'w-1',
    });

    let updated = (await categoriesDb.getCategory(categoryId))!;
    expect(updated.athletes.find(j => j.id === 'w-1')?.weightOk).toBe(true);
    expect(updated.athletes.find(j => j.id === 'w-2')?.weightOk).toBeUndefined();

    await judokaDb.markWeightChecked({
      categoryId,
      judokaId: 'w-1',
      weightOk: false,
    });

    updated = (await categoriesDb.getCategory(categoryId))!;
    expect(updated.athletes.find(j => j.id === 'w-1')?.weightOk).toBe(false);

    await expect(
      judokaDb.markWeightChecked({ categoryId: 'missing', judokaId: 'w-1' }),
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      judokaDb.markWeightChecked({ categoryId, judokaId: 'missing' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
