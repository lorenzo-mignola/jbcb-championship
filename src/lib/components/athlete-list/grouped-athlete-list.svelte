<script lang='ts'>
  import type { Snippet } from 'svelte';

  import { Listbox, useListCollection } from '@skeletonlabs/skeleton-svelte';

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
    showTitle?: boolean;
  }

  const {
    allowWeightCheck = false,
    athletes,
    categoryId,
    edit = false,
    icon,
    iconAction = null,
    iconActionTitle = '',
    showTitle = true,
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

<Listbox class='max-h-[90vh] w-full' {collection} selectOnHighlight={false} value={[]}>
  {#if showTitle}
    <Listbox.Label class='h2'>Controllo peso</Listbox.Label>
  {/if}
  <Listbox.Input
    placeholder='Cerca...'
    value={query}
    oninput={e => (query = e.currentTarget.value)}
    class='my-4'
  />
  <Listbox.Content class='max-h-[80vh] overflow-y-auto border-0 p-0'>
    {#each groupedAthletes as [category, groupAthletes] (category)}
      <Listbox.ItemGroup class='mb-8'>
        <Listbox.ItemGroupLabel class='h3 font-bold'>
          {category}
        </Listbox.ItemGroupLabel>
        <ul class='my-2'>
          {#each groupAthletes as athlete (athlete.id)}
            <hr />
            <Listbox.Item class='flex items-center p-2' item={athlete}>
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
          {#if groupAthletes.length > 0}
            <hr />
          {/if}
        </ul>
      </Listbox.ItemGroup>
    {:else}
      <p class='p-2 text-center italic'>Nessun judoka trovato</p>
    {/each}
  </Listbox.Content>
</Listbox>
