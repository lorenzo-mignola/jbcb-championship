<script lang='ts'>
  import { Accordion } from '@skeletonlabs/skeleton-svelte';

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

<div class='card p-2'>
  <Accordion {value} onValueChange={details => (value = details.value)} multiple>
    <Accordion.Item value='ranking'>
      <h3>
        <Accordion.ItemTrigger class='flex items-center gap-2'>
          <span>🏆</span>
          Classifica
        </Accordion.ItemTrigger>
      </h3>
      <Accordion.ItemContent>
        <Ranking ranking={view.ranking} />
      </Accordion.ItemContent>
    </Accordion.Item>

    <Accordion.Item value='matches'>
      <h3>
        <Accordion.ItemTrigger class='flex items-center gap-2'>
          <span>📣</span>
          Incontri
        </Accordion.ItemTrigger>
      </h3>
      <Accordion.ItemContent>
        <Matches categoryDuration={category.duration} matches={view.playableMatches} />
      </Accordion.ItemContent>
    </Accordion.Item>

    {#if category.type === 'double_pool'}
      {#if view.poolRankings}
        <Accordion.Item value='double_pool_pool'>
          <h3>
            <Accordion.ItemTrigger class='flex items-center gap-2'>
              <span>📈</span>
              Classifica pool
            </Accordion.ItemTrigger>
          </h3>
          <Accordion.ItemContent>
            <RankingDoublePool poolRankings={view.poolRankings} />
          </Accordion.ItemContent>
        </Accordion.Item>
      {/if}

      <Accordion.Item value='double_pool_finals'>
        <h3>
          <Accordion.ItemTrigger class='flex items-center gap-2'>
            <span>📊</span>
            Tabellone finale
          </Accordion.ItemTrigger>
        </h3>
        <Accordion.ItemContent>
          <Brackets rounds={mapFinalsToRounds(category)} showRepechage={false} />
        </Accordion.ItemContent>
      </Accordion.Item>
    {/if}

    {#if category.type === 'brackets'}
      <Accordion.Item value='brackets'>
        <h3>
          <Accordion.ItemTrigger class='flex items-center gap-2'>
            <span>📊</span>
            Tabellone
          </Accordion.ItemTrigger>
        </h3>
        <Accordion.ItemContent>
          <Brackets rounds={category.rounds} />
        </Accordion.ItemContent>
      </Accordion.Item>
    {/if}
  </Accordion>
</div>
