<script>
  import { resolve } from '$app/paths';

  import Card from '#components/card.svelte';
  import Settings from '#icons/settings.svelte';
  import { tournamentState } from '#state/settings/tournament-state';
</script>

<div class='local-home-container'>
  <Card
    link={resolve('/new')}
    text='✨ Crea categoria ✨'
  />
  <Card
    link={`${resolve('/categories')}?tournament=${tournamentState.tournament}`}
    text='💪 Visualizza categorie 💪'
  />
  <Card
    link={`${resolve('/weights')}?tournament=${tournamentState.tournament}`}
    text='⚖️ Controllo peso ⚖️'
  />
  <Card
    disabled={!tournamentState.tournament}
    link={resolve('/print')}
    text='🖨️ Stampa 🖨'
  />
</div>

<div class='mt-4 flex'>
  <a class='btn size-full preset-outlined-primary-500 py-8' href={resolve('/settings')}>
    <span><Settings /></span>
    <span>Impostazioni</span>
  </a>
</div>

<style lang='postcss'>
  @reference "tailwindcss";
  @reference '@skeletonlabs/skeleton';

  .local-home-container {
    @apply flex flex-col gap-4;
    @apply lg:grid lg:h-[70vh] lg:grid-cols-2 lg:grid-rows-[0.8fr_0.8fr];
  }

</style>
