import { produce } from 'immer';
import { describe, expect, it } from 'vitest';

import type { PoolCategory } from '../../../types/category.type';
import type { Judoka } from '../../../types/judoka.type';

import { getRanking } from '../../ranking/category';
import { createSinglePool } from './create-single-pool';
import { updateSinglePool } from './update-single-pool';

const name = 'single';

describe('singlePool odds', () => {
  const athletes: Judoka[] = [
    {
      id: '1',
      name: '1',
    },
    {
      id: '2',
      name: '2',
    },
    {
      id: '3',
      name: '3',
    },
    {
      id: '4',
      name: '4',
    },
    {
      id: '5',
      name: '5',
    },
  ];

  it.each([
    ['2', '5', 0],
    ['3', '4', 1],
    ['1', '5', 2],
    ['2', '3', 3],
    ['1', '4', 4],
    ['5', '3', 5],
    ['1', '3', 6],
    ['4', '2', 7],
    ['1', '2', 8],
    ['4', '5', 9],
  ])('should return %s vs %s on %d match', (whiteId, blueId, index) => {
    const pool = createSinglePool(name, athletes, 0);

    const first = pool.matches[index];
    expect(first.white?.id).toBe(whiteId);
    expect(first.blue?.id).toBe(blueId);
  });

  it('should have 10 matchs', () => {
    const pool = createSinglePool(name, athletes, 0);

    expect(pool.matches).toHaveLength(10);
  });

  it('should not have duplicate', () => {
    const pool = createSinglePool(name, athletes, 0);
    const { matches } = pool;
    const onlyId = matches
      .map(({ blue, white }) => {
        const sorted = [white?.id, blue?.id].filter((a): a is string =>
          Boolean(a),
        );
        return sorted;
      })
      .map(([a, b]) => {
        if (a === b) {
          expect.fail();
        }
        return `${a}-${b}`;
      });
    const set = new Set(onlyId);
    expect(set.size).toBe(matches.length);
  });

  it('should not have duplicate with 4 athletes', () => {
    const pool = createSinglePool(name, athletes.slice(0, 4), 0);
    const { matches } = pool;
    const onlyId = matches
      .map(({ blue, white }) => {
        const sorted = [white?.id, blue?.id].filter((a): a is string =>
          Boolean(a),
        );
        return sorted;
      })
      .map(([a, b]) => `${a}-${b}`);
    const set = new Set(onlyId);
    expect(set.size).toBe(matches.length);
  });
});

describe('singlePool even', () => {
  const athletes: Judoka[] = [
    {
      id: '1',
      name: '1',
    },
    {
      id: '2',
      name: '2',
    },
    {
      id: '3',
      name: '3',
    },
    {
      id: '4',
      name: '4',
    },
    {
      id: '5',
      name: '5',
    },
    {
      id: '6',
      name: '6',
    },
  ];

  it.each([
    ['1', '6', 0],
    ['2', '5', 1],
    ['3', '4', 2],
    ['1', '5', 3],
    ['6', '4', 4],
    ['2', '3', 5],
  ])('should return %s vs %s on %d match', (whiteId, blueId, index) => {
    const pool = createSinglePool(name, athletes, 0);

    const match = pool.matches[index];
    expect(match.white?.id).toBe(whiteId);
    expect(match.blue?.id).toBe(blueId);
  });

  it('should have 15 matchs', () => {
    const pool = createSinglePool(name, athletes, 0);

    expect(pool.matches).toHaveLength(15);
  });

  it.each([
    [4],
    [5],
    [6],
  ])(
    'all athletes do the same numbers of match',
    (slice) => {
      const pool = createSinglePool(name, athletes.slice(0, slice), 0);

      const nrOfMatch = pool.matches.reduce<Record<string, number>>(
        (counter, match) => {
          const { blue, white } = match;
          const updatedWhite = produce(counter, (c) => {
            if (!white) {
              return;
            }
            if (c[white.id]) {
              c[white.id] += 1;
              return;
            }
            c[white.id] = 1;
          });
          const updatedBlue = produce(updatedWhite, (c) => {
            if (!blue) {
              return;
            }
            if (c[blue.id]) {
              c[blue.id] += 1;
              return;
            }
            c[blue.id] = 1;
          });
          return updatedBlue;
        },
        {},
      );

      expect(Object.keys(nrOfMatch)).toHaveLength(slice);
      const nrMatchPerAthlete = slice - 1;
      Object.values(nrOfMatch).forEach((nr) => {
        expect(nr).toBe(nrMatchPerAthlete);
      });
    },
  );

  it('should not have duplicate', () => {
    const pool = createSinglePool(name, athletes, 0);
    const { matches } = pool;
    const onlyId = matches.map(({ blue, white }) => {
      if (white?.id === blue?.id) {
        expect.fail();
      }
      return `${white?.id ?? ''}-${blue?.id ?? ''}`;
    });
    const set = new Set(onlyId);
    expect(set.size).toBe(matches.length);
  });

  it('should create category with no athlete', () => {
    const pool = createSinglePool(name, [], 0);
    expect(pool.athletes).toHaveLength(0);
  });

  it('should create category with 1 athlete', () => {
    const pool = createSinglePool(name, athletes.slice(0, 1), 0);
    expect(pool.athletes).toHaveLength(1);
  });

  it('should preserve athlete club in created matches', () => {
    const pool = createSinglePool(
      name,
      [
        { club: 'JBCB Bellinzona', id: '1', name: 'Marco' },
        { club: 'Judo Lugano', id: '2', name: 'Luca' },
      ],
      1800,
    );

    expect(pool.matches[0].white?.club).toBe('JBCB Bellinzona');
    expect(pool.matches[0].blue?.club).toBe('Judo Lugano');
  });

  it('should set doubleBronze only when enabled', () => {
    const defaultPool = createSinglePool(name, athletes.slice(0, 4), 1800);
    const doubleBronzePool = createSinglePool(name, athletes.slice(0, 4), 1800, '', true);

    expect(defaultPool.doubleBronze).toBeUndefined();
    expect(doubleBronzePool.doubleBronze).toBe(true);
  });
});

describe('updateSinglePool exclusion (Art. 18.2.2 & Art. 19)', () => {
  it('auto-awards remaining pool matches when a judoka is excluded and skips them', () => {
    const poolAthletes: Judoka[] = [
      { id: 'A', name: 'A' },
      { id: 'B', name: 'B' },
      { id: 'C', name: 'C' },
      { id: 'D', name: 'D' },
    ];
    let category = {
      ...createSinglePool('Exclusion Pool', poolAthletes, 1800, 'T1'),
      id: 'cat-excl',
    } as PoolCategory;

    // Play match 0 normally -> white wins by Ippon
    const m0 = category.matches[0];
    category = updateSinglePool(category, {
      ...m0,
      finalTime: 1000,
      goldenScore: false,
      white: { ...m0.white!, ippon: 1 },
      winner: 'white',
    }) as PoolCategory;

    // Match 1: blue receives Direct Hansoku-make with tournament exclusion (excludeLoser: true)
    const m1 = category.matches.find(m => m.id === category.currentMatch)!;
    const excludedId = m1.blue!.id;
    category = updateSinglePool(category, {
      ...m1,
      excludeLoser: true,
      finalTime: 900,
      goldenScore: false,
      winner: 'white',
      winReason: 'hansoku_make',
    }) as PoolCategory;

    // All remaining matches involving excludedId must now be resolved as opponent wins
    const excludedMatches = category.matches.filter(
      m => m.white?.id === excludedId || m.blue?.id === excludedId,
    );
    expect(excludedMatches.every(m => Boolean(m.winner))).toBe(true);

    // currentMatch must skip any auto-resolved match and point to an unplayed match
    if (category.currentMatch) {
      const next = category.matches.find(m => m.id === category.currentMatch)!;
      expect(next.winner).toBeUndefined();
      expect(next.white?.id).not.toBe(excludedId);
      expect(next.blue?.id).not.toBe(excludedId);
    }

    // Finish remaining matches normally
    while (category.currentMatch) {
      const current = category.matches.find(m => m.id === category.currentMatch)!;
      category = updateSinglePool(category, {
        ...current,
        finalTime: 1000,
        goldenScore: false,
        white: { ...current.white!, ippon: 1 },
        winner: 'white',
      }) as PoolCategory;
    }

    // Opponents who won via auto-resolution received 100 Evaluation Points for those wins
    const ranking = getRanking(category);
    expect(ranking).toHaveLength(4);
    expect(ranking.some(r => (r.evaluationPoint ?? 0) >= 100)).toBe(true);
  });
});
