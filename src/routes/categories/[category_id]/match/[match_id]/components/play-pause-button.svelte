<script lang='ts'>
  import Stop from '~icons/fluent/pause-24-filled';
  import Play from '~icons/fluent/play-24-filled';
  import { onDestroy } from 'svelte';

  import TimerShortcut from '#components/shortcuts/timer-shortcut.svelte';
  import { reset } from '#routes/categories/[category_id]/edit/reset';
  import { matchState } from '#state/match/match-state.svelte';
  import { osaekomiState } from '#state/match/osaekomi-state.svelte';
  import { timerState } from '#state/match/timer-state.svelte';

  const isFrozenExtraTime = $derived(
    osaekomiState.isExtraTime && Boolean(osaekomiState.type) && !osaekomiState.isPlaying,
  );
  const disabled = $derived(
    Boolean(matchState.match?.winner) || (osaekomiState.isExtraTime && !isFrozenExtraTime),
  );

  onDestroy(() => reset());
</script>

<button
  aria-label={timerState.isPlaying
    ? 'Mate (ferma cronometro)'
    : 'Hajime (avvia cronometro)'}
  class={[
    `
      btn min-h-14 w-full rounded-container
      md:min-h-16
    `,
    {
      play: !timerState.isPlaying,
      stop: timerState.isPlaying,
    },
  ]}
  data-testid='play-pause'
  {disabled}
  type='button'
  onclick={(event) => {
    event.currentTarget.blur();
    timerState.togglePlay();
  }}
>
  {#if timerState.isPlaying}
    <Stop aria-hidden='true' class='
      size-9
      md:size-11
    ' data-testid='stop-icon' />
  {:else}
    <Play aria-hidden='true' class='
      size-9
      md:size-11
    ' data-testid='play-icon' />
  {/if}
</button>

<TimerShortcut callback={() => timerState.togglePlay()} {disabled} />
