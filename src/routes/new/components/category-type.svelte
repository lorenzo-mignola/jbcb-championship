<script lang='ts'>
  import { athletesState } from '#state/category-edit/athletes-state.svelte';
  import { categoryTypeState } from '#state/category-edit/category-type-state.svelte';
  import { hasEnoughJudoka } from '#types/category-rules';

  import CategoryTypeButton from './category-type-button.svelte';

  const athletesCount = $derived(athletesState.athletes.length);

  $effect(() => {
    if (categoryTypeState.type && !hasEnoughJudoka(categoryTypeState.type, athletesCount)) {
      categoryTypeState.type = null;
    }
  });
</script>

<div class='space-y-2'>
  <h2 class='section-heading'>Tipo di categoria</h2>
  <div
    class='
      grid grid-cols-3 gap-1.5 rounded-(--radius-container) border
      border-surface-200-800 bg-subtle p-1.5
    '
  >
    <CategoryTypeButton disabled={!hasEnoughJudoka('pool', athletesCount)} value='pool' />
    <CategoryTypeButton
      disabled={!hasEnoughJudoka('double_pool', athletesCount)}
      value='double_pool'
    />
    <CategoryTypeButton disabled={!hasEnoughJudoka('brackets', athletesCount)} value='brackets' />
  </div>
</div>
