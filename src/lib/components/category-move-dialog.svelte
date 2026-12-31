<script lang='ts'>
  import {
    Dialog,
    Listbox,
    useListCollection,
  } from '@skeletonlabs/skeleton-svelte';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import { moveJudokaCommand } from '#remote/judoka.remote';
  import {
    originalCategoryIdState,
  } from '#state/category-edit/original-cateogry-id-state.svelte';
  import { tournamentState } from '#state/settings/tournament-state';
  import { categoriesNotStartedState } from '#state/utils/categories-not-started-state.svelte';
  import { toaster } from '#state/utils/toaster-state';

  interface Props {
    athleteId: string;
    closeDialog: () => void;
  }

  const { athleteId, closeDialog }: Props = $props();

  const collection = $derived(
    useListCollection({
      items: categoriesNotStartedState.categoriesNotStarted,
      itemToString: item => item.name,
      itemToValue: item => item.id,
    }),
  );

  let newCategoryId = $state<string[]>([]);

  async function onFormSubmit() {
    if (!newCategoryId.length || !newCategoryId[0]) {
      return;
    }

    try {
      const data = await moveJudokaCommand({
        judokaId: athleteId,
        newCategoryId: newCategoryId[0],
        originalCategoryId: originalCategoryIdState.id,
      });

      closeDialog();
      originalCategoryIdState.id = data.originalCategoryId;

      const editUrl = new URL(
        resolve('/categories/[category_id]/edit', {
          category_id: data.originalCategoryId,
        }),
        window.location.origin,
      );
      editUrl.searchParams.set('tournament', tournamentState.tournament);

      await goto(editUrl, {
        refreshAll: true,
        replaceState: true,
      });
    } catch (error) {
      toaster.error({ title: 'Errore durante la modifica delle categorie' });

      console.error(error);
    }
  }
</script>

<div class='space-y-4'>
  <Dialog.Description>
    {#if collection.items.length > 0}
      <Listbox
        class='rounded-container'
        {collection}
        value={newCategoryId}
        onValueChange={details => (newCategoryId = details.value)}
      >
        <Listbox.Content class='max-h-64 overflow-y-auto'>
          {#each collection.items as item (item.id)}
            <Listbox.Item {item}>
              <Listbox.ItemText>{item.name}</Listbox.ItemText>
              <Listbox.ItemIndicator />
            </Listbox.Item>
          {/each}
        </Listbox.Content>
      </Listbox>
    {:else}
      <p class='py-4 text-center text-sm muted-text'>
        Nessuna altra categoria non iniziata disponibile
      </p>
    {/if}
  </Dialog.Description>

  <footer class='flex justify-end gap-2 pt-1'>
    <Dialog.CloseTrigger class='btn preset-outlined-surface-300-700'>
      Annulla
    </Dialog.CloseTrigger>
    <button
      class='btn preset-filled-brand'
      disabled={!newCategoryId.length}
      type='button'
      onclick={(event) => {
        event.preventDefault();
        onFormSubmit();
      }}
    >
      Sposta judoka
    </button>
  </footer>
</div>
