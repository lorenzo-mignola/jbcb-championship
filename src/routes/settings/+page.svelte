<script lang='ts'>
  import { Dialog } from '@skeletonlabs/skeleton-svelte';
  import NewWindow from '~icons/ooui/new-window-ltr';
  import Previous from '~icons/ooui/previous-ltr';
  import Printer from '~icons/ooui/printer';
  import Trash from '~icons/ooui/trash';
  import { resolve } from '$app/paths';

  import AppDialog from '#components/app-dialog.svelte';
  import { settingsState } from '#state/settings/settings-state.svelte';
  import { tournamentState } from '#state/settings/tournament-state';

  let club = $state('');

  function handleAdd() {
    if (!club) {
      return;
    }
    settingsState.addClub(club);
    club = '';
  }

  function handleRemove(clubToRemove: string) {
    if (!clubToRemove) {
      return;
    }
    settingsState.removeClub(clubToRemove);
  }
</script>

<div class='mx-auto max-w-3xl space-y-6'>
  <nav aria-label='Navigazione'>
    <a class='back-link' href={resolve('/')}>
      <Previous aria-hidden='true' class='size-3.5' />
      <span>Home</span>
    </a>
  </nav>

  <h1 class='page-title'>Impostazioni</h1>

  <section class='space-y-4 surface-card p-5'>
    <h2 class='section-heading'>Torneo</h2>
    <label class='block space-y-1.5'>
      <span class='block text-sm font-medium muted-text'>ID torneo attivo</span>
      <input
        class='input w-full'
        placeholder='Es. jbcb-2026'
        type='text'
        bind:value={tournamentState.tournament}
      />
    </label>
    <div class='flex flex-wrap gap-2.5 pt-1'>
      <a
        class='btn preset-outlined-surface-300-700'
        href={`${resolve('/categories/print')}?tournament=${tournamentState.tournament}`}
        rel='noopener noreferrer'
        target='_blank'
      >
        <Printer aria-hidden='true' />
        <span>Stampa tutte le categorie</span>
      </a>
      <a
        class='btn preset-outlined-surface-300-700'
        href={resolve('/view')}
        rel='noopener noreferrer'
        target='_blank'
      >
        <NewWindow aria-hidden='true' />
        <span>Apri schermata pubblico</span>
      </a>
    </div>
  </section>

  <section class='space-y-4 surface-card p-5'>
    <h2 class='section-heading'>Club</h2>
    <form
      class='flex gap-2'
      onsubmit={(event) => {
        event.preventDefault();
        handleAdd();
      }}
    >
      <label class='min-w-0 flex-1'>
        <span class='sr-only'>Nome club</span>
        <input
          class='input w-full'
          placeholder='Nome club'
          type='text'
          bind:value={club}
        />
      </label>
      <button
        class='btn shrink-0 preset-filled-brand'
        disabled={!club}
        type='submit'
      >
        Aggiungi
      </button>
    </form>

    {#if settingsState.clubs.length > 0}
      <ul class='
        divide-y divide-surface-200-800 border-t border-surface-200-800
      '>
        {#each settingsState.clubs as clubName (clubName)}
          <li class='flex items-center justify-between gap-3 py-2.5'>
            <span class='truncate font-medium'>{clubName}</span>
            <button
              aria-label={`Elimina ${clubName}`}
              class='
                btn-icon btn-icon-sm shrink-0 preset-outlined-error-500
                *:pointer-events-none
              '
              title='Elimina'
              type='button'
              onclick={() => handleRemove(clubName)}
            >
              <Trash aria-hidden='true' />
            </button>
          </li>
        {/each}
      </ul>
    {:else}
      <p class='text-sm muted-text'>Nessun club salvato in questo dispositivo.</p>
    {/if}
  </section>

  <section class='space-y-3 surface-card p-5'>
    <h2 class='section-heading'>Cancella dati locali</h2>
    <p class='text-sm muted-text'>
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

        <Dialog.Description class='text-[0.9375rem]'>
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
</div>
