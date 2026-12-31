<script lang='ts'>
  import { browser } from '$app/env';
  import { onMount } from 'svelte';

  import PrintButton from '#components/print-button.svelte';
  import { isMobile } from '#utils/mobile';

  import PrintCategory from './components/print-category.svelte';

  const { data } = $props();

  onMount(() => {
    if (browser && !isMobile()) {
      window.print();
    }
  });
</script>

<div class='
  mb-6 flex flex-wrap items-center justify-between gap-3
  print:hidden
'>
  <h1 class='page-title'>Tutte le categorie</h1>
  <PrintButton />
</div>

<div class='space-y-8'>
  {#each data.categories as view (view.category.id)}
    <div class='break-after-page'>
      <PrintCategory {view} />
    </div>
  {/each}
</div>
