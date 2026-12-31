<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import { resolve } from '$app/paths';

  import MedalBadge from '#components/medal-badge.svelte';
  import PrintButton from '#components/print-button.svelte';

  const { data } = $props();
  const ranking = $derived(data.ranking);
</script>

<div class='space-y-6'>
  <nav aria-label='Navigazione' class='print:hidden'>
    <a class='back-link' href={resolve('/print')}>
      <Previous aria-hidden='true' class='size-4' />
      <span>Stampa</span>
    </a>
  </nav>

  <header class='flex flex-wrap items-center justify-between gap-3'>
    <h1 class='page-title'>Classifica per club</h1>
    <PrintButton />
  </header>

  <div class='table-wrap surface-card'>
    <table class='table text-center'>
      <thead>
        <tr class='bg-subtle'>
          <th class='w-3/5 text-left font-medium' scope='col'>Club</th>
          <th class='text-center font-medium' scope='col'>
            <MedalBadge label='1°' medal='gold' />
          </th>
          <th class='text-center font-medium' scope='col'>
            <MedalBadge label='2°' medal='silver' />
          </th>
          <th class='text-center font-medium' scope='col'>
            <MedalBadge label='3°' medal='bronze' />
          </th>
          <th class='text-center font-medium' scope='col'>Tot</th>
        </tr>
      </thead>
      <tbody class='divide-y divide-surface-200-800'>
        {#each ranking as clubRanking (clubRanking.name)}
          <tr>
            <td class='text-left font-medium'>{clubRanking.name}</td>
            <td>{clubRanking.gold}</td>
            <td>{clubRanking.silver}</td>
            <td>{clubRanking.bronze}</td>
            <td class='font-semibold'>
              {clubRanking.gold + clubRanking.silver + clubRanking.bronze}
            </td>
          </tr>
        {:else}
          <tr>
            <td class='py-8 text-center text-sm text-muted' colspan='5'>
              Nessun club in classifica.
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
