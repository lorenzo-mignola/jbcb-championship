<script lang='ts'>
  import { onDestroy } from 'svelte';

  import TimerShortcut from '#components/shortcuts/timer-shortcut.svelte';
  import Stop from '#icons/pause.svelte';
  import Play from '#icons/play.svelte';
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
  class={[
    `
      btn flex w-full justify-center preset-filled p-4 text-4xl text-white
      md:text-8xl
      dark:text-gray-100
    `,
    {
      play: !timerState.isPlaying,
      stop: timerState.isPlaying,
    },
  ]}
  data-testid='play-pause'
  {disabled}
  type='button'
  onclick={(e) => {
    (e.currentTarget as HTMLButtonElement).blur();
    timerState.togglePlay();
  }}
>
  <div>
    {#if timerState.isPlaying}
      <Stop />
    {:else}
      <Play />
    {/if}
  </div>
</button>

<TimerShortcut callback={() => timerState.togglePlay()} {disabled} />

<style>
  button:focus {
    outline: 0;
  }
</style>
