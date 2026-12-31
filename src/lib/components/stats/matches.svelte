<script lang='ts'>
  import type { Match } from '#types/match.type';

  import { formatTime } from '#utils/timer-utils';

  interface Props {
    categoryDuration: number;
    matches: Match[];
  }

  const { categoryDuration, matches }: Props = $props();

  const formatWithDuration = $derived(formatTime(categoryDuration));

  function openMatch(
    event: MouseEvent & {
      currentTarget: EventTarget & HTMLTableRowElement;
    },
    matchId: string,
  ) {
    if (!event.altKey) {
      return;
    }
    window.open(`${window.location.pathname}/match/${matchId}`, '_blank');
  }
</script>

<div class='table-wrap overflow-x-auto surface-card'>
  <table class='table w-full tabular-nums'>
    <thead>
      <tr>
        <th class='judoka-white' scope='col'>Nome</th>
        <th class='judoka-white' scope='col'>Ippon</th>
        <th class='judoka-white' scope='col'>Waza-ari</th>
        <th class='judoka-white' scope='col'>Yuko</th>
        <th class='judoka-white' scope='col'>Shido</th>
        <th class='judoka-blue' scope='col'>Ippon</th>
        <th class='judoka-blue' scope='col'>Waza-ari</th>
        <th class='judoka-blue' scope='col'>Yuko</th>
        <th class='judoka-blue' scope='col'>Shido</th>
        <th class='judoka-blue' scope='col'>Nome</th>
        <th class='bg-subtle text-center' scope='col'>Tempo</th>
      </tr>
    </thead>
    <tbody>
      {#each matches as match (match.id)}
        <tr
          data-match-id={match.id}
          onclick={(event) => {
            event.stopImmediatePropagation();

            openMatch(event, match.id);
          }}
        >
          <td
            class={[
              'judoka-white',
              { 'font-bold': match.winner === 'white' },
            ]}
          >
            {match.white?.name ?? '-'}
          </td>
          <td class='judoka-white'>{match.white?.ippon || ''}</td>
          <td class='judoka-white'>{match.white?.wazari || ''}</td>
          <td class='judoka-white'>{match.white?.yuko || ''}</td>
          <td class='judoka-white'>{match.white?.shido || ''}</td>
          <td class='judoka-blue'>{match.blue?.ippon || ''}</td>
          <td class='judoka-blue'>{match.blue?.wazari || ''}</td>
          <td class='judoka-blue'>{match.blue?.yuko || ''}</td>
          <td class='judoka-blue'>{match.blue?.shido || ''}</td>
          <td
            class={[
              'judoka-blue',
              { 'font-bold': match.winner === 'blue' },
            ]}
          >
            {match.blue?.name ?? ''}
          </td>
          <td class='bg-subtle font-medium'>
            {formatWithDuration(match.finalTime, match.goldenScore)}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style lang='postcss'>
  @reference "tailwindcss";

  th,
  td {
    @apply text-center;
    border-bottom: 1px solid var(--border-hairline);
  }

  th {
    @apply font-medium!;
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  td.judoka-blue,
  th.judoka-blue {
    border-bottom-color: color-mix(in oklab, #ffffff 20%, transparent);
  }
</style>
