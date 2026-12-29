import type { CategoryInput } from '#server/categories';

import { generateCategory } from '#server/categories';

import type { CategoryStore } from '../store';

export function createCategoryCreator(store: CategoryStore) {
  return {
    async createCategory(input: CategoryInput): Promise<string> {
      const generated = generateCategory(input);
      return store.create(generated);
    },
  };
}
