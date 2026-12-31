import { createCategory, editCategory } from '#server/categories';
import { operatorCommand } from '#server/rpc';
import { CategoryInputSchema, EditCategoryInputSchema } from '#types/remote-inputs';

export const createCategoryCommand = operatorCommand(
  CategoryInputSchema,
  async category => createCategory(category),
);

export const editCategoryCommand = operatorCommand(
  EditCategoryInputSchema,
  async ({ category, categoryId }) => editCategory(categoryId, category),
);
