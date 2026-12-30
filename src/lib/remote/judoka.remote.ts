import { markWeightChecked, moveJudoka } from '#server/judoka';
import { adminCommand } from '#server/rpc';
import { MarkWeightCheckedInputSchema, MoveJudokaInputSchema } from '#types/remote-inputs';

export const moveJudokaCommand = adminCommand(
  MoveJudokaInputSchema,
  async input => moveJudoka(input),
);

export const markWeightCheckedCommand = adminCommand(
  MarkWeightCheckedInputSchema,
  async input => markWeightChecked(input),
);
