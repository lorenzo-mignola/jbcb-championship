import { produce } from 'immer';
import { descend, prop, sortWith } from 'ramda';

import type { Category, MedalType, RankingAthlete } from '#types/category.type';

import { getMedalType, getRanking } from './category';

type RankingWithClub = RankingAthlete & {
  athletesCount: number;
  club: string | undefined;
  doubleBronze: boolean;
};

type ClubMedals = Record<string, MedalType[]>;

type ClubRankingSum = Record<'bronze' | 'gold' | 'silver', number>;

function addClub(category: Category) {
  return (rankingAthlete: RankingAthlete): RankingWithClub => ({
    ...rankingAthlete,
    athletesCount: category.athletes.length,
    club: category.athletes.find(athlete => athlete.id === rankingAthlete.id)
      ?.club,
    doubleBronze: Boolean(category.doubleBronze),
  });
}

function groupMedalsByClub(ranking: RankingWithClub[]): ClubMedals {
  return ranking.reduce<ClubMedals>((rankByClub, rankAthlete) => {
    const { athletesCount, club, doubleBronze, rank } = rankAthlete;
    if (!club) {
      return rankByClub;
    }
    const medal = getMedalType({ athletesCount, doubleBronze, rank });
    if (!rankByClub[club]) {
      return {
        ...rankByClub,
        [club]: medal
          ? [medal]
          : [],
      };
    }
    if (!medal) {
      return rankByClub;
    }
    return produce(rankByClub, (draftRankByClub) => {
      draftRankByClub[club].push(medal);
    });
  }, {});
}

function sumMedalsByClub(medals: MedalType[]): ClubRankingSum {
  return medals.reduce<ClubRankingSum>(
    (sumRank, medal) => {
      return produce(sumRank, (ranking) => {
        ranking[medal] += 1;
      });
    },
    { bronze: 0, gold: 0, silver: 0 },
  );
}

export function getClubRanking(categories: Category[]) {
  const ranking = categories.flatMap(category =>
    getRanking(category).map(addClub(category)),
  );
  const clubMedals = groupMedalsByClub(ranking);
  const clubRankingSum = Object.entries(clubMedals).map(
    ([name, medals]) => ({
      name,
      ...sumMedalsByClub(medals),
    }),
  );
  return sortWith<(typeof clubRankingSum)[number]>([
    descend(prop('gold')),
    descend(prop('silver')),
    descend(prop('bronze')),
  ])(clubRankingSum);
}
