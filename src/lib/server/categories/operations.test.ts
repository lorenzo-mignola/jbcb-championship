import { describe, expect, it } from 'vitest';

import type { Judoka } from '#types/judoka.type';

import {
  createCategory,
  editCategory,
  getAllCategories,
  getAllEndedCategories,
  getCategory,
  getNotStartedCategories,
} from '#server/categories';
import { createInMemoryCategoryStore } from '#server/db/in-memory-store';
import { InvalidOperationError, NotFoundError } from '#server/errors';
import { saveMatch } from '#server/matches';

function makeJudoka(count: number, prefix = 'j'): Judoka[] {
  return Array.from({ length: count }, (_, i) => ({
    club: `Club ${(i % 3) + 1}`,
    id: `${prefix}-${i + 1}`,
    name: `Judoka ${prefix}-${i + 1}`,
  }));
}

describe('server/categories operations', () => {
  it('creates, fetches, and filters categories by tournament and status', async () => {
    const store = createInMemoryCategoryStore();

    const poolId = await createCategory({
      athletes: makeJudoka(2, 'a'),
      duration: 1800,
      name: 'U13 M -40',
      tournament: 'T1',
      type: 'pool',
    }, store);
    const otherId = await createCategory({
      athletes: makeJudoka(3, 'b'),
      duration: 1800,
      name: 'U13 F -40',
      tournament: 'T1',
      type: 'pool',
    }, store);
    await createCategory({
      athletes: makeJudoka(2, 'c'),
      duration: 1800,
      name: 'Other Tournament',
      tournament: 'T2',
      type: 'pool',
    }, store);

    const fetched = await getCategory(poolId, store);
    expect(fetched?.name).toBe('U13 M -40');
    expect(await getAllCategories('T1', store)).toHaveLength(2);
    expect(await getNotStartedCategories('T1', store)).toHaveLength(2);
    expect(await getAllEndedCategories('T1', store)).toHaveLength(0);
    expect(await getAllEndedCategories('', store)).toEqual([]);

    const soleMatch = fetched!.matches[0];
    await saveMatch(poolId, { ...soleMatch, winner: 'white' }, store);

    const notStarted = await getNotStartedCategories('T1', store);
    expect(notStarted.map(c => c.id)).toEqual([otherId]);

    const ended = await getAllEndedCategories('T1', store);
    expect(ended.map(c => c.id)).toEqual([poolId]);
  });

  it('regenerates unstarted categories and blocks structural edits once started', async () => {
    const store = createInMemoryCategoryStore();

    const athletes4 = makeJudoka(4, 'e');
    const categoryId = await createCategory({
      athletes: athletes4,
      doubleBronze: false,
      duration: 1800,
      name: 'U15 M -50',
      tournament: 'T1',
      type: 'pool',
    }, store);

    await editCategory(categoryId, {
      athletes: athletes4,
      doubleBronze: true,
      duration: 2400,
      name: 'U15 M -50 Updated',
      tournament: 'T1',
      type: 'double_pool',
    }, store);

    const regenerated = await getCategory(categoryId, store);
    expect(regenerated?.type).toBe('double_pool');
    expect(regenerated?.duration).toBe(2400);

    const firstMatch = regenerated!.matches[0];
    await saveMatch(categoryId, { ...firstMatch, winner: 'white' }, store);

    await expect(
      editCategory(categoryId, {
        athletes: athletes4.slice(0, 3),
        duration: 2400,
        name: 'U15 M -50 Updated',
        tournament: 'T1',
        type: 'pool',
      }, store),
    ).rejects.toBeInstanceOf(InvalidOperationError);

    await editCategory(categoryId, {
      athletes: athletes4,
      duration: 2000,
      name: 'U15 M -50 Renamed',
      tournament: 'T1',
      type: 'double_pool',
    }, store);

    const updated = await getCategory(categoryId, store);
    expect(updated?.name).toBe('U15 M -50 Renamed');
    expect(updated?.duration).toBe(2000);
    expect(updated?.type).toBe('double_pool');
  });

  it('throws NotFoundError when editing a missing category', async () => {
    const store = createInMemoryCategoryStore();

    await expect(
      editCategory('missing-id', {
        athletes: makeJudoka(2),
        duration: 1800,
        name: 'Missing',
        tournament: 'T1',
        type: 'pool',
      }, store),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('enforces Firestore read-before-write transaction invariant in in-memory store', async () => {
    const store = createInMemoryCategoryStore();
    const categoryId = await createCategory({
      athletes: makeJudoka(2, 'tx'),
      duration: 1800,
      name: 'TX Test',
      tournament: 'T1',
      type: 'pool',
    }, store);

    await expect(
      store.runTransaction(async (tx) => {
        tx.update(categoryId, { name: 'Updated' });
        await tx.get(categoryId);
      }),
    ).rejects.toThrow(/reads.*before.*writes/i);
  });
});
