<script lang='ts'>
  import { Listbox, useListCollection } from '@skeletonlabs/skeleton-svelte';

  import type { Judoka } from '#types/judoka.type';

  import AthleteWeightCheck from './athlete-weight-check.svelte';

  interface Props {
    athletes: Array<Judoka & { category: string }>;
  }

  const { athletes }: Props = $props();

  let query = $state('');

  const filterAthletes = (item: Judoka & { id: string }) => {
    const includeName = item.name.toLowerCase().includes(query.toLowerCase());
    const includeClub
      = item.club?.toLowerCase().includes(query.toLowerCase()) ?? false;

    return includeName || includeClub;
  };

  const collection = $derived(
    useListCollection({
      groupBy: item => item.category || '',
      items: athletes.filter(filterAthletes),
      itemToString: item => item.name,
      itemToValue: item => item.id,
    }),
  );
</script>

<Listbox class='max-h-[90vh] w-full' {collection} selectOnHighlight={false}>
  <Listbox.Label>Lista Judoka</Listbox.Label>
  <Listbox.Input
    placeholder='Cerca...'
    value={query}
    oninput={e => (query = e.currentTarget.value)}
  />
  <Listbox.Content class='max-h-[80vh] overflow-y-auto'>
    {#each collection.group() as [category, athletes] (category)}
      <Listbox.ItemGroup>
        <Listbox.ItemGroupLabel>{category}</Listbox.ItemGroupLabel>
        {#each athletes as athlete (athlete.id)}
          <AthleteWeightCheck athlete={athlete} />
        {/each}
      </Listbox.ItemGroup>
    {/each}
  </Listbox.Content>
</Listbox>
