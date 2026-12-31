<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import { resolve } from '$app/paths';

  import AthleteList from '#components/athlete-list/athlete-list.svelte';
  import MedalBadge from '#components/medal-badge.svelte';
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

  const formatLabel = $derived.by(() => {
    switch (category?.type) {
      case 'pool':
        return 'Pool singola';
      case 'double_pool':
        return 'Pool doppia';
      case 'brackets':
        return '2 KO';
      default:
        return '';
    }
  });
</script>

<div class='space-y-6'>
  <nav aria-label='Navigazione'>
    <a
      class='back-link'
      href={`${resolve('/categories')}?tournament=${tournamentState.tournament}`}
    >
      <Previous aria-hidden='true' class='size-4' />
      <span>Categorie</span>
    </a>
  </nav>

  {#if !category || !view}
    <Loading />
  {:else}
    <header class='
      flex flex-col gap-3
      md:flex-row md:items-start md:justify-between
    '>
      <div class='space-y-2'>
        <h1 class='page-title'>{category.name}</h1>
        <div class='flex flex-wrap items-center gap-2'>
          <span class='pill-neutral tabular-nums'>
            Durata {formatTimeString(category.duration)}
          </span>
          {#if formatLabel}
            <span class='pill-neutral'>{formatLabel}</span>
          {/if}
          {#if view.hasDoubleBronze}
            <MedalBadge
              label='2 bronzi'
              medal='bronze'
              testId='double-bronze-badge'
            />
          {/if}
        </div>
      </div>

      <CategoryActions {category} {isStarted} />
    </header>

    <section>
      <AthleteList
        {allowWeightCheck}
        athletes={category.athletes}
        categoryId={category.id}
      >
        {#snippet title()}
          Judoka
        {/snippet}
      </AthleteList>
    </section>

    <Stats {view} />
  {/if}
</div>
