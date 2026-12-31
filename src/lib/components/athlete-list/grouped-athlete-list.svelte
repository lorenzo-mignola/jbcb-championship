<script lang='ts'>
  import type { Snippet } from 'svelte';

  import { Listbox, useListCollection } from '@skeletonlabs/skeleton-svelte';
  import Search from '~icons/fluent/search-24-regular';

  import type { AthleteListItem } from './athlete-list-item.type';

  import AthleteRow from './athlete-row.svelte';

  interface Props {
    allowWeightCheck?: boolean;
    athletes: AthleteListItem[];
    categoryId?: string;
    edit?: boolean;
    icon?: Snippet;
    iconAction?: ((id: string) => void) | null;
    iconActionTitle?: string;
    title?: Snippet;
  }

  const {
    allowWeightCheck = false,
    athletes,
    categoryId,
    edit = false,
    icon,
    iconAction = null,
    iconActionTitle = '',
    title,
  }: Props = $props();

  let query = $state('');

  function filterAthletes(item: AthleteListItem) {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return true;
    }

    return (
      item.name.toLowerCase().includes(normalizedQuery)
      || (item.club?.toLowerCase().includes(normalizedQuery) ?? false)
      || (item.category?.toLowerCase().includes(normalizedQuery) ?? false)
    );
  }

  const collection = $derived(
    useListCollection({
      groupBy: item => item.category || '',
      items: athletes.filter(filterAthletes),
      itemToString: item => item.name,
      itemToValue: item => (item.categoryId
        ? `${item.categoryId}:${item.id}`
        : item.id),
    }),
  );

  const groupedAthletes = $derived(collection.group());
</script>

<Listbox class='w-full space-y-4' {collection} selectOnHighlight={false} value={[]}>
  {#if title}
    <Listbox.Label class='block page-title'>{@render title()}</Listbox.Label>
  {/if}
  <div class='sticky top-16 z-10 bg-surface-50-950/95 py-2 backdrop-blur-xs'>
    <div class='relative'>
      <Search
        aria-hidden='true'
        class='
          pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2
          text-muted
        '
      />
      <Listbox.Input
        class='input pl-10'
        placeholder='Cerca...'
        value={query}
        oninput={event => (query = event.currentTarget.value)}
      />
    </div>
  </div>
  <Listbox.Content class='space-y-6 border-0 bg-transparent p-0'>
    {#each groupedAthletes as [category, groupAthletes] (category)}
      <Listbox.ItemGroup class='space-y-2'>
        <Listbox.ItemGroupLabel class='px-1 section-heading'>
          {category}
        </Listbox.ItemGroupLabel>
        <ul class='divide-y divide-surface-200-800 surface-card'>
          {#each groupAthletes as athlete (athlete.id)}
            <Listbox.Item
              class='flex items-center justify-between gap-3 px-4 py-3'
              item={athlete}
            >
              <AthleteRow
                {allowWeightCheck}
                {athlete}
                {categoryId}
                {edit}
                {icon}
                {iconAction}
                {iconActionTitle}
              />
            </Listbox.Item>
          {/each}
        </ul>
      </Listbox.ItemGroup>
    {:else}
      <p class='surface-card px-4 py-8 text-center text-sm text-muted'>
        Nessun judoka trovato
      </p>
    {/each}
  </Listbox.Content>
</Listbox>
