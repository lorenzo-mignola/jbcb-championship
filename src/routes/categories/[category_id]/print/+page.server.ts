import { PUBLIC_AUTO_PRINT } from '$app/env/public';

import { getCategory } from '#db/categories';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const { category_id } = params;
  const category = await getCategory(category_id);

  return {
    autoPrint: PUBLIC_AUTO_PRINT !== 'false',
    category,
  };
};
