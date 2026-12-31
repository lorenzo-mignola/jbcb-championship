import { markWeightChecked, moveJudoka } from '#server/judoka';
import { operatorCommand } from '#server/rpc';
import { MarkWeightCheckedInputSchema, MoveJudokaInputSchema } from '#types/remote-inputs';

export const moveJudokaCommand = operatorCommand(
  MoveJudokaInputSchema,
  async input => moveJudoka(input),
);

export const markWeightCheckedCommand = operatorCommand(
  MarkWeightCheckedInputSchema,
  async input => markWeightChecked(input),
);
