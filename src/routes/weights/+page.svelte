<script lang='ts'>
  import AthleteList from './components/athlete-list.svelte';

  const { data } = $props();

</script>

<main class='max-h-max overflow-hidden'>
  <AthleteList athletes={data.athletes} />
</main>
