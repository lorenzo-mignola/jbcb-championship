<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import Trash from '~icons/fluent/delete-24-regular';
  import NewWindow from '~icons/fluent/open-24-regular';
  import Printer from '~icons/fluent/print-24-regular';
  import { resolve } from '$app/paths';

  import { settingsState } from '#state/settings/settings-state.svelte';
  import { tournamentState } from '#state/settings/tournament-state';

  import ResetDataSection from './components/reset-data-section.svelte';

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

<div class='mx-auto max-w-5xl space-y-6'>
  <nav aria-label='Navigazione'>
    <a class='back-link' href={resolve('/')}>
      <Previous aria-hidden='true' class='size-4' />
      <span>Home</span>
    </a>
  </nav>

  <h1 class='page-title'>Impostazioni</h1>

  <section class='space-y-4 surface-card p-4'>
    <h2 class='section-heading'>Torneo</h2>
    <label class='block space-y-2'>
      <span class='block text-sm font-medium text-muted'>ID torneo attivo</span>
      <input
        class='input'
        placeholder='Es. jbcb-2026'
        type='text'
        bind:value={tournamentState.tournament}
      />
    </label>
    <div class='flex flex-wrap gap-3 pt-1'>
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

  <section class='space-y-4 surface-card p-4'>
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
          class='input'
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
          <li class='flex items-center justify-between gap-3 py-3'>
            <span class='truncate font-medium'>{clubName}</span>
            <button
              aria-label={`Elimina ${clubName}`}
              class='btn-icon btn-icon-sm shrink-0 preset-outlined-error-500'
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
      <p class='text-sm text-muted'>Nessun club salvato in questo dispositivo.</p>
    {/if}
  </section>

  <ResetDataSection />
</div>
