<script lang='ts'>
  import Pause from '~icons/fluent/pause-24-filled';

  import type { JudokaType } from '#types/match.type';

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

{#if !view && osaekomiState.isPlaying}
  <button
    aria-label='Sonomama (congela cronometri)'
    class='btn-icon btn-icon-sm shrink-0 preset-outlined-surface-300-700'
    title='Sonomama (congela cronometri)'
    type='button'
    onclick={(event) => {
      event.preventDefault();
      stopAllTimers();
    }}
  >
    <Pause aria-hidden='true' />
  </button>
{/if}

<div
  class={[
    'inline-flex flex-col items-center justify-center text-center leading-tight',
    type === 'blue'
      ? 'judoka-blue border-2 border-judoka-blue-border'
      : 'judoka-white border-2 border-judoka-white-border',
    view
      ? 'local-view-osaekomi rounded-container px-4 py-2'
      : 'min-w-20 rounded-base px-3 py-2',
  ]}
  data-testid={`timer-osaekomi-${type}`}
>
  <span
    class={[
      'font-semibold whitespace-nowrap opacity-80',
      view
        ? 'local-view-osaekomi-label'
        : 'text-xs',
    ]}
  >
    Osae-komi
  </span>
  <span
    class={[
      'text-timer leading-none font-bold',
      view
        ? 'local-view-osaekomi-num'
        : 'text-2xl',
    ]}
  >
    {timer}
  </span>
</div>

<style>
  .local-view-osaekomi {
    min-width: clamp(6rem, 11vw, 9.5rem);
    gap: 0.25rem;
  }

  .local-view-osaekomi-label {
    font-size: clamp(0.75rem, 1.3vw, 1.05rem);
  }

  .local-view-osaekomi-num {
    font-size: clamp(2rem, 4.8vw, 3.5rem);
  }
</style>
