<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import { browser } from '$app/env';
  import { resolve } from '$app/paths';
  import { onMount } from 'svelte';

  import AthleteList from '#components/athlete-list/athlete-list.svelte';
  import PrintButton from '#components/print-button.svelte';
  import { typeToLabel } from '#state/category-edit/category-type-state.svelte';
  import { isMobile } from '#utils/mobile';
  import { formatTimeString } from '#utils/timer-utils';

  const { data } = $props();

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

  <header class='flex flex-wrap items-center justify-between gap-3'>
    <h1 class='page-title'>Categorie</h1>
    <PrintButton />
  </header>

  <div class='space-y-8'>
    {#each data.categories as category (category.id)}
      <div class='break-inside-avoid-page space-y-2'>
        <h2 class='section-heading'>{category.name}</h2>
        <p>Judoka iscritti: {category.athletes.length}</p>
        <p>Durata incontro: {formatTimeString(category.duration)}</p>
        <p>Tipologia di categoria: {typeToLabel[category.type]}</p>
        <AthleteList athletes={category.athletes} />
      </div>
    {/each}
  </div>
</div>
