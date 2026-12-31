import { describe, expect, it } from 'vitest';

import type { Judoka } from '#types/judoka.type';

import { createCategory, getCategory } from '#server/categories';
import { createInMemoryCategoryStore } from '#server/db/in-memory-store';
import { InvalidOperationError, NotFoundError } from '#server/errors';
import { markWeightChecked, moveJudoka } from '#server/judoka';
import { saveMatch } from '#server/matches';

function makeJudoka(count: number, prefix: string): Judoka[] {
  return Array.from({ length: count }, (_, i) => ({
    club: `Club ${(i % 3) + 1}`,
    id: `${prefix}-${i + 1}`,
    name: `Judoka ${prefix}-${i + 1}`,
  }));
}

describe('server/judoka', () => {
  it('moves a judoka atomically between two unstarted categories', async () => {
    const store = createInMemoryCategoryStore();

    const sourceId = await createCategory({
      athletes: makeJudoka(3, 'src'),
      duration: 1800,
      name: 'U13 M -40',
      tournament: 'T1',
      type: 'pool',
    }, store);
    const targetId = await createCategory({
      athletes: makeJudoka(2, 'dst'),
      duration: 1800,
      name: 'U13 M -45',
      tournament: 'T1',
      type: 'pool',
    }, store);

    const result = await moveJudoka({
      judokaId: 'src-2',
      newCategoryId: targetId,
      originalCategoryId: sourceId,
    }, store);

    expect(result).toEqual({
      newCategoryId: targetId,
      originalCategoryId: sourceId,
    });

    const source = (await getCategory(sourceId, store))!;
    const target = (await getCategory(targetId, store))!;

    expect(source.athletes.map(j => j.id)).toEqual(['src-1', 'src-3']);
    expect(target.athletes.map(j => j.id)).toEqual(['dst-1', 'dst-2', 'src-2']);
    expect(source.matches).toHaveLength(1);
    expect(target.matches).toHaveLength(3);
  });

  it('rejects invalid judoka moves without mutating either category', async () => {
    const store = createInMemoryCategoryStore();

    const sourceId = await createCategory({
      athletes: makeJudoka(2, 's'),
      duration: 1800,
      name: 'U13 M -40',
      tournament: 'T1',
      type: 'pool',
    }, store);
    const targetId = await createCategory({
      athletes: makeJudoka(2, 't'),
      duration: 1800,
      name: 'U13 M -45',
      tournament: 'T1',
      type: 'pool',
    }, store);

    await expect(
      moveJudoka({
        judokaId: 's-1',
        newCategoryId: sourceId,
        originalCategoryId: sourceId,
      }, store),
    ).rejects.toBeInstanceOf(InvalidOperationError);

    await expect(
      moveJudoka({
        judokaId: 's-1',
        newCategoryId: targetId,
        originalCategoryId: sourceId,
      }, store),
    ).rejects.toBeInstanceOf(InvalidOperationError);

    await expect(
      moveJudoka({
        judokaId: 'unknown',
        newCategoryId: targetId,
        originalCategoryId: sourceId,
      }, store),
    ).rejects.toBeInstanceOf(NotFoundError);

    const source = (await getCategory(sourceId, store))!;
    await saveMatch(sourceId, { ...source.matches[0], winner: 'white' }, store);

    await expect(
      moveJudoka({
        judokaId: 's-1',
        newCategoryId: targetId,
        originalCategoryId: sourceId,
      }, store),
    ).rejects.toBeInstanceOf(InvalidOperationError);
  });

  it('updates canonical weightOk on a judoka and rejects missing category or judoka', async () => {
    const store = createInMemoryCategoryStore();

    const categoryId = await createCategory({
      athletes: makeJudoka(2, 'w'),
      duration: 1800,
      name: 'U13 M -40',
      tournament: 'T1',
      type: 'pool',
    }, store);

    await markWeightChecked({
      categoryId,
      judokaId: 'w-1',
    }, store);

    let updated = (await getCategory(categoryId, store))!;
    expect(updated.athletes.find(j => j.id === 'w-1')?.weightOk).toBe(true);
    expect(updated.athletes.find(j => j.id === 'w-2')?.weightOk).toBeUndefined();

    await markWeightChecked({
      categoryId,
      judokaId: 'w-1',
      weightOk: false,
    }, store);

    updated = (await getCategory(categoryId, store))!;
    expect(updated.athletes.find(j => j.id === 'w-1')?.weightOk).toBe(false);

    await expect(
      markWeightChecked({ categoryId: 'missing', judokaId: 'w-1' }, store),
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      markWeightChecked({ categoryId, judokaId: 'missing' }, store),
    ).rejects.toBeInstanceOf(NotFoundError);

    await saveMatch(categoryId, { ...updated.matches[0], winner: 'white' }, store);

    await expect(
      markWeightChecked({ categoryId, judokaId: 'w-1', weightOk: true }, store),
    ).rejects.toBeInstanceOf(InvalidOperationError);
  });
});
