import { z } from 'zod';

import type { Match } from './match.type';

import { JudokaSchema } from './judoka.type';
import { MatchSchema } from './match.type';
import { RoundsSchema } from './rounds.type';

const CategoryTypeSchema = z.enum(['pool', 'double_pool', 'brackets']);

export const CategoryBaseSchema = z.object({
  athletes: z.array(JudokaSchema),
  currentMatch: z.string().or(z.null()),
  doubleBronze: z.boolean().optional(),
  duration: z.coerce.number(),
  id: z.string(),
  matches: z.array(MatchSchema),
  name: z.string(),
  tournament: z.string().default(''),
  type: CategoryTypeSchema,
});

// eslint-disable-next-line unused-imports/no-unused-vars -- used for type
const PoolCategorySchema = z.object({
  ...CategoryBaseSchema.shape,
  type: z.literal(CategoryTypeSchema.enum.pool),
});

export type PoolCategory = z.infer<typeof PoolCategorySchema>;

// eslint-disable-next-line unused-imports/no-unused-vars  -- used for type
const BracketsCategorySchema = z.object({
  ...CategoryBaseSchema.shape,
  rounds: RoundsSchema,
  type: z.literal(CategoryTypeSchema.enum.brackets),
});

export type BracketsCategory = z.infer<typeof BracketsCategorySchema>;

// eslint-disable-next-line unused-imports/no-unused-vars -- used for type
const DoublePoolCategorySchema = z.object({
  ...CategoryBaseSchema.shape,
  finalMatch: MatchSchema,
  pools: z.object({
    A: z.array(MatchSchema),
    aAthletes: z.array(JudokaSchema),
    B: z.array(MatchSchema),
    bAthletes: z.array(JudokaSchema),
  }),
  semifinals: z.tuple([MatchSchema, MatchSchema]),
  type: z.literal(CategoryTypeSchema.enum.double_pool),
});

export type DoublePoolCategory = z.infer<typeof DoublePoolCategorySchema>;

export type Category = PoolCategory | BracketsCategory | DoublePoolCategory;

export type CategoryDraft
  = | Omit<PoolCategory, 'id'>
    | Omit<BracketsCategory, 'id'>
    | Omit<DoublePoolCategory, 'id'>;

export type MedalType = 'bronze' | 'gold' | 'silver';

export interface RankingAthlete {
  evaluationPoint?: number;
  id?: string;
  matchPoint?: number;
  rank: number;
}

export interface RankingEntry {
  club?: string;
  evaluationPoint?: number;
  id: string;
  matchPoint?: number;
  medal: MedalType | null;
  name?: string;
  rank: number;
}

export interface CategoryView {
  category: Category;
  hasDoubleBronze: boolean;
  playableMatches: Match[];
  poolRankings?: {
    A: RankingEntry[];
    B: RankingEntry[];
  };
  ranking: RankingEntry[];
  started: boolean;
}
