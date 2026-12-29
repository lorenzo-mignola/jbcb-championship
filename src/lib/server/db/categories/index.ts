import type { CategoryStore } from '../store';

import { firestoreCategoryStore } from '../firestore-store';
import { createCategoryCreator } from './create-category';
import { createCategoryEditor } from './edit-category';
import { createCategoryQueries } from './get-category';

export function createCategoriesDb(store: CategoryStore) {
  return {
    ...createCategoryCreator(store),
    ...createCategoryEditor(store),
    ...createCategoryQueries(store),
  };
}

const defaultCategoriesDb = createCategoriesDb(firestoreCategoryStore);

export const {
  createCategory,
  editCategory,
  getAllCategories,
  getAllEndedCategories,
  getCategory,
  getNotStartedCategories,
} = defaultCategoriesDb;
