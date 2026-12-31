<script lang='ts'>
  import { Switch } from '@skeletonlabs/skeleton-svelte';
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import { browser } from '$app/env';
  import { resolve } from '$app/paths';
  import { onMount } from 'svelte';

  import PrintButton from '#components/print-button.svelte';
  import { isMobile } from '#utils/mobile';

  import PrintCategoryRankingOnly from '../components/print-category-ranking-only.svelte';
  import PrintCategory from '../components/print-category.svelte';

  const { data } = $props();
  const categories = $derived(data.categories);

  let fullReport = $state(false);

  onMount(() => {
    if (browser && !isMobile()) {
      data.autoPrint && window.print();
    }
  });
</script>

<div class='space-y-6'>
  <nav aria-label='Navigazione' class='print:hidden'>
    <a class='back-link' href={resolve('/print')}>
      <Previous aria-hidden='true' class='size-4' />
      <span>Stampa</span>
    </a>
  </nav>

  <div class='
    flex flex-wrap items-center justify-between gap-3
    print:hidden
  '>
    <Switch
      name='rankingOnly'
      checked={fullReport}
      onCheckedChange={details => (fullReport = details.checked)}
    >
      Classifiche complete</Switch>
    <PrintButton />
  </div>

  {#each categories as view (view.category.id)}
    {#if fullReport}
      <div class='break-after-page'>
        <PrintCategory {view} />
      </div>
    {:else}
      <PrintCategoryRankingOnly {view} />
    {/if}
  {/each}
</div>
