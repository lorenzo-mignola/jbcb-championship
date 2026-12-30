<script lang='ts'>
  import type { RankingEntry } from '#types/category.type';

  import Ranking from './ranking.svelte';

  interface Props {
    poolRankings: {
      A: RankingEntry[];
      B: RankingEntry[];
    };
  }

  const { poolRankings }: Props = $props();
</script>

<div class='font-bold'>Pool A</div>
<Ranking ranking={poolRankings.A} />

<div class='font-bold'>Pool B</div>
<Ranking ranking={poolRankings.B} />
