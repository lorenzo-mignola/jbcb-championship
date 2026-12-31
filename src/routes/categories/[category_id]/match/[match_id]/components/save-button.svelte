<script lang='ts'>
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import type { Match } from '#types/match.type';

  import LoadingSpinner from '#components/loading-spinner.svelte';
  import { saveMatchCommand } from '#remote/matches.remote';
  import { reset } from '#routes/categories/[category_id]/edit/reset';
  import { localStorageMatchState } from '#state/match/local-storage-match-state.svelte';
  import { matchState } from '#state/match/match-state.svelte';
  import { toaster } from '#state/utils/toaster-state';

  interface Props {
    categoryId: string;
  }

  const { categoryId }: Props = $props();
  let loading = $state(false);

  const save = async (matchToUpdate: Match) => {
    loading = true;
    try {
      const categoryUpdated = await saveMatchCommand({
        categoryId,
        match: matchToUpdate,
      });

      if (categoryUpdated.currentMatch) {
        reset();
        goto(
          resolve('/categories/[category_id]/match/[match_id]', {
            category_id: categoryUpdated.id,
            match_id: categoryUpdated.currentMatch,
          }),
          {
            refreshAll: true,
          },
        );
        loading = false;
        return;
      }
      reset();
      goto(
        resolve('/categories/[category_id]', {
          category_id: categoryUpdated.id,
        }),
        {
          refreshAll: true,
        },
      );
    } catch (error) {
      console.error(error);
      toaster.error({
        title: 'Errore durante il salvataggio dell\'incontro',
      });
      localStorageMatchState.errorMatches.push(matchToUpdate);
    }
    loading = false;
  };

  const handleClick = () => {
    const match = matchState.match;
    if (!match) {
      return;
    }
    save(match);
  };

  const winner = $derived(matchState.match?.winner);
</script>

<button
  class={[
    'btn flex btn-lg w-full items-center justify-center preset-filled-brand',
    { hidden: !winner },
  ]}
  disabled={loading}
  type='button'
  onclick={(event) => {
    event.preventDefault();
    handleClick();
  }}
>
  <span>Termina incontro</span>
  {#if loading}
    <LoadingSpinner />
  {/if}
</button>
