<script lang='ts'>
  import type { Match } from '#types/match.type';

  import { isJudokaWinner } from '#utils/judoka-utils';

  import MedalBadge from './medal-badge.svelte';

  type BracketMatch = Match & { offset?: boolean };

  interface Props {
    bronzeMatch?: boolean;
    goldMatch?: boolean;
    matches: BracketMatch[];
  }

  const { bronzeMatch = false, goldMatch = false, matches }: Props = $props();
</script>

<div
  class='
    mx-2 flex h-full w-52 flex-col justify-around
    md:w-64
    print:w-32 print:text-sm
  '
>
  {#each matches as match (match.id)}
    <div
      class={[
        `
          my-2 flex h-20 flex-col justify-between border border-l-0
          border-surface-400
          dark:border-surface-600
        `,
        { 'mb-16': match.offset },
      ]}
    >
      <div
        class={[
          'mt-1 flex items-center justify-end gap-1.5 px-3 text-end',
          { 'font-bold': match.winner === 'white' },
        ]}
      >
        {#if goldMatch && isJudokaWinner(match.winner)}
          <MedalBadge
            label={match.winner === 'white'
              ? '1°'
              : '2°'}
            medal={match.winner === 'white'
              ? 'gold'
              : 'silver'}
          />
        {/if}
        {#if bronzeMatch && match.winner === 'white'}
          <MedalBadge label='3°' medal='bronze' />
        {/if}
        <span class='truncate'>{match.white?.name ?? ''}</span>
      </div>
      <div
        class={[
          'mb-1 flex items-center justify-end gap-1.5 px-3 text-end',
          { 'font-bold': match.winner === 'blue' },
        ]}
      >
        {#if goldMatch && isJudokaWinner(match.winner)}
          <MedalBadge
            label={match.winner === 'blue'
              ? '1°'
              : '2°'}
            medal={match.winner === 'blue'
              ? 'gold'
              : 'silver'}
          />
        {/if}
        {#if bronzeMatch && match.winner === 'blue'}
          <MedalBadge label='3°' medal='bronze' />
        {/if}
        <span class='truncate'>{match.blue?.name ?? ''}</span>
      </div>
    </div>
  {/each}
</div>
