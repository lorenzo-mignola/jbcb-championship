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

<div class='space-y-4'>
  <div>
    <h3 class='mb-2 section-heading'>Pool A</h3>
    <Ranking ranking={poolRankings.A} />
  </div>
  <div>
    <h3 class='mb-2 section-heading'>Pool B</h3>
    <Ranking ranking={poolRankings.B} />
  </div>
</div>
