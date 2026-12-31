import { z } from 'zod';

import { AccountRoleSchema } from './account.type';
import { hasEnoughJudoka } from './category-rules';
import { CategoryBaseSchema } from './category.type';
import { MatchSchema } from './match.type';

export const CategoryInputSchema = CategoryBaseSchema.pick({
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

export type CategoryInput = z.infer<typeof CategoryInputSchema>;

export const EditCategoryInputSchema = z.object({
  category: CategoryInputSchema,
  categoryId: z.string(),
});

export type EditCategoryInput = z.infer<typeof EditCategoryInputSchema>;

export const MoveJudokaInputSchema = z.object({
  judokaId: z.string(),
  newCategoryId: z.string(),
  originalCategoryId: z.string(),
});

export type MoveJudokaInput = z.infer<typeof MoveJudokaInputSchema>;

export const MarkWeightCheckedInputSchema = z.object({
  categoryId: z.string(),
  judokaId: z.string(),
  weightOk: z.boolean().optional(),
});

export type MarkWeightCheckedInput = z.infer<typeof MarkWeightCheckedInputSchema>;

export const SaveMatchInputSchema = z.object({
  categoryId: z.string(),
  match: MatchSchema,
});

export type SaveMatchInput = z.infer<typeof SaveMatchInputSchema>;

export const AccountEmailInputSchema = z.object({
  email: z.string().trim().email('Inserisci un indirizzo email valido'),
});

export type AccountEmailInput = z.infer<typeof AccountEmailInputSchema>;

export const SetAccountRoleInputSchema = z.object({
  email: z.string().trim().email('Inserisci un indirizzo email valido'),
  role: AccountRoleSchema,
});

export type SetAccountRoleInput = z.infer<typeof SetAccountRoleInputSchema>;
