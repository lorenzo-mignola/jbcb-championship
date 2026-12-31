<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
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

<div class='mx-auto max-w-5xl space-y-6'>
  {#if category?.id}
    <nav aria-label='Navigazione'>
      <a
        class='back-link'
        href={resolve('/categories/[category_id]', { category_id: category.id })}
      >
        <Previous aria-hidden='true' class='size-4' />
        <span>Categoria</span>
      </a>
    </nav>
  {/if}

  <h1 class='page-title'>Modifica categoria</h1>

  <CategoryEdit handleClick={handleEdit}>
    {#snippet labelButton()}
      <span>Modifica categoria</span>
    {/snippet}
  </CategoryEdit>
</div>
