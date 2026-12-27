<script lang='ts'>
  import { onDestroy } from 'svelte';

  import {
    localStorageMatchState,
  } from '#lib/state/match/local-storage-match-state.svelte';
  import { matchState } from '#lib/state/match/match-state.svelte.js';
  import { timerState } from '#lib/state/match/timer-state.svelte.js';

  import Footer from './components/footer.svelte';
  import Judoka from './components/judoka/judoka.svelte';
  import MatchDecisionsDialog from './components/match-decisions-dialog.svelte';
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

<div class='flex h-16 max-h-16 items-center justify-between gap-3 text-xl'>
  {#if category?.name}
    {category.name}
  {/if}

  <div class='flex items-center gap-2'>
    {#if displayPhaseLabel}
      <span
        class='
          text-base text-gray-700 italic
          dark:text-gray-300
        '
        data-testid='match-phase'
      >{displayPhaseLabel}</span>
    {/if}
    {#if isMedalMatch}
      <span
        class='
          badge animate-pulse border-4 border-warning-600 text-2xl shadow-md
          shadow-warning-600
          md:text-3xl
        '
        title="Incontro valido per l'assegnazione delle medaglie">🏅</span
      >
    {/if}
  </div>
</div>

{#if matchData}
  {#each athleteType as type (type)}
    <Judoka {type} />
  {/each}
{/if}

<Timer />

<PlayPauseButton />

<MatchDecisionsDialog />

{#if category?.id && matchData}
  <SaveButton categoryId={category.id} />
{/if}

{#if category?.id}
  <Footer categoryId={category.id} {nextMatch} />
{/if}

<style>
  @keyframes pulse-animation {
    0% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.1);
    }
    100% {
      transform: scale(1);
    }
  }
</style>
