<script lang='ts'>
  import type { RankingEntry } from '#types/category.type';

  import Rank from './rank.svelte';

  interface Props {
    compact?: boolean;
    ranking: RankingEntry[];
  }

  const { compact = false, ranking }: Props = $props();

  const visibleRanking = $derived(
    compact
      ? ranking.filter(entry => entry.medal !== null)
      : ranking,
  );
</script>

{#if visibleRanking.length === 0}
  <p class='text-sm muted-text'>La categoria non è ancora terminata</p>
{:else}
  <ul class='divide-y divide-surface-200-800'>
    {#each visibleRanking as entry (entry.id)}
      <li class='flex items-center justify-between gap-3 py-2.5'>
        <Rank
          club={entry.club}
          medal={entry.medal}
          name={entry.name}
          rank={entry.rank}
        />
        {#if !compact && (
          entry.matchPoint !== undefined || entry.evaluationPoint !== undefined
        )}
          <span class='shrink-0 text-sm font-medium muted-text tabular-nums'>
            {entry.matchPoint}/{entry.evaluationPoint}
          </span>
        {/if}
      </li>
    {/each}
  </ul>
{/if}
