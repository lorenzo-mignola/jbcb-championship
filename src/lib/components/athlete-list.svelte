<script lang='ts'>
  import type { Snippet } from 'svelte';

  import { page } from '$app/state';

  import { categoriesNotStartedState } from '#state/utils/categories-not-started-state.svelte';

  import type { AthleteListItem } from './athlete-list/athlete-list-item.type';

  import AthleteRow from './athlete-list/athlete-row.svelte';
  import GroupedAthleteList from './athlete-list/grouped-athlete-list.svelte';

  interface Props {
    allowWeightCheck?: boolean;
    athletes: AthleteListItem[];
    categoryId?: string;
    groupByCategory?: boolean;
    icon?: Snippet;
    iconAction?: ((id: string) => void) | null;
    iconActionTitle?: string;
    showTitle?: boolean;
  }

  const {
    allowWeightCheck = false,
    athletes,
    categoryId,
    groupByCategory = false,
    icon,
    iconAction = null,
    iconActionTitle = '',
    showTitle = true,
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
    {showTitle}
  />
{:else}
  {#if showTitle && athletes.length > 0}
    <h2 class='h4'>Judoka</h2>
  {/if}
  <ul class='my-2 break-inside-avoid-page'>
    {#each athletes as athlete (athlete.id)}
      <hr />
      <li class='flex items-center p-2'>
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

    {#if athletes.length > 0}
      <hr />
    {/if}
  </ul>
{/if}
