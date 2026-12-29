import type { Category } from '#types/category.type';
import type { Match } from '#types/match.type';

import { advanceCategory } from '#server/categories';

import type { CategoryPatch, CategoryStore } from '../store';

export function createSaveMatch(store: CategoryStore) {
  return {
    async saveMatch(
      categoryId: string,
      matchUpdated: Match,
    ): Promise<Category | undefined> {
      return store.runTransaction(async (tx) => {
        const category = await tx.get(categoryId);
        if (!category) {
          return undefined;
        }

        const categoryUpdated = advanceCategory(category, matchUpdated);
        const { id, ...categoryToUpdate } = categoryUpdated;
        tx.update(id, categoryToUpdate as CategoryPatch);

        return categoryUpdated;
      });
    },
  };
}
