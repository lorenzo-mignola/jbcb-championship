import type { Category } from '#types/category.type';

import mockStorage from '#tests/storage/category.json' with { type: 'json' };

export function getCategoryMock(): Category | null {
  const storage = JSON.parse(
    mockStorage.origins[0].localStorage.find(
      item => item.name === 'jbcb-championship',
    )?.value ?? 'null',
  ) as { categories: Category[] } | null;
  if (!storage) {
    return null;
  }

  return storage.categories[0];
}
