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
  <p class='italic'>La categoria non è ancora terminata</p>
{:else}
  <ul>
    {#each visibleRanking as entry (entry.id)}
      <li class='flex justify-between py-1'>
        <Rank
          club={entry.club}
          medal={entry.medal}
          name={entry.name}
          rank={entry.rank}
        />
        {#if !compact && (
          entry.matchPoint !== undefined || entry.evaluationPoint !== undefined
        )}
          <span>{entry.matchPoint}/{entry.evaluationPoint}</span>
        {/if}
      </li>
      <hr />
    {/each}
  </ul>
{/if}
