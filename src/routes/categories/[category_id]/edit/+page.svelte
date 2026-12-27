<script lang='ts'>
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import { editCategoryCommand } from '#remote/categories.remote';
  import CategoryEdit from '#routes/new/components/category-edit.svelte';
  import { athletesState } from '#state/category-edit/athletes-state.svelte';
  import { categoryNameState } from '#state/category-edit/category-name-state.svelte';
  import { categoryTypeState } from '#state/category-edit/category-type-state.svelte';
  import { doubleBronzeState } from '#state/category-edit/double-bronze-state.svelte';
  import { durationState } from '#state/category-edit/duration-state.svelte';
  import { tournamentState } from '#state/settings/tournament-state';
  import {
    categoriesNotStartedState,
  } from '#state/utils/categories-not-started-state.svelte';
  import { toaster } from '#state/utils/toaster-state';

  import { initializeCategory } from './initialize-category';
  import { reset } from './reset';

  const { data } = $props();

  const category = $derived(data.category);
  const notStartedCategoriesData = $derived(data.notStartedCategories);

  $effect(() => {
    initializeCategory(category);
    categoriesNotStartedState.categoriesNotStarted = notStartedCategoriesData;

    return () => {
      reset();
    };
  });

  async function handleEdit() {
    if (!categoryNameState.name || !categoryTypeState.type || !category) {
      toaster.error({ title: 'Compila tutti i campi' });
      return;
    }

    try {
      const idNewCategory = await editCategoryCommand({
        category: {
          athletes: athletesState.athletes,
          doubleBronze: doubleBronzeState.doubleBronze || undefined,
          duration: durationState.duration,
          name: categoryNameState.name.trim(),
          tournament: tournamentState.tournament,
          type: categoryTypeState.type,
        },
        categoryId: category.id,
      });

      reset();
      goto(resolve('/categories/[category_id]', { category_id: idNewCategory }));
    } catch (error) {
      console.error(error);
      toaster.error({ title: 'Errore durante il salvataggio delle modifiche' });
    }
  }
</script>

<CategoryEdit handleClick={handleEdit}>
  {#snippet labelButton()}
    <span>Modifica categoria</span>
  {/snippet}
</CategoryEdit>
