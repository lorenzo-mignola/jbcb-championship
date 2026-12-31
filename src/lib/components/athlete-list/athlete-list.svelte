<script lang='ts'>
  import type { Snippet } from 'svelte';

  import { page } from '$app/state';

  import { categoriesNotStartedState } from '#state/utils/categories-not-started-state.svelte';

  import type { AthleteListItem } from './athlete-list-item.type';

  import AthleteRow from './athlete-row.svelte';
  import GroupedAthleteList from './grouped-athlete-list.svelte';

  interface Props {
    allowWeightCheck?: boolean;
    athletes: AthleteListItem[];
    categoryId?: string;
    groupByCategory?: boolean;
    icon?: Snippet;
    iconAction?: ((id: string) => void) | null;
    iconActionTitle?: string;
    title?: Snippet;
  }

  const {
    allowWeightCheck = false,
    athletes,
    categoryId,
    groupByCategory = false,
    icon,
    iconAction = null,
    iconActionTitle = '',
    title,
  }: Props = $props();

  const isEdit = $derived(page.url.pathname.includes('/edit'));
  const edit = $derived(isEdit && categoriesNotStartedState.length() > 0);
</script>

{#if groupByCategory}
  <GroupedAthleteList
    {allowWeightCheck}
    {athletes}
    {categoryId}
    {edit}
    {icon}
    {iconAction}
    {iconActionTitle}
    {title}
  />
{:else}
  {#if title && athletes.length > 0}
    <h2 class='mb-2 section-heading'>{@render title()}</h2>
  {/if}
  {#if athletes.length > 0}
    <ul class='
      my-2 break-inside-avoid-page divide-y divide-surface-200-800 surface-card
    '>
      {#each athletes as athlete (athlete.id)}
        <li class='flex items-center justify-between gap-3 px-4 py-3'>
          <AthleteRow
            {allowWeightCheck}
            {athlete}
            {categoryId}
            {edit}
            {icon}
            {iconAction}
            {iconActionTitle}
          />
        </li>
      {/each}
    </ul>
  {/if}
{/if}
