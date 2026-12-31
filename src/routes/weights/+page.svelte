<script lang='ts'>
  import AthleteList from '#components/athlete-list/athlete-list.svelte';

  const { data } = $props();
</script>

<main class='max-h-max overflow-hidden'>
  <AthleteList
    allowWeightCheck
    athletes={data.athletes}
    groupByCategory
  >
    {#snippet title()}
      Controllo peso
    {/snippet}
  </AthleteList>
</main>
