<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import Articles from '~icons/fluent/document-bullet-list-24-regular';
  import Table from '~icons/fluent/table-24-regular';
  import Star from '~icons/fluent/trophy-24-regular';
  import { resolve } from '$app/paths';

  import Card from '#components/card.svelte';
  import { tournamentState } from '#state/settings/tournament-state';
</script>

<div class='space-y-6'>
  <nav aria-label='Navigazione'>
    <a class='back-link' href={resolve('/')}>
      <Previous aria-hidden='true' class='size-4' />
      <span>Home</span>
    </a>
  </nav>

  <header class='flex flex-wrap items-center justify-between gap-3'>
    <h1 class='page-title'>Stampa</h1>
    {#if tournamentState.tournament}
      <a
        class='
          pill-neutral transition-colors
          hover:border-brand hover:no-underline
        '
        href={resolve('/settings')}
      >
        <span class='font-medium text-muted'>Torneo:</span>
        <span class='font-semibold'>{tournamentState.tournament}</span>
      </a>
    {/if}
  </header>

  <div class='
    grid grid-cols-1 gap-4
    md:grid-cols-2 md:gap-6
  '>
    <Card
      description='Elenco completo dei judoka iscritti per ogni categoria.'
      disabled={!tournamentState.tournament}
      link={`/categories/print/registered?tournament=${tournamentState.tournament}`}
      text='Iscrizioni categorie'
    >
      {#snippet icon()}
        <Articles />
      {/snippet}
    </Card>

    <Card
      description='Medagliere aggregato per club con ori, argenti e bronzi.'
      disabled={!tournamentState.tournament}
      link={`/club-ranking?tournament=${tournamentState.tournament}`}
      text='Classifica club'
    >
      {#snippet icon()}
        <Star />
      {/snippet}
    </Card>

    <Card
      description='Riepilogo dei podi e delle classifiche finali di tutte le categorie.'
      disabled={!tournamentState.tournament}
      link={`/categories/print/summary?tournament=${tournamentState.tournament}`}
      text='Classifiche categorie'
    >
      {#snippet icon()}
        <Table />
      {/snippet}
    </Card>
  </div>
</div>
