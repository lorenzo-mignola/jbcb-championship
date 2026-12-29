import type { CategoryInput } from '#server/categories';

import {
  generateCategory,
  hasCategoryStarted,
  isStructuralCategoryChange,
  normalizeDoubleBronze,
} from '#server/categories';

import type { CategoryStore } from '../store';

import { InvalidOperationError, NotFoundError } from '../errors';

export function createCategoryEditor(store: CategoryStore) {
  return {
    async editCategory(
      categoryId: string,
      categoryEdit: CategoryInput,
    ): Promise<string> {
      await store.runTransaction(async (tx) => {
        const existingCategory = await tx.get(categoryId);
        if (!existingCategory) {
          throw new NotFoundError(`Category ${categoryId} not found`);
        }

        const hasCompletedMatches = hasCategoryStarted(existingCategory);
        const isStructuralChange = isStructuralCategoryChange(
          existingCategory,
          categoryEdit,
        );

        if (hasCompletedMatches && isStructuralChange) {
          throw new InvalidOperationError(
            'Cannot change athletes or category type after matches have been played',
          );
        }

        if (hasCompletedMatches) {
          tx.update(categoryId, {
            doubleBronze: normalizeDoubleBronze(
              existingCategory.type,
              existingCategory.athletes.length,
              categoryEdit.doubleBronze,
            ),
            duration: categoryEdit.duration,
            name: categoryEdit.name,
            tournament: categoryEdit.tournament,
          });
        } else {
          const regenerated = generateCategory(categoryEdit);
          tx.set(categoryId, regenerated);
        }
      });

      return categoryId;
    },
  };
}
