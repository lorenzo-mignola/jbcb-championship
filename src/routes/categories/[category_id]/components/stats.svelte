<script lang='ts'>
  import { Accordion } from '@skeletonlabs/skeleton-svelte';
  import Chart from '~icons/ooui/chart';
  import Expand from '~icons/ooui/expand';
  import ListBullet from '~icons/ooui/list-bullet-ltr';
  import Star from '~icons/ooui/star';
  import Table from '~icons/ooui/table';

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

<div class='overflow-hidden surface-card'>
  <Accordion
    class='divide-y divide-surface-200-800'
    multiple
    {value}
    onValueChange={details => (value = details.value)}
  >
    <Accordion.Item value='ranking'>
      <h3>
        <Accordion.ItemTrigger class='
          flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left
          font-semibold
        '>
          <span class='inline-flex items-center gap-2.5'>
            <Star aria-hidden='true' class='size-4 muted-text' />
            <span>Classifica</span>
          </span>
          <Expand
            aria-hidden='true'
            class={[
              'size-4 muted-text transition-transform duration-150',
              value.includes('ranking') && 'rotate-180',
            ]}
          />
        </Accordion.ItemTrigger>
      </h3>
      <Accordion.ItemContent class='border-t border-surface-200-800 px-4 py-3'>
        <Ranking ranking={view.ranking} />
      </Accordion.ItemContent>
    </Accordion.Item>

    <Accordion.Item value='matches'>
      <h3>
        <Accordion.ItemTrigger class='
          flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left
          font-semibold
        '>
          <span class='inline-flex items-center gap-2.5'>
            <ListBullet aria-hidden='true' class='size-4 muted-text' />
            <span>Incontri</span>
          </span>
          <Expand
            aria-hidden='true'
            class={[
              'size-4 muted-text transition-transform duration-150',
              value.includes('matches') && 'rotate-180',
            ]}
          />
        </Accordion.ItemTrigger>
      </h3>
      <Accordion.ItemContent class='border-t border-surface-200-800 px-4 py-3'>
        <Matches categoryDuration={category.duration} matches={view.playableMatches} />
      </Accordion.ItemContent>
    </Accordion.Item>

    {#if category.type === 'double_pool'}
      {#if view.poolRankings}
        <Accordion.Item value='double_pool_pool'>
          <h3>
            <Accordion.ItemTrigger class='
              flex w-full items-center justify-between gap-3 px-4 py-3.5
              text-left font-semibold
            '>
              <span class='inline-flex items-center gap-2.5'>
                <Chart aria-hidden='true' class='size-4 muted-text' />
                <span>Classifica pool</span>
              </span>
              <Expand
                aria-hidden='true'
                class={[
                  'size-4 muted-text transition-transform duration-150',
                  value.includes('double_pool_pool') && 'rotate-180',
                ]}
              />
            </Accordion.ItemTrigger>
          </h3>
          <Accordion.ItemContent class='
            border-t border-surface-200-800 px-4 py-3
          '>
            <RankingDoublePool poolRankings={view.poolRankings} />
          </Accordion.ItemContent>
        </Accordion.Item>
      {/if}

      <Accordion.Item value='double_pool_finals'>
        <h3>
          <Accordion.ItemTrigger class='
            flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left
            font-semibold
          '>
            <span class='inline-flex items-center gap-2.5'>
              <Table aria-hidden='true' class='size-4 muted-text' />
              <span>Tabellone finale</span>
            </span>
            <Expand
              aria-hidden='true'
              class={[
                'size-4 muted-text transition-transform duration-150',
                value.includes('double_pool_finals') && 'rotate-180',
              ]}
            />
          </Accordion.ItemTrigger>
        </h3>
        <Accordion.ItemContent class='
          border-t border-surface-200-800 px-4 py-3
        '>
          <Brackets rounds={mapFinalsToRounds(category)} showRepechage={false} />
        </Accordion.ItemContent>
      </Accordion.Item>
    {/if}

    {#if category.type === 'brackets'}
      <Accordion.Item value='brackets'>
        <h3>
          <Accordion.ItemTrigger class='
            flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left
            font-semibold
          '>
            <span class='inline-flex items-center gap-2.5'>
              <Table aria-hidden='true' class='size-4 muted-text' />
              <span>Tabellone</span>
            </span>
            <Expand
              aria-hidden='true'
              class={[
                'size-4 muted-text transition-transform duration-150',
                value.includes('brackets') && 'rotate-180',
              ]}
            />
          </Accordion.ItemTrigger>
        </h3>
        <Accordion.ItemContent class='
          border-t border-surface-200-800 px-4 py-3
        '>
          <Brackets rounds={category.rounds} />
        </Accordion.ItemContent>
      </Accordion.Item>
    {/if}
  </Accordion>
</div>
