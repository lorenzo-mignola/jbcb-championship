<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import { resolve } from '$app/paths';
  import { onDestroy } from 'svelte';

  import MedalBadge from '#components/medal-badge.svelte';
  import {
    localStorageMatchState,
  } from '#state/match/local-storage-match-state.svelte';
  import { matchState } from '#state/match/match-state.svelte';
  import { timerState } from '#state/match/timer-state.svelte';

  import Footer from './components/footer.svelte';
  import Judoka from './components/judoka/judoka.svelte';
  import MatchDecisionsDialog from './components/match-decisions-dialog.svelte';
  import NextMatch from './components/next-match.svelte';
  import PlayPauseButton from './components/play-pause-button.svelte';
  import SaveButton from './components/save-button.svelte';
  import Timer from './components/timer.svelte';

  const { data } = $props();
  const {
    category,
    isMedalMatch,
    match: matchData,
    nextMatch,
    phaseLabel,
  } = $derived(data);

  $effect(() => {
    matchState.match = matchData
      ? JSON.parse(JSON.stringify(matchData))
      : undefined;
    if (category?.duration) {
      timerState.duration = category.duration;
    }
  });

  onDestroy(() => {
    matchState.match = undefined;
    localStorageMatchState.resetStorageMatch();
    timerState.reset();
  });

  const isRepechage = $derived(matchState.match?.isRepechage || false);

  const displayPhaseLabel = $derived(
    phaseLabel || (isRepechage && !isMedalMatch
      ? 'Ripescaggio'
      : ''),
  );

  const medalTier = $derived(
    displayPhaseLabel.toLowerCase().includes('bronzo')
      ? 'bronze'
      : 'gold',
  );

  const medalBadgeLabel = $derived(
    displayPhaseLabel || 'Finale Oro',
  );

  $effect(() => {
    localStorageMatchState.initialize({
      category,
      isMedalMatch,
      isRepechage,
      match: matchState.match
        ? $state.snapshot(matchState.match)
        : undefined,
      nextMatch,
      phaseLabel: displayPhaseLabel,
    });
  });

  const athleteType = ['white', 'blue'] as const;
</script>

<div class='space-y-3'>
  <nav>
    {#if category?.id}
      <a
        class='back-link shrink-0'
        href={resolve('/categories/[category_id]', { category_id: category.id })}
      >
        <Previous aria-hidden='true' class='size-4' />
        <span>Categoria</span>
      </a>
    {/if}
  </nav>

  <div class='flex flex-wrap items-center justify-between gap-2'>
    <div class='flex min-w-0 items-center gap-3'>
      {#if category?.name}
        <h1 class='page-title'>
          {category.name}
        </h1>
      {/if}
    </div>

    <div class='flex shrink-0 items-center gap-2'>
      {#if isMedalMatch}
        <MedalBadge
          label={medalBadgeLabel}
          medal={medalTier}
          testId='match-phase'
          title="Incontro valido per l'assegnazione delle medaglie"
        />
      {:else if displayPhaseLabel}
        <span class='pill-neutral' data-testid='match-phase'>{displayPhaseLabel}</span>
      {/if}
    </div>
  </div>

  {#if matchData}
    <div class='space-y-3'>
      {#each athleteType as type (type)}
        <Judoka {type} />
      {/each}
    </div>
  {/if}

  <Timer />

  <PlayPauseButton />

  {#if category?.id && matchData}
    <SaveButton categoryId={category.id} />
  {/if}

  <div
    class='
      flex flex-col gap-3 border-t border-surface-200-800 pt-3
      md:flex-row md:items-center md:justify-between
    '
  >
    <MatchDecisionsDialog />
    {#if category?.id}
      <Footer categoryId={category.id} />
    {/if}
  </div>

  <div class='flex justify-end'>
    <NextMatch {nextMatch} />
  </div>
</div>
