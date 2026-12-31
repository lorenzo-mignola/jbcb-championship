<script lang='ts'>
  import { Dialog } from '@skeletonlabs/skeleton-svelte';
  import Trash from '~icons/fluent/delete-24-regular';

  import AppDialog from '#components/app-dialog.svelte';
</script>

<section class='space-y-3 surface-card p-4'>
  <h2 class='section-heading'>Cancella dati locali</h2>
  <p class='text-sm text-muted'>
    Ripristina l'elenco dei club, il torneo selezionato e lo stato salvato sul browser.
  </p>
  <div>
    <AppDialog title='Cancellare i dati?'>
      {#snippet trigger()}
        <Dialog.Trigger class='btn preset-outlined-error-500'>
          <Trash aria-hidden='true' />
          <span>Cancella tutto</span>
        </Dialog.Trigger>
      {/snippet}

      <Dialog.Description>
        Procedendo tutti i dati locali salvati in questo browser verranno cancellati.
      </Dialog.Description>

      {#snippet footer()}
        <Dialog.CloseTrigger class='btn preset-outlined-surface-300-700'>
          Annulla
        </Dialog.CloseTrigger>
        <button
          class='btn preset-filled-error-500'
          type='button'
          onclick={() => {
            localStorage.clear();
            window.location.reload();
          }}
        >
          Cancella dati
        </button>
      {/snippet}
    </AppDialog>
  </div>
</section>
