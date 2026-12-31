import { PUBLIC_AUTO_PRINT } from '$app/env/public';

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
    autoPrint: PUBLIC_AUTO_PRINT !== 'false',
    categories: sortCategories(categories).map(buildCategoryView),
  };
};
