<script lang='ts'>
  import { Switch } from '@skeletonlabs/skeleton-svelte';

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
  <div class='
    mt-4 flex items-center justify-between gap-4 rounded-lg border
    border-surface-300-700 p-3
  '>
    <div>
      <p class='font-semibold'>Assegna 2 medaglie di bronzo</p>
      <p class='text-sm text-surface-600-400'>
        Eccezione per pool da 4-5 atleti: il 4° classificato riceve 🥉 invece di #4
      </p>
    </div>
    <Switch
      checked={doubleBronzeState.doubleBronze}
      onCheckedChange={event => (doubleBronzeState.doubleBronze = event.checked)}
    >
      <Switch.Control class='
        border border-surface-300
        dark:border-surface-700
      '>
        <Switch.Thumb />
      </Switch.Control>
      <Switch.HiddenInput />
    </Switch>
  </div>
{/if}
