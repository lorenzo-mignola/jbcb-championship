<script lang='ts'>
  import Check from '~icons/ooui/check';
  import Next from '~icons/ooui/next-ltr';
  import Previous from '~icons/ooui/previous-ltr';
  import Search from '~icons/ooui/search';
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

<div class='space-y-5'>
  <nav aria-label='Navigazione'>
    <a class='back-link' href={resolve('/')}>
      <Previous aria-hidden='true' class='size-3.5' />
      <span>Home</span>
    </a>
  </nav>

  <header class='flex flex-wrap items-center justify-between gap-3'>
    <h1 class='page-title'>Categorie</h1>
    {#if tournamentState.tournament}
      <a
        class='
          pill-neutral no-underline
          hover:no-underline
        '
        href={resolve('/settings')}
      >
        <span class='font-medium muted-text'>Torneo:</span>
        <span class='font-semibold'>{tournamentState.tournament}</span>
      </a>
    {/if}
  </header>

  <div class='relative'>
    <Search
      aria-hidden='true'
      class='
        pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2
        muted-text
      '
    />
    <input
      aria-label='Cerca categoria'
      class='input w-full pl-10'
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
            local-cat-row flex min-h-13.5 items-center justify-between gap-3
            px-4 py-3 no-underline
          `,
          category.status === 'completed'
            ? `
              local-cat-done rounded-(--radius-container) border
              border-surface-200-800
            `
            : 'local-cat-open surface-card',
        ]}
        data-sveltekit-preload-code='hover'
        data-sveltekit-preload-data='tap'
        href={resolve('/categories/[category_id]', { category_id: category.id })}
      >
        <span class='flex min-w-0 items-center gap-3'>
          {#if category.status === 'in_progress'}
            <span aria-hidden='true' class='local-status-dot'></span>
          {:else if category.status === 'not_started'}
            <span aria-hidden='true' class='local-status-ring'></span>
          {:else}
            <Check aria-hidden='true' class='size-4 shrink-0 muted-text' />
          {/if}
          <span class='truncate text-base font-semibold'>{category.name}</span>
        </span>

        <span class='flex shrink-0 items-center gap-2.5'>
          {#if category.status === 'in_progress'}
            <span class='pill-primary'>In corso</span>
            <Next aria-hidden='true' class='size-4 muted-text' />
          {:else if category.status === 'not_started'}
            <span class='local-pill-pending'>Da iniziare</span>
            <Next aria-hidden='true' class='size-4 muted-text' />
          {:else}
            <span class='pill-neutral'>Completata</span>
          {/if}
        </span>
      </a>
    {:else}
      <div class='surface-card px-4 py-8 text-center text-sm muted-text'>
        {searchValue
          ? 'Nessuna categoria corrisponde alla ricerca.'
          : 'Nessuna categoria creata.'}
      </div>
    {/each}
  </div>
</div>

<style lang='postcss'>
  .local-cat-row {
    color: var(--fg-primary);
    transition:
      border-color 150ms ease,
      background-color 150ms ease,
      color 150ms ease;
  }

  .local-cat-open:hover {
    border-color: var(--brand-bg);
    text-decoration: none;
  }

  .local-cat-done {
    background-color: var(--bg-canvas);
    color: var(--fg-secondary);
  }

  .local-cat-done:hover {
    border-color: var(--border-control);
    color: var(--fg-primary);
    text-decoration: none;
  }

  .local-status-dot {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 9999px;
    background-color: var(--brand-bg);
    flex-shrink: 0;
  }

  .local-status-ring {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 9999px;
    border: 2px solid var(--fg-secondary);
    background-color: transparent;
    flex-shrink: 0;
  }

  .local-pill-pending {
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.625rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    line-height: 1.2;
    white-space: nowrap;
    background-color: transparent;
    color: var(--fg-secondary);
    border: 1px solid var(--border-control);
  }
</style>
