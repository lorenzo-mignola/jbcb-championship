import type { Category } from '#types/category.type';

import { athletesState } from '#state/category-edit/athletes-state.svelte';
import { categoryNameState } from '#state/category-edit/category-name-state.svelte';
import { categoryTypeState } from '#state/category-edit/category-type-state.svelte';
import { doubleBronzeState } from '#state/category-edit/double-bronze-state.svelte';
import { durationState } from '#state/category-edit/duration-state.svelte';
import {
  originalCategoryIdState,
} from '#state/category-edit/original-cateogry-id-state.svelte';

export function initializeCategory(category?: Category) {
  if (!category) {
    return;
  }
  categoryTypeState.type = category.type;
  doubleBronzeState.doubleBronze = Boolean(category.doubleBronze);
  durationState.duration = category.duration;
  athletesState.athletes = category.athletes;
  categoryNameState.name = category.name;
  originalCategoryIdState.id = category.id;
}
