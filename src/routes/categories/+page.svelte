<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import Check from '~icons/fluent/checkmark-24-regular';
  import Next from '~icons/fluent/chevron-right-24-regular';
  import Search from '~icons/fluent/search-24-regular';
  import { resolve } from '$app/paths';

  import { tournamentState } from '#state/settings/tournament-state';

  const { data } = $props();

  let searchValue = $state('');

  function getStatus(currentMatch: string | null, started: boolean) {
    if (!currentMatch) {
      return 'completed' as const;
    }
    return started
      ? ('in_progress' as const)
      : ('not_started' as const);
  }

  const categories = $derived.by(() => {
    const filtered = searchValue
      ? data.categories.filter(category =>
        category.name.toLowerCase().includes(searchValue.toLowerCase()),
      )
      : data.categories;

    return filtered.map(category => ({
      ...category,
      status: getStatus(category.currentMatch, category.started),
    }));
  });
</script>

<div class='space-y-6'>
  <nav aria-label='Navigazione'>
    <a class='back-link' href={resolve('/')}>
      <Previous aria-hidden='true' class='size-4' />
      <span>Home</span>
    </a>
  </nav>

  <header class='flex flex-wrap items-center justify-between gap-3'>
    <h1 class='page-title'>Categorie</h1>
    {#if tournamentState.tournament}
      <a
        class='
          pill-neutral transition-colors
          hover:border-brand hover:no-underline
        '
        href={resolve('/settings')}
      >
        <span class='font-medium text-muted'>Torneo:</span>
        <span class='font-semibold'>{tournamentState.tournament}</span>
      </a>
    {/if}
  </header>

  <div class='relative'>
    <Search
      aria-hidden='true'
      class='
        pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2
        text-muted
      '
    />
    <input
      aria-label='Cerca categoria'
      class='input pl-10'
      placeholder='Cerca categoria...'
      type='search'
      bind:value={searchValue}
    />
  </div>

  <div class='flex flex-col gap-2'>
    {#each categories as category (category.id)}
      <a
        class={[
          `
            flex min-h-14 items-center justify-between gap-3 p-4
            transition-colors duration-150
            hover:no-underline
          `,
          category.status === 'completed'
            ? `
              rounded-container border border-surface-200-800 bg-surface-50-950
              text-muted
              hover:border-surface-300-700 hover:text-surface-950-50
            `
            : `
              surface-card text-surface-950-50
              hover:border-brand
            `,
        ]}
        data-sveltekit-preload-code='hover'
        data-sveltekit-preload-data='tap'
        href={resolve('/categories/[category_id]', { category_id: category.id })}
      >
        <span class='flex min-w-0 items-center gap-3'>
          {#if category.status === 'in_progress'}
            <span aria-hidden='true' class='
              size-2 shrink-0 rounded-full bg-brand
            '></span>
          {:else if category.status === 'not_started'}
            <span aria-hidden='true' class='
              size-2 shrink-0 rounded-full border-2 border-muted
            '></span>
          {:else}
            <Check aria-hidden='true' class='size-4 shrink-0 text-muted' />
          {/if}
          <span class='truncate text-lg font-semibold'>{category.name}</span>
        </span>

        <span class='flex shrink-0 items-center gap-3'>
          {#if category.status === 'in_progress'}
            <span class='pill-primary'>In corso</span>
            <Next aria-hidden='true' class='size-4 text-muted' />
          {:else if category.status === 'not_started'}
            <span class='pill-outline'>Da iniziare</span>
            <Next aria-hidden='true' class='size-4 text-muted' />
          {:else}
            <span class='pill-neutral'>Completata</span>
          {/if}
        </span>
      </a>
    {:else}
      <div class='surface-card px-4 py-8 text-center text-sm text-muted'>
        {searchValue
          ? 'Nessuna categoria corrisponde alla ricerca.'
          : 'Nessuna categoria creata.'}
      </div>
    {/each}
  </div>
</div>
