import type { CategoryStore } from '../store';

import { firestoreCategoryStore } from '../firestore-store';
import { createGetNextMatches } from './get-next-matches';
import { createSaveMatch } from './save-match';

export function createMatchesDb(store: CategoryStore) {
  return {
    ...createGetNextMatches(store),
    ...createSaveMatch(store),
  };
}

const defaultMatchesDb = createMatchesDb(firestoreCategoryStore);

export const { getNextMatches, saveMatch } = defaultMatchesDb;
