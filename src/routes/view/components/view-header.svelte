<script lang='ts'>
  import type { StoredMatchType } from '#state/match/local-storage-match-helpers';

  import FullScreen from '#components/full-screen.svelte';
  import MedalBadge from '#components/medal-badge.svelte';

  interface Props {
    categoryName: string;
    matchType: StoredMatchType;
    phaseLabel: string;
  }

  const { categoryName, matchType, phaseLabel }: Props = $props();

  const isMedalMatch = $derived(matchType === 'medal');

  const displayPhaseLabel = $derived.by(() => {
    if (phaseLabel) {
      return phaseLabel;
    }
    if (matchType === 'repechage') {
      return 'Ripescaggio';
    }
    return '';
  });

  const medalTier = $derived(
    displayPhaseLabel.toLowerCase().includes('bronzo')
      ? 'bronze'
      : 'gold',
  );

  const medalBadgeLabel = $derived(displayPhaseLabel || 'Finale Oro');
</script>

<header class='local-view-header flex items-center justify-between gap-4'>
  <div class='
    flex min-w-0 items-center gap-3
    md:gap-4
  '>
    <h1 class='local-view-title truncate font-bold tracking-tight'>
      {#if categoryName}
        {categoryName}
      {:else}
        &nbsp;
      {/if}
    </h1>
    {#if isMedalMatch}
      <span class='shrink-0' data-testid='view-phase'>
        <MedalBadge
          class='local-view-medal-pill'
          label={medalBadgeLabel}
          medal={medalTier}
          testId='view-medal-badge'
          title="Incontro valido per l'assegnazione delle medaglie"
        />
      </span>
    {:else if displayPhaseLabel}
      <span class='local-view-phase shrink-0 font-medium text-muted' data-testid='view-phase'>
        {displayPhaseLabel}
      </span>
    {/if}
  </div>

  <FullScreen />
</header>

<style>
  .local-view-title {
    font-size: clamp(1.5rem, 3.2vw, 2.75rem);
    line-height: 1.1;
  }

  .local-view-phase {
    font-size: clamp(1.05rem, 2vw, 1.75rem);
  }

  .local-view-header :global(.local-view-medal-pill) {
    font-size: clamp(0.95rem, 1.7vw, 1.45rem);
    padding: 0.25rem 1rem;
  }
</style>
