<script lang='ts'>
  import Pause from '~icons/ooui/pause';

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
      ? 'judoka-blue border border-(--color-judoka-blue-border)'
      : 'judoka-white border-[1.5px] border-(--color-judoka-white-border)',
    view
      ? 'local-view-osaekomi rounded-(--radius-container) px-5 py-2'
      : 'min-w-21 rounded-(--radius-base) px-3 py-1.5',
  ]}
  data-testid={`timer-osaekomi-${type}`}
>
  <span
    class={[
      'font-semibold whitespace-nowrap opacity-80',
      view
        ? 'local-view-osaekomi-label'
        : 'text-[0.6875rem]',
    ]}
  >
    Osae-komi
  </span>
  <span
    class={[
      'text-timer leading-none font-bold',
      view
        ? 'local-view-osaekomi-num'
        : 'text-[1.375rem]',
    ]}
  >
    {timer}
  </span>
</div>

<style lang='postcss'>
  .local-view-osaekomi {
    min-width: clamp(6rem, 11vw, 9.5rem);
    gap: 0.2rem;
  }

  .local-view-osaekomi-label {
    font-size: clamp(0.75rem, 1.3vw, 1.05rem);
  }

  .local-view-osaekomi-num {
    font-size: clamp(2rem, 4.8vw, 3.5rem);
  }
</style>
