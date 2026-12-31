<script lang='ts'>
  import type { Snippet } from 'svelte';

  import { Dialog, Portal } from '@skeletonlabs/skeleton-svelte';
  import Close from '~icons/fluent/dismiss-24-regular';

  interface Props {
    children: Snippet;
    contentClass?: string;
    footer?: Snippet;
    onOpenChange?: (details: { open: boolean }) => void;
    open?: boolean;
    placement?: 'center' | 'right';
    title: string;
    trigger?: Snippet;
  }

  const {
    children,
    contentClass = '',
    footer,
    onOpenChange,
    open,
    placement = 'center',
    title,
    trigger,
  }: Props = $props();

  const isDrawer = $derived(placement === 'right');
</script>

<Dialog {onOpenChange} {open}>
  {#if trigger}
    {@render trigger()}
  {/if}
  <Portal>
    <Dialog.Backdrop class='fixed inset-0 z-50 bg-black/50' />
    <Dialog.Positioner
      class={[
        'fixed inset-0 z-50 flex',
        isDrawer
          ? 'justify-end'
          : 'items-center justify-center p-4',
      ]}
    >
      <Dialog.Content
        class={[
          'flex flex-col gap-4 surface-card shadow-lg',
          isDrawer
            ? 'size-full max-w-sm rounded-none border-y-0 border-r-0 p-4'
            : `
              max-h-[90vh] w-full max-w-lg overflow-y-auto p-4
              sm:p-6
            `,
          contentClass,
        ]}
      >
        <header class='flex items-center justify-between gap-3'>
          <Dialog.Title class='section-heading'>{title}</Dialog.Title>
          <Dialog.CloseTrigger
            aria-label='Chiudi'
            class='btn-icon btn-icon-sm shrink-0 btn-ghost'
            title='Chiudi'
          >
            <Close aria-hidden='true' />
          </Dialog.CloseTrigger>
        </header>

        <div class={[isDrawer && 'min-h-0 flex-1 overflow-y-auto']}>
          {@render children()}
        </div>

        {#if footer}
          <footer class='flex flex-wrap items-center justify-end gap-2 pt-1'>
            {@render footer()}
          </footer>
        {/if}
      </Dialog.Content>
    </Dialog.Positioner>
  </Portal>
</Dialog>
