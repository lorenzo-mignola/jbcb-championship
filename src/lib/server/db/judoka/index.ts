import type { CategoryStore } from '../store';

import { firestoreCategoryStore } from '../firestore-store';
import { createMarkWeightChecked } from './mark-weight-checked';
import { createMoveJudoka } from './move-judoka';

export function createJudokaDb(store: CategoryStore) {
  return {
    ...createMarkWeightChecked(store),
    ...createMoveJudoka(store),
  };
}

const defaultJudokaDb = createJudokaDb(firestoreCategoryStore);

export const { markWeightChecked, moveJudoka } = defaultJudokaDb;
