<script lang='ts'>
  import Next from '~icons/fluent/arrow-right-24-regular';
  import Edit from '~icons/fluent/edit-24-regular';
  import Printer from '~icons/fluent/print-24-regular';
  import { resolve } from '$app/paths';

  import type { Category } from '#types/category.type';

  import { tournamentState } from '#state/settings/tournament-state';

  interface Props {
    category: Category;
    isStarted: boolean;
  }

  const { category, isStarted }: Props = $props();
</script>

<div class='flex flex-wrap items-center gap-2'>
  {#if !isStarted}
    <a
      aria-label='Modifica categoria'
      class='btn-icon preset-outlined-surface-300-700'
      href={`${resolve('/categories/[category_id]/edit', {
        category_id: category.id,
      })}?tournament=${category.tournament || tournamentState.tournament || ''}`}
      title='Modifica'
    >
      <Edit aria-hidden='true' />
    </a>
  {/if}

  <a
    aria-label='Stampa categoria'
    class='btn-icon preset-outlined-surface-300-700'
    href={resolve('/categories/[category_id]/print', { category_id: category.id })}
    rel='noopener noreferrer'
    target='_blank'
    title='Stampa'
  >
    <Printer aria-hidden='true' />
  </a>

  {#if category.currentMatch}
    <a
      class='btn preset-filled-brand'
      href={resolve('/categories/[category_id]/match/[match_id]', {
        category_id: category.id,
        match_id: category.currentMatch,
      })}
    >
      <span>Prossimo incontro</span>
      <Next aria-hidden='true' />
    </a>
  {/if}
</div>
