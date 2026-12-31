<script lang='ts'>
  import FullScreen from '#components/full-screen.svelte';
  import MedalBadge from '#components/medal-badge.svelte';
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
  const hasSingleWinner = $derived(winner === 'white' || winner === 'blue');
  const whitePoints = $derived(getPoints(white));
  const bluePoints = $derived(getPoints(blue));

  const isMedalMatch = $derived(localStorageMatchState.matchType === 'medal');

  const displayPhaseLabel = $derived.by(() => {
    if (localStorageMatchState.phaseLabel) {
      return localStorageMatchState.phaseLabel;
    }
    if (localStorageMatchState.matchType === 'repechage') {
      return 'Ripescaggio';
    }
    return '';
  });

  const medalTier = $derived(
    displayPhaseLabel.toLowerCase().includes('bronzo')
      ? 'bronze'
      : 'gold',
  );

  const medalBadgeLabel = $derived(displayPhaseLabel || 'Finale Oro');

  const min = $derived(getMinutes(localStorageMatchState.time));
  const sec = $derived(getSeconds(localStorageMatchState.time));
</script>

<div class='local-view-container'>
  <header class='flex items-center justify-between gap-4'>
    <div class='
      flex min-w-0 items-center gap-3
      md:gap-5
    '>
      <h1 class='local-view-title truncate font-bold tracking-[-0.02em]'>
        {#if localStorageMatchState.categoryName}
          {localStorageMatchState.categoryName}
        {:else}
          &nbsp;
        {/if}
      </h1>
      {#if isMedalMatch}
        <span class='shrink-0' data-testid='view-phase'>
          <MedalBadge
            class='local-view-medal-pill'
            label={medalBadgeLabel}
            medal={medalTier}
            testId='view-medal-badge'
            title="Incontro valido per l'assegnazione delle medaglie"
          />
        </span>
      {:else if displayPhaseLabel}
        <span class='local-view-phase shrink-0 font-medium muted-text' data-testid='view-phase'>
          {displayPhaseLabel}
        </span>
      {/if}
    </div>

    <FullScreen />
  </header>

  <div
    class={[
      'local-view-band judoka-white-card',
      {
        'local-loser': hasSingleWinner && winner !== 'white',
        'local-winner': winner === 'white',
      },
    ]}
  >
    <JudokaNameAndPoints athlete={white} points={whitePoints} view={true} />
  </div>

  <div
    class={[
      'local-view-band judoka-blue-card',
      {
        'local-loser': hasSingleWinner && winner !== 'blue',
        'local-winner': winner === 'blue',
      },
    ]}
  >
    <JudokaNameAndPoints athlete={blue} points={bluePoints} view={true} />
  </div>

  <TimerView
    isGoldenScore={localStorageMatchState.goldenScore}
    {min}
    oseakomiType={localStorageMatchState.osaekomiType || null}
    {sec}
    timer={localStorageMatchState.osaekomiTime}
    view={true}
  />

  <div class='flex justify-end'>
    <NextMatch nextMatch={localStorageMatchState.nextMatch} view={true} />
  </div>
</div>

<style lang='postcss'>
  :global([data-scope='app-bar']) {
    display: none !important;
  }

  .local-view-container {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    gap: clamp(0.75rem, 1.5vh, 1.25rem);
    padding: clamp(1rem, 2.2vw, 1.75rem) clamp(1rem, 2.5vw, 2rem);
  }

  .local-view-title {
    font-size: clamp(1.5rem, 3.2vw, 2.75rem);
    line-height: 1.1;
  }

  .local-view-phase {
    font-size: clamp(1.05rem, 2vw, 1.75rem);
  }

  .local-view-container :global(.local-view-medal-pill) {
    font-size: clamp(0.95rem, 1.7vw, 1.45rem);
    padding: 0.35rem 0.9rem;
  }

  .local-view-band {
    flex: 1;
    min-height: 8.5rem;
    display: flex;
    align-items: center;
    padding: clamp(1rem, 2.4vh, 2rem) clamp(1.25rem, 3vw, 2.5rem);
  }

  .local-winner {
    border: 6px solid var(--color-warning-500) !important;
    box-shadow: 0 0 0 2px var(--color-warning-500);
  }

  .local-loser {
    opacity: 0.38;
    filter: grayscale(0.35);
  }
</style>
