<script lang='ts'>
  import type { MatchJudoka, Points } from '#types/match.type';

  import ShidoCard from '#components/shido-card.svelte';
  import { pointsToString } from '#state/match/judoka-points-state.svelte';

  interface Props {
    athlete: MatchJudoka | undefined;
    points: Points;
    view?: boolean;
  }

  const { athlete, points, view = false }: Props = $props();
</script>

<div class='flex w-full items-center justify-between gap-3'>
  <div class='min-w-0 leading-tight'>
    <div
      class={[
        'truncate font-bold',
        view
          ? 'local-view-name'
          : `
            text-xl
            md:text-3xl
          `,
      ]}
    >
      {athlete?.name ?? '-'}
    </div>
    {#if athlete?.club}
      <div
        class={[
          'truncate font-normal opacity-75',
          view
            ? 'local-view-club mt-1'
            : 'mt-1 text-sm',
        ]}
        data-testid='judoka-club'
      >
        {athlete.club}
      </div>
    {/if}
  </div>

  {#if athlete}
    <span class='
      inline-flex shrink-0 items-center gap-3
      md:gap-4
    '>
      {#if athlete.shido > 0}
        <span
          class={[
            'inline-flex items-center gap-1',
            view
              ? 'local-view-shido'
              : 'text-xl',
          ]}
        >
          {#if athlete.shido === 3}
            <ShidoCard type='red' />
          {:else}
            {#each { length: athlete.shido } as _, i (i)}
              <ShidoCard type='yellow' />
            {/each}
          {/if}
        </span>
      {/if}
      <span
        class={[
          'text-timer leading-none font-bold',
          view
            ? 'local-view-score'
            : `
              score-digits text-3xl
              md:text-4xl
            `,
        ]}
        data-testid='judoka-score'
      >
        {pointsToString(points)}
      </span>
    </span>
  {/if}
</div>

<style>
  .local-view-name {
    font-size: clamp(2rem, 5.2vw, 4.75rem);
    line-height: 1.05;
    letter-spacing: -0.02em;
  }

  .local-view-club {
    font-size: clamp(0.95rem, 1.8vw, 1.65rem);
  }

  .local-view-score {
    font-size: clamp(2.5rem, 6.4vw, 5.75rem);
    letter-spacing: 0.2em;
    margin-right: -0.2em;
  }

  .local-view-shido {
    font-size: clamp(1.75rem, 4vw, 3.5rem);
  }
</style>
