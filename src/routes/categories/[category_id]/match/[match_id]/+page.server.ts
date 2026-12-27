import { error } from '@sveltejs/kit';

import type { Category } from '#lib/types/category.type';
import type { Match, MatchJudoka } from '#lib/types/match.type';

import { getCategory } from '#lib/db';
import { isNotByeMatch } from '#lib/models/ranking/category';
import { getMatchPhase } from '#lib/utils/match-phase';

import type { PageServerLoad } from './$types';

interface Output {
  category: Pick<Category, 'name' | 'duration'> & { id: string };
  isMedalMatch: boolean;
  match: Match;
  nextMatch: Match | undefined;
  phaseLabel?: string;
}

function withClub(
  judoka: MatchJudoka | undefined,
  athletes: Category['athletes'],
): MatchJudoka | undefined {
  if (!judoka || judoka.club) {
    return judoka;
  }
  const club = athletes.find(athlete => athlete.id === judoka.id)?.club;
  return club
    ? { ...judoka, club }
    : judoka;
}

export const load: PageServerLoad = async ({ params }): Promise<Output> => {
  const { category_id, match_id } = params;
  const category = await getCategory(category_id);

  if (!category) {
    error(404, 'Categoria non trovata');
  }

  const matchIndex = category.matches.findIndex(
    match => match.id === match_id,
  );

  if (matchIndex === -1) {
    error(404, 'Incontro non trovato');
  }

  const { isMedalMatch, label: phaseLabel } = getMatchPhase(category, match_id);
  const rawMatch = category.matches[matchIndex];
  const match: Match = {
    ...rawMatch,
    blue: withClub(rawMatch.blue, category.athletes),
    white: withClub(rawMatch.white, category.athletes),
  };
  const nextMatch = category.matches.slice(matchIndex + 1).find(isNotByeMatch);

  return {
    category: {
      duration: category.duration,
      id: category.id.toString(),
      name: category.name,
    },
    isMedalMatch,
    match,
    nextMatch,
    phaseLabel,
  };
};
