<script lang='ts'>
  import { browser } from '$app/env';
  import { onMount } from 'svelte';

  import PrintButton from '#components/print-button.svelte';
  import PrintCategory from '#routes/categories/print/components/print-category.svelte';
  import { isMobile } from '#utils/mobile';

  const { data } = $props();
  const category = $derived(data.category);

  onMount(() => {
    if (browser && !isMobile()) {
      data.autoPrint && window.print();
    }
  });
</script>

<div class='
  mb-10
  print:hidden
'>
  <PrintButton />
</div>

{#if category}
  <PrintCategory {category} />
{/if}
