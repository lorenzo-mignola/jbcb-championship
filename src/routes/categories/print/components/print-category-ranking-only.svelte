<script lang='ts'>
  import type { CategoryView } from '#types/category.type';

  import Ranking from '#components/stats/ranking.svelte';

  interface Props {
    view: CategoryView;
  }

  const { view }: Props = $props();
</script>

<div class='mb-8 break-inside-avoid-page'>
  <h1 class='mb-4 page-title'>{view.category.name}</h1>

  <div class='break-inside-avoid-page'>
    <h2 class='mt-4 section-heading'>Classifica</h2>
    <Ranking compact={true} ranking={view.ranking} />
  </div>
</div>
