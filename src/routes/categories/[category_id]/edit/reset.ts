import { athletesState } from '#state/category-edit/athletes-state.svelte';
import { categoryNameState } from '#state/category-edit/category-name-state.svelte';
import { categoryTypeState } from '#state/category-edit/category-type-state.svelte';
import { doubleBronzeState } from '#state/category-edit/double-bronze-state.svelte';
import { durationState } from '#state/category-edit/duration-state.svelte';
import {
  originalCategoryIdState,
} from '#state/category-edit/original-cateogry-id-state.svelte';
import { timerState } from '#state/match/timer-state.svelte';
import { categoriesNotStartedState } from '#state/utils/categories-not-started-state.svelte';

export function reset() {
  athletesState.resetAthletes();
  categoryNameState.name = '';
  categoryTypeState.type = null;
  doubleBronzeState.doubleBronze = false;
  durationState.duration = 4 * 60 * 10;
  originalCategoryIdState.id = '';
  categoriesNotStartedState.categoriesNotStarted = [];
  timerState.reset();
}
