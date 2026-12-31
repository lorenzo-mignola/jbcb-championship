<script lang='ts'>
  import Add from '~icons/fluent/add-24-regular';
  import Printer from '~icons/fluent/print-24-regular';
  import CheckAll from '~icons/fluent/scales-24-regular';
  import Settings from '~icons/fluent/settings-24-regular';
  import ListBullet from '~icons/fluent/text-bullet-list-24-regular';
  import { resolve } from '$app/paths';

  import Card from '#components/card.svelte';
  import { tournamentState } from '#state/settings/tournament-state';

  const hasTournament = $derived(Boolean(tournamentState.tournament));
</script>

<div class='space-y-6'>
  <header class='flex flex-wrap items-center justify-end gap-3'>
    <a
      class='
        pill-neutral transition-colors
        hover:border-brand hover:no-underline
      '
      href={resolve('/settings')}
      title='Cambia torneo attivo'
    >
      <span class='font-medium text-muted'>Torneo:</span>
      <span class='font-semibold'>
        {tournamentState.tournament || 'Non configurato'}
      </span>
    </a>
  </header>

  <div class='
    grid grid-cols-1 gap-4
    md:grid-cols-2 md:gap-6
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
  </div>
</div>
