import type { Category } from '../types/category.type';

import { createBrackets } from '../models/categories/brackets/create-brackets';
import { createDoublePool } from '../models/categories/doublePool/create-double-pool';
import { createSinglePool } from '../models/categories/singlePool/create-single-pool';
import { CATEGORIES_COLLECTION, db } from './firebase';

export function validateCategoryAthletes(
  type: Category['type'],
  athletesCount: number,
) {
  if (type === 'pool' && athletesCount < 2) {
    throw new Error('Single pool category requires at least 2 judoka');
  }
  if (type === 'double_pool' && athletesCount < 4) {
    throw new Error('Double pool category requires at least 4 judoka');
  }
  if (type === 'brackets' && athletesCount < 6) {
    throw new Error('Brackets category requires at least 6 judoka');
  }
}

type CreateCategoryInput = Pick<
  Category,
  'name' | 'athletes' | 'type' | 'duration' | 'tournament' | 'doubleBronze'
>;

export function generateCategory({
  athletes,
  doubleBronze,
  duration,
  name,
  tournament,
  type,
}: CreateCategoryInput) {
  validateCategoryAthletes(type, athletes.length);
  switch (type) {
    case 'pool': {
      const hasDoubleBronze = Boolean(doubleBronze && athletes.length >= 4 && athletes.length <= 5);
      return createSinglePool(name, athletes, duration, tournament, hasDoubleBronze);
    }
    case 'brackets':
      return createBrackets(name, athletes, duration, tournament);
    case 'double_pool':
      return createDoublePool(name, athletes, duration, tournament);
    default:
      throw new Error(`No type found`);
  }
}

export async function createCategory({
  athletes,
  doubleBronze,
  duration,
  name,
  tournament,
  type,
}: CreateCategoryInput) {
  const doc = await db
    .collection(CATEGORIES_COLLECTION)
    .add(generateCategory({
      athletes,
      doubleBronze,
      duration,
      name,
      tournament,
      type,
    }));
  return doc.id;
}
