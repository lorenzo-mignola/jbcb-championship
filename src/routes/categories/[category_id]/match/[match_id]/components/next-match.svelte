<script lang='ts'>
  import type { Match } from '#types/match.type';

  interface Props {
    nextMatch: Pick<Match, 'white' | 'blue' | 'id'> | undefined;
    view?: boolean;
  }

  const { nextMatch, view = false }: Props = $props();
</script>

{#if nextMatch && nextMatch.id}
  <div
    class={[
      `inline-flex max-w-full flex-col gap-0.5 rounded-(--radius-container)`,
      view
        ? `
          local-view-next-card border border-surface-300-700 bg-subtle px-5
          py-2.5
        `
        : 'surface-card px-3.5 py-2',
    ]}
    data-testid='next-match'
  >
    <p
      class={[
        'font-semibold muted-text',
        view
          ? 'local-view-next-label'
          : 'text-xs',
      ]}
    >
      Prossimo incontro
    </p>
    <div
      class={[
        'flex flex-wrap items-center gap-x-2.5 gap-y-1 font-bold',
        view
          ? 'local-view-next-matchup'
          : 'text-sm',
      ]}
    >
      <span class='inline-flex items-center gap-1.5'>
        <span aria-hidden='true' class='local-side-swatch local-side-white'></span>
        <span>{nextMatch.white?.name ?? '-'}</span>
      </span>
      <span class='font-medium muted-text'>vs</span>
      <span class='inline-flex items-center gap-1.5'>
        <span aria-hidden='true' class='local-side-swatch local-side-blue'></span>
        <span>{nextMatch.blue?.name ?? '-'}</span>
      </span>
    </div>
  </div>
{:else if view}
  <div class='h-14'></div>
{/if}

<style lang='postcss'>
  .local-view-next-label {
    font-size: clamp(0.8rem, 1.15vw, 1rem);
    line-height: 1.2;
  }

  .local-view-next-matchup {
    font-size: clamp(1.25rem, 2.25vw, 2rem);
    line-height: 1.2;
  }

  .local-side-swatch {
    display: inline-block;
    width: 0.7em;
    height: 0.7em;
    border-radius: 0.15em;
    flex-shrink: 0;
  }

  .local-side-white {
    background-color: #ffffff;
    border: 2px solid var(--color-surface-500);
  }

  .local-side-blue {
    background-color: var(--color-judoka-blue-bg);
  }
</style>
