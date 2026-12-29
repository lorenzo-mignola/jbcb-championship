import type { Judoka } from '#types/judoka.type';

import { getAllCategories } from '#db/categories';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  const tournament = url.searchParams.get('tournament');
  const categories = await getAllCategories(tournament ?? '');

  const athletes: Array<Judoka & { category: string }> = categories.flatMap(
    category => category.athletes.map(athlete => ({
      ...athlete,
      category: category.name,
    })),
  );

  return {
    athletes,
  };
};
