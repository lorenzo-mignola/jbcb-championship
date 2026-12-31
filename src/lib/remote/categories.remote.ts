import { createCategory, editCategory } from '#server/categories';
import { adminCommand } from '#server/rpc';
import { CategoryInputSchema, EditCategoryInputSchema } from '#types/remote-inputs';

export const createCategoryCommand = adminCommand(
  CategoryInputSchema,
  async category => createCategory(category),
);

export const editCategoryCommand = adminCommand(
  EditCategoryInputSchema,
  async ({ category, categoryId }) => editCategory(categoryId, category),
);
