<script lang='ts'>
  import type { Match } from '#types/match.type';

  import { isJudokaWinner } from '#utils/judoka-utils';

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
          my-2 flex h-20 flex-col justify-between border border-l-0 border-black
          dark:border-white
        `,
        { 'mb-16': match.offset },
      ]}
    >
      <div
        class={[
          'mt-1 px-3 text-end',
          { 'font-extrabold': match.winner === 'white' },
        ]}
      >
        {#if goldMatch && isJudokaWinner(match.winner)}
          {match.winner === 'white'
            ? '🥇'
            : '🥈'}
        {/if}
        {#if bronzeMatch && match.winner === 'white'}
          🥉
        {/if}
        {match.white?.name ?? ''}
      </div>
      <div
        class={[
          'mb-1 px-3 text-end',
          { 'font-extrabold': match.winner === 'blue' },
        ]}
      >
        {#if goldMatch && isJudokaWinner(match.winner)}
          {match.winner === 'blue'
            ? '🥇'
            : '🥈'}
        {/if}
        {#if bronzeMatch && match.winner === 'blue'}
          🥉
        {/if}
        {match.blue?.name ?? ''}
      </div>
    </div>
  {/each}
</div>
