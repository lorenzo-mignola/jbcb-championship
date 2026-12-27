import { describe, expect, it } from 'vitest';

import type { DoublePoolCategory } from '../../../types/category.type';
import type { Judoka } from '../../../types/judoka.type';

import { getRanking } from '../../ranking/category';
import { resetAthlete } from '../brackets/reset-athlete';
import { createDoublePool } from './create-double-pool';
import { updateDoublePool } from './update-double-pool';

const athletes: Judoka[] = [
  { id: '1', name: '1' },
  { id: '2', name: '2' },
  { id: '3', name: '3' },
  { id: '4', name: '4' },
  { id: '5', name: '5' },
  { id: '6', name: '6' },
  { id: '7', name: '7' },
  { id: '8', name: '8' },
  { id: '9', name: '9' },
  { id: '10', name: '10' },
  { id: '11', name: '11' },
  { id: '12', name: '12' },
  { id: '13', name: '13' },
];

describe('createDoublePool', () => {
  it('should have "pools", "semifinals", "finalMatch"', () => {
    const doublePool = createDoublePool('test', athletes, 0);

    expect(doublePool).toHaveProperty('pools');
    expect(doublePool).toHaveProperty('semifinals');
    expect(doublePool).toHaveProperty('finalMatch');
  });

  it('should have pools with athletes', () => {
    const doublePool = createDoublePool('test', athletes, 0);

    const { pools } = doublePool;

    expect(pools.A).toHaveLength(21);
    expect(pools.B).toHaveLength(15);
  });

  it('should have currentMatch as Pool A first match', () => {
    const doublePool = createDoublePool('test', athletes, 0);

    const { currentMatch, matches, pools } = doublePool;

    expect(currentMatch).toBe(pools.A[0].id);
    expect(matches[0].id).toBe(pools.A[0].id);
  });

  it('should update category', () => {
    const doublePool = createDoublePool('test', athletes, 0);

    const poolUpdated = updateDoublePool(doublePool as DoublePoolCategory, {
      ...doublePool.matches[0],
      winner: 'white',
    });
    const { currentMatch, matches, pools } = poolUpdated;

    expect(matches[0].winner).toBe('white');
    expect(poolUpdated.pools.A[0].winner).toBe('white');
    expect(currentMatch).toBe(pools.B[0].id);
  });

  it('should update category last pool match', () => {
    const doublePool = createDoublePool('test', athletes, 0);
    const lastMatchIndex = 21 + 15 - 1;
    const lastMatchPool = doublePool.matches[lastMatchIndex];

    if (!lastMatchPool.white || !lastMatchPool.blue) {
      expect.fail('not last match pool');
    }
    const poolUpdated = updateDoublePool(
      { ...doublePool, currentMatch: lastMatchPool.id } as DoublePoolCategory,
      {
        ...lastMatchPool,
        winner: 'white',
      },
    );
    const { currentMatch, matches, semifinals } = poolUpdated;

    expect(matches[lastMatchIndex].winner).toBe('white');
    expect(currentMatch).toBe(semifinals[0].id);
  });

  it('should have semifinals set (expect first semifinal)', () => {
    const doublePool = createDoublePool('test', athletes, 0);
    const lastMatchIndex = 21 + 15 - 1;
    const lastMatchPool = doublePool.matches[lastMatchIndex];

    if (!lastMatchPool.white || !lastMatchPool.blue) {
      expect.fail('not last match pool');
    }
    const poolUpdated = updateDoublePool(
      { ...doublePool, currentMatch: lastMatchPool.id } as DoublePoolCategory,
      {
        ...lastMatchPool,
        winner: 'white',
      },
    );
    const {
      pools: { A, B },
      semifinals,
    } = poolUpdated;

    const [firstSemifinal] = semifinals;

    // firstSemifinal
    expect(firstSemifinal.white).toBeDefined();
    expect(A.flatMap(m => [m.white?.id, m.blue?.id])).contains(
      firstSemifinal.white?.id,
    );
    expect(firstSemifinal.blue).toBeDefined();
    expect(B.flatMap(m => [m.white?.id, m.blue?.id])).contains(
      firstSemifinal.blue?.id,
    );
  });

  it('should have semifinals set (expect second semifinal)', () => {
    const doublePool = createDoublePool('test', athletes, 0);
    const lastMatchIndex = 21 + 15 - 1;
    const lastMatchPool = doublePool.matches[lastMatchIndex];

    if (!lastMatchPool.white || !lastMatchPool.blue) {
      expect.fail('not last match pool');
    }
    const poolUpdated = updateDoublePool(
      { ...doublePool, currentMatch: lastMatchPool.id } as DoublePoolCategory,
      {
        ...lastMatchPool,
        winner: 'white',
      },
    );
    const {
      pools: { A, B },
      semifinals,
    } = poolUpdated;

    const [_, secondSemifinal] = semifinals;

    // secondSemifinal
    expect(secondSemifinal.white).toBeDefined();
    expect(B.flatMap(m => [m.white?.id, m.blue?.id])).contains(
      secondSemifinal.white?.id,
    );
    expect(secondSemifinal.blue).toBeDefined();
    expect(A.flatMap(m => [m.white?.id, m.blue?.id])).contains(
      secondSemifinal.blue?.id,
    );
  });

  it('should update first semifinal', () => {
    const doublePool = createDoublePool('test', athletes, 0);
    const firstSemifinal = doublePool.matches.at(-3);

    if (!firstSemifinal) {
      expect.fail('Semifinal can\'t be undefined');
    }

    const poolUpdated = updateDoublePool(
      { ...doublePool, currentMatch: firstSemifinal.id } as DoublePoolCategory,
      {
        ...firstSemifinal,
        winner: 'white',
      },
    );

    expect(poolUpdated.semifinals[0].winner).toBe('white');
  });

  it('should update second semifinal', () => {
    const doublePool = createDoublePool('test', athletes, 0);
    const secondSemifinal = doublePool.matches.at(-2);

    if (!secondSemifinal) {
      expect.fail('Semifinal can\'t be undefined');
    }

    const poolUpdated = updateDoublePool(
      { ...doublePool, currentMatch: secondSemifinal.id } as DoublePoolCategory,
      {
        ...secondSemifinal,
        winner: 'white',
      },
    );

    expect(poolUpdated.semifinals[1].winner).toBe('white');
    expect(poolUpdated.currentMatch).toBe(poolUpdated.finalMatch.id);
  });

  it('should have final', () => {
    const doublePool = createDoublePool('test', athletes, 0);
    const firstSemifinal = doublePool.matches.at(-3);

    if (!firstSemifinal) {
      expect.fail('Semifinal can\'t be undefined');
    }

    const poolUpdatedFirstSemi = updateDoublePool(
      { ...doublePool, currentMatch: firstSemifinal.id } as DoublePoolCategory,
      {
        ...firstSemifinal,
        blue: resetAthlete({
          id: '2',
          name: '2',
        }),
        white: resetAthlete({
          id: '1',
          name: '1',
        }),
        winner: 'white',
      },
    );

    const secondSemifinal = poolUpdatedFirstSemi.matches.at(-2);

    if (!secondSemifinal) {
      expect.fail('Semifinal can\'t be undefined');
    }

    const poolUpdated = updateDoublePool(poolUpdatedFirstSemi, {
      ...secondSemifinal,
      blue: resetAthlete({
        id: '4',
        name: '4',
      }),
      white: resetAthlete({
        id: '3',
        name: '3',
      }),
      winner: 'white',
    });

    expect(poolUpdated.finalMatch.white).toBeDefined();
    expect(poolUpdated.matches.at(-1)?.white).toBeDefined();
    expect(poolUpdated.finalMatch.blue).toBeDefined();
    expect(poolUpdated.matches.at(-1)?.blue).toBeDefined();
  });

  it('should update final', () => {
    const doublePool = createDoublePool('test', athletes, 0);
    const firstSemifinal = doublePool.matches.at(-3);

    if (!firstSemifinal) {
      expect.fail('Semifinal can\'t be undefined');
    }

    const poolUpdatedFirstSemi = updateDoublePool(
      { ...doublePool, currentMatch: firstSemifinal.id } as DoublePoolCategory,
      {
        ...firstSemifinal,
        blue: resetAthlete({
          id: '2',
          name: '2',
        }),
        white: resetAthlete({
          id: '1',
          name: '1',
        }),
        winner: 'white',
      },
    );

    const secondSemifinal = poolUpdatedFirstSemi.matches.at(-2);

    if (!secondSemifinal) {
      expect.fail('Semifinal can\'t be undefined');
    }

    const poolUpdatedSecondSemi = updateDoublePool(poolUpdatedFirstSemi, {
      ...secondSemifinal,
      blue: resetAthlete({
        id: '4',
        name: '4',
      }),
      white: resetAthlete({
        id: '3',
        name: '3',
      }),
      winner: 'white',
    });

    const poolUpdated = updateDoublePool(poolUpdatedSecondSemi, {
      ...poolUpdatedSecondSemi.finalMatch,
      winner: 'white',
    });

    expect(poolUpdated.finalMatch.winner).toBe('white');
    expect(poolUpdated.matches.at(-1)?.winner).toBe('white');
    expect(poolUpdated.currentMatch).toBeNull();
  });

  it('separates athletes from the same club evenly across Pool A and Pool B', () => {
    const clubAthletes: Judoka[] = [
      { club: 'Club Alpha', id: 'a1', name: 'A1' },
      { club: 'Club Alpha', id: 'a2', name: 'A2' },
      { club: 'Club Alpha', id: 'a3', name: 'A3' },
      { club: 'Club Alpha', id: 'a4', name: 'A4' },
      { club: 'Club Beta', id: 'b1', name: 'B1' },
      { club: 'Club Beta', id: 'b2', name: 'B2' },
    ];

    const doublePool = createDoublePool('club-test', clubAthletes, 1800);
    const alphaInA = doublePool.pools.aAthletes.filter(a => a.club === 'Club Alpha').length;
    const alphaInB = doublePool.pools.bAthletes.filter(a => a.club === 'Club Alpha').length;
    const betaInA = doublePool.pools.aAthletes.filter(a => a.club === 'Club Beta').length;
    const betaInB = doublePool.pools.bAthletes.filter(a => a.club === 'Club Beta').length;

    expect(alphaInA).toBe(2);
    expect(alphaInB).toBe(2);
    expect(betaInA).toBe(1);
    expect(betaInB).toBe(1);
  });

  it('leaves finalist slot empty when a semifinal ends in Double Hansoku-make', () => {
    const doublePool = createDoublePool('test', athletes.slice(0, 6), 1800);
    const firstSemifinal = doublePool.matches.at(-3)!;
    const secondSemifinal = doublePool.matches.at(-2)!;

    const afterFirstSemi = updateDoublePool(
      { ...doublePool, currentMatch: firstSemifinal.id } as DoublePoolCategory,
      {
        ...firstSemifinal,
        blue: resetAthlete({ id: '2', name: '2' }),
        white: resetAthlete({ id: '1', name: '1' }),
        winner: 'none',
        winReason: 'hansoku_make',
      },
    );

    const afterSecondSemi = updateDoublePool(afterFirstSemi, {
      ...secondSemifinal,
      blue: resetAthlete({ id: '4', name: '4' }),
      white: resetAthlete({ id: '3', name: '3' }),
      winner: 'white',
    });

    expect(afterSecondSemi.finalMatch.white).toBeUndefined();
    expect(afterSecondSemi.finalMatch.blue?.id).toBe('3');
  });

  it('seeds crossover semis (1A vs 2B, 1B vs 2A) and produces final podium', () => {
    const clubAthletes: Judoka[] = Array.from({ length: 6 }, (_, i) => ({
      club: `Club ${(i % 4) + 1}`,
      id: `ath-${i + 1}`,
      name: `Judoka ${i + 1}`,
    }));
    let category = {
      ...createDoublePool('Double Pool 6', clubAthletes, 1800, 'T1'),
      id: 'cat-dp6',
    } as DoublePoolCategory;

    const rankOrderA = category.pools.aAthletes.map(a => a.id);
    const rankOrderB = category.pools.bAthletes.map(a => a.id);

    const totalPoolMatches = category.pools.A.length + category.pools.B.length;
    for (let i = 0; i < totalPoolMatches; i++) {
      const current = category.matches.find(m => m.id === category.currentMatch)!;
      const order = rankOrderA.includes(current.white!.id)
        ? rankOrderA
        : rankOrderB;
      const winner = order.indexOf(current.white!.id) < order.indexOf(current.blue!.id)
        ? 'white'
        : 'blue';
      category = updateDoublePool(category, {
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
      });
    }

    expect(category.semifinals[0].white?.id).toBe(rankOrderA[0]);
    expect(category.semifinals[0].blue?.id).toBe(rankOrderB[1]);
    expect(category.semifinals[1].white?.id).toBe(rankOrderB[0]);
    expect(category.semifinals[1].blue?.id).toBe(rankOrderA[1]);

    category = updateDoublePool(category, {
      ...category.semifinals[0],
      finalTime: 900,
      goldenScore: false,
      white: { ...category.semifinals[0].white!, ippon: 1 },
      winner: 'white',
    });
    category = updateDoublePool(category, {
      ...category.semifinals[1],
      finalTime: 900,
      goldenScore: false,
      white: { ...category.semifinals[1].white!, ippon: 1 },
      winner: 'white',
    });

    expect(category.finalMatch.white?.id).toBe(rankOrderA[0]);
    expect(category.finalMatch.blue?.id).toBe(rankOrderB[0]);
    category = updateDoublePool(category, {
      ...category.finalMatch,
      finalTime: 800,
      goldenScore: false,
      white: { ...category.finalMatch.white!, ippon: 1 },
      winner: 'white',
    });

    expect(category.currentMatch).toBeNull();
    expect(getRanking(category)).toStrictEqual([
      { id: rankOrderA[0], rank: 1 },
      { id: rankOrderB[0], rank: 2 },
      { id: rankOrderB[1], rank: 3 },
      { id: rankOrderA[1], rank: 3 },
    ]);
  });

  it('excludes expelled judoka from semis and ranks Double HM in SF/Final per Art. 18.3.1', () => {
    const clubAthletes: Judoka[] = Array.from({ length: 6 }, (_, i) => ({
      club: `Club ${(i % 4) + 1}`,
      id: `ath-${i + 1}`,
      name: `Judoka ${i + 1}`,
    }));
    let category = {
      ...createDoublePool('Double Pool Special', clubAthletes, 1800, 'T1'),
      id: 'cat-dp-special',
    } as DoublePoolCategory;

    const [a0, a1, a2] = category.pools.aAthletes.map(a => a.id);

    // Play pool matches: a0 beats a1, then a0 is excluded (excludeLoser: true) against a2
    while (category.currentMatch && category.currentMatch !== category.semifinals[0].id) {
      const current = category.matches.find(m => m.id === category.currentMatch)!;
      const isA0vsA2 = (current.white?.id === a0 && current.blue?.id === a2)
        || (current.white?.id === a2 && current.blue?.id === a0);
      if (isA0vsA2) {
        const winner = current.white?.id === a2
          ? 'white'
          : 'blue';
        category = updateDoublePool(category, {
          ...current,
          excludeLoser: true,
          finalTime: 900,
          goldenScore: false,
          winner,
          winReason: 'hansoku_make',
        });
        continue;
      }
      const winner = current.white?.id === a0
        ? 'white'
        : 'blue';
      category = updateDoublePool(category, {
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
      });
    }

    // Excluded a0 must NOT appear in either semifinal (a1 and a2 advance from Pool A)
    const semiIds = category.semifinals.flatMap(s => [s.white?.id, s.blue?.id]);
    expect(semiIds).not.toContain(a0);
    expect(semiIds).toContain(a1);
    expect(semiIds).toContain(a2);

    // Semifinal 0: Double Hansoku-make -> both rank 5th (no Bronze, neither advances)
    const sf0White = category.semifinals[0].white!.id;
    const sf0Blue = category.semifinals[0].blue!.id;
    category = updateDoublePool(category, {
      ...category.semifinals[0],
      finalTime: 800,
      goldenScore: false,
      winner: 'none',
      winReason: 'hansoku_make',
    });

    // Semifinal 1: normal win by white
    const sf1Loser = category.semifinals[1].blue!.id;
    category = updateDoublePool(category, {
      ...category.semifinals[1],
      finalTime: 800,
      goldenScore: false,
      white: { ...category.semifinals[1].white!, ippon: 1 },
      winner: 'white',
    });

    // Final with Double Hansoku-make -> both finalists rank 2nd (Silver)
    const finalWithBoth = {
      ...category.finalMatch,
      finalTime: 700,
      goldenScore: false,
      white: resetAthlete({ id: 'extra-finalist', name: 'Extra' }),
      winner: 'none' as const,
      winReason: 'hansoku_make' as const,
    };
    category = updateDoublePool(category, finalWithBoth);

    const ranking = getRanking(category);
    expect(ranking.filter(r => r.rank === 1)).toHaveLength(0);
    expect(ranking.filter(r => r.rank === 2).map(r => r.id)).toStrictEqual([
      'extra-finalist',
      finalWithBoth.blue!.id,
    ]);
    expect(ranking.filter(r => r.rank === 3).map(r => r.id)).toStrictEqual([sf1Loser]);
    expect(ranking.filter(r => r.rank === 5).map(r => r.id)).toStrictEqual([sf0White, sf0Blue]);
  });
});
