import { describe, expect, it } from 'vitest';

import ko from '#tests/mock/2ko.json';
import double from '#tests/mock/double-pool.json';
import single from '#tests/mock/single-pool.json';

import type { Category, PoolCategory } from '../../types/category.type';
import type { Judoka } from '../../types/judoka.type';

import { createSinglePool } from '../categories/singlePool/create-single-pool';
import { updateSinglePool } from '../categories/singlePool/update-single-pool';
import { getMedalType, getRankingIcon } from './category';
import { getClubRaking } from './club-ranking';

describe('getClubRaking', () => {
  it('should return an array with clubs', () => {
    const categories = [ko, double, single] as Category[];
    const rank = getClubRaking(categories);

    const clubs = rank.map(r => r.name);

    expect(clubs).toContain('Club 1');
    expect(clubs).toContain('Club 2');
    expect(clubs).toContain('Club 3');
  });

  it('should sum ranking', () => {
    const categories = [ko, double, single] as Category[];
    const rank = getClubRaking(categories);

    const club1 = rank.find(r => r.name === 'Club 1');

    expect(club1).toHaveProperty('gold');
    expect(club1).toHaveProperty('silver');
    expect(club1).toHaveProperty('bronze');
  });

  it('should sum ranking gold for Club 2', () => {
    const categories = [ko, double, single] as Category[];
    const rank = getClubRaking(categories);

    const club1 = rank.find(r => r.name === 'Club 2');

    expect(club1?.gold).toBe(2);
  });

  it('should sum ranking silver for Club 3', () => {
    const categories = [ko, double, single] as Category[];
    const rank = getClubRaking(categories);

    const club3 = rank.find(r => r.name === 'Club 3');

    expect(club3?.silver).toBe(1);
  });

  it('should sum ranking bronze for Club 1 (no 4th-place bronze in 5-athlete pool)', () => {
    const categories = [ko, double, single] as Category[];
    const rank = getClubRaking(categories);

    const club1 = rank.find(r => r.name === 'Club 1');

    expect(club1?.bronze).toBe(1);
  });

  it('should count 4th-place bronze in 5-athlete pool when doubleBronze is enabled', () => {
    const singleWithDoubleBronze = { ...single, doubleBronze: true };
    const categories = [ko, double, singleWithDoubleBronze] as Category[];
    const rank = getClubRaking(categories);

    const club1 = rank.find(r => r.name === 'Club 1');

    expect(club1?.bronze).toBe(2);
  });

  it('should sort club', () => {
    const categories = [ko, double, single] as Category[];
    const rank = getClubRaking(categories);

    expect(rank[0].name).toBe('Club 2');
    expect(rank[1].name).toBe('Club 3');
    expect(rank[2].name).toBe('Club 1');
  });

  it('enforces IJF low-number medal counts for 2, 3, 5, and 6-athlete pools', () => {
    function completeDominantPool(
      count: number,
      doubleBronze = false,
    ): PoolCategory {
      const athletes: Judoka[] = Array.from({ length: count }, (_, i) => ({
        club: `Club ${i + 1}`,
        id: `ath-${i + 1}`,
        name: `Judoka ${i + 1}`,
      }));
      let category = {
        ...createSinglePool(`Pool ${count}`, athletes, 1800, 'T1', doubleBronze),
        id: `cat-p-${count}-${String(doubleBronze)}`,
      } as PoolCategory;

      while (category.currentMatch) {
        const current = category.matches.find(m => m.id === category.currentMatch)!;
        const whiteIdx = Number(current.white!.id.split('-')[1]);
        const blueIdx = Number(current.blue!.id.split('-')[1]);
        const winner = whiteIdx < blueIdx
          ? 'white'
          : 'blue';
        category = updateSinglePool(category, {
          ...current,
          blue: winner === 'blue'
            ? { ...current.blue!, ippon: 1 }
            : current.blue,
          finalTime: 1000,
          goldenScore: false,
          white: winner === 'white'
            ? { ...current.white!, ippon: 1 }
            : current.white,
          winner,
        }) as PoolCategory;
      }
      return category;
    }

    const countMedals = (cat: Category) =>
      getClubRaking([cat]).reduce(
        (acc, c) => ({
          bronze: acc.bronze + c.bronze,
          gold: acc.gold + c.gold,
          silver: acc.silver + c.silver,
        }),
        { bronze: 0, gold: 0, silver: 0 },
      );

    expect(countMedals(completeDominantPool(2))).toStrictEqual({ bronze: 0, gold: 1, silver: 1 });
    expect(getMedalType({ athletesCount: 2, rank: 3 })).toBeNull();

    expect(countMedals(completeDominantPool(3))).toStrictEqual({ bronze: 1, gold: 1, silver: 1 });

    expect(countMedals(completeDominantPool(5, false)))
      .toStrictEqual({ bronze: 1, gold: 1, silver: 1 });
    expect(getRankingIcon({ athletesCount: 5, doubleBronze: false, rank: 4 })).toBe('#4');

    expect(countMedals(completeDominantPool(5, true)))
      .toStrictEqual({ bronze: 2, gold: 1, silver: 1 });
    expect(getRankingIcon({ athletesCount: 5, doubleBronze: true, rank: 4 })).toBe('🥉');

    expect(countMedals(completeDominantPool(6, false)))
      .toStrictEqual({ bronze: 2, gold: 1, silver: 1 });
  });
});
