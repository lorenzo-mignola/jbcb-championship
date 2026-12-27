import { produce } from 'immer';
import { descend, prop, sortWith } from 'ramda';

import type { Category, RankingAthlete } from '../../types/category.type';
import type { MedalType } from './category';

import { getMedalType, getRanking } from './category';

type RankingWithClub = RankingAthlete & {
  athletesCount: number;
  club: string | undefined;
  doubleBronze: boolean;
};

type ClubRanking = Record<string, MedalType[]>;

type ClubRankingSum = Record<'gold' | 'silver' | 'bronze', number>;

function addClub(category: Category) {
  return (rankingAthlete: RankingAthlete) => ({
    ...rankingAthlete,
    athletesCount: category.athletes.length,
    club: category.athletes.find(athlete => athlete.id === rankingAthlete.id)
      ?.club,
    doubleBronze: Boolean(category.doubleBronze),
  });
}

function getClubRanking(ranking: RankingWithClub[]) {
  return ranking.reduce<ClubRanking>((rankByClub, rankAthlete) => {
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

function sumMedalByClub(medals: MedalType[]) {
  return medals.reduce<ClubRankingSum>(
    (sumRank, medal) => {
      return produce(sumRank, (ranking) => {
        ranking[medal] += 1;
      });
    },
    { bronze: 0, gold: 0, silver: 0 },
  );
}

export function getClubRaking(categories: Category[]) {
  const ranking = categories.flatMap(category =>
    getRanking(category).map(addClub(category)),
  );
  const clubRanking = getClubRanking(ranking);
  const clubRankingSum = Object.entries(clubRanking).map(
    ([name, medals]) => ({
      name,
      ...sumMedalByClub(medals),
    }),
    {},
  );
  return sortWith<(typeof clubRankingSum)[number]>([
    descend(prop('gold')),
    descend(prop('silver')),
    descend(prop('bronze')),
  ])(clubRankingSum);
}
