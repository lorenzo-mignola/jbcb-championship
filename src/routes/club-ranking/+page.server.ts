import { getAllEndedCategories } from '#server/categories';
import { getClubRanking } from '#server/ranking';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  const tournament = url.searchParams.get('tournament');
  const categories = await getAllEndedCategories(tournament ?? '');

  const ranking = getClubRanking(categories);

  return {
    ranking,
  };
};
