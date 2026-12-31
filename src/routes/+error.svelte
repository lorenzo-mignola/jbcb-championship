<script lang='ts'>
  import { Accordion } from '@skeletonlabs/skeleton-svelte';
  import Alert from '~icons/ooui/alert';
  import Home from '~icons/ooui/home';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';

  const header = $derived.by(() => {
    if (page.status === 403) {
      return 'Accesso negato';
    }
    if (page.status === 404) {
      return 'Pagina non trovata';
    }
    return 'C\'è stato un errore nell\'applicazione';
  });

  const displayMessage = $derived(page.error?.message || 'Si è verificato un errore sconosciuto');
</script>

<div class='mx-auto max-w-xl space-y-6 py-8'>
  <header class='flex flex-col items-center gap-3 text-center'>
    <span
      aria-hidden='true'
      class='
        inline-flex size-12 items-center justify-center rounded-full bg-error-50
        text-error-600
        dark:bg-error-950 dark:text-error-300
      '
    >
      <Alert class='size-6' />
    </span>
    <h1 class='page-title'>{header}</h1>
  </header>

  <div class='overflow-hidden surface-card'>
    <Accordion>
      <Accordion.Item value='error-details'>
        <Accordion.ItemTrigger class='
          w-full px-4 py-3 text-left text-sm font-medium
        '>
          Dettagli tecnici
        </Accordion.ItemTrigger>
        <Accordion.ItemContent class='
          border-t border-surface-200-800 px-4 py-3 text-sm muted-text
        '>
          {displayMessage}
        </Accordion.ItemContent>
      </Accordion.Item>
    </Accordion>
  </div>

  <div class='flex justify-center'>
    <a class='btn preset-filled-brand' href={resolve('/')}>
      <Home aria-hidden='true' />
      <span>Torna alla home</span>
    </a>
  </div>
</div>
