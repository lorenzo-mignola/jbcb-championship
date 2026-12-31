<script lang='ts'>
  import { resolve } from '$app/paths';

  import type { Category } from '#types/category.type';

  import Edit from '#icons/edit.svelte';
  import Next from '#icons/next.svelte';
  import Print from '#icons/print.svelte';
  import { tournamentState } from '#state/settings/tournament-state';

  interface Props {
    category: Category;
    isStarted: boolean;
  }

  const { category, isStarted }: Props = $props();
</script>

<div class='
  flex items-center justify-end gap-1
  md:justify-between md:gap-3
'>
  {#if !isStarted}
    <a
      class='btn btn-icon preset-tonal-surface'
      href={`${resolve('/categories/[category_id]/edit', {
        category_id: category.id,
      })}?tournament=${category.tournament || tournamentState.tournament || ''}`}
      title='Modifica'><Edit /></a
    >
  {/if}

  <a
    class='btn btn-icon preset-tonal-surface'
    href={resolve('/categories/[category_id]/print', { category_id: category.id })}
    rel='noopener noreferrer'
    target='_blank'
    title='Stampa'><Print /></a
  >

  {#if category.currentMatch}
    <a
      href={resolve('/categories/[category_id]/match/[match_id]', {
        category_id: category.id,
        match_id: category.currentMatch,
      })}
    >
      <button class='
        btn preset-filled-primary-500 shadow-md
        md:btn-lg
      ' type='button'
      >Prossimo incontro <span class='ml-2'><Next /></span></button
      >
    </a>
  {/if}
</div>
