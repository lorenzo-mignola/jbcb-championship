<script lang='ts'>
  import { goto, invalidateAll } from '$app/navigation';
  import { resolve } from '$app/paths';

  import { signOut } from '#auth/auth-client';

  import type { AccessStatusKind } from './status';

  interface Props {
    data: {
      email: string | null;
      kind: AccessStatusKind;
      signedIn: boolean;
    };
  }

  const { data }: Props = $props();

  let checking = $state(false);
  let signingOut = $state(false);

  const COPY: Record<AccessStatusKind, { description: string; title: string }> = {
    auth_error: {
      description: 'Si è verificato un errore durante l\'accesso. Riprova.',
      title: 'Errore di autenticazione',
    },
    denied: {
      description: 'Il tuo account non è autorizzato ad accedere all\'applicazione.',
      title: 'Accesso non autorizzato',
    },
    pending: {
      description: 'La tua richiesta di accesso è in attesa di approvazione '
        + 'da parte di un amministratore.',
      title: 'Richiesta in attesa di approvazione',
    },
    queue_full: {
      description: 'Al momento non è possibile registrare nuove richieste di accesso. '
        + 'Contatta un amministratore.',
      title: 'Richieste temporaneamente sospese',
    },
  };

  const content = $derived(COPY[data.kind]);

  async function handleRecheck() {
    checking = true;
    try {
      await invalidateAll();
    } finally {
      checking = false;
    }
  }

  async function handleSwitchAccount() {
    signingOut = true;
    try {
      await signOut();
      await goto(resolve('/login'), { invalidateAll: true });
    } finally {
      signingOut = false;
    }
  }
</script>

<div class='mx-auto max-w-xl space-y-6 card bg-surface-100-900 p-8 shadow-md'>
  <header class='space-y-2'>
    <h1 class='h2'>{content.title}</h1>
    <p class='text-surface-700-300'>{content.description}</p>
  </header>

  {#if data.email}
    <p class='text-sm text-surface-600-400'>
      Account collegato: <strong>{data.email}</strong>
    </p>
  {/if}

  <div class='flex flex-wrap gap-3'>
    {#if data.kind === 'pending'}
      <button
        class='btn preset-filled-primary-500'
        disabled={checking}
        type='button'
        onclick={handleRecheck}
      >
        {checking ? 'Controllo in corso...' : 'Ricontrolla stato'}
      </button>
    {/if}

    {#if data.signedIn}
      <button
        class='btn preset-outlined'
        disabled={signingOut}
        type='button'
        onclick={handleSwitchAccount}
      >
        Esci / Cambia account Google
      </button>
    {:else}
      <a class='btn preset-filled-primary-500' href={resolve('/login')}>
        Torna al login
      </a>
    {/if}
  </div>
</div>
