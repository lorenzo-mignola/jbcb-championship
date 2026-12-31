import { map, pipe } from 'ramda';

import type { Category } from '#types/category.type';

import { getAllCategories, sortCategories } from '#server/categories';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  const tournament = url.searchParams.get('tournament');
  const categories = await getAllCategories(tournament ?? '');

  return {
    categories: pipe(
      sortCategories,
      map<Category, Pick<Category, 'id' | 'name' | 'currentMatch'>>(
        category => ({
          currentMatch: category.currentMatch,
          id: category.id,
          name: category.name,
        }),
      ),
    )(categories),
  };
};
