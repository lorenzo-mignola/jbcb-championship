<script lang='ts'>
  import { Dialog } from '@skeletonlabs/skeleton-svelte';
  import MoveIcon from '~icons/fluent/arrow-swap-24-regular';

  import AppDialog from './app-dialog.svelte';
  import CategoryMoveDialog from './category-move-dialog.svelte';

  interface Props {
    athleteId: string;
  }

  const { athleteId }: Props = $props();
  let open = $state(false);
</script>

<AppDialog
  {open}
  title='Seleziona categoria'
  onOpenChange={details => (open = details.open)}
>
  {#snippet trigger()}
    <Dialog.Trigger
      aria-label='Sposta judoka'
      class='btn-icon btn-icon-sm preset-outlined-surface-300-700'
      title='Sposta'
      type='button'
    >
      <MoveIcon aria-hidden='true' />
    </Dialog.Trigger>
  {/snippet}

  {#if open}
    <CategoryMoveDialog {athleteId} closeDialog={() => (open = false)} />
  {/if}
</AppDialog>
