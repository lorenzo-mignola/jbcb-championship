<script lang='ts'>
  import type { MatchJudoka, Points } from '#lib/types/match.type';

  import { pointsToString } from '#lib/state/match/judoka-points-state.svelte';

  interface Props {
    athlete: MatchJudoka | undefined;
    points: Points;
  }

  const { athlete, points }: Props = $props();
</script>

<div class='flex items-center justify-between gap-2'>
  <div class='min-w-0 leading-tight'>
    <div class='truncate'>{athlete?.name ?? '-'}</div>
    {#if athlete?.club}
      <div
        class='truncate text-[0.38em] font-normal opacity-75'
        data-testid='judoka-club'
      >
        {athlete.club}
      </div>
    {/if}
  </div>
  {#if athlete}
    <span class='shrink-0'>
      {#if athlete.shido === 3}
        <span class='mr-1' data-testid='shido-red'>🟥</span>
      {:else}
        {#each { length: athlete.shido } as _, i (i)}
          <span class='mr-1' data-testid='shido-yellow'>🟨</span>
        {/each}
      {/if}
      <span class='local-points' data-testid='judoka-score'>{pointsToString(points)}</span>
    </span>
  {/if}
</div>

<style lang='postcss'>
  .local-points {
    letter-spacing: 0.4rem;
    font-family: 'Azeret Mono', ui-monospace, monospace;
  }
</style>
