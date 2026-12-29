import type { CategoryStore } from '../store';

import { NotFoundError } from '../errors';

export interface MarkWeightCheckedInput {
  categoryId: string;
  judokaId: string;
  weightOk?: boolean;
}

export function createMarkWeightChecked(store: CategoryStore) {
  return {
    async markWeightChecked({
      categoryId,
      judokaId,
      weightOk = true,
    }: MarkWeightCheckedInput): Promise<void> {
      await store.runTransaction(async (tx) => {
        const category = await tx.get(categoryId);
        if (!category) {
          throw new NotFoundError('Category not found');
        }

        const judokaExists = category.athletes.some(
          judoka => judoka.id === judokaId,
        );
        if (!judokaExists) {
          throw new NotFoundError('Judoka not found in category');
        }

        tx.update(categoryId, {
          athletes: category.athletes.map(judoka =>
            judoka.id === judokaId
              ? { ...judoka, weightOk }
              : judoka,
          ),
        });
      });
    },
  };
}
