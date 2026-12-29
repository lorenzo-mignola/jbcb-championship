import { error } from '@sveltejs/kit';
import { equals, filter, map, not, pick, pipe, prop } from 'ramda';

import type { Category } from '#types/category.type';

import { getCategory, getNotStartedCategories } from '#db/categories';
import { sortCategories } from '#utils/categories-utils';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url }) => {
  const categoryId = params.category_id;
  const category = await getCategory(categoryId);

  if (!category) {
    error(404, 'Categoria non trovata');
  }

  const tournament = url.searchParams.get('tournament') || category.tournament || '';
  const notStartedCategories = await getNotStartedCategories(tournament);

  return {
    category,
    notStartedCategories: pipe(
      filter<Category>(categoryNotStarted =>
        not(equals(prop('id')(categoryNotStarted), categoryId)),
      ),
      sortCategories,
      map(pick(['id', 'name'])),
    )(notStartedCategories),
  };
};
