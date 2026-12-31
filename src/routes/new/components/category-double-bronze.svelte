<script lang='ts'>
  import { Switch } from '@skeletonlabs/skeleton-svelte';

  import MedalBadge from '#components/medal-badge.svelte';
  import { athletesState } from '#state/category-edit/athletes-state.svelte';
  import { categoryTypeState } from '#state/category-edit/category-type-state.svelte';
  import { doubleBronzeState } from '#state/category-edit/double-bronze-state.svelte';
  import { canEnableDoubleBronze } from '#types/category-rules';

  const athletesCount = $derived(athletesState.athletes.length);
  const canConfigureDoubleBronze = $derived(
    canEnableDoubleBronze(categoryTypeState.type, athletesCount),
  );

  $effect(() => {
    if (!canConfigureDoubleBronze) {
      doubleBronzeState.doubleBronze = false;
    }
  });
</script>

{#if canConfigureDoubleBronze}
  <div
    class='
      flex items-center justify-between gap-4 rounded-(--radius-container)
      border border-surface-200-800 bg-subtle p-3.5
    '
  >
    <div class='space-y-1'>
      <p class='font-semibold'>Assegna 2 medaglie di bronzo</p>
      <p class='flex flex-wrap items-center gap-1.5 text-sm muted-text'>
        <span>Eccezione per pool da 4-5 judoka: il 4° classificato riceve</span>
        <MedalBadge label='3°' medal='bronze' />
        <span>invece di #4.</span>
      </p>
    </div>
    <Switch
      checked={doubleBronzeState.doubleBronze}
      onCheckedChange={event => (doubleBronzeState.doubleBronze = event.checked)}
    >
      <Switch.Control
        class='
          border border-surface-300
          dark:border-surface-700
        '
      >
        <Switch.Thumb />
      </Switch.Control>
      <Switch.HiddenInput />
    </Switch>
  </div>
{/if}
