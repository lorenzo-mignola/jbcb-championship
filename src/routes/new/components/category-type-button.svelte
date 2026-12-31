<script lang='ts'>
  import type { Category } from '#types/category.type';

  import {
    categoryTypeState,
    typeToLabel,
  } from '#state/category-edit/category-type-state.svelte';

  interface Props {
    disabled?: boolean | undefined;
    value: Category['type'];
  }

  const { disabled = false, value }: Props = $props();

  const isSelected = $derived(categoryTypeState.type === value);

  const setType = () => {
    if (categoryTypeState.type === value) {
      categoryTypeState.type = null;
      return;
    }

    categoryTypeState.type = value;
  };
</script>

<button
  aria-pressed={isSelected}
  class={[
    'btn w-full px-2 text-sm font-medium',
    isSelected
      ? 'preset-filled-brand'
      : 'btn-ghost',
  ]}
  {disabled}
  type='button'
  onclick={(event) => {
    event.preventDefault();
    setType();
  }}
>
  {typeToLabel[value]}
</button>
