import {
  generateCategory,
  hasCategoryStarted,
  hasEnoughJudoka,
} from '#server/categories';

import type { CategoryStore, CategoryTransaction } from '../store';

import { InvalidOperationError, NotFoundError } from '../errors';

export interface MoveJudokaInput {
  judokaId: string;
  newCategoryId: string;
  originalCategoryId: string;
}

async function getNotStartedCategoryInTx(
  tx: CategoryTransaction,
  categoryId: string,
) {
  const category = await tx.get(categoryId);
  if (!category) {
    throw new NotFoundError('Category not found');
  }
  if (hasCategoryStarted(category)) {
    throw new InvalidOperationError(
      'Cannot move judoka from a category with completed matches',
    );
  }
  return category;
}

export function createMoveJudoka(store: CategoryStore) {
  return {
    async moveJudoka({
      judokaId,
      newCategoryId,
      originalCategoryId,
    }: MoveJudokaInput) {
      if (originalCategoryId === newCategoryId) {
        throw new InvalidOperationError(
          'Original and new categories cannot be the same',
        );
      }

      await store.runTransaction(async (tx) => {
        const [originalCategory, targetCategory] = await Promise.all([
          getNotStartedCategoryInTx(tx, originalCategoryId),
          getNotStartedCategoryInTx(tx, newCategoryId),
        ]);

        const judokaToMove = originalCategory.athletes.find(
          judoka => judoka.id === judokaId,
        );
        if (!judokaToMove) {
          throw new NotFoundError('Judoka not found in original category');
        }

        const origAthletes = originalCategory.athletes.filter(
          judoka => judoka.id !== judokaId,
        );
        if (!hasEnoughJudoka(originalCategory.type, origAthletes.length)) {
          throw new InvalidOperationError(
            'Original category does not have enough judoka remaining',
          );
        }

        const targetAthletes = [...targetCategory.athletes, judokaToMove];

        const regeneratedOrig = generateCategory({
          athletes: origAthletes,
          doubleBronze: originalCategory.doubleBronze,
          duration: originalCategory.duration,
          name: originalCategory.name,
          tournament: originalCategory.tournament,
          type: originalCategory.type,
        });

        const regeneratedTarget = generateCategory({
          athletes: targetAthletes,
          doubleBronze: targetCategory.doubleBronze,
          duration: targetCategory.duration,
          name: targetCategory.name,
          tournament: targetCategory.tournament,
          type: targetCategory.type,
        });

        tx.set(originalCategoryId, regeneratedOrig);
        tx.set(newCategoryId, regeneratedTarget);
      });

      return {
        newCategoryId,
        originalCategoryId,
      };
    },
  };
}
