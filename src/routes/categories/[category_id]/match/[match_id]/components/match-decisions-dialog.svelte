<script lang='ts'>
  import { Dialog } from '@skeletonlabs/skeleton-svelte';

  import type { JudokaType } from '#types/match.type';

  import AppDialog from '#components/app-dialog.svelte';
  import { matchState } from '#state/match/match-state.svelte';

  import DoubleHansokuMake from './double-hansoku-make.svelte';
  import MatchDecisionButtons from './match-decision-buttons.svelte';
  import UndoMatchDecision from './undo-match-decision.svelte';

  let open = $state(false);

  const match = $derived(matchState.match);
  const hasWinner = $derived(Boolean(match?.winner));
  const hasSpecialOutcome = $derived.by(() => {
    if (!match) {
      return false;
    }
    if (match.winner === 'none' || match.winReason === 'forfeit') {
      return true;
    }
    const noThreeShido = (match.white?.shido ?? 0) < 3 && (match.blue?.shido ?? 0) < 3;
    return match.winReason === 'hansoku_make' && noThreeShido;
  });

  const showTrigger = $derived(
    Boolean(match?.white && match?.blue && (!hasWinner || hasSpecialOutcome)),
  );

  function applyDirectHansokuMake(loser: JudokaType, excludeLoser = false) {
    matchState.directHansokuMake(loser, excludeLoser);
    open = false;
  }

  function applyForfeit(loser: JudokaType) {
    matchState.forfeit(loser);
    open = false;
  }

  function applyDoubleHansokuMake() {
    matchState.doubleHansokuMake();
    open = false;
  }

  function clearDecision() {
    matchState.clearSpecialOutcome();
    open = false;
  }
</script>

{#if showTrigger && match?.white && match?.blue}
  <AppDialog
    contentClass='max-w-xl'
    {open}
    title='Squalifiche e ritiri'
    onOpenChange={detail => (open = detail.open)}
  >
    {#snippet trigger()}
      <Dialog.Trigger
        aria-label='Squalifiche e ritiri'
        class='btn btn-sm shrink-0 self-start preset-outlined-surface-300-700'
        data-testid='match-decisions-trigger'
        title='Squalifiche e ritiri'
      >
        Squalifiche e ritiri
      </Dialog.Trigger>
    {/snippet}

    {#if hasSpecialOutcome}
      <UndoMatchDecision {clearDecision} />
    {:else}
      <div class='space-y-3'>
        <MatchDecisionButtons
          {applyDirectHansokuMake}
          {applyForfeit}
          name={match.white.name}
          type='white'
        />
        <MatchDecisionButtons
          {applyDirectHansokuMake}
          {applyForfeit}
          name={match.blue.name}
          type='blue'
        />

        <hr class='border-surface-200-800' />

        <DoubleHansokuMake {applyDoubleHansokuMake} />
      </div>
    {/if}
  </AppDialog>
{/if}
