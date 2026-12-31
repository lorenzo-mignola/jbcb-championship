<script lang='ts'>
  import type { Snippet } from 'svelte';

  import MoveButton from '#components/move-button.svelte';
  import Check from '#icons/check.svelte';
  import X from '#icons/x.svelte';

  import type { AthleteListItem } from './athlete-list-item.type';

  import WeightCheckActions from './weight-check-actions.svelte';

  interface Props {
    allowWeightCheck?: boolean;
    athlete: AthleteListItem;
    categoryId?: string;
    edit?: boolean;
    icon?: Snippet;
    iconAction?: ((id: string) => void) | null;
    iconActionTitle?: string;
  }

  const {
    allowWeightCheck = false,
    athlete,
    categoryId,
    edit = false,
    icon,
    iconAction = null,
    iconActionTitle = '',
  }: Props = $props();

  const resolvedCategoryId = $derived(athlete.categoryId ?? categoryId);
  const canCheckWeight = $derived(
    [
      allowWeightCheck,
      Boolean(resolvedCategoryId),
      athlete.weightEditable !== false,
    ].every(Boolean),
  );
</script>

<span class='flex flex-auto items-center gap-3'>
  <span class='flex flex-auto flex-col'>
    <span class='text-lg'>{athlete.name}</span>
    {#if athlete.club}
      <span class='italic'>{athlete.club}</span>
    {/if}
  </span>
</span>

<span class='flex shrink-0 items-center'>

  <div class='flex items-center gap-2'>
    <span class='text-sm'>Peso:</span>
    {#if canCheckWeight && resolvedCategoryId}
      <WeightCheckActions
        categoryId={resolvedCategoryId}
        judokaId={athlete.id}
        weightOk={athlete.weightOk}
      />
    {:else}
      {#if athlete.weightOk === true}
        <Check class='text-green-500' />
      {:else if athlete.weightOk === false}
        <X class='text-red-600' />
      {:else}
        <i>Non controllato</i>
      {/if}
    {/if}
  </div>

  {#if edit}
    <MoveButton athleteId={athlete.id} />
  {/if}
  {#if iconAction !== null}
    <button
      class='
        btn-icon preset-filled-primary-500 text-white
        *:pointer-events-none
      '
      title={iconActionTitle}
      type='button'
      onclick={() => iconAction?.(athlete.id)}>{@render icon?.()}</button
    >
  {/if}
</span>
