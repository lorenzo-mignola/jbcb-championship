<script lang='ts'>
  import { Dialog } from '@skeletonlabs/skeleton-svelte';
  import ListBullet from '~icons/fluent/text-bullet-list-24-regular';

  import type { Match } from '#types/match.type';

  import AppDialog from '#components/app-dialog.svelte';
  import LoadingSpinner from '#components/loading-spinner.svelte';
  import { getNextMatchesQuery } from '#remote/matches.remote';

  interface Props {
    categoryId: string;
  }

  const { categoryId }: Props = $props();
  let matches = $state<Match[]>([]);
  let loading = $state(false);

  async function onOpenChange(detail: { open: boolean }) {
    if (detail.open) {
      loading = true;
      try {
        matches = await getNextMatchesQuery(categoryId);
      } finally {
        loading = false;
      }
    } else {
      matches = [];
    }
  }
</script>

<AppDialog {onOpenChange} placement='right' title='Prossimi incontri'>
  {#snippet trigger()}
    <Dialog.Trigger
      class='btn btn-sm preset-outlined-surface-300-700'
      data-testid='drawer-next-matches'
    >
      <ListBullet aria-hidden='true' class='size-4' />
      <span>Prossimi incontri</span>
    </Dialog.Trigger>
  {/snippet}

  {#if loading}
    <div class='flex justify-center py-8'>
      <LoadingSpinner />
    </div>
  {:else if matches.length === 0}
    <p class='py-6 text-center text-sm text-muted'>
      Nessun altro incontro in programma.
    </p>
  {:else}
    <ul class='space-y-3'>
      {#each matches as nextMatch (nextMatch.id)}
        <li class='flex flex-col gap-1'>
          <span
            class='
              judoka-white rounded-base border border-judoka-white-border px-3
              py-2 text-sm font-medium
            '
          >
            {nextMatch.white?.name ?? '-'}
          </span>
          <span
            class='judoka-blue rounded-base px-3 py-2 text-sm font-medium'
          >
            {nextMatch.blue?.name ?? '-'}
          </span>
        </li>
      {/each}
    </ul>
  {/if}
</AppDialog>
