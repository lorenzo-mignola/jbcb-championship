import {
  buildCategoryView,
  getAllCategories,
  sortCategories,
} from '#server/categories';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  const tournament = url.searchParams.get('tournament');
  const categories = await getAllCategories(tournament ?? '');

  return {
    categories: sortCategories(categories).map(buildCategoryView),
  };
};
