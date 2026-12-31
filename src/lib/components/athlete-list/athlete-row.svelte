<script lang='ts'>
  import type { Snippet } from 'svelte';

  import Check from '~icons/ooui/check';
  import Close from '~icons/ooui/close';

  import MoveButton from '#components/move-button.svelte';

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

<span class='flex min-w-0 flex-auto flex-col'>
  <span class='truncate text-base font-medium'>{athlete.name}</span>
  {#if athlete.club}
    <span class='truncate text-sm muted-text'>{athlete.club}</span>
  {/if}
</span>

<span class='flex shrink-0 items-center gap-2'>
  <div class='flex items-center gap-2'>
    <span class='text-sm muted-text'>Peso:</span>
    {#if canCheckWeight && resolvedCategoryId}
      <WeightCheckActions
        categoryId={resolvedCategoryId}
        judokaId={athlete.id}
        weightOk={athlete.weightOk}
      />
    {:else if athlete.weightOk === true}
      <Check
        aria-label='Peso ok'
        class='
          text-success-600
          dark:text-success-300
        '
      />
    {:else if athlete.weightOk === false}
      <Close
        aria-label='Peso non ok'
        class='
          text-error-600
          dark:text-error-300
        '
      />
    {:else}
      <span class='text-sm muted-text'>Non controllato</span>
    {/if}
  </div>

  {#if edit}
    <MoveButton athleteId={athlete.id} />
  {/if}
  {#if iconAction !== null}
    <button
      aria-label={iconActionTitle}
      class='
        btn-icon btn-icon-sm preset-outlined-error-500
        *:pointer-events-none
      '
      title={iconActionTitle}
      type='button'
      onclick={() => iconAction?.(athlete.id)}
    >
      {@render icon?.()}
    </button>
  {/if}
</span>
