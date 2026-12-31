<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import { resolve } from '$app/paths';

  import AthleteList from '#components/athlete-list/athlete-list.svelte';

  const { data } = $props();
</script>

<div class='space-y-4'>
  <nav aria-label='Navigazione'>
    <a class='back-link' href={resolve('/')}>
      <Previous aria-hidden='true' class='size-4' />
      <span>Home</span>
    </a>
  </nav>

  <AthleteList
    allowWeightCheck
    athletes={data.athletes}
    groupByCategory
  >
    {#snippet title()}
      Controllo peso
    {/snippet}
  </AthleteList>
</div>
