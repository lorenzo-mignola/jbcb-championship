<script lang='ts'>
  import { Dialog, Portal } from '@skeletonlabs/skeleton-svelte';

  import type { JudokaType } from '#lib/types/match.type';

  import { matchState } from '#lib/state/match/match-state.svelte';

  import X from '../../../../../../lib/icons/x.svelte';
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
  <Dialog onOpenChange={detail => (open = detail.open)} {open}>
    <div class='flex w-full justify-end'>
      <Dialog.Trigger
        aria-label='Squalifiche e ritiri'
        class='mt-2 btn preset-outlined btn-sm'
        data-testid='match-decisions-trigger'
        title='Squalifiche e ritiri'
      >
        Squalifiche e ritiri
      </Dialog.Trigger>
    </div>
    <Portal>
      <Dialog.Backdrop class='
        fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition
        transition-discrete
      ' />
      <Dialog.Positioner class='
        fixed inset-0 z-50 flex items-center justify-center p-4
      '>
        <Dialog.Content class='
          w-full max-w-xl space-y-4 card bg-gray-200 p-5 shadow-2xl
        '>
          <header class='flex items-center justify-between'>
            <Dialog.Title class='h4 font-bold'>Squalifiche e ritiri</Dialog.Title>
            <Dialog.CloseTrigger class='btn btn-sm'>
              <X />
            </Dialog.CloseTrigger>
          </header>

          {#if hasSpecialOutcome}
            <UndoMatchDecision {clearDecision} />
          {:else}
            <div class='space-y-3'>
              <MatchDecisionButtons
                name={match.white.name}
                type='white'
                {applyDirectHansokuMake}
                {applyForfeit}
              />
              <MatchDecisionButtons
                name={match.blue.name}
                type='blue'
                {applyDirectHansokuMake}
                {applyForfeit}
              />

              <hr class='hr' />

              <DoubleHansokuMake {applyDoubleHansokuMake} />
            </div>
          {/if}
        </Dialog.Content>
      </Dialog.Positioner>
    </Portal>
  </Dialog>
{/if}
