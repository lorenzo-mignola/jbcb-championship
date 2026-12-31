<script lang='ts'>
  import { resolve } from '$app/paths';

  import AthleteList from '#components/athlete-list/athlete-list.svelte';
  import Back from '#icons/back.svelte';
  import { tournamentState } from '#state/settings/tournament-state';
  import { formatTimeString } from '#utils/timer-utils';

  import CategoryActions from './components/category-actions.svelte';
  import Loading from './components/loading.svelte';
  import Stats from './components/stats.svelte';

  const { data } = $props();

  const view = $derived(data.view);
  const category = $derived(view?.category);
  const isStarted = $derived(view?.started);

  const allowWeightCheck = $derived(!isStarted);
</script>

<div>
  {#if !category || !view}
    <Loading />
  {:else}
    <div class='
      flex flex-col-reverse justify-between gap-2
      md:mb-10 md:flex-row md:gap-0
    '>
      <h2 class='h2 font-bold'>{category.name}</h2>
      <CategoryActions {isStarted} {category} />
    </div>
    <AthleteList
      {allowWeightCheck}
      athletes={category.athletes}
      categoryId={category.id}
    >
      {#snippet title()}
        Judoka
      {/snippet}
    </AthleteList>
    <div class='my-2 flex flex-wrap items-center gap-2'>
      <p>Durata incontri:</p>
      <span
        class='badge border border-surface-500 preset-tonal-surface'>
        {formatTimeString(category.duration)}
      </span>
      {#if view.hasDoubleBronze}
        <span
          class='badge border border-surface-500 preset-tonal-surface'
          data-testid='double-bronze-badge'
        >
          🥉 2 bronzi
        </span>
      {/if}
    </div>
    <Stats {view} />
  {/if}
</div>

<a
  class='mt-8 btn preset-filled-secondary-500 shadow-md btn-sm'
  href={`${resolve('/categories')}?tournament=${tournamentState.tournament}`}
>
  <span><Back /></span>
  <span>Tutte le categorie</span>
</a>
