import { z } from 'zod';

import { JudokaSchema } from './judoka.type';

export const JudokaTypeSchema = z.enum(['white', 'blue']);

export type JudokaType = z.infer<typeof JudokaTypeSchema>;

const MatchWinnerSchema = z.enum(['white', 'blue', 'none']);

export type MatchWinner = z.infer<typeof MatchWinnerSchema>;

const WinReasonSchema = z.enum(['hansoku_make', 'forfeit']);

export type WinReason = z.infer<typeof WinReasonSchema>;

const PointsSchema = z.object({
  ippon: z.number(),
  wazari: z.number(),
  yuko: z.number(),
});

const PointsAndShidoSchema = z.object({
  ...PointsSchema.shape,
  shido: z.number(),
});

export type Points = z.infer<typeof PointsSchema>;

export const MatchJudokaSchema = z.object({
  ...JudokaSchema.shape,
  ...PointsAndShidoSchema.shape,
}).or(z.null());

export type MatchJudoka = z.infer<typeof MatchJudokaSchema>;

export const MatchSchema = z.object({
  blue: MatchJudokaSchema.optional(),
  excludeLoser: z.boolean().optional(),
  finalTime: z.number().or(z.null()),
  goldenScore: z.boolean().or(z.null()),
  id: z.string(),
  isRepechage: z.boolean().optional(),
  white: MatchJudokaSchema.optional(),
  winner: MatchWinnerSchema.optional(),
  winReason: WinReasonSchema.optional(),
});

export type Match = z.infer<typeof MatchSchema>;

export type MatchWithWinner = Match & { winner: JudokaType };

export function isByeMatch({ blue, white }: Pick<Match, 'blue' | 'white'>): boolean {
  return !white || !blue;
}

export function isNotByeMatch(match: Pick<Match, 'blue' | 'white'>): boolean {
  return !isByeMatch(match);
}
