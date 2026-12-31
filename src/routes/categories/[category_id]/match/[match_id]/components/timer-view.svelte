<script lang='ts'>
  import type { JudokaType } from '#types/match.type';

  import OsaekomiTimer from './osaekomi-timer.svelte';

  interface Props {
    isGoldenScore: boolean;
    min: number;
    oseakomiType: JudokaType | null;
    sec: number;
    timer: number;
    view?: boolean;
  }

  const {
    isGoldenScore,
    min,
    oseakomiType,
    sec,
    timer,
    view = false,
  }: Props = $props();
</script>

<div
  class={[
    'grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center',
    view
      ? `
        gap-4 py-1
        md:gap-8
      `
      : `
        min-h-18 gap-2.5 py-2
        sm:gap-5
      `,
  ]}
  data-testid='timer'
>
  <div class='col-start-1 flex items-center justify-start gap-2'>
    {#if oseakomiType}
      <OsaekomiTimer {timer} type={oseakomiType} {view} />
    {/if}
  </div>

  <div
    class={[
      `
        col-start-2 justify-self-center text-timer leading-none font-bold
        tracking-[-0.02em]
      `,
      view
        ? 'local-view-timer'
        : `
          text-[2.5rem]
          sm:text-[3.5rem]
        `,
    ]}
  >
    {String(min).padStart(2, '0')}:{String(sec).padStart(2, '0')}
  </div>

  <div class='col-start-3 justify-self-end'>
    {#if isGoldenScore}
      <div
        class={[
          `
            inline-flex items-center rounded-full bg-warning-500 font-bold
            text-warning-950
          `,
          view
            ? 'local-view-gs px-4 py-1.5'
            : `
              px-3 py-1 text-sm
              sm:px-3.5 sm:text-base
            `,
        ]}
        data-testid='golden-score-badge'
      >
        <span class='
          hidden
          min-[520px]:inline
        '>Golden Score</span>
        <span class='
          inline
          min-[520px]:hidden
        '>GS</span>
      </div>
    {/if}
  </div>
</div>

<style lang='postcss'>
  .local-view-timer {
    font-size: clamp(3.5rem, 10.5vw, 7.5rem);
  }

  .local-view-gs {
    font-size: clamp(1rem, 2.2vw, 1.85rem);
  }
</style>
