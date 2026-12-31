<script lang='ts'>
  import FullScreen from '#components/full-screen.svelte';
  import JudokaNameAndPoints from
    // eslint-disable-next-line style/max-len -- long route component import path
    '#routes/categories/[category_id]/match/[match_id]/components/judoka/judoka-name-and-points.svelte';
  import NextMatch from
    '#routes/categories/[category_id]/match/[match_id]/components/next-match.svelte';
  import TimerView from
    '#routes/categories/[category_id]/match/[match_id]/components/timer-view.svelte';
  import { getPoints } from '#state/match/judoka-points-state.svelte';
  import {
    localStorageMatchState,
  } from '#state/match/local-storage-match-state.svelte';
  import { getMinutes, getSeconds } from '#utils/timer-utils';

  const white = $derived(localStorageMatchState.match.white);
  const blue = $derived(localStorageMatchState.match.blue);
  const winner = $derived(localStorageMatchState.match.winner);
  const whitePoints = $derived(getPoints(white));
  const bluePoints = $derived(getPoints(blue));

  const displayPhaseLabel = $derived.by(() => {
    if (localStorageMatchState.phaseLabel) {
      return localStorageMatchState.phaseLabel;
    }
    if (localStorageMatchState.matchType === 'repechage') {
      return 'Ripescaggio';
    }
    return '';
  });

  const min = $derived(getMinutes(localStorageMatchState.time));
  const sec = $derived(getSeconds(localStorageMatchState.time));
</script>

<div class='local-view-container'>
  <div class='mb-4 flex items-center justify-between gap-4'>
    <h1 class='truncate text-5xl'>
      {#if localStorageMatchState.categoryName}
        {localStorageMatchState.categoryName}
      {:else}
        &nbsp;
      {/if}
    </h1>
    <div class='flex shrink-0 items-center gap-3 text-4xl'>
      {#if displayPhaseLabel}
        <span class='italic' data-testid='view-phase'>{displayPhaseLabel}</span>
      {/if}
      {#if localStorageMatchState.matchType === 'medal'}
        <span
          class='
            badge border-4 border-warning-600 text-3xl shadow-md
            shadow-warning-600
          '
          title="Incontro valido per l'assegnazione delle medaglie">🏅</span
        >
      {/if}
    </div>
  </div>
  <div
    class={[
      'judoka-white-card border-2 text-7xl!',
      {
        'border-transparent': winner !== 'white',
        'local-winner': winner === 'white',
      },
    ]}
  >
    <JudokaNameAndPoints athlete={white} points={whitePoints} />
  </div>
  <div
    class={[
      'judoka-blue-card border-2 text-7xl!',
      {
        'border-transparent': winner !== 'blue',
        'local-winner': winner === 'blue',
      },
    ]}
  >
    <JudokaNameAndPoints athlete={blue} points={bluePoints} />
  </div>
  <TimerView
    isGoldenScore={localStorageMatchState.goldenScore}
    {min}
    oseakomiType={localStorageMatchState.osaekomiType || null}
    {sec}
    timer={localStorageMatchState.osaekomiTime}
    view={true}
  />
  <div class='mt-1 flex justify-end'>
    <NextMatch nextMatch={localStorageMatchState.nextMatch} view={true} />
  </div>
  <FullScreen />
</div>

<style lang='postcss'>
  @reference "tailwindcss";

  /* remove nav bar */
  :global([data-scope='app-bar']) {
    display: none !important;
  }
  .local-view-container {
    min-height: calc(100vh - 64px);
    @apply flex flex-col justify-center py-2;
  }
  .local-winner {
    @apply border-yellow-300 shadow-lg shadow-yellow-300/50;
  }
</style>
