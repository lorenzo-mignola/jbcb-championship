import { command } from '$app/server';
import { z } from 'zod';

import { markWeightChecked, moveJudoka } from '#db/judoka';

import { withRemoteErrorHandling } from './handle-db-error';

const MoveJudokaInputSchema = z.object({
  judokaId: z.string(),
  newCategoryId: z.string(),
  originalCategoryId: z.string(),
});

const MarkWeightCheckedInputSchema = z.object({
  categoryId: z.string(),
  judokaId: z.string(),
  weightOk: z.boolean().optional(),
});

export const moveJudokaCommand = command(
  MoveJudokaInputSchema,
  async input => withRemoteErrorHandling(() => moveJudoka(input)),
);

export const markWeightCheckedCommand = command(
  MarkWeightCheckedInputSchema,
  async input => withRemoteErrorHandling(() => markWeightChecked(input)),
);
