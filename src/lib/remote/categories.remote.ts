import { command } from '$app/server';
import { z } from 'zod';

import { createCategory, editCategory } from '#db/categories';
import { hasEnoughJudoka } from '#server/categories';
import { CategoryBaseSchema } from '#types/category.type';

import { withRemoteErrorHandling } from './handle-db-error';

const CategoryInputSchema = CategoryBaseSchema.pick({
  athletes: true,
  doubleBronze: true,
  duration: true,
  name: true,
  tournament: true,
  type: true,
}).refine(
  data => hasEnoughJudoka(data.type, data.athletes.length),
  {
    message: 'Numero insufficiente di atleti per la categoria',
  },
);

const EditCategoryInputSchema = z.object({
  category: CategoryInputSchema,
  categoryId: z.string(),
});

export const createCategoryCommand = command(
  CategoryInputSchema,
  async category => withRemoteErrorHandling(() => createCategory(category)),
);

export const editCategoryCommand = command(
  EditCategoryInputSchema,
  async ({ category, categoryId }) =>
    withRemoteErrorHandling(() => editCategory(categoryId, category)),
);
