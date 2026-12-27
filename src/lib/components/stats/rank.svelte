<script lang='ts'>
  import { getRankingIcon } from '#lib/models/ranking/category';

  interface Props {
    athletesCount?: number;
    club: string | undefined;
    doubleBronze?: boolean;
    name?: string | undefined;
    rank: number;
  }

  const { athletesCount, club, doubleBronze = false, name = '-', rank }: Props = $props();

  const rankIcon = $derived(getRankingIcon({ athletesCount, doubleBronze, rank }));
</script>

<span
>{rankIcon}
  {name}
  {#if club}
    <span class='text-sm italic'>({club})</span>
  {/if}
</span>
