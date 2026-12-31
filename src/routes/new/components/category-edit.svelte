<script lang='ts'>
  import type { Snippet } from 'svelte';

  import LoadingSpinner from '#components/loading-spinner.svelte';
  import { categoryNameState } from '#state/category-edit/category-name-state.svelte';
  import { categoryTypeState } from '#state/category-edit/category-type-state.svelte';

  import Athletes from './athletes.svelte';
  import CategoryDoubleBronze from './category-double-bronze.svelte';
  import CategoryDuration from './category-duration.svelte';
  import CategoryName from './category-name.svelte';
  import CategoryType from './category-type.svelte';
  import NewAthlete from './new-athlete.svelte';

  interface Props {
    handleClick: () => Promise<void> | void;
    labelButton: Snippet;
  }

  const { handleClick, labelButton }: Props = $props();

  const canClick = $derived(
    [
      categoryNameState.name.trim().length > 0,
      categoryTypeState.type !== null,
    ].every(Boolean),
  );

  let loading = $state(false);
</script>

<div class='space-y-6'>
  <section class='space-y-5 surface-card p-5'>
    <CategoryName />
    <CategoryDuration />
  </section>

  <section class='space-y-4'>
    <Athletes />
    <NewAthlete />
  </section>

  <section class='space-y-4 surface-card p-5'>
    <CategoryType />
    <CategoryDoubleBronze />
  </section>

  <button
    class='
      btn flex btn-lg w-full items-center justify-center preset-filled-brand
    '
    disabled={!canClick || loading}
    type='submit'
    onclick={async () => {
      loading = true;
      try {
        await handleClick();
      } finally {
        loading = false;
      }
    }}
  >
    {@render labelButton()}

    {#if loading}
      <LoadingSpinner />
    {/if}
  </button>
</div>
