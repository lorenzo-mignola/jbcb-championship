<script lang='ts'>
  import type { CategoryView } from '#types/category.type';

  import AthleteList from '#components/athlete-list/athlete-list.svelte';
  import Brackets from '#components/brackets.svelte';
  import RankingDoublePool from '#components/stats/ranking-double-pool.svelte';
  import Ranking from '#components/stats/ranking.svelte';
  import { mapFinalsToRounds } from '#utils/map-finals-to-rounds';
  import { formatTimeString } from '#utils/timer-utils';

  import PrintMatches from './print-matches.svelte';

  interface Props {
    view: CategoryView;
  }

  const { view }: Props = $props();
  const category = $derived(view.category);
</script>

<div class='space-y-4'>
  <h1 class='page-title'>{category.name}</h1>

  <AthleteList athletes={category.athletes}>
    {#snippet title()}
      Judoka
    {/snippet}
  </AthleteList>

  <div class='mt-4 mb-2 flex break-inside-avoid-page gap-2'>
    <p>Durata incontri:</p>
    <span>{formatTimeString(category.duration)}</span>
  </div>

  <div class='break-inside-avoid-page'>
    <h2 class='mt-4 section-heading'>Classifica</h2>
    <Ranking ranking={view.ranking} />
  </div>

  {#if category.type === 'double_pool'}
    {#if view.poolRankings}
      <div class='break-inside-avoid-page'>
        <h2 class='mt-4 section-heading'>Classifica pool</h2>
        <RankingDoublePool poolRankings={view.poolRankings} />
      </div>
    {/if}

    <div class='break-inside-avoid-page'>
      <h2 class='mt-4 section-heading'>Tabellone finale</h2>
      <Brackets rounds={mapFinalsToRounds(category)} showRepechage={false} />
    </div>
  {/if}

  <div class='break-inside-avoid-page'>
    <h2 class='mt-4 section-heading'>Incontri</h2>
    <PrintMatches
      categoryDuration={category.duration}
      matches={view.playableMatches}
    />
  </div>

  {#if category.type === 'brackets'}
    <div class='break-inside-avoid-page'>
      <h2 class='mt-4 section-heading'>Tabellone</h2>
      <Brackets rounds={category.rounds} />
    </div>
  {/if}
</div>
