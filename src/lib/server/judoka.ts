import type { CategoryStore, CategoryTransaction } from '#server/db/store';
import type { MarkWeightCheckedInput, MoveJudokaInput } from '#types/remote-inputs';

import {
  generateCategory,
  hasCategoryStarted,
  hasEnoughJudoka,
} from '#server/categories';
import { firestoreCategoryStore } from '#server/db/firestore-store';
import { InvalidOperationError, NotFoundError } from '#server/errors';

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

export async function moveJudoka(
  {
    judokaId,
    newCategoryId,
    originalCategoryId,
  }: MoveJudokaInput,
  store: CategoryStore = firestoreCategoryStore,
) {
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
}

export async function markWeightChecked(
  {
    categoryId,
    judokaId,
    weightOk = true,
  }: MarkWeightCheckedInput,
  store: CategoryStore = firestoreCategoryStore,
): Promise<void> {
  await store.runTransaction(async (tx) => {
    const category = await tx.get(categoryId);
    if (!category) {
      throw new NotFoundError('Category not found');
    }
    if (hasCategoryStarted(category)) {
      throw new InvalidOperationError(
        'Cannot check weight for a category with completed matches',
      );
    }

    const judokaExists = category.athletes.some(
      judoka => judoka.id === judokaId,
    );
    if (!judokaExists) {
      throw new NotFoundError('Judoka not found in category');
    }

    const updatedAthletes = category.athletes.map((judoka) => {
      if (judoka.id === judokaId) {
        return { ...judoka, weightOk };
      }
      return judoka;
    });
    tx.update(categoryId, {
      athletes: updatedAthletes,
    });
  });
}
