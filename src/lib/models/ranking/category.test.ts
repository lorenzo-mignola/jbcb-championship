import { describe, expect, it } from 'vitest';

import type {
  DoublePoolCategory,
  PoolCategory,
} from '#lib/types/category.type';
import type { Judoka } from '#lib/types/judoka.type';
import type { Match } from '#lib/types/match.type';

import { createSinglePool } from '#lib/models/categories/singlePool/create-single-pool';
import { updateSinglePool } from '#lib/models/categories/singlePool/update-single-pool';
import brackets from '#tests/mock/2ko.json';
import doublePool from '#tests/mock/double-pool.json';
import poolCategoryMock from '#tests/mock/pool-category.json';
import singleEven from '#tests/mock/single-pool-even.json';
import singleEven2 from '#tests/mock/single-pool-even2.json';
import singleEven3 from '#tests/mock/single-pool-even3.json';
import single from '#tests/mock/single-pool.json';

import {
  getEvaluationPoint,
  getRanking,
  getRankingBrackets,
  getRankingDoublePool,
  getRankingIcon,
  getRankingPool,
} from './category';

const idPrimo = 'zspTr-9UcYWCASeuWWi50';
const idSecondo = 'QGHoPIhp6kJX4UQl1AxaX';
const idTerzo = 'wiHhvaGexwR9R4ED3HcJI';

describe('getRankingIcon', () => {
  it('should return the correct icon for rank 1', () => {
    const actual = getRankingIcon({ rank: 1 });
    expect(actual).toBe('🥇');
  });

  it('should return the correct icon for rank 2', () => {
    const actual = getRankingIcon({ rank: 2 });
    expect(actual).toBe('🥈');
  });

  it('should return the correct icon for rank 3', () => {
    const actual = getRankingIcon({ rank: 3 });
    expect(actual).toBe('🥉');
  });

  it('should return #4 for rank 4 when athletes count is under 6', () => {
    expect(getRankingIcon({ rank: 4 })).toBe('#4');
    expect(getRankingIcon({ athletesCount: 5, rank: 4 })).toBe('#4');
  });

  it('should return bronze for rank 4 when athletes count is 6 or more', () => {
    expect(getRankingIcon({ athletesCount: 6, rank: 4 })).toBe('🥉');
  });

  it('should return bronze for rank 4 with 4-5 athletes only when doubleBronze is enabled', () => {
    expect(getRankingIcon({ athletesCount: 4, doubleBronze: true, rank: 4 })).toBe('🥉');
    expect(getRankingIcon({ athletesCount: 5, doubleBronze: true, rank: 4 })).toBe('🥉');
    expect(getRankingIcon({ athletesCount: 4, doubleBronze: false, rank: 4 })).toBe('#4');
    expect(getRankingIcon({ athletesCount: 3, doubleBronze: true, rank: 4 })).toBe('#4');
  });

  it('should return no bronze for 2-athlete categories', () => {
    expect(getRankingIcon({ athletesCount: 2, rank: 1 })).toBe('🥇');
    expect(getRankingIcon({ athletesCount: 2, rank: 2 })).toBe('🥈');
    expect(getRankingIcon({ athletesCount: 2, rank: 3 })).toBe('#3');
  });

  it('should return the correct icon for a non-medal rank', () => {
    const actual = getRankingIcon({ rank: 5 });
    expect(actual).toBe('#5');
  });
});

describe('getEvaluationPoint', () => {
  it('should return 100 for ippon', () => {
    const winner = {
      id: '1',
      ippon: 1,
      name: 'A',
      shido: 0,
      wazari: 0,
      yuko: 0,
    };
    expect(getEvaluationPoint(winner)).toBe(100);
  });

  it('should return 100 for two wazari', () => {
    const winner = {
      id: '1',
      ippon: 0,
      name: 'A',
      shido: 0,
      wazari: 2,
      yuko: 0,
    };
    expect(getEvaluationPoint(winner)).toBe(100);
  });

  it('should return 10 for one wazari and sum yuko', () => {
    const winner = {
      id: '1',
      ippon: 0,
      name: 'A',
      shido: 0,
      wazari: 1,
      yuko: 2,
    };
    expect(getEvaluationPoint(winner)).toBe(12);
  });

  it('should return 1 for yuko', () => {
    const winner = {
      id: '1',
      ippon: 0,
      name: 'A',
      shido: 0,
      wazari: 0,
      yuko: 1,
    };
    expect(getEvaluationPoint(winner)).toBe(1);
  });

  it('should return 100 for hansoku-make or forfeit win without technical ippon', () => {
    const winner = {
      id: '1',
      ippon: 0,
      name: 'A',
      shido: 0,
      wazari: 0,
      yuko: 0,
    };
    expect(getEvaluationPoint(winner, { isWinner: true, winReason: 'hansoku_make' })).toBe(100);
    expect(getEvaluationPoint(winner, { isWinner: true, winReason: 'forfeit' })).toBe(100);
    expect(getEvaluationPoint(winner, { isWinner: true, opponentShido: 3 })).toBe(100);
  });

  it('should return 0 when winner is missing or has no score', () => {
    const winnerWithoutScore = {
      id: '1',
      ippon: 0,
      name: 'A',
      shido: 0,
      wazari: 0,
      yuko: 0,
    };
    expect(getEvaluationPoint(null)).toBe(0);
    expect(getEvaluationPoint(undefined)).toBe(0);
    expect(getEvaluationPoint(winnerWithoutScore)).toBe(0);
  });
});

describe('getRankingPool', () => {
  it('should return ["Primo", "Secondo", "Terzo"]', () => {
    const ranking = getRanking(poolCategoryMock as PoolCategory);

    expect(ranking).toStrictEqual([
      {
        evaluationPoint: 110,
        id: idPrimo,
        matchPoint: 4,
        rank: 1,
      },
      {
        evaluationPoint: 100,
        id: idSecondo,
        matchPoint: 2,
        rank: 2,
      },
      {
        evaluationPoint: 0,
        id: idTerzo,
        matchPoint: 0,
        rank: 3,
      },
    ]);
  });

  it('should award 1 evaluation point for a win decided by yuko', () => {
    const athletes: Judoka[] = [
      { id: 'ath-1', name: 'Athlete 1' },
      { id: 'ath-2', name: 'Athlete 2' },
    ];
    const matches: Match[] = [
      {
        blue: {
          id: 'ath-2',
          ippon: 0,
          name: 'Athlete 2',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 1200,
        goldenScore: false,
        id: 'match-yuko',
        white: {
          id: 'ath-1',
          ippon: 0,
          name: 'Athlete 1',
          shido: 0,
          wazari: 0,
          yuko: 1,
        },
        winner: 'white',
      },
    ];

    const ranking = getRankingPool(matches, athletes);

    expect(ranking).toStrictEqual([
      {
        evaluationPoint: 1,
        id: 'ath-1',
        matchPoint: 2,
        rank: 1,
      },
      {
        evaluationPoint: 0,
        id: 'ath-2',
        matchPoint: 0,
        rank: 2,
      },
    ]);
  });

  it('should return an empty array if no matches are provided', () => {
    const matches: Match[] = [];
    const athletes: Judoka[] = [];
    const actual = getRankingPool(matches, athletes);
    expect(actual).toStrictEqual([]);
  });

  it('should return an array of rankings with the correct order', () => {
    const athletes = single.athletes;
    const matches = single.matches as Match[];
    const actual = getRankingPool(matches, athletes);
    expect(actual).toStrictEqual([
      {
        evaluationPoint: 300,
        id: '5UAhk7jAVQ9mKSLFD7jKT',
        matchPoint: 6,
        rank: 1,
      },
      {
        evaluationPoint: 300,
        id: 'DUiUicWK3x8jzoLk3pKlk',
        matchPoint: 6,
        rank: 2,
      },
      {
        evaluationPoint: 200,
        id: 'sXGiWm4aJ-JaIA69Xy7mT',
        matchPoint: 4,
        rank: 3,
      },
      {
        evaluationPoint: 100,
        id: '6E6iZxhoFK3KQGL1n5sxx',
        matchPoint: 2,
        rank: 4,
      },
      {
        evaluationPoint: 100,
        id: 'jdsEP-lhU7cXXkqZzEkKR',
        matchPoint: 2,
        rank: 5,
      },
    ]);
  });

  it('should return an array of rankings with all golds', () => {
    const athletes = singleEven.athletes;
    const matches = singleEven.matches as Match[];
    const actual = getRankingPool(matches, athletes);

    expect(actual).toStrictEqual([
      {
        evaluationPoint: 100,
        id: 'XVmaPYhIA88IyU_SvOPJ1',
        matchPoint: 2,
        rank: 1,
      },
      {
        evaluationPoint: 100,
        id: 'rbBY-dGntsroZWQsCnI-W',
        matchPoint: 2,
        rank: 2,
      },
      {
        evaluationPoint: 100,
        id: 'lCcFKdl28NW643hzVRJqV',
        matchPoint: 2,
        rank: 3,
      },
    ]);
  });

  it('should handle even results with 4', () => {
    const athletes = singleEven2.athletes;
    const matches = singleEven2.matches as Match[];
    const actual = getRankingPool(matches, athletes);

    expect(actual).toStrictEqual([
      {
        evaluationPoint: 200,
        id: 'SZgvgkrtCH9sqFcG3JJKw',
        matchPoint: 4,
        rank: 1,
      },
      {
        evaluationPoint: 200,
        id: 'ZiJH2v0VEKHiM9NfqlWff',
        matchPoint: 4,
        rank: 2,
      },
      {
        evaluationPoint: 100,
        id: 'nKKK8lM-JxIyX0WmdsD02',
        matchPoint: 2,
        rank: 3,
      },
      {
        evaluationPoint: 100,
        id: 'MNG87YuJ6iUQ2gLqOPooJ',
        matchPoint: 2,
        rank: 4,
      },
    ]);
  });

  it('should handle even results with 4 and circle', () => {
    const athletes = singleEven3.athletes;
    const matches = singleEven3.matches as Match[];
    const actual = getRankingPool(matches, athletes);

    expect(actual).toStrictEqual([
      {
        evaluationPoint: 200,
        id: 'pi7AiKepq9nLHklzZY2Kg',
        matchPoint: 4,
        rank: 1,
      },
      {
        evaluationPoint: 200,
        id: 'tVk2gi6ErZFDxRhW1Z8tz',
        matchPoint: 4,
        rank: 2,
      },
      {
        evaluationPoint: 200,
        id: 'KfgxCgUpviSxSDFq66PKF',
        matchPoint: 4,
        rank: 3,
      },
      {
        evaluationPoint: 0,
        id: 'GtBM0Ichd5pECjxKZPz_6',
        matchPoint: 0,
        rank: 4,
      },
    ]);
  });

  it('should rank winner of direct match higher when points are tied', () => {
    const athletes = [
      { club: 'Club A', id: 'A', name: 'Athlete A' },
      { club: 'Club B', id: 'B', name: 'Athlete B' },
      { club: 'Club C', id: 'C', name: 'Athlete C' },
      { club: 'Club D', id: 'D', name: 'Athlete D' },
    ];

    // Both A and B end with 4 match points and 20 evaluation points.
    // Direct confrontation: B beats A.
    // B must be ranked ahead of A.
    const matches: Match[] = [
      {
        blue: {
          club: 'Club A',
          id: 'A',
          ippon: 0,
          name: 'Athlete A',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 120,
        goldenScore: false,
        id: 'm1',
        white: {
          club: 'Club B',
          id: 'B',
          ippon: 1,
          name: 'Athlete B',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white', // B beats A by Ippon (B: +2 pts, +10 eval)
      },
      {
        blue: {
          club: 'Club C',
          id: 'C',
          ippon: 0,
          name: 'Athlete C',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 120,
        goldenScore: false,
        id: 'm2',
        white: {
          club: 'Club A',
          id: 'A',
          ippon: 1,
          name: 'Athlete A',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white', // A beats C by Ippon (A: +2 pts, +10 eval)
      },
      {
        blue: {
          club: 'Club D',
          id: 'D',
          ippon: 0,
          name: 'Athlete D',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 120,
        goldenScore: false,
        id: 'm3',
        white: {
          club: 'Club A',
          id: 'A',
          ippon: 1,
          name: 'Athlete A',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white', // A beats D by Ippon (A: +2 pts, +10 eval -> total 4 pts, 20 eval)
      },
      {
        blue: {
          club: 'Club C',
          id: 'C',
          ippon: 0,
          name: 'Athlete C',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 120,
        goldenScore: false,
        id: 'm4',
        white: {
          club: 'Club B',
          id: 'B',
          ippon: 1,
          name: 'Athlete B',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white', // B beats C by Ippon (B: +2 pts, +10 eval -> total 4 pts, 20 eval)
      },
      {
        blue: {
          club: 'Club B',
          id: 'B',
          ippon: 0,
          name: 'Athlete B',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 120,
        goldenScore: false,
        id: 'm5',
        white: {
          club: 'Club D',
          id: 'D',
          ippon: 1,
          name: 'Athlete D',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white', // D beats B by Ippon (B loses)
      },
      {
        blue: {
          club: 'Club D',
          id: 'D',
          ippon: 0,
          name: 'Athlete D',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 120,
        goldenScore: false,
        id: 'm6',
        white: {
          club: 'Club C',
          id: 'C',
          ippon: 1,
          name: 'Athlete C',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white', // C beats D by Ippon
      },
    ];

    const actual = getRankingPool(matches, athletes);

    const rankB = actual.find(r => r.id === 'B')?.rank;
    const rankA = actual.find(r => r.id === 'A')?.rank;

    expect(rankB).toBeDefined();
    expect(rankA).toBeDefined();
    expect(rankB!).toBeLessThan(rankA!);
  });

  it('counts loser technical scores (capped at 100) and applies shido & time tie-breakers', () => {
    const athletes: Judoka[] = [
      { id: 'A', name: 'Athlete A' },
      { id: 'B', name: 'Athlete B' },
      { id: 'C', name: 'Athlete C' },
    ];
    // Circle of beating A > B > C > A, all 1 win (2 match points), all 100 eval pts in wins.
    // A scored a waza-ari in their loss to C -> A has 110 eval pts -> 1st!
    // B and C both have 100 eval pts; B beat C directly -> B 2nd, C 3rd!
    const matches: Match[] = [
      {
        blue: {
          id: 'B',
          ippon: 0,
          name: 'B',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 1000,
        goldenScore: false,
        id: 'm1',
        white: {
          id: 'A',
          ippon: 1,
          name: 'A',
          shido: 0,
          wazari: 1,
          yuko: 2,
        },
        winner: 'white',
      },
      {
        blue: {
          id: 'C',
          ippon: 0,
          name: 'C',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 1000,
        goldenScore: false,
        id: 'm2',
        white: {
          id: 'B',
          ippon: 1,
          name: 'B',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white',
      },
      {
        blue: {
          id: 'A',
          ippon: 0,
          name: 'A',
          shido: 0,
          wazari: 1,
          yuko: 0,
        },
        finalTime: 1000,
        goldenScore: false,
        id: 'm3',
        white: {
          id: 'C',
          ippon: 1,
          name: 'C',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white',
      },
    ];

    expect(getRankingPool(matches, athletes)).toStrictEqual([
      {
        evaluationPoint: 110,
        id: 'A',
        matchPoint: 2,
        rank: 1,
      },
      {
        evaluationPoint: 100,
        id: 'B',
        matchPoint: 2,
        rank: 2,
      },
      {
        evaluationPoint: 100,
        id: 'C',
        matchPoint: 2,
        rank: 3,
      },
    ]);
  });

  it('breaks circle-of-beating ties by lowest shido before time and supports equal placing', () => {
    const athletes: Judoka[] = [
      { id: 'A', name: 'Athlete A' },
      { id: 'B', name: 'Athlete B' },
      { id: 'C', name: 'Athlete C' },
    ];
    // Circle of beating A > B > C > A, all 1 win, all 100 eval pts, identical times.
    // A has 0 shido, B has 1 shido, C has 2 shido -> A 1st, B 2nd, C 3rd!
    const matchesByShido: Match[] = [
      {
        blue: {
          id: 'B',
          ippon: 0,
          name: 'B',
          shido: 1,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 1000,
        goldenScore: false,
        id: 'm1',
        white: {
          id: 'A',
          ippon: 1,
          name: 'A',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white',
      },
      {
        blue: {
          id: 'C',
          ippon: 0,
          name: 'C',
          shido: 2,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 1000,
        goldenScore: false,
        id: 'm2',
        white: {
          id: 'B',
          ippon: 1,
          name: 'B',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white',
      },
      {
        blue: {
          id: 'A',
          ippon: 0,
          name: 'A',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 1000,
        goldenScore: false,
        id: 'm3',
        white: {
          id: 'C',
          ippon: 1,
          name: 'C',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white',
      },
    ];

    expect(getRankingPool(matchesByShido, athletes).map(r => [r.id, r.rank])).toStrictEqual([
      ['A', 1],
      ['B', 2],
      ['C', 3],
    ]);

    // If shido and times are completely identical in a 3-way circle -> equal rank (1, 1, 1)
    const identicalCircle = matchesByShido.map(m => ({
      ...m,
      blue: m.blue
        ? { ...m.blue, shido: 0 }
        : m.blue,
      white: m.white
        ? { ...m.white, shido: 0 }
        : m.white,
    }));

    expect(getRankingPool(identicalCircle, athletes).map(r => r.rank)).toStrictEqual([1, 1, 1]);
  });

  it('handles direct hansoku-make, forfeit, and double hansoku-make in pool', () => {
    const athletes: Judoka[] = [
      { id: 'A', name: 'Athlete A' },
      { id: 'B', name: 'Athlete B' },
      { id: 'C', name: 'Athlete C' },
    ];
    const matches: Match[] = [
      {
        blue: {
          id: 'B',
          ippon: 0,
          name: 'B',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 1500,
        goldenScore: false,
        id: 'm1',
        white: {
          id: 'A',
          ippon: 0,
          name: 'A',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white',
        winReason: 'forfeit', // A wins 100 pts, B gets 0 shido
      },
      {
        blue: {
          id: 'C',
          ippon: 0,
          name: 'C',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 1500,
        goldenScore: false,
        id: 'm2',
        white: {
          id: 'A',
          ippon: 0,
          name: 'A',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'white',
        winReason: 'hansoku_make', // A wins 100 pts, C gets 3 shido
      },
      {
        blue: {
          id: 'C',
          ippon: 0,
          name: 'C',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        finalTime: 1000,
        goldenScore: false,
        id: 'm3',
        white: {
          id: 'B',
          ippon: 0,
          name: 'B',
          shido: 0,
          wazari: 0,
          yuko: 0,
        },
        winner: 'none',
        winReason: 'hansoku_make', // Double Hansoku-make: 0 match pts each, +3 shido each
      },
    ];

    // B has 3 total shido vs C's 6 total shido -> B ranks 2nd ahead of C 3rd!
    expect(getRankingPool(matches, athletes)).toStrictEqual([
      {
        evaluationPoint: 200,
        id: 'A',
        matchPoint: 4,
        rank: 1,
      },
      {
        evaluationPoint: 0,
        id: 'B',
        matchPoint: 0,
        rank: 2,
      },
      {
        evaluationPoint: 0,
        id: 'C',
        matchPoint: 0,
        rank: 3,
      },
    ]);
  });

  it('caps contest score at 100 and breaks ties by shortest winning time (GS slower)', () => {
    const athletes: Judoka[] = [
      { club: 'Club A', id: 'A', name: 'Athlete A' },
      { club: 'Club B', id: 'B', name: 'Athlete B' },
      { club: 'Club C', id: 'C', name: 'Athlete C' },
    ];
    let category = {
      ...createSinglePool('Pool 3 Tiebreak', athletes, 1800, 'T1'),
      id: 'cat-p3-tb',
    } as PoolCategory;

    // 3-way circle A > B > C > A: all 1 win, 100 eval pts, 0 shido.
    // A beats B in 0:30 (finalTime: 1500) + extra waza-ari & yuko (capped at 100).
    // B beats C in 2:00 (finalTime: 600).
    // C beats A in Golden Score 0:15 (finalTime: 150, goldenScore: true -> slowest).
    while (category.currentMatch) {
      const current = category.matches.find(m => m.id === category.currentMatch)!;
      const pair = `${current.white!.id}-${current.blue!.id}`;
      let winner: 'white' | 'blue';
      let finalTime: number;
      let goldenScore: boolean;
      let extraScores = false;

      if (pair === 'A-B' || pair === 'B-A') {
        winner = current.white!.id === 'A'
          ? 'white'
          : 'blue';
        finalTime = 1500;
        goldenScore = false;
        extraScores = true;
      } else if (pair === 'B-C' || pair === 'C-B') {
        winner = current.white!.id === 'B'
          ? 'white'
          : 'blue';
        finalTime = 600;
        goldenScore = false;
      } else {
        winner = current.white!.id === 'C'
          ? 'white'
          : 'blue';
        finalTime = 150;
        goldenScore = true;
      }

      const played: Match = {
        ...current,
        blue: winner === 'blue'
          ? {
            ...current.blue!,
            ippon: 1,
            wazari: extraScores ? 1 : 0,
            yuko: extraScores ? 2 : 0,
          }
          : current.blue,
        finalTime,
        goldenScore,
        white: winner === 'white'
          ? {
            ...current.white!,
            ippon: 1,
            wazari: extraScores ? 1 : 0,
            yuko: extraScores ? 2 : 0,
          }
          : current.white,
        winner,
      };
      category = updateSinglePool(category, played) as PoolCategory;
    }

    expect(getRanking(category)).toStrictEqual([
      {
        evaluationPoint: 100,
        id: 'A',
        matchPoint: 2,
        rank: 1,
      },
      {
        evaluationPoint: 100,
        id: 'B',
        matchPoint: 2,
        rank: 2,
      },
      {
        evaluationPoint: 100,
        id: 'C',
        matchPoint: 2,
        rank: 3,
      },
    ]);
  });

  it('skips direct comparison on 3-way ties and breaks by lowest shido (Rule 3)', () => {
    const athletes: Judoka[] = [
      { id: 'A', name: 'A' },
      { id: 'B', name: 'B' },
      { id: 'C', name: 'C' },
      { id: 'D', name: 'D' },
      { id: 'E', name: 'E' },
    ];
    // Non-cyclic 3-way tie at 2 wins (4 match pts), 200 eval pts for A, B, C:
    // A beat B & C (2 shido), B beat C & D (1 shido), C beat D & E (0 shido).
    // Per IJF Sec. 2.5.5.1 Rule 3 (2-way only), Shido decides first -> C, B, A.
    const makeMatch = (
      id: string,
      whiteId: string,
      blueId: string,
      whiteShido = 0,
      blueShido = 0,
    ): Match => ({
      blue: {
        id: blueId,
        ippon: 0,
        name: blueId,
        shido: blueShido,
        wazari: 0,
        yuko: 0,
      },
      finalTime: 1000,
      goldenScore: false,
      id,
      white: {
        id: whiteId,
        ippon: 1,
        name: whiteId,
        shido: whiteShido,
        wazari: 0,
        yuko: 0,
      },
      winner: 'white',
    });

    const matches: Match[] = [
      makeMatch('m1', 'A', 'B', 2, 0),
      makeMatch('m2', 'A', 'C', 0, 0),
      makeMatch('m3', 'B', 'C', 1, 0),
      makeMatch('m4', 'B', 'E', 0, 0),
      makeMatch('m5', 'C', 'D', 0, 0),
      makeMatch('m6', 'C', 'E', 0, 0),
      makeMatch('m7', 'D', 'A', 0, 0),
      makeMatch('m8', 'E', 'A', 0, 0),
      makeMatch('m9', 'D', 'B', 0, 0),
      makeMatch('m10', 'D', 'E', 0, 0),
    ];

    const tiedTopThree = getRankingPool(matches, athletes)
      .filter(r => Boolean(r.id) && ['A', 'B', 'C'].includes(r.id!))
      .map(r => [r.id, r.rank]);

    expect(tiedTopThree).toStrictEqual([
      ['C', 2],
      ['B', 3],
      ['A', 4],
    ]);
  });
});

describe('getRankingBrackets', () => {
  it('should return an empty array if no matches are provided', () => {
    const matches: Match[] = [];
    const actual = getRankingBrackets(matches);
    expect(actual).toStrictEqual([]);
  });

  it('should return an array of rankings with the correct order for a single match', () => {
    const matches = brackets.matches as Match[];
    const actual = getRankingBrackets(matches);
    expect(actual).toStrictEqual([
      { id: 'NgWpB9yyB3skVFBVxC8zh', rank: 1 },
      { id: 'SzJAd73o_aMwWnHKtQ-Hg', rank: 2 },
      { id: 'x4JLNFS78kIeNv5Qb3kb7', rank: 3 },
      { id: 'pC86HJ4_DypStfWhMH-3w', rank: 3 },
      { id: 'U4XtqYZrsa9bG6rDLOkdk', rank: 5 },
      { id: 'MwhUkAR3KuBS0jTXUHwSP', rank: 5 },
    ]);
  });
});

describe('getRankingDoublePool', () => {
  it(// eslint-disable-next-line style/max-len -- test name
    'should return an array of rankings with the correct order for a single semifinal and final match',
    () => {
      const semifinals
        = doublePool.semifinals as DoublePoolCategory['semifinals'];
      const finalMatch
        = doublePool.finalMatch as DoublePoolCategory['finalMatch'];
      const actual = getRankingDoublePool(semifinals, finalMatch);
      expect(actual).toStrictEqual([
        { id: '36BSMkwj5nVmnkvGqrZpo', rank: 1 },
        { id: 'tTx-zD9vKEjzQpJ9WuA0L', rank: 2 },
        { id: '7RJ6ONgZ-Pd4FeDfTTbI_', rank: 3 },
        { id: 'YRlXYFk-MMZXfMDTTBnOp', rank: 3 },
      ]);
    },
  );
});
