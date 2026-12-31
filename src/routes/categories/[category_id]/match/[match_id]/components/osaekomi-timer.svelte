<script lang='ts'>
  import type { JudokaType } from '#types/match.type';

  import Pause from '#icons/pause.svelte';
  import { osaekomiState } from '#state/match/osaekomi-state.svelte';
  import { timerState } from '#state/match/timer-state.svelte';

  interface Props {
    timer: number;
    type: JudokaType | null;
    view: boolean;
  }

  const { timer, type, view }: Props = $props();

  $effect(() => {
    if (view) {
      return;
    }
    osaekomiState.startOsaekomi();

    return () => {
      osaekomiState.resetOsaekomi();
    };
  });

  $effect(() => {
    if (type && !view) {
      osaekomiState.watchOsaekomi(type);
    }
  });

  const stopAllTimers = () => {
    osaekomiState.stopOsaekomi();
    timerState.freezeTimer();
  };
</script>

<div
  class={[
    'my-2 card p-2 text-center shadow-md',
    {
      'judoka-blue': type === 'blue',
      'judoka-white': type === 'white',
    },
  ]}
  data-testid={`timer-osaekomi-${type}`}
>
  {#if !view}
    Osae-komi
  {/if}
  <p
    class={[
      'text-timer text-xl',
      { 'local-view': view },
    ]}
  >{timer}</p>
</div>

{#if osaekomiState.isPlaying}
  <button
    class='
      mx-2 btn-icon border border-surface-500 preset-tonal-surface
      md:btn-icon-sm
    '
    type='button'
    onclick={(e) => {
      e.preventDefault();
      stopAllTimers();
    }}
  >
    <Pause />
  </button>
{/if}

<style lang='postcss'>
  @reference "tailwindcss";

  div {
    text-wrap: nowrap;
  }
  .local-view {
    @apply p-3 text-4xl;
  }
</style>
