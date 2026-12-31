<script lang='ts'>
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

  import ViewHeader from './components/view-header.svelte';

  const white = $derived(localStorageMatchState.match.white);
  const blue = $derived(localStorageMatchState.match.blue);
  const winner = $derived(localStorageMatchState.match.winner);
  const hasSingleWinner = $derived(winner === 'white' || winner === 'blue');
  const whitePoints = $derived(getPoints(white));
  const bluePoints = $derived(getPoints(blue));

  const min = $derived(getMinutes(localStorageMatchState.time));
  const sec = $derived(getSeconds(localStorageMatchState.time));
</script>

<div class='local-view-container'>
  <ViewHeader
    categoryName={localStorageMatchState.categoryName}
    matchType={localStorageMatchState.matchType}
    phaseLabel={localStorageMatchState.phaseLabel}
  />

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

<style>
  .local-view-container {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    gap: clamp(0.75rem, 1.5vh, 1.25rem);
    padding: clamp(1rem, 2.2vw, 1.75rem) clamp(1rem, 2.5vw, 2rem);
  }

  .local-view-band {
    --winner-border-width: 6px;
    --winner-ring-width: 2px;
    flex: 1;
    min-height: 8rem;
    display: flex;
    align-items: center;
    padding: clamp(1rem, 2.4vh, 2rem) clamp(1.25rem, 3vw, 2.5rem);
  }
</style>
