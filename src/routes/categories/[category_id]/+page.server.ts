import { error } from '@sveltejs/kit';

import { buildCategoryView, getCategory } from '#server/categories';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const category = await getCategory(params.category_id);
  if (!category) {
    error(404, 'Categoria non trovata');
  }

  return {
    view: buildCategoryView(category),
  };
};
