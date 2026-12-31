<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { onDestroy } from 'svelte';

  import { createCategoryCommand } from '#remote/categories.remote';
  import { reset } from '#routes/categories/[category_id]/edit/reset';
  import { athletesState } from '#state/category-edit/athletes-state.svelte';
  import { categoryNameState } from '#state/category-edit/category-name-state.svelte';
  import { categoryTypeState } from '#state/category-edit/category-type-state.svelte';
  import { doubleBronzeState } from '#state/category-edit/double-bronze-state.svelte';
  import { durationState } from '#state/category-edit/duration-state.svelte';
  import { tournamentState } from '#state/settings/tournament-state';
  import { toaster } from '#state/utils/toaster-state';

  import CategoryEdit from './components/category-edit.svelte';

  onDestroy(() => {
    reset();
  });

  async function handleCreate() {
    if (!categoryNameState.name || !categoryTypeState.type) {
      toaster.error({ title: 'Compila tutti i campi' });
      return;
    }
    try {
      const newCategoryId = await createCategoryCommand({
        athletes: athletesState.athletes,
        doubleBronze: doubleBronzeState.doubleBronze || undefined,
        duration: durationState.duration,
        name: categoryNameState.name.trim(),
        tournament: tournamentState.tournament,
        type: categoryTypeState.type,
      });

      reset();
      goto(resolve('/categories/[category_id]', { category_id: newCategoryId }));
    } catch (error) {
      console.error(error);
      toaster.error({ title: 'Errore durante la creazione della categoria' });
    }
  }
</script>

<div class='mx-auto max-w-5xl space-y-6'>
  <nav aria-label='Navigazione'>
    <a class='back-link' href={resolve('/')}>
      <Previous aria-hidden='true' class='size-4' />
      <span>Home</span>
    </a>
  </nav>

  <h1 class='page-title'>Nuova categoria</h1>

  <CategoryEdit handleClick={handleCreate}>
    {#snippet labelButton()}
      <span>Crea Categoria</span>
    {/snippet}
  </CategoryEdit>
</div>
