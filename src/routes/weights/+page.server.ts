import type { Judoka } from '#types/judoka.type';

import { getAllCategories, hasCategoryStarted } from '#server/categories';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  const tournament = url.searchParams.get('tournament');
  const categories = await getAllCategories(tournament ?? '');

  const athletes: Array<
    Judoka & { category: string; categoryId: string; weightEditable: boolean }
  > = categories.flatMap((category) => {
    const weightEditable = !hasCategoryStarted(category);

    return category.athletes.map(athlete => ({
      ...athlete,
      category: category.name,
      categoryId: category.id,
      weightEditable,
    }));
  });

  return {
    athletes,
  };
};
