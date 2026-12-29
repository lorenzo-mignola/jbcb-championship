import type { Category } from '#types/category.type';

import { hasCategoryStarted } from '#server/categories';

import type { CategoryStore } from '../store';

export function createCategoryQueries(store: CategoryStore) {
  return {
    async getAllCategories(tournament: string): Promise<Category[]> {
      return store.findByTournament(tournament);
    },

    async getAllEndedCategories(tournament: string): Promise<Category[]> {
      if (!tournament) {
        return [];
      }
      return store.findEndedByTournament(tournament);
    },

    async getCategory(id: string): Promise<Category | undefined> {
      return store.getById(id);
    },

    async getNotStartedCategories(tournament: string): Promise<Category[]> {
      const categories = await store.findByTournament(tournament);
      return categories.filter(category => !hasCategoryStarted(category));
    },
  };
}
