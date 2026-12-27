<script lang='ts'>
  import { resolve } from '$app/paths';

  import AthleteList from '#components/athlete-list.svelte';
  import Back from '#icons/back.svelte';
  import Edit from '#icons/edit.svelte';
  import Next from '#icons/next.svelte';
  import Print from '#icons/print.svelte';
  import { isNotByeMatch } from '#models/ranking/category';
  import { tournamentState } from '#state/settings/tournament-state';
  import { formatTimeString } from '#utils/timer-utils';

  import Loading from './components/loading.svelte';
  import Stats from './components/stats.svelte';

  const { data } = $props();
  const category = $derived(data.category);
  const matches = $derived(category?.matches.filter(isNotByeMatch) || []);
  const started = $derived(matches.some(match => Boolean(match.winner)));
  const hasDoubleBronze = $derived.by(() => {
    if (category?.type !== 'pool' || !category.doubleBronze) {
      return false;
    }
    return category.athletes.length >= 4 && category.athletes.length <= 5;
  });
</script>

<div>
  {#if !category}
    <Loading />
  {:else}
    <div class='
      flex flex-col-reverse justify-between gap-2
      md:mb-10 md:flex-row md:gap-0
    '>
      <h2 class='h2 font-bold'>{category.name}</h2>

      <div class='
        flex items-center justify-end gap-1
        md:justify-between md:gap-3
      '>
        {#if !started}
          <a
            class='btn btn-icon preset-tonal-surface'
            href={`${resolve('/categories/[category_id]/edit', {
              category_id: category.id,
            })}?tournament=${category.tournament || tournamentState.tournament || ''}`}
            title='Modifica'><Edit /></a
          >
        {/if}

        <a
          class='btn btn-icon preset-tonal-surface'
          href={resolve('/categories/[category_id]/print', { category_id: category.id })}
          rel='noopener noreferrer'
          target='_blank'
          title='Stampa'><Print /></a
        >

        {#if category.currentMatch}
          <a
            href={resolve('/categories/[category_id]/match/[match_id]', {
              category_id: category.id,
              match_id: category.currentMatch,
            })}
          >
            <button class='
              btn preset-filled-primary-500 shadow-md
              md:btn-lg
            ' type='button'
            >Prossimo incontro <span class='ml-2'><Next /></span></button
            >
          </a>
        {/if}
      </div>
    </div>
    <AthleteList athletes={category.athletes}></AthleteList>
    <div class='my-2 flex flex-wrap items-center gap-2'>
      <p>Durata incontri:</p>
      <span
        class='badge border border-surface-500 preset-tonal-surface'>
        {formatTimeString(category.duration)}
      </span>
      {#if hasDoubleBronze}
        <span
          class='badge border border-surface-500 preset-tonal-surface'
          data-testid='double-bronze-badge'
        >
          🥉 2 bronzi
        </span>
      {/if}
    </div>
    <Stats {category} />
  {/if}
</div>

<a
  class='mt-8 btn preset-filled-secondary-500 shadow-md btn-sm'
  href={`${resolve('/categories')}?tournament=${tournamentState.tournament}`}
>
  <span><Back /></span>
  <span>Tutte le categorie</span>
</a>
