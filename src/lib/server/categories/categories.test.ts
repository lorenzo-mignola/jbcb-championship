import { describe, expect, it } from 'vitest';

import type { Category } from '#types/category.type';
import type { Judoka } from '#types/judoka.type';

import { InvalidOperationError } from '#server/errors';

import {
  advanceCategory,
  buildCategoryView,
  generateCategory,
  getPendingMatches,
  hasCategoryStarted,
  hasEnoughJudoka,
  isStructuralCategoryChange,
  normalizeDoubleBronze,
  validateCategoryJudoka,
} from './index';
import { createMatch } from './shared/match';

function makeJudoka(count: number): Judoka[] {
  return Array.from({ length: count }, (_, i) => ({
    club: `Club ${(i % 4) + 1}`,
    id: `judoka-${i + 1}`,
    name: `Judoka ${i + 1}`,
  }));
}

describe('category lifecycle model', () => {
  it('validates minimum judoka counts per category type', () => {
    expect(hasEnoughJudoka('pool', 1)).toBe(false);
    expect(hasEnoughJudoka('double_pool', 3)).toBe(false);
    expect(hasEnoughJudoka('brackets', 5)).toBe(false);

    expect(hasEnoughJudoka('pool', 2)).toBe(true);
    expect(hasEnoughJudoka('double_pool', 4)).toBe(true);
    expect(hasEnoughJudoka('brackets', 6)).toBe(true);

    expect(() => validateCategoryJudoka('pool', 1)).toThrow(InvalidOperationError);
    expect(() => validateCategoryJudoka('double_pool', 3)).toThrow(InvalidOperationError);
    expect(() => validateCategoryJudoka('brackets', 5)).toThrow(InvalidOperationError);

    expect(() => validateCategoryJudoka('pool', 2)).not.toThrow();
    expect(() => validateCategoryJudoka('double_pool', 4)).not.toThrow();
    expect(() => validateCategoryJudoka('brackets', 6)).not.toThrow();
  });

  it('enforces validation and doubleBronze gating in generateCategory', () => {
    expect(() =>
      generateCategory({
        athletes: makeJudoka(5),
        duration: 2400,
        name: 'Invalid Brackets',
        tournament: 'T1',
        type: 'brackets',
      }),
    ).toThrow();

    expect(normalizeDoubleBronze('pool', 4, true)).toBe(true);
    expect(normalizeDoubleBronze('pool', 5, true)).toBe(true);
    expect(normalizeDoubleBronze('pool', 3, true)).toBe(false);
    expect(normalizeDoubleBronze('pool', 6, true)).toBe(false);
    expect(normalizeDoubleBronze('double_pool', 4, true)).toBe(false);

    const pool5 = generateCategory({
      athletes: makeJudoka(5),
      doubleBronze: true,
      duration: 1800,
      name: 'Pool 5',
      tournament: 'T1',
      type: 'pool',
    });
    expect(pool5.type).toBe('pool');
    expect(pool5.doubleBronze).toBe(true);

    const pool3 = generateCategory({
      athletes: makeJudoka(3),
      doubleBronze: true,
      duration: 1800,
      name: 'Pool 3',
      tournament: 'T1',
      type: 'pool',
    });
    expect(pool3.doubleBronze).toBeUndefined();
  });

  it('detects started categories while ignoring completed bye matches', () => {
    const draft = generateCategory({
      athletes: makeJudoka(3),
      duration: 1800,
      name: 'Pool 3',
      tournament: 'T1',
      type: 'pool',
    });

    expect(hasCategoryStarted(draft)).toBe(false);

    const withByeWinner = {
      ...draft,
      matches: [
        {
          ...createMatch(draft.athletes[0], undefined),
          winner: 'white' as const,
        },
        ...draft.matches,
      ],
    };
    expect(hasCategoryStarted(withByeWinner)).toBe(false);

    const withCompletedMatch = {
      ...draft,
      matches: draft.matches.map((match, idx) =>
        idx === 0
          ? { ...match, winner: 'white' as const }
          : match,
      ),
    };
    expect(hasCategoryStarted(withCompletedMatch)).toBe(true);
  });

  it('detects structural changes in type or judoka membership', () => {
    const judoka = makeJudoka(4);

    expect(
      isStructuralCategoryChange(
        { athletes: judoka, type: 'pool' },
        {
          athletes: [...judoka].reverse(),
          type: 'pool',
        },
      ),
    ).toBe(false);

    expect(
      isStructuralCategoryChange(
        { athletes: judoka, type: 'pool' },
        { athletes: judoka, type: 'double_pool' },
      ),
    ).toBe(true);

    expect(
      isStructuralCategoryChange(
        { athletes: judoka, type: 'pool' },
        {
          athletes: judoka.slice(0, 3),
          type: 'pool',
        },
      ),
    ).toBe(true);
  });

  it('resolves leading bye matches on creation so new brackets start playable', () => {
    for (let run = 0; run < 10; run++) {
      const draft = generateCategory({
        athletes: makeJudoka(6),
        duration: 2400,
        name: 'Brackets 6',
        tournament: 'T1',
        type: 'brackets',
      });

      expect(draft.currentMatch).not.toBeNull();
      const firstPlayable = draft.matches.find(match => match.id === draft.currentMatch)!;
      expect(firstPlayable.white).toBeDefined();
      expect(firstPlayable.blue).toBeDefined();
      expect(hasCategoryStarted(draft)).toBe(false);
    }
  });

  it('advances brackets category and skips cascading bye matches in memory', () => {
    const draft = generateCategory({
      athletes: makeJudoka(6),
      duration: 2400,
      name: 'Brackets 6',
      tournament: 'T1',
      type: 'brackets',
    });
    const category = { id: 'cat-6', ...draft } as Category;

    const firstMatch = category.matches.find(match => match.id === category.currentMatch)!;
    const winner = firstMatch.white ? 'white' : 'blue';
    const updated = advanceCategory(category, { ...firstMatch, winner });

    if (updated.currentMatch) {
      const next = updated.matches.find(match => match.id === updated.currentMatch)!;
      expect(next.white).toBeDefined();
      expect(next.blue).toBeDefined();
    } else {
      expect(updated.currentMatch).toBeNull();
    }
  });

  it('filters out completed and bye matches in getPendingMatches', () => {
    const judoka = makeJudoka(3);
    const completed = {
      ...createMatch(judoka[0], judoka[1]),
      winner: 'white' as const,
    };
    const bye = createMatch(judoka[2], undefined);
    const open = createMatch(judoka[0], judoka[2]);

    const pending = getPendingMatches({
      matches: [completed, bye, open],
    });

    expect(pending.map(match => match.id)).toEqual([open.id]);
  });

  it('builds server category views with hydrated ranking, medals, and playable matches', () => {
    const draft = generateCategory({
      athletes: makeJudoka(2),
      duration: 1800,
      name: 'Pool 2',
      tournament: 'T1',
      type: 'pool',
    });
    const initial = { id: 'cat-view', ...draft } as Category;

    const beforeView = buildCategoryView(initial);
    expect(beforeView.started).toBe(false);
    expect(beforeView.hasDoubleBronze).toBe(false);
    expect(beforeView.playableMatches).toHaveLength(1);
    expect(beforeView.ranking).toEqual([]);

    const finished = advanceCategory(initial, {
      ...initial.matches[0],
      winner: 'white',
    });

    const afterView = buildCategoryView(finished);
    expect(afterView.started).toBe(true);
    expect(afterView.ranking).toHaveLength(2);
    expect(afterView.ranking[0].medal).toBe('gold');
    expect(afterView.ranking[0].name).toBe('Judoka 1');
    expect(afterView.ranking[1].medal).toBe('silver');
  });
});
