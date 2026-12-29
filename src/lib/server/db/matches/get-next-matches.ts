import type { Match } from '#types/match.type';

import { getPendingMatches } from '#server/categories';

import type { CategoryStore } from '../store';

export function createGetNextMatches(store: CategoryStore) {
  return {
    async getNextMatches(categoryId: string): Promise<Match[]> {
      const category = await store.getById(categoryId);
      if (!category) {
        return [];
      }
      return getPendingMatches(category);
    },
  };
}
