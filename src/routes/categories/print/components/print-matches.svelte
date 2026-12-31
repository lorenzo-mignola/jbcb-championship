<script lang='ts'>
  import type { Match } from '#types/match.type';

  import MatchRow from '#components/stats/match-row.svelte';
  import { formatTime } from '#utils/timer-utils';

  interface Props {
    categoryDuration: number;
    matches: Match[];
  }

  const { categoryDuration, matches }: Props = $props();

  const formatWithDuration = $derived(formatTime(categoryDuration));
</script>

<table class='table'>
  <thead>
    <tr>
      <th>Nome</th>
      <th class='text-center'>Ippon</th>
      <th class='text-center'>Waza-ari</th>
      <th class='text-center'>Yuko</th>
      <th class='text-center'>Shido</th>
      <th class='text-center'>Tempo</th>
    </tr>
  </thead>
  <tbody>
    {#each matches as match, index (match.id)}
      <tr>
        <MatchRow judoka={match.white} winner={match.winner === 'white'} />
        <td class='text-center align-middle' rowspan='2'
        >{formatWithDuration(match.finalTime, match.goldenScore)}</td
        >
      </tr>
      <tr>
        <MatchRow judoka={match.blue} winner={match.winner === 'blue'} />
      </tr>
      {#if index !== matches.length - 1}
        <tr class='h-3'></tr>
      {/if}
    {/each}
  </tbody>
</table>
