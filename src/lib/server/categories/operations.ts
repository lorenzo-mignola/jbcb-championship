import type { CategoryStore } from '#server/db/store';
import type { Category } from '#types/category.type';
import type { CategoryInput } from '#types/remote-inputs';

import { firestoreCategoryStore } from '#server/db/firestore-store';
import { InvalidOperationError, NotFoundError } from '#server/errors';
import { normalizeDoubleBronze } from '#types/category-rules';

import {
  generateCategory,
  hasCategoryStarted,
  isStructuralCategoryChange,
} from './lifecycle';

export async function createCategory(
  input: CategoryInput,
  store: CategoryStore = firestoreCategoryStore,
): Promise<string> {
  const generated = generateCategory(input);
  return store.create(generated);
}

export async function editCategory(
  categoryId: string,
  categoryEdit: CategoryInput,
  store: CategoryStore = firestoreCategoryStore,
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
}

export async function getCategory(
  id: string,
  store: CategoryStore = firestoreCategoryStore,
): Promise<Category | undefined> {
  return store.getById(id);
}

export async function getAllCategories(
  tournament: string,
  store: CategoryStore = firestoreCategoryStore,
): Promise<Category[]> {
  return store.findByTournament(tournament);
}

export async function getAllEndedCategories(
  tournament: string,
  store: CategoryStore = firestoreCategoryStore,
): Promise<Category[]> {
  if (!tournament) {
    return [];
  }
  return store.findEndedByTournament(tournament);
}

export async function getNotStartedCategories(
  tournament: string,
  store: CategoryStore = firestoreCategoryStore,
): Promise<Category[]> {
  const categories = await store.findByTournament(tournament);
  return categories.filter(category => !hasCategoryStarted(category));
}
