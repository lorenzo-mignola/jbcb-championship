<script lang='ts'>
  import type { Component, Snippet } from 'svelte';

  import { Accordion } from '@skeletonlabs/skeleton-svelte';
  import Expand from '~icons/fluent/chevron-down-24-regular';
  import Chart from '~icons/fluent/data-bar-vertical-24-regular';
  import Table from '~icons/fluent/table-24-regular';
  import ListBullet from '~icons/fluent/text-bullet-list-24-regular';
  import Star from '~icons/fluent/trophy-24-regular';

  import type { CategoryView } from '#types/category.type';

  import Brackets from '#components/brackets.svelte';
  import Matches from '#components/stats/matches.svelte';
  import RankingDoublePool from '#components/stats/ranking-double-pool.svelte';
  import Ranking from '#components/stats/ranking.svelte';
  import { mapFinalsToRounds } from '#utils/map-finals-to-rounds';

  interface Props {
    view: CategoryView;
  }

  const { view }: Props = $props();
  const category = $derived(view.category);

  let value = $state<string[]>([]);
</script>

{#snippet section(
  itemValue: string,
  label: string,
  Icon: Component<{ 'aria-hidden'?: 'true'; 'class'?: string }>,
  content: Snippet,
)}
  <Accordion.Item value={itemValue}>
    <h3>
      <Accordion.ItemTrigger
        class='
          flex w-full items-center justify-between gap-3 p-4 text-left
          font-semibold
        '
      >
        <span class='inline-flex items-center gap-3'>
          <Icon aria-hidden='true' class='size-4 text-muted' />
          <span>{label}</span>
        </span>
        <Expand
          aria-hidden='true'
          class={[
            'size-4 text-muted transition-transform duration-150',
            value.includes(itemValue) && 'rotate-180',
          ]}
        />
      </Accordion.ItemTrigger>
    </h3>
    <Accordion.ItemContent class='border-t border-surface-200-800 px-4 py-3'>
      {@render content()}
    </Accordion.ItemContent>
  </Accordion.Item>
{/snippet}

{#snippet rankingContent()}
  <Ranking ranking={view.ranking} />
{/snippet}

{#snippet matchesContent()}
  <Matches categoryDuration={category.duration} matches={view.playableMatches} />
{/snippet}

{#snippet poolRankingsContent()}
  {#if view.poolRankings}
    <RankingDoublePool poolRankings={view.poolRankings} />
  {/if}
{/snippet}

{#snippet finalsContent()}
  {#if category.type === 'double_pool'}
    <Brackets rounds={mapFinalsToRounds(category)} showRepechage={false} />
  {/if}
{/snippet}

{#snippet bracketsContent()}
  {#if category.type === 'brackets'}
    <Brackets rounds={category.rounds} />
  {/if}
{/snippet}

<div class='overflow-hidden surface-card'>
  <Accordion
    class='divide-y divide-surface-200-800'
    multiple
    {value}
    onValueChange={details => (value = details.value)}
  >
    {@render section('ranking', 'Classifica', Star, rankingContent)}
    {@render section('matches', 'Incontri', ListBullet, matchesContent)}

    {#if category.type === 'double_pool'}
      {#if view.poolRankings}
        {@render section('double_pool_pool', 'Classifica pool', Chart, poolRankingsContent)}
      {/if}
      {@render section('double_pool_finals', 'Tabellone finale', Table, finalsContent)}
    {/if}

    {#if category.type === 'brackets'}
      {@render section('brackets', 'Tabellone', Table, bracketsContent)}
    {/if}
  </Accordion>
</div>
