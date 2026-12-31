import type { Category, CategoryDraft } from '#types/category.type';
import type { Match } from '#types/match.type';
import type { CategoryInput } from '#types/remote-inputs';

import { InvalidOperationError } from '#server/errors';
import { MIN_JUDOKA_BY_TYPE, normalizeDoubleBronze } from '#types/category-rules';
import { isNotByeMatch } from '#types/match.type';

import { createBrackets, updateBrackets } from './brackets';
import { createDoublePool, updateDoublePool } from './double-pool';
import { getByeWinner, needSkipMatch } from './shared/bye';
import { createSinglePool, updateSinglePool } from './single-pool';

export function validateCategoryJudoka(
  type: Category['type'],
  judokaCount: number,
): void {
  if (type === 'pool' && judokaCount < MIN_JUDOKA_BY_TYPE.pool) {
    throw new InvalidOperationError('Single pool category requires at least 2 judoka');
  }
  if (type === 'double_pool' && judokaCount < MIN_JUDOKA_BY_TYPE.double_pool) {
    throw new InvalidOperationError('Double pool category requires at least 4 judoka');
  }
  if (type === 'brackets' && judokaCount < MIN_JUDOKA_BY_TYPE.brackets) {
    throw new InvalidOperationError('Brackets category requires at least 6 judoka');
  }
}

export function hasCategoryStarted(
  category: Pick<Category, 'matches'>,
): boolean {
  return category.matches
    .filter(isNotByeMatch)
    .some(match => Boolean(match.winner));
}

export function isStructuralCategoryChange(
  existing: Pick<Category, 'athletes' | 'type'>,
  next: Pick<Category, 'athletes' | 'type'>,
): boolean {
  const idsBefore = existing.athletes
    .map(judoka => judoka.id)
    .sort()
    .join(',');

  const idsAfter = next.athletes
    .map(judoka => judoka.id)
    .sort()
    .join(',');

  return existing.type !== next.type || idsBefore !== idsAfter;
}

function applyMatchUpdate(category: Category, matchUpdated: Match): Category {
  if (category.type === 'pool') {
    return updateSinglePool(category, matchUpdated);
  }
  if (category.type === 'brackets') {
    return updateBrackets(category, matchUpdated);
  }
  if (category.type === 'double_pool') {
    return updateDoublePool(category, matchUpdated);
  }
  return category;
}

function resolvePendingByes(category: Category): Category {
  let updated = category;
  let remainingSteps = updated.matches.length;

  while (
    (updated.type === 'brackets' || updated.type === 'double_pool')
    && needSkipMatch(updated)
    && remainingSteps >= 0
  ) {
    const nextMatch = updated.matches.find(
      match => match.id === updated.currentMatch,
    );
    if (!nextMatch) {
      break;
    }

    const byeWinner = getByeWinner(nextMatch);
    updated = applyMatchUpdate(updated, { ...nextMatch, winner: byeWinner });
    remainingSteps -= 1;
  }

  return updated;
}

function resolveLeadingByes(draft: CategoryDraft): CategoryDraft {
  if (draft.type !== 'brackets' && draft.type !== 'double_pool') {
    return draft;
  }
  const { id: _, ...resolved } = resolvePendingByes({
    ...draft,
    id: '',
  } as Category);
  return resolved as CategoryDraft;
}

export function generateCategory({
  athletes,
  doubleBronze,
  duration,
  name,
  tournament,
  type,
}: CategoryInput): CategoryDraft {
  validateCategoryJudoka(type, athletes.length);

  switch (type) {
    case 'pool': {
      const hasDoubleBronze = normalizeDoubleBronze(type, athletes.length, doubleBronze);
      return createSinglePool(name, athletes, duration, tournament, hasDoubleBronze);
    }
    case 'brackets':
      return resolveLeadingByes(createBrackets(name, athletes, duration, tournament));
    case 'double_pool':
      return resolveLeadingByes(createDoublePool(name, athletes, duration, tournament));
    default:
      throw new InvalidOperationError('Unsupported category type');
  }
}

export function advanceCategory(
  category: Category,
  matchUpdated: Match,
): Category {
  return resolvePendingByes(applyMatchUpdate(category, matchUpdated));
}

export function getPendingMatches(
  category: Pick<Category, 'matches'>,
): Match[] {
  return category.matches.filter(match => !match.winner && isNotByeMatch(match));
}
