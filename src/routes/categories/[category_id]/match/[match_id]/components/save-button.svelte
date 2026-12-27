<script lang='ts'>
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import type { Match } from '#types/match.type';

  import LoadingSpinner from '#components/loading-spinner.svelte';
  import { getByeWinner } from '#models/categories/brackets/auto-update-next-match';
  import { isByeMatch } from '#models/ranking/category';
  import { saveMatchCommand } from '#remote/categories.remote';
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

      if (!categoryUpdated) {
        loading = false;
        return;
      }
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

  $effect(() => {
    const match = matchState.match;
    if (!match) {
      return;
    }
    const isBye = isByeMatch(match);
    if (isBye) {
      const byeWinner = getByeWinner(match);
      save({ ...match, winner: byeWinner });
    }
  });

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
  class='
    mt-5 btn flex w-full items-end preset-filled-secondary-500 p-5 text-2xl
  '
  class:hidden={!winner}
  disabled={loading}
  type='button'
  onclick={(e) => {
    e.preventDefault();
    handleClick();
  }}
>
  <span class='ml-2'> Termina incontro </span>
  {#if loading}
    <LoadingSpinner />
  {/if}
</button>
