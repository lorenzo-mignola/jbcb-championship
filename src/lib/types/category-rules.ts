import type { Category } from './category.type';

export const MIN_JUDOKA_BY_TYPE: Record<Category['type'], number> = {
  brackets: 6,
  double_pool: 4,
  pool: 2,
};

export function hasEnoughJudoka(
  type: Category['type'],
  judokaCount: number,
): boolean {
  return judokaCount >= MIN_JUDOKA_BY_TYPE[type];
}

export function canEnableDoubleBronze(
  type: Category['type'] | null,
  judokaCount: number,
): boolean {
  return type === 'pool' && judokaCount >= 4 && judokaCount <= 5;
}

export function normalizeDoubleBronze(
  type: Category['type'],
  judokaCount: number,
  doubleBronze?: boolean,
): boolean {
  return Boolean(doubleBronze && canEnableDoubleBronze(type, judokaCount));
}
