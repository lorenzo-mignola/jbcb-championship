import { map, pipe } from 'ramda';

import type { Category } from '#types/category.type';

import { getAllCategories, hasCategoryStarted, sortCategories } from '#server/categories';

import type { PageServerLoad } from './$types';

type CategoryListItem = Pick<Category, 'id' | 'name' | 'currentMatch'> & {
  started: boolean;
};

export const load: PageServerLoad = async ({ url }) => {
  const tournament = url.searchParams.get('tournament');
  const categories = await getAllCategories(tournament ?? '');

  return {
    categories: pipe(
      sortCategories,
      map<Category, CategoryListItem>(
        category => ({
          currentMatch: category.currentMatch,
          id: category.id,
          name: category.name,
          started: hasCategoryStarted(category),
        }),
      ),
    )(categories),
  };
};
