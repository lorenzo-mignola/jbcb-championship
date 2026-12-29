import { PUBLIC_AUTO_PRINT } from '$app/env/public';
import { map, pick, pipe } from 'ramda';

import { getAllCategories } from '#db/categories';
import { sortCategories } from '#utils/categories-utils';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  const tournament = url.searchParams.get('tournament');
  const categories = await getAllCategories(tournament ?? '');

  return {
    autoPrint: PUBLIC_AUTO_PRINT !== 'false',
    categories: pipe(
      sortCategories,
      map(pick([
        'name',
        'athletes',
        'id',
        'duration',
        'type',
      ])),
    )(categories),
  };
};
