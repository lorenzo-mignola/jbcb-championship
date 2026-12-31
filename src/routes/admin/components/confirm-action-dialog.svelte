<script lang='ts'>
  import { Dialog } from '@skeletonlabs/skeleton-svelte';

  import AppDialog from '#components/app-dialog.svelte';

  import type { ConfirmAction } from './admin-format';

  interface Props {
    action: ConfirmAction | null;
    busy: boolean;
    onClose: () => void;
    onConfirm: () => void;
  }

  const { action, busy, onClose, onConfirm }: Props = $props();
</script>

<AppDialog
  contentClass='max-w-md'
  open={action !== null}
  title={action?.title ?? ''}
  onOpenChange={(details) => {
    if (!details.open) {
      onClose();
    }
  }}
>
  <Dialog.Description>
    {action?.description}
  </Dialog.Description>

  {#snippet footer()}
    <Dialog.CloseTrigger class='btn preset-outlined-surface-300-700'>Annulla</Dialog.CloseTrigger>
    <button
      class={[
        'btn',
        action?.kind === 'reject' || action?.kind === 'revoke'
          ? 'preset-filled-error-500'
          : 'preset-filled-brand',
      ]}
      disabled={busy}
      type='button'
      onclick={onConfirm}
    >
      {action?.confirmLabel}
    </button>
  {/snippet}
</AppDialog>
