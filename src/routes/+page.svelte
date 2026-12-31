<script lang='ts'>
  import Add from '~icons/ooui/add';
  import CheckAll from '~icons/ooui/check-all';
  import ListBullet from '~icons/ooui/list-bullet-ltr';
  import NewWindow from '~icons/ooui/new-window-ltr';
  import Printer from '~icons/ooui/printer';
  import Settings from '~icons/ooui/settings';
  import { resolve } from '$app/paths';

  import Card from '#components/card.svelte';
  import { tournamentState } from '#state/settings/tournament-state';

  const hasTournament = $derived(Boolean(tournamentState.tournament));
</script>

<div class='space-y-6'>
  <header class='flex flex-wrap items-center justify-between gap-3'>
    <h1 class='page-title'>Gestione torneo</h1>
    <a
      class='
        pill-neutral no-underline transition-colors
        hover:border-(--brand-bg) hover:no-underline
      '
      href={resolve('/settings')}
      title='Cambia torneo attivo'
    >
      <span class='font-medium muted-text'>Torneo:</span>
      <span class='font-semibold'>
        {tournamentState.tournament || 'Non configurato'}
      </span>
    </a>
  </header>

  <div class='
    grid grid-cols-1 gap-4
    md:grid-cols-2
  '>
    <Card
      description='Configura una nuova divisione con judoka, durata e formato di gara.'
      link={resolve('/new')}
      text='Crea categoria'
    >
      {#snippet icon()}
        <Add />
      {/snippet}
    </Card>

    <Card
      description='Apri le categorie attive, i tabelloni, le classifiche e gli incontri.'
      link={`${resolve('/categories')}?tournament=${tournamentState.tournament}`}
      text='Visualizza categorie'
    >
      {#snippet icon()}
        <ListBullet />
      {/snippet}
    </Card>

    <Card
      description='Verifica e registra l’esito del controllo peso per ogni judoka.'
      link={`${resolve('/weights')}?tournament=${tournamentState.tournament}`}
      text='Controllo peso'
    >
      {#snippet icon()}
        <CheckAll />
      {/snippet}
    </Card>

    <Card
      description={hasTournament
        ? 'Iscrizioni, classifica club e riepiloghi pronti per la stampa A4.'
        : 'Seleziona un torneo in Impostazioni per abilitare le stampe.'}
      disabled={!hasTournament}
      link={resolve('/print')}
      text='Stampa'
    >
      {#snippet icon()}
        <Printer />
      {/snippet}
    </Card>
  </div>

  <div class='
    flex flex-wrap items-center gap-3 border-t border-surface-200-800 pt-4
  '>
    <a class='btn preset-outlined-surface-300-700' href={resolve('/settings')}>
      <Settings aria-hidden='true' />
      <span>Impostazioni</span>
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
</div>
