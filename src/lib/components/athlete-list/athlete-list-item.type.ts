import type { Judoka } from '#types/judoka.type';

export type AthleteListItem = Judoka & {
  category?: string;
  categoryId?: string;
  weightEditable?: boolean;
};
