import { describe, expect, it, vi } from 'vitest';

import type { Judoka } from '#lib/types/judoka.type';

import { generateCategory, validateCategoryAthletes } from '../create-cateogry';

vi.mock('../firebase', () => ({
  CATEGORIES_COLLECTION: 'categories',
  db: {},
}));

function makeAthletes(count: number): Judoka[] {
  return Array.from({ length: count }, (_, i) => ({
    club: `Club ${(i % 4) + 1}`,
    id: `ath-${i + 1}`,
    name: `Judoka ${i + 1}`,
  }));
}

describe('create-category validation', () => {
  it('rejects categories below minimum athletes and accepts valid counts', () => {
    expect(() => validateCategoryAthletes('pool', 1)).toThrow();
    expect(() => validateCategoryAthletes('double_pool', 3)).toThrow();
    expect(() => validateCategoryAthletes('brackets', 5)).toThrow();

    expect(() => validateCategoryAthletes('pool', 2)).not.toThrow();
    expect(() => validateCategoryAthletes('double_pool', 4)).not.toThrow();
    expect(() => validateCategoryAthletes('brackets', 6)).not.toThrow();
  });

  it('enforces validation and doubleBronze gating in generateCategory', () => {
    expect(() =>
      generateCategory({
        athletes: makeAthletes(5),
        duration: 2400,
        name: 'Invalid Brackets',
        tournament: 'T1',
        type: 'brackets',
      }),
    ).toThrow();

    const pool5 = generateCategory({
      athletes: makeAthletes(5),
      doubleBronze: true,
      duration: 1800,
      name: 'Pool 5',
      tournament: 'T1',
      type: 'pool',
    });
    expect(pool5.type).toBe('pool');
    expect(pool5.doubleBronze).toBe(true);

    const pool3 = generateCategory({
      athletes: makeAthletes(3),
      doubleBronze: true,
      duration: 1800,
      name: 'Pool 3',
      tournament: 'T1',
      type: 'pool',
    });
    expect(pool3.doubleBronze).toBeUndefined();
  });
});
